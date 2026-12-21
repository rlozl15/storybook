// 동화책 페이지 목록. 그림 속 글을 alt 로 옮겨 두어 화면 낭독기로도 읽을 수 있어요.
const PAGES = [
  {
    src: "images/01.webp",
    title: "프롤로그 · 이상한 나라로의 초대",
    text: "어느 날, 하치와레는 반짝이는 별가루를 흩뿌리며 달려가는 하얀 토끼를 발견했어요. “어디로 그렇게 바쁘게 가는 거야?” 호기심이 생긴 하치와레는 토끼를 따라 낯선 굴속으로 뛰어들었어요. 한참을 떨어진 끝에 도착한 곳은 신비롭고 엉뚱한 이상한 나라였죠. 그곳에서 하치와레는 여섯 개의 작은 문과 마주했답니다.",
  },
  {
    src: "images/02.webp",
    title: "첫 번째 문 · 긍정의 정원",
    text: "“어디서든 빛을 찾아내는 당신, 올해는 좋은 일만 줄줄이 찾아올 거예요.” 정원의 요정이 웃으며 말했어요. 하치와레는 깨달았어요. 세상이 어두워도 빛을 발견하는 마음은 언제나 자신 안에 있다는 것을요.",
  },
  {
    src: "images/03.webp",
    title: "두 번째 문 · 의젓한 숲",
    text: "“누구보다 든든한 당신, 무엇을 시작하든 술술 풀릴 거예요.” 나무들이 속삭였어요. 하치와레는 이제 낯선 길 앞에서도 두려워하지 않기로 마음먹었답니다.",
  },
  {
    src: "images/04.webp",
    title: "세 번째 문 · 인기의 광장",
    text: "“함께하면 모두가 웃게 되는 당신, 좋은 사람들이 곁에 가득 모여들 거예요.” 하치와레가 웃자 광장 전체에 웃음꽃이 피어났어요. 혼자서는 발견하지 못했을 행복이 사람들과 함께할 때 더 커진다는 걸 알게 되었죠.",
  },
  {
    src: "images/05.webp",
    title: "네 번째 문 · 다정한 호수",
    text: "“늘 남을 먼저 챙기는 당신, 베푼 다정함이 두 배로 돌아올 거예요.” 누군가에게 건넨 작은 친절은 사라지는 것이 아니라 언젠가 더 큰 사랑으로 돌아온다는 것을 하치와레는 깨달았어요.",
  },
  {
    src: "images/06.webp",
    title: "다섯 번째 문 · 호기심의 별빛 언덕",
    text: "“반짝이는 호기심을 가진 당신, 새로 시작하는 일마다 설렘이 따라올 거예요.” 하치와레는 망설임 없이 새로운 길을 향해 발걸음을 옮겼어요. 모르는 세상은 두려운 곳이 아니라 새로운 가능성이 가득한 곳이었으니까요.",
  },
  {
    src: "images/07.webp",
    title: "여섯 번째 문 · 행복의 성",
    text: "“무엇이든 멋지게 해내는 당신, 한 해 내내 행복이 넘쳐날 거예요.” “하치와레, 이제 알겠니? 행운은 멀리서 찾아오는 마법이 아니란다. 네 안에 있는 긍정과 용기, 다정함과 호기심이 바로 행운을 만드는 힘이지.”",
  },
  {
    src: "images/08.webp",
    title: "에필로그 · 다시 시작되는 모험",
    text: "하치와레는 미소를 지으며 눈을 떴어요. 꿈에서 깨어난 하치와레의 앞에는 여전히 낯설고 새로운 하루가 기다리고 있었어요. 하지만 이제는 알고 있었죠. 어디서든 빛을 발견하고, 무엇이든 의젓하게 시작하며, 좋은 사람들과 사랑을 나누고, 새로운 것에 설레는 사람에게는 결국 좋은 일들이 찾아온다는 것을요. 올해, 당신의 이상한 나라에는 여섯 가지 행운이 기다리고 있습니다.",
  },
];

const FLIP_MS = 900;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (id) => document.getElementById(id);
const cover = $("cover");
const reader = $("reader");
const book = $("book");
const baseLeft = $("baseLeft");
const baseRight = $("baseRight");
const flipper = $("flipper");
const front = flipper.querySelector(".front");
const back = flipper.querySelector(".back");
const chapter = $("chapter");
const progressBar = $("progressBar");
const thumbs = $("thumbs");
const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");
const theEnd = $("theEnd");

let current = 0;
let busy = false;

// 이미지 미리 불러오기
PAGES.forEach((p) => {
  const img = new Image();
  img.src = p.src;
});

const bg = (el, src) => {
  el.style.backgroundImage = `url("${src}")`;
};

// 썸네일
PAGES.forEach((p, i) => {
  const li = document.createElement("li");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "thumb";
  btn.setAttribute("aria-label", `${i + 1}쪽: ${p.title}`);
  btn.style.backgroundImage = `url("images/thumb-${String(i + 1).padStart(2, "0")}.webp")`;
  btn.addEventListener("click", () => goTo(i));
  li.appendChild(btn);
  thumbs.appendChild(li);
});

function render() {
  const p = PAGES[current];
  bg(baseLeft, p.src);
  bg(baseRight, p.src);
  document.getElementById("bookImg").setAttribute("aria-label", `${p.title}. ${p.text}`);
  chapter.textContent = `${p.title}  ·  ${current + 1} / ${PAGES.length}`;
  progressBar.style.width = `${((current + 1) / PAGES.length) * 100}%`;
  prevBtn.disabled = current === 0;
  nextBtn.classList.toggle("finish", current === PAGES.length - 1);
  nextBtn.setAttribute("aria-label", current === PAGES.length - 1 ? "마치기" : "다음 페이지");
  [...thumbs.children].forEach((li, i) => {
    const b = li.firstChild;
    b.classList.toggle("active", i === current);
    if (i === current) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  const active = thumbs.children[current];
  if (active) active.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  window.Keys?.onPage(current);
  try {
    history.replaceState(null, "", `#${current + 1}`);
  } catch (_) {}
}

// 실제 책처럼 오른쪽 장(다음) 또는 왼쪽 장(이전)이 책등을 축으로 넘어가요.
function goTo(target) {
  if (busy || target === current || target < 0 || target >= PAGES.length) return;
  theEnd.hidden = true;
  const from = PAGES[current].src;
  const to = PAGES[target].src;
  const forward = target > current;

  if (reduceMotion) {
    current = target;
    render();
    return;
  }

  busy = true;
  book.classList.add("flipping");
  flipper.className = "flipper " + (forward ? "fwd" : "bwd");
  if (forward) {
    // 바닥: 왼쪽=현재, 오른쪽=다음 / 넘어가는 장: 앞=현재 오른쪽, 뒤=다음 왼쪽
    bg(baseLeft, from);
    bg(baseRight, to);
    bg(front, from);
    bg(back, to);
  } else {
    bg(baseLeft, to);
    bg(baseRight, from);
    bg(front, from);
    bg(back, to);
  }
  // 강제 리플로우 후 애니메이션 시작
  void flipper.offsetWidth;
  flipper.classList.add("turning");

  setTimeout(() => {
    current = target;
    render();
    flipper.className = "flipper";
    busy = false;
    book.classList.remove("flipping");
  }, FLIP_MS);
}

const next = () => {
  if (current === PAGES.length - 1) {
    window.Keys?.onEnd();
    theEnd.hidden = false;
    return;
  }
  goTo(current + 1);
};
const prev = () => goTo(current - 1);

prevBtn.addEventListener("click", prev);
nextBtn.addEventListener("click", next);

// 그림을 눌러서는 넘어가지 않아요(숨은그림찾기를 위해). 밀기, 화살표 버튼, 키보드로 넘겨요.

document.addEventListener("keydown", (e) => {
  const t = e.target;
  // 입력칸에서는 단축키를 쓰지 않아요.
  if (t.closest?.("input, textarea, select, [contenteditable]")) return;
  // 버튼에 포커스가 있으면 Space/Enter 는 그 버튼을 누르는 기본 동작에 맡겨요.
  if ((e.key === " " || e.key === "Enter") && t.closest?.("button, a[href]")) return;
  if (reader.hidden) {
    if (!cover.hidden && (e.key === "Enter" || e.key === " ")) openBook();
    return;
  }
  if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
    e.preventDefault();
    next();
  } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
    e.preventDefault();
    prev();
  } else if (e.key === "Home") goTo(0);
  else if (e.key === "End") goTo(PAGES.length - 1);
  else if (e.key === "Escape") {
    theEnd.hidden = true;
    tip.hidden = true;
  }
});

// 손가락으로 밀어서 넘기기
let touchX = null;
let touchY = null;
book.addEventListener(
  "touchstart",
  (e) => {
    if (e.touches.length !== 1) return;
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  },
  { passive: true }
);
book.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  touchX = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    e.preventDefault(); // 클릭으로 한 번 더 넘어가지 않게
    if (dx < 0) next();
    else prev();
  }
});

function openBook() {
  Music.startIfWanted();
  $("cards").hidden = true;
  cover.classList.add("leaving");
  setTimeout(() => {
    cover.hidden = true;
    reader.hidden = false;
    render();
    nextBtn.focus({ preventScroll: true });
  }, reduceMotion ? 0 : 500);
}

$("openBook").addEventListener("click", openBook);
$("restartBtn").addEventListener("click", () => {
  theEnd.hidden = true;
  goTo(0);
});
function showCover() {
  reader.hidden = true;
  theEnd.hidden = true;
  $("cards").hidden = true;
  cover.hidden = false;
  cover.classList.remove("leaving");
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch (_) {}
}
$("homeBtn").addEventListener("click", showCover);

// 배경음악 켜기/끄기 버튼 (화면마다 하나씩 있고, 상태는 함께 바뀌어요)
const musicBtns = document.querySelectorAll(".music-btn");
musicBtns.forEach((b) => b.addEventListener("click", () => Music.toggle()));
Music.onChange((on) => {
  musicBtns.forEach((b) => {
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", on ? "배경음악 끄기" : "배경음악 켜기");
  });
});

// 다른 파일(cards.js)에서 쓰는 화면 이동
// 원하는 장에서 책 열기 (카드 화면의 "동화책 보기"는 첫 장부터)
function openBookAt(i) {
  current = i;
  openBook();
}
// 끝 화면 등에서 특정 장으로 이동
function goToPage(i) {
  theEnd.hidden = true;
  if (i === current) render();
  else goTo(i);
}
// 카드 화면에서 "끝" 화면으로 돌아가기
function showEnd() {
  $("cards").hidden = true;
  cover.hidden = true;
  cover.classList.remove("leaving");
  reader.hidden = false;
  current = PAGES.length - 1;
  render();
  window.Keys?.onEnd();
  theEnd.hidden = false;
}
window.Story = { showCover, openBook, openBookAt, goToPage, showEnd };
// 전체 화면: 안드로이드·PC·아이패드는 브라우저 기능으로, 아이폰은 Safari가 막고 있어서
// "홈 화면에 추가"로 앱처럼 열도록 안내해요.
const root = document.documentElement;
const canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen);
const isStandalone =
  window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone;
const tip = $("fullTip");
$("fullBtn").addEventListener("click", () => {
  if (!canFull) {
    tip.hidden = false;
    return;
  }
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  } else {
    const req = root.requestFullscreen || root.webkitRequestFullscreen;
    Promise.resolve(req.call(root)).catch(() => {});
  }
});
if (!canFull && isStandalone) $("fullBtn").hidden = true;
$("fullTipClose").addEventListener("click", () => (tip.hidden = true));

// 주소 끝의 #3 처럼 페이지 번호로 바로 열기
const fromHash = parseInt(location.hash.slice(1), 10);
if (fromHash >= 1 && fromHash <= PAGES.length) {
  current = fromHash - 1;
  cover.hidden = true;
  reader.hidden = false;
  render();
}

// 표지 배경의 반짝이
const sparkles = document.querySelector(".sparkles");
for (let i = 0; i < 28; i++) {
  const s = document.createElement("span");
  s.textContent = "✦";
  s.style.left = `${Math.random() * 100}%`;
  s.style.top = `${Math.random() * 100}%`;
  s.style.fontSize = `${8 + Math.random() * 14}px`;
  s.style.animationDelay = `${Math.random() * 4}s`;
  s.style.animationDuration = `${3 + Math.random() * 3}s`;
  sparkles.appendChild(s);
}
