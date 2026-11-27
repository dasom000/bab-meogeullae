밥 먹을래? (What's for dinner?) — 순수 HTML · CSS · JavaScript 버전
=================================================================

■ 바로 보기
  index.html 파일을 더블클릭하면 브라우저에서 열립니다. (npm·빌드 필요 없음)
  VS Code에서는 Live Server 확장으로 열어도 됩니다.

■ 올리기 (호스팅)
  폴더 통째로 올리면 끝. 카페24 FTP, GitHub Pages, Netlify, Vercel 어디든 OK.
  ※ '결과 보내기'는 결과 링크(…/?r=메뉴id&d=날짜)를 보냅니다. 받은 사람이 열면 같은 영수증이 바로 떠요.
     링크는 사이트에 올린 주소(https)에서만 만들어집니다. 파일로 열면 안내 문구만 나와요.

■ 파일 구성
  index.html      화면 뼈대 + 폰트 연결
  css/style.css   디자인 전부 (컬러 변수는 맨 위 :root)
  js/menus.js     메뉴 60개 데이터 + 음식 SVG 일러스트
  js/app.js       화면 흐름, 추천 로직, 공유, 진행 상태 저장(localStorage)

■ 자주 고칠 곳
  - 문구: js/app.js 안의 VIEWS (화면별 HTML)
  - 다시 뽑기 멘트: js/app.js 의 REROLL 배열
  - 메뉴 설명: js/menus.js 의 "desc"
  - 메뉴 추가: js/menus.js 에 한 줄 복사해서 id·name·desc 등을 바꾸면 됩니다.
    (svg는 비슷한 메뉴 것을 복사해 쓰면 돼요)

■ 추천 방식
  - Q4에서 고른 카테고리·고기·해산물은 무조건 제외
  - 배고픔↔포만감, 당기는 맛, 식사 스타일로 점수 → 상위권 중 랜덤
  - 다시 뽑기는 이미 본 메뉴를 빼고, 남는 게 없으면 처음부터 다시 섞음
