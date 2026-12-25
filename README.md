# 주차장 탈출

**게임 하기: https://juchajang-escape.github.io**

붐비는 지하주차장에서 층을 뽑아 지상까지 빠져나오는 운전석 시점의 3D 모바일 웹 게임입니다.

- 누르면 가고, 떼면 멈춥니다.
- 통로 입구와 지상 앞 2차선에서는 누른 채 좌우로 밀어 핸들을 돌립니다.
- 층마다 끼어드는 차를 막으며 올라갑니다. 부딪히면 끝납니다.

## 실행

`index.html` 하나로 실행됩니다. 3D 라이브러리와 글꼴이 파일 안에 들어 있습니다(전송 크기 약 330KB).

## 고치기

소스는 `src/`에 있습니다. 고친 뒤 아래 명령을 실행하면 `index.html`이 새로 만들어집니다.

```
npm install          # 처음 한 번
node src/build.mjs   # index.html 만들기
node src/serve.mjs   # http://localhost:8765 에서 확인
```
