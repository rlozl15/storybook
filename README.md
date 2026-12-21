# 이상한 나라의 여섯 가지 행운

앨리스가 여섯 개의 작은 문을 지나며 새해의 행운을 찾아가는 웹 동화책이에요.

- 빌드 없이 바로 열리는 정적 페이지예요 (`index.html`, `style.css`, `script.js`, `images/`).
- 좌우 버튼, 그림 왼쪽/오른쪽 탭, 손가락 밀기, 키보드 ← → 로 페이지를 넘겨요.
- 주소 끝에 `#3` 처럼 페이지 번호를 붙이면 그 장부터 열려요.

## 로컬에서 보기

```bash
python3 -m http.server 8000
# http://localhost:8000 접속
```

## 인터넷에 올리기 (GitHub Pages)

저장소 Settings → Pages → Branch 를 `main` / `/ (root)` 로 지정하면
`https://rlozl15.github.io/storybook/` 에서 볼 수 있어요.

## 페이지 바꾸기

`images/` 의 `01.webp` ~ `08.webp` 가 순서대로 한 장씩이고,
제목과 화면 낭독용 글은 `script.js` 위쪽의 `PAGES` 목록에 있어요.
