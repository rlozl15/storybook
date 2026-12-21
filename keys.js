// 숨은그림 속 황금 열쇠 조각 찾기
// 여섯 문 장면마다 그림 속 사물 하나에 황금 열쇠 조각이 숨어 있어요.
// 처음 읽을 때는 아무 표시도 없어요. 우연히 누르면 조각을 찾은 거예요.
// 끝 화면에서 "행운의 황금 열쇠를 찾았나요?"라고 묻고, 다시 살펴보기를 누르면
// 첫 번째 문의 꽃이 바로 반짝이고, 다른 장면은 1분 동안 못 찾으면 반짝여서 힌트를 줘요.
{
  // 열쇠 아이콘 버전에서 모은 기록과 섞이지 않게 새 이름으로 저장해요.
  const STORE_KEY = "storybook-keys-v2";
  const HUNT_KEY = "storybook-hunt-v2";
  const HINT_AFTER_MS = 60000;

  // 페이지 번호(0부터) → 숨은 사물과 누르는 범위(책 너비·높이에 대한 %, 가운데 기준)
  const SPOTS = {
    1: { name: "환하게 빛나는 노란 꽃", zones: [{ x: 80, y: 54, w: 10, h: 12 }] },
    2: {
      name: "웃고 있는 나무 얼굴",
      zones: [
        { x: 88, y: 46, w: 11, h: 15 },
        { x: 57, y: 42, w: 8, h: 11 },
        { x: 11, y: 50, w: 8, h: 12 },
      ],
    },
    3: { name: "나무 위의 보라색 고양이", zones: [{ x: 87, y: 22, w: 17, h: 16 }] },
    4: { name: "접시 위의 쿠키", zones: [{ x: 69, y: 64, w: 10, h: 7 }] },
    5: { name: "밤하늘의 초승달", zones: [{ x: 82, y: 17, w: 10, h: 14 }] },
    6: { name: "빛나는 황금 열쇠", zones: [{ x: 52, y: 47, w: 11, h: 17 }] },
  };
  const TOTAL = Object.keys(SPOTS).length;

  const $ = (id) => document.getElementById(id);
  const layer = $("keyLayer");
  const countEl = $("keyCount");
  const toast = $("keyToast");
  const endKeys = $("endKeys");

  let found = new Set();
  let hunting = false;
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    if (Array.isArray(saved)) saved.forEach((p) => SPOTS[p] && found.add(p));
    hunting = localStorage.getItem(HUNT_KEY) === "1";
  } catch (_) {}
  const save = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify([...found]));
      localStorage.setItem(HUNT_KEY, hunting ? "1" : "0");
    } catch (_) {}
  };

  let gid = 0;
  const KEY_TPL =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="KGID" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#f0c043"/><stop offset="1" stop-color="#b07a16"/></linearGradient></defs>' +
    '<g fill="url(#KGID)" stroke="#8a5a0c" stroke-width="1.4">' +
    '<circle cx="12" cy="12" r="8"/><rect x="17" y="16" width="20" height="5" rx="2" transform="rotate(45 17 16)"/>' +
    '<rect x="27" y="25" width="4" height="7" rx="1" transform="rotate(45 27 25)"/><rect x="31" y="29" width="4" height="6" rx="1" transform="rotate(45 31 29)"/>' +
    '</g><circle cx="12" cy="12" r="3.2" fill="#fff8e0" stroke="#8a5a0c" stroke-width="1.2"/></svg>';
  const keySvg = () => KEY_TPL.replaceAll("KGID", `kg${++gid}`);

  let hintTimer = null;
  let toastTimer = null;

  function updateCount() {
    countEl.hidden = !(hunting || found.size > 0);
    countEl.innerHTML = `${keySvg()}<span>${found.size}/${TOTAL}</span>`;
    countEl.setAttribute("aria-label", `황금 열쇠 조각 ${TOTAL}개 중 ${found.size}개를 찾았어요`);
  }

  function showToast(text, ms = 3600) {
    toast.textContent = text;
    toast.hidden = false;
    toast.classList.remove("show");
    void toast.offsetWidth;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), ms);
  }

  function addGlow(zone) {
    const g = document.createElement("span");
    g.className = "hint-glow";
    g.style.left = `${zone.x}%`;
    g.style.top = `${zone.y}%`;
    g.style.width = `${zone.w}%`;
    g.style.height = `${zone.h}%`;
    g.innerHTML = "<i>✦</i><i>✦</i><i>✦</i>";
    layer.appendChild(g);
  }

  function showHint(page) {
    const spot = SPOTS[page];
    if (!spot || found.has(page)) return;
    spot.zones.forEach(addGlow);
  }

  function onPage(page) {
    clearTimeout(hintTimer);
    layer.innerHTML = "";
    const spot = SPOTS[page];
    if (!spot || found.has(page)) return;

    spot.zones.forEach((z) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hide-spot";
      b.style.left = `${z.x}%`;
      b.style.top = `${z.y}%`;
      b.style.width = `${z.w}%`;
      b.style.height = `${z.h}%`;
      b.setAttribute("aria-label", spot.name);
      b.addEventListener("click", (e) => {
        e.stopPropagation(); // 페이지가 넘어가지 않게
        collect(page, z);
      });
      // 손가락으로 누를 때도 페이지 넘김(밀기)과 겹치지 않게
      b.addEventListener("touchend", (e) => e.stopPropagation());
      layer.appendChild(b);
    });

    if (!hunting) return;
    // 첫 번째 문은 바로 반짝이고, 나머지는 1분 동안 못 찾으면 반짝여요.
    if (page === 1) showHint(page);
    else hintTimer = setTimeout(() => showHint(page), HINT_AFTER_MS);
  }

  function burstAt(zone) {
    const box = layer.getBoundingClientRect();
    const cx = box.left + (box.width * zone.x) / 100;
    const cy = box.top + (box.height * zone.y) / 100;

    const burst = document.createElement("div");
    burst.className = "found-burst";
    burst.style.left = `${zone.x}%`;
    burst.style.top = `${zone.y}%`;
    burst.innerHTML = `${keySvg()}<i>✦</i><i>✦</i><i>✦</i><i>✦</i><i>✦</i>`;
    layer.appendChild(burst);
    setTimeout(() => burst.remove(), 1400);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = countEl.hidden ? null : countEl.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.className = "key-ghost";
    ghost.innerHTML = keySvg();
    ghost.style.left = `${cx}px`;
    ghost.style.top = `${cy}px`;
    document.body.appendChild(ghost);
    const tx = target ? target.left + 14 - cx : 0;
    const ty = target ? target.top + target.height / 2 - cy : -80;
    ghost.animate(
      [
        { transform: "translate(-50%, -50%) scale(.4)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(2.2) rotate(-20deg)", opacity: 1, offset: 0.4 },
        { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0.8) rotate(20deg)`, opacity: 0.2 },
      ],
      { duration: 1300, easing: "cubic-bezier(.4,0,.2,1)" }
    ).onfinish = () => ghost.remove();
  }

  function collect(page, zone) {
    if (found.has(page)) return;
    const firstEver = found.size === 0 && !hunting;
    found.add(page);
    save();
    window.Music?.chime();
    clearTimeout(hintTimer);
    layer.querySelectorAll(".hide-spot, .hint-glow").forEach((el) => el.remove());
    updateCount();
    burstAt(zone);
    countEl.classList.remove("bump");
    void countEl.offsetWidth;
    countEl.classList.add("bump");

    const left = TOTAL - found.size;
    if (left === 0) {
      showToast("황금 열쇠 조각을 모두 모았어요!\n마지막 장까지 넘겨 보세요.", 5200);
    } else if (firstEver) {
      showToast(`황금 열쇠 조각을 찾았어요!\n동화 속에 ${left}개가 더 숨어 있어요.`, 5200);
    } else {
      showToast(`황금 열쇠 조각을 찾았어요! (${found.size}/${TOTAL})`);
    }
  }

  function startHunt() {
    hunting = true;
    save();
    updateCount();
    window.Story?.goToPage(0);
    showToast("여섯 문 장면에 숨은 그림을 찾아 눌러 보세요.\n첫 번째 문에서 반짝이는 곳부터요!", 5200);
  }

  // 다시 처음부터 숨은그림찾기를 할 수 있게 모은 기록을 지워요.
  function resetKeys() {
    found = new Set();
    hunting = false;
    save();
    updateCount();
    onEnd();
    showToast("열쇠 조각을 다시 숨겼어요.\n처음부터 다시 읽어 보세요!");
  }

  // 끝 화면: 열쇠를 다 모았으면 황금 열쇠를, 아니면 "찾았나요?"를 보여줘요.
  function onEnd() {
    toast.hidden = true;
    endKeys.hidden = false;
    if (found.size >= TOTAL) {
      endKeys.innerHTML =
        `<div class="golden-key">${keySvg()}</div>` +
        "<p>여섯 조각을 모두 모아 행운의 황금 열쇠가 완성됐어요!</p>" +
        '<button class="btn-open small golden-btn" type="button" id="goldenBtn">✨ 황금 행운 카드 열기</button>' +
        '<button class="reset-keys" type="button" id="resetKeys">열쇠 다시 숨기기</button>';
      $("goldenBtn").addEventListener("click", () => window.Cards?.openGolden());
      $("resetKeys").addEventListener("click", resetKeys);
      return;
    }
    const slots = Array.from({ length: TOTAL }, (_, i) =>
      `<span class="slot${i < found.size ? " on" : ""}">${keySvg()}</span>`
    ).join("");
    endKeys.innerHTML =
      '<p class="end-ask">행운의 황금 열쇠를 찾았나요?</p>' +
      `<div class="slots">${slots}</div>` +
      `<p>여섯 문 장면마다 황금 열쇠 조각이 하나씩 숨어 있어요.<br />지금까지 ${found.size}개를 찾았어요.</p>` +
      '<button class="btn-open small golden-btn" type="button" id="huntBtn">🔍 숨은 열쇠 찾으러 가기</button>';
    $("huntBtn").addEventListener("click", startHunt);
  }

  window.Keys = { onPage, onEnd };
  updateCount();
  // 주소로 바로 어떤 장을 연 경우
  if (!$("reader").hidden) {
    const n = parseInt(location.hash.slice(1), 10);
    if (n >= 1) onPage(n - 1);
  }
}
