// 꿈결 같은 잔잔한 배경음악.
// 음원 파일 없이 브라우저(Web Audio)에서 직접 연주해서 저작권 걱정이 없어요.
// 휴대폰은 자동재생을 막기 때문에 사용자가 버튼을 누른 뒤에만 시작해요.
const Music = (() => {
  const STORE_KEY = "storybook-music";
  const BPM = 84; // 3/4 박자 왈츠
  const BEAT = 60 / BPM;
  const BAR = BEAT * 3;
  const VOLUME = 0.5;

  // 밝은 장조 진행 (D장조): D - Bm - G - A / D - F#m - G - A
  const CHORDS = [
    [62, 66, 69], // D
    [59, 62, 66], // Bm
    [55, 59, 62], // G
    [57, 61, 64], // A
    [62, 66, 69], // D
    [54, 57, 61], // F#m
    [55, 59, 62], // G
    [57, 61, 64, 67], // A7
  ];
  // 멜로디는 D장조 5음계 위에서만 움직여서 항상 밝게 들려요.
  const PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86];
  const MELODY_TOP = 7; // 멜로디는 F#5 까지만 올라가요.

  let ctx = null;
  let master = null;
  let dry = null;
  let wet = null;
  let timer = null;
  let nextTime = 0;
  let step = 0; // 8분음표 단위
  let melodyIdx = 4;
  let playing = false;
  const listeners = new Set();

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function readPref() {
    try {
      return localStorage.getItem(STORE_KEY) !== "off";
    } catch (_) {
      return true;
    }
  }
  function writePref(on) {
    try {
      localStorage.setItem(STORE_KEY, on ? "on" : "off");
    } catch (_) {}
  }

  // 잔향: 짧게 흩어지는 노이즈로 만든 공간감
  function makeReverb(seconds) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  function setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    // 아이폰 무음 모드에서도 소리가 나도록 재생용 오디오로 알려요(지원하는 Safari에서만).
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch (_) {}
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);

    dry = ctx.createGain();
    dry.gain.value = 0.75;
    dry.connect(master);

    const verb = makeReverb(3.2);
    wet = ctx.createGain();
    wet.gain.value = 0.55;
    verb.connect(wet).connect(master);
    dry.connect(verb);
    return true;
  }

  // 부드러운 건반 소리: 종소리처럼 쨍한 배음은 빼고, 높은 소리는 걸러서 둥글게 들려요.
  function bell(midi, t, vel, length = 2.4) {
    const f = hz(midi);
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(vel, t + 0.02);
    out.gain.exponentialRampToValueAtTime(0.0008, t + length);
    const soft = ctx.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 1400;
    soft.Q.value = 0.3;
    out.connect(soft).connect(dry);
    const partials = [
      [1, 1],
      [2.0, 0.12],
    ];
    for (const [mul, amp] of partials) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * mul;
      g.gain.value = amp;
      // 높은 배음은 더 빨리 사라져서 종소리처럼 들려요.
      if (mul > 1) {
        g.gain.setValueAtTime(amp, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + length / (mul * 0.9));
      }
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + length + 0.05);
    }
  }

  // 은은하게 깔리는 화음
  function pad(chord, t, dur) {
    const out = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1800;
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.02, t + dur * 0.35);
    out.gain.linearRampToValueAtTime(0, t + dur + 0.6);
    lp.connect(out).connect(dry);
    for (const m of chord.slice(0, 3)) {
      for (const det of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = hz(m);
        o.detune.value = det;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.7);
      }
    }
  }

  function scheduleStep(t) {
    const barIdx = Math.floor(step / 6) % CHORDS.length;
    const inBar = step % 6; // 한 마디 = 8분음표 6개
    const chord = CHORDS[barIdx];

    if (inBar === 0) {
      pad(chord, t, BAR);
      bell(chord[0] - 12, t, 0.035, 3.2); // 낮은 베이스 종
    }

    // 펼친 화음(아르페지오): 위로 올라갔다 내려와요.
    const arp = [0, 1, 2, 1, 2, 1];
    const note = chord[arp[inBar] % chord.length];
    bell(note, t, inBar === 0 ? 0.11 : 0.07, 1.8);

    // 멜로디: 박마다, 가끔 쉬면서 이웃한 음으로 걸어가요.
    if (inBar % 2 === 0 && Math.random() < 0.78) {
      const move = [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)];
      melodyIdx = Math.max(3, Math.min(MELODY_TOP, melodyIdx + move));
      // 마디 첫 박에는 화음에 어울리는 음으로 맞춰요.
      if (inBar === 0) {
        const pcs = chord.map((m) => m % 12);
        let best = melodyIdx;
        let bestD = 99;
        PENTA.forEach((m, i) => {
          if (i <= MELODY_TOP && pcs.includes(m % 12) && Math.abs(i - melodyIdx) < bestD) {
            best = i;
            bestD = Math.abs(i - melodyIdx);
          }
        });
        melodyIdx = best;
      }
      bell(PENTA[melodyIdx], t + 0.01, 0.14, 2.6);
    }

    step++;
  }

  function tick() {
    while (nextTime < ctx.currentTime + 0.35) {
      scheduleStep(nextTime);
      nextTime += BEAT / 2;
    }
  }

  function emit() {
    listeners.forEach((fn) => fn(playing));
  }

  function start() {
    if (playing) return;
    if (!ctx && !setup()) return;
    if (ctx.state === "suspended") ctx.resume();
    playing = true;
    nextTime = ctx.currentTime + 0.1;
    tick();
    timer = setInterval(tick, 100);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 2.5);
    emit();
  }

  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.8);
    emit();
  }

  // 화면을 벗어나면 잠시 멈추고, 돌아오면 이어서 연주해요.
  let pausedByHide = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) {
      pausedByHide = true;
      stop();
    } else if (!document.hidden && pausedByHide) {
      pausedByHide = false;
      start();
    }
  });

  // 열쇠 조각을 찾았을 때 나는 부드러운 "딩" 소리 (배경음악을 꺼 두어도 나요)
  function chime() {
    if (!ctx && !setup()) return;
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime + 0.02;
    const out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    [74, 81].forEach((m, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2000;
      o.type = "sine";
      o.frequency.value = hz(m);
      const st = t + i * 0.09;
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.22, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 1.6);
      o.connect(lp).connect(g).connect(out);
      o.start(st);
      o.stop(st + 1.7);
    });
  }

  return {
    chime,
    // 사용자 동작(버튼 누르기) 안에서 불러야 해요.
    startIfWanted() {
      if (readPref()) start();
    },
    toggle() {
      if (playing) {
        stop();
        writePref(false);
      } else {
        start();
        writePref(true);
      }
    },
    isPlaying: () => playing,
    onChange(fn) {
      listeners.add(fn);
      fn(playing);
    },
  };
})();
