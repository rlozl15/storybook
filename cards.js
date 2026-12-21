// 나만의 행운 카드 뽑기
// 여섯 개의 문은 매번 섞여서, 어떤 문을 열면 어떤 행운이 나올지 알 수 없어요.
{
  const LUCKS = [
    {
      door: "첫 번째 문",
      name: "긍정의 정원",
      luck: "긍정운",
      quote: "어디서든 빛을 찾아내는 당신,\n올해는 좋은 일만 줄줄이 찾아올 거예요 ☀️",
      img: "images/cards/1.webp",
      color: "#5f8f4e",
    },
    {
      door: "두 번째 문",
      name: "의젓한 숲",
      luck: "의젓운",
      quote: "누구보다 든든한 당신,\n무엇을 시작하든 술술 풀릴 거예요 💪",
      img: "images/cards/2.webp",
      color: "#6b7f3a",
    },
    {
      door: "세 번째 문",
      name: "인기의 광장",
      luck: "인기운",
      quote: "함께하면 모두가 웃게 되는 당신,\n좋은 사람들이 곁에 가득 모여들 거예요 💫",
      img: "images/cards/3.webp",
      color: "#c0603f",
    },
    {
      door: "네 번째 문",
      name: "다정한 호수",
      luck: "다정운",
      quote: "늘 남을 먼저 챙기는 당신,\n베푼 다정함이 두 배로 돌아올 거예요 🎁",
      img: "images/cards/4.webp",
      color: "#a2658f",
    },
    {
      door: "다섯 번째 문",
      name: "호기심의 별빛 언덕",
      luck: "호기심운",
      quote: "반짝이는 호기심을 가진 당신,\n새로 시작하는 일마다 설렘이 따라올 거예요 ✨",
      img: "images/cards/5.webp",
      color: "#33467e",
    },
    {
      door: "여섯 번째 문",
      name: "행복의 성",
      luck: "행복운",
      quote: "무엇이든 멋지게 해내는 당신,\n한 해 내내 행복이 넘쳐날 거예요 🍀",
      img: "images/cards/6.webp",
      color: "#b58a2c",
    },
  ];
  // 숨은 열쇠 조각 여섯 개를 모두 모으면 열리는 특별 카드
  const GOLDEN = {
    door: "황금 열쇠",
    name: "여섯 가지 행운",
    luck: "황금 행운",
    quote: "긍정, 의젓함, 인기, 다정함, 호기심, 행복.\n여섯 가지 행운이 모두 당신 곁에 있어요 🗝️",
    img: "images/cards/golden.webp",
    color: "#c9971c",
    golden: true,
  };
  // 문 색은 장식일 뿐, 어떤 행운과도 이어져 있지 않아요.
  const DOOR_TINTS = ["#9a6a3f", "#7f9a5a", "#b9705a", "#8a74a8", "#4f6fa8", "#c49a3e"];

  const $ = (id) => document.getElementById(id);
  const cards = $("cards");
  const pick = $("pick");
  const result = $("result");
  const doorsEl = $("doors");
  const status = $("luckStatus");
  let order = [];
  let chosen = null;
  let opening = false;

  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function buildDoors() {
    order = shuffle([0, 1, 2, 3, 4, 5]);
    doorsEl.innerHTML = "";
    DOOR_TINTS.forEach((tint, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "door";
      b.style.setProperty("--tint", tint);
      b.style.animationDelay = `${i * 0.12}s`;
      b.setAttribute("aria-label", `${i + 1}번 문 열기`);
      b.innerHTML =
        '<span class="door-light" aria-hidden="true"></span>' +
        '<span class="door-leaf" aria-hidden="true"><span class="door-knob"></span><span class="door-star">✦</span></span>';
      b.addEventListener("click", () => openDoor(i, b));
      doorsEl.appendChild(b);
    });
  }

  function openDoor(i, btn) {
    if (opening) return;
    opening = true;
    chosen = LUCKS[order[i]];
    doorsEl.classList.add("choosing");
    btn.classList.add("open");
    const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100;
    setTimeout(showResult, wait);
  }

  // 황금 카드 속 등불 안 꼬마전구가 반짝이게 해요(그림 600×800 기준 위치).
  const TWINKLES = [
    [340, 246, 0], [380, 240, 0.7], [412, 262, 1.4], [352, 290, 0.4], [398, 312, 1.1],
    [336, 338, 1.8], [372, 352, 0.2], [414, 366, 0.9], [350, 380, 1.5], [400, 388, 2.1],
    [290, 170, 0.5], [462, 200, 1.3], [272, 330, 2.0], [478, 360, 0.8],
  ];
  const art = document.querySelector(".luck-art");
  const twinkleLayer = document.createElement("div");
  twinkleLayer.className = "twinkle-layer";
  twinkleLayer.setAttribute("aria-hidden", "true");
  art.appendChild(twinkleLayer);

  function placeTwinkles() {
    if (twinkleLayer.hidden) return;
    // object-fit: cover; object-position: 50% 35% 를 그대로 따라가요.
    const bw = art.clientWidth;
    const bh = art.clientHeight;
    const s = Math.max(bw / 600, bh / 800);
    const ox = (bw - 600 * s) * 0.5;
    const oy = (bh - 800 * s) * 0.35;
    twinkleLayer.querySelectorAll("i").forEach((el) => {
      el.style.left = `${ox + el.dataset.x * s}px`;
      el.style.top = `${oy + el.dataset.y * s}px`;
    });
  }

  function setTwinkles(on) {
    twinkleLayer.hidden = !on;
    if (!on) return;
    if (!twinkleLayer.childElementCount) {
      twinkleLayer.innerHTML = TWINKLES.map(
        ([x, y, d], i) =>
          `<i class="${i >= 10 ? "star" : ""}" data-x="${x}" data-y="${y}" style="animation-delay:${d}s"></i>`
      ).join("");
    }
    requestAnimationFrame(placeTwinkles);
  }
  window.addEventListener("resize", () => requestAnimationFrame(placeTwinkles));

  function showResult() {
    const l = chosen;
    $("luckImg").src = l.img;
    $("luckImg").alt = l.golden ? "트리가 든 등불이 반짝이는 앞의 하치와레" : `${l.name}에 선 하치와레`;
    $("luckDoor").textContent = `${l.door} · ${l.name}`;
    $("luckQuote").textContent = l.quote;
    $("luckCard").style.setProperty("--accent", l.color);
    $("luckCard").classList.toggle("golden", !!l.golden);
    $("luckName").textContent = l.golden ? `✨ ${l.luck}` : `💙 ${l.luck}`;
    $("againCard").hidden = !!l.golden;
    setTwinkles(!!l.golden);
    status.textContent = "";
    pick.hidden = true;
    result.hidden = false;
    opening = false;
    $("saveCard").focus({ preventScroll: true });
  }

  function reset() {
    chosen = null;
    $("againCard").hidden = false;
    opening = false;
    doorsEl.classList.remove("choosing");
    result.hidden = true;
    pick.hidden = false;
    buildDoors();
  }

  function openCards() {
    Music.startIfWanted();
    $("cover").hidden = true;
    $("reader").hidden = true;
    $("theEnd").hidden = true;
    cards.hidden = false;
    reset();
    try {
      history.replaceState(null, "", "#card");
    } catch (_) {}
  }

  // ---------- 카드 이미지 만들기 ----------
  function wrap(ctx, text, maxW) {
    const lines = [];
    for (const para of text.split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = word;
        } else line = test;
      }
      lines.push(line);
    }
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function drawCard() {
    const l = chosen;
    const W = 1080;
    const H = 1400;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    const font = '"Gowun Dodum", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    try {
      await document.fonts.load(`40px "Gowun Dodum"`);
    } catch (_) {}

    // 밤하늘 배경
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1f2a4d");
    bg.addColorStop(1, "#3e4f86");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(243, 207, 122, 0.8)";
    ctx.font = `28px ${font}`;
    for (let i = 0; i < 40; i++) ctx.fillText("✦", Math.random() * W, Math.random() * H);

    // 카드
    const m = 70;
    roundRect(ctx, m, m, W - m * 2, H - m * 2, 40);
    ctx.fillStyle = "#fbf5e9";
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 40;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 6;
    ctx.strokeStyle = l.color;
    ctx.stroke();

    // 그림
    const img = new Image();
    img.src = l.img;
    await img.decode();
    const ix = m + 50;
    const iy = m + 50;
    const iw = W - (m + 50) * 2;
    const ih = Math.round(iw * 0.9);
    ctx.save();
    roundRect(ctx, ix, iy, iw, ih, 28);
    ctx.clip();
    const sh = (img.width * ih) / iw;
    ctx.drawImage(img, 0, (img.height - sh) * 0.35, img.width, sh, ix, iy, iw, ih);
    ctx.restore();

    // 글
    ctx.textAlign = "center";
    let y = iy + ih + 84;
    ctx.fillStyle = "#b07a2a";
    ctx.font = `34px ${font}`;
    ctx.fillText(`✦ ${l.door} · ${l.name} ✦`, W / 2, y);
    y += 82;
    ctx.fillStyle = l.color;
    ctx.font = `bold 66px ${font}`;
    ctx.fillText(`${l.golden ? "✨" : "💙"} ${l.luck}`, W / 2, y);
    y += 78;
    ctx.fillStyle = "#4a3426";
    ctx.font = `38px ${font}`;
    for (const line of wrap(ctx, l.quote, iw - 40)) {
      ctx.fillText(line, W / 2, y);
      y += 58;
    }
    ctx.fillStyle = "rgba(74,52,38,0.6)";
    ctx.font = `28px ${font}`;
    ctx.fillText("이상한 나라의 여섯 가지 행운", W / 2, H - m - 46);

    return new Promise((res) => c.toBlob(res, "image/png"));
  }

  const fileName = () => `행운카드-${chosen.luck}.png`;

  $("saveCard").addEventListener("click", async () => {
    status.textContent = "카드를 그리는 중이에요…";
    try {
      const blob = await drawCard();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      status.textContent = "카드 이미지를 저장했어요.";
    } catch (_) {
      status.textContent = "저장하지 못했어요. 화면을 캡처해 주세요.";
    }
  });

  $("shareCard").addEventListener("click", async () => {
    const text = `나의 올해 행운 카드는 ${chosen.golden ? "✨" : "💙"} ${chosen.luck}!\n${chosen.quote.replace("\n", " ")}`;
    const link = location.href.split("#")[0] + "#card";
    try {
      const blob = await drawCard();
      const file = new File([blob], fileName(), { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text, title: "나만의 행운 카드" });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url: link, title: "나만의 행운 카드" });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return; // 사용자가 공유 창을 닫았어요.
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${link}`);
      status.textContent = "공유할 글과 링크를 복사했어요.";
    } catch (_) {
      status.textContent = `이 주소를 보내 주세요: ${link}`;
    }
  });

  $("againCard").addEventListener("click", reset);

  function openGolden() {
    Music.startIfWanted();
    $("cover").hidden = true;
    $("reader").hidden = true;
    $("theEnd").hidden = true;
    cards.hidden = false;
    chosen = GOLDEN;
    showResult();
  }
  window.Cards = { openGolden };
  $("cardsToBook").addEventListener("click", () => {
    cards.hidden = true;
    Story.openBookAt(0);
  });
  $("cardsToEnd").addEventListener("click", Story.showEnd);
  $("cardsHome").addEventListener("click", Story.showCover);
  $("endCards").addEventListener("click", openCards);

  // 주소가 #card 이면 바로 카드 뽑기로
  if (location.hash === "#card") {
    $("cover").hidden = true;
    cards.hidden = false;
    reset();
  }
}
