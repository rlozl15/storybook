// 숨은 열쇠 조각 찾기
// 행복의 성 문을 여는 황금 열쇠가 여섯 조각으로 흩어져, 여섯 문 장면에 한 조각씩 숨어 있어요.
// 처음에는 아무 안내 없이 첫 번째 문 장면의 조각만 살짝 반짝여요.
// 그 조각을 누르면 찾기가 시작되고, 여섯 개를 다 모으면 끝 화면에서 황금 행운 카드가 열려요.
{
  const STORE_KEY = "storybook-keys";
  const HINT_AFTER_MS = 12000;

  // 페이지 번호(0부터) → 그림 속 위치(책 너비·높이에 대한 %)
  const SPOTS = {
    1: { x: 46, y: 65 }, // 첫 번째 문: 꽃밭 사이
    2: { x: 51, y: 69 }, // 두 번째 문: 버섯 옆
    3: { x: 8, y: 81 }, // 세 번째 문: 빨간 버섯 아래
    4: { x: 47, y: 63 }, // 네 번째 문: 수련 잎 위
    5: { x: 44, y: 30 }, // 다섯 번째 문: 별자리 사이
    6: { x: 66, y: 82 }, // 여섯 번째 문: 꽃잎이 흩날린 땅
  };
  const TOTAL = Object.keys(SPOTS).length;

  const $ = (id) => document.getElementById(id);
  const layer = $("keyLayer");
  const countEl = $("keyCount");
  const toast = $("keyToast");
  const endKeys = $("endKeys");

  let found = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    if (Array.isArray(saved)) saved.forEach((p) => SPOTS[p] && found.add(p));
  } catch (_) {}
  const save = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify([...found]));
    } catch (_) {}
  };

  let gid = 0;
  const keySvg = () => {
    const id = `kg${++gid}`;
    return KEY_TPL.replaceAll("KGID", id);
  };
  const KEY_TPL =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="KGID" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#f0c043"/><stop offset="1" stop-color="#b07a16"/></linearGradient></defs>' +
    '<g fill="url(#KGID)" stroke="#8a5a0c" stroke-width="1.4">' +
    '<circle cx="12" cy="12" r="8"/><rect x="17" y="16" width="20" height="5" rx="2" transform="rotate(45 17 16)"/>' +
    '<rect x="27" y="25" width="4" height="7" rx="1" transform="rotate(45 27 25)"/><rect x="31" y="29" width="4" height="6" rx="1" transform="rotate(45 31 29)"/>' +
    '</g><circle cx="12" cy="12" r="3.2" fill="#fff8e0" stroke="#8a5a0c" stroke-width="1.2"/></svg>';

  let hintTimer = null;
  let toastTimer = null;

  const started = () => found.size > 0;

  function updateCount() {
    countEl.hidden = !started();
    countEl.innerHTML = `${keySvg()}<span>${found.size}/${TOTAL}</span>`;
    countEl.setAttribute("aria-label", `열쇠 조각 ${TOTAL}개 중 ${found.size}개를 찾았어요`);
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

  function onPage(page) {
    clearTimeout(hintTimer);
    layer.innerHTML = "";
    const spot = SPOTS[page];
    if (!spot || found.has(page)) return;
    // 찾기를 시작하기 전에는 첫 번째 문 장면의 조각만 보여요.
    if (!started() && page !== 1) return;

    const b = document.createElement("button");
    b.type = "button";
    b.className = "key-spot";
    if (!started()) b.classList.add("lure");
    b.style.left = `${spot.x}%`;
    b.style.top = `${spot.y}%`;
    b.setAttribute("aria-label", "숨은 열쇠 조각");
    b.innerHTML = keySvg();
    b.addEventListener("click", (e) => {
      e.stopPropagation(); // 페이지가 넘어가지 않게
      collect(page, b);
    });
    // 손가락으로 누를 때도 페이지 넘김(밀기)과 겹치지 않게
    b.addEventListener("touchend", (e) => e.stopPropagation());
    layer.appendChild(b);

    if (started()) hintTimer = setTimeout(() => b.classList.add("hint"), HINT_AFTER_MS);
  }

  function flyTo(fromEl) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = fromEl.getBoundingClientRect();
    const target = countEl.hidden ? null : countEl.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.className = "key-ghost";
    ghost.innerHTML = keySvg();
    ghost.style.left = `${a.left + a.width / 2}px`;
    ghost.style.top = `${a.top + a.height / 2}px`;
    document.body.appendChild(ghost);
    const tx = target ? target.left + 14 - (a.left + a.width / 2) : 0;
    const ty = target ? target.top + target.height / 2 - (a.top + a.height / 2) : -80;
    ghost.animate(
      [
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
        { transform: "translate(-50%, -50%) scale(2.4) rotate(-20deg)", opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0.8) rotate(20deg)`, opacity: 0.2 },
      ],
      { duration: 1100, easing: "cubic-bezier(.4,0,.2,1)" }
    ).onfinish = () => ghost.remove();
  }

  function collect(page, btn) {
    const first = !started();
    found.add(page);
    save();
    Music.chime();
    updateCount();
    flyTo(btn);
    btn.remove();
    clearTimeout(hintTimer);
    countEl.classList.remove("bump");
    void countEl.offsetWidth;
    countEl.classList.add("bump");

    const left = TOTAL - found.size;
    if (first) {
      showToast(`황금 열쇠 조각을 찾았어요!\n숨은 조각이 동화 속에 ${left}개 더 있어요!`, 5200);
    } else if (left > 0) {
      showToast(`열쇠 조각을 찾았어요! 이제 ${left}개 남았어요.`);
    } else {
      showToast("열쇠 조각을 모두 모았어요!\n마지막 장까지 넘겨 보세요.", 5200);
    }
  }

  // 끝 화면: 모은 조각 수에 따라 황금 열쇠 또는 안내를 보여줘요.
  function onEnd() {
    toast.hidden = true;
    if (!started()) {
      endKeys.hidden = true;
      return;
    }
    endKeys.hidden = false;
    if (found.size >= TOTAL) {
      endKeys.innerHTML =
        `<div class="golden-key">${keySvg()}</div>` +
        "<p>여섯 조각을 모두 모아 황금 열쇠가 완성됐어요!</p>" +
        '<button class="btn-open small golden-btn" type="button" id="goldenBtn">✨ 황금 행운 카드 열기</button>';
      $("goldenBtn").addEventListener("click", () => window.Cards?.openGolden());
    } else {
      const slots = Array.from({ length: TOTAL }, (_, i) =>
        `<span class="slot${i < found.size ? " on" : ""}">${keySvg()}</span>`
      ).join("");
      endKeys.innerHTML =
        `<div class="slots">${slots}</div>` +
        `<p>열쇠 조각 ${found.size}/${TOTAL} · 남은 조각을 모두 찾으면 황금 행운 카드가 열려요.</p>`;
    }
  }

  window.Keys = { onPage, onEnd };
  updateCount();
  // 주소로 바로 어떤 장을 연 경우
  if (!$("reader").hidden) {
    const n = parseInt(location.hash.slice(1), 10);
    if (n >= 1) onPage(n - 1);
  }
}
