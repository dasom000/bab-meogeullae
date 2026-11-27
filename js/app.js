/* ==========================================================
   밥 먹을래? — 화면 흐름 · 추천 로직 · 저장
   인트로 → Q1~Q4 → 분석 → 추천 → 확정(영수증) → 공유
   빌드 없이 동작하는 순수 JavaScript (menus.js 다음에 로드)
   ========================================================== */
(function () {
  'use strict';

  var MENUS = window.MENUS;
  var INK = '#292724';
  var app = document.getElementById('app');
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 손그림 그래픽 */
  var G = {
    sparkle: function (color, cls) {
      return '<svg viewBox="0 0 24 24" class="' + (cls || '') + '" aria-hidden="true"><path d="M12 1.5 C13 8 16 11 22.5 12 C16 13 13 16 12 22.5 C11 16 8 13 1.5 12 C8 11 11 8 12 1.5 Z" fill="' + (color || '#E65343') + '" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    },
    heart: function () {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20 C 5 15, 2 11, 4 7.5 C 6 4.5, 10 5, 12 8 C 14 5, 18 4.5, 20 7.5 C 22 11, 19 15, 12 20 Z" fill="#F5C5D0" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    },
    squiggle: function (color, cls) {
      return '<svg viewBox="0 0 80 16" class="' + (cls || 'squiggle') + '" fill="none" aria-hidden="true"><path d="M2 10 q6 -9 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="' + (color || INK) + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
    },
    arrow: function (color, cls) {
      return '<svg viewBox="0 0 70 50" class="' + (cls || 'arrow') + '" fill="none" aria-hidden="true"><path d="M4 8 C 18 4, 40 6, 50 22 C 56 32, 56 38, 58 44" stroke="' + (color || INK) + '" stroke-width="2.4" stroke-linecap="round"/><path d="M48 38 L58 45 L63 33" stroke="' + (color || INK) + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    asterisk: function (cls, color) {
      return '<svg viewBox="0 0 24 24" class="' + (cls || '') + '" aria-hidden="true"><path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9" stroke="' + (color || INK) + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
    },
    dots: function (cls, color) {
      return '<svg viewBox="0 0 40 12" class="' + (cls || '') + '" aria-hidden="true"><circle cx="6" cy="6" r="2.4" fill="' + (color || INK) + '"/><circle cx="18" cy="6" r="2.4" fill="' + (color || INK) + '"/><circle cx="30" cy="6" r="2.4" fill="' + (color || INK) + '"/></svg>';
    },
    /* 개굴이 — 테두리 없는 파스텔 플랫 */
    frog: function (cls) {
      return '<svg viewBox="0 0 100 100" class="' + (cls || '') + '" aria-hidden="true">' +
        '<ellipse cx="50" cy="94" rx="30" ry="4" fill="#292724" opacity=".1"/>' +
        '<ellipse cx="30" cy="89" rx="11" ry="5" fill="#86C383"/><ellipse cx="70" cy="89" rx="11" ry="5" fill="#86C383"/>' +
        '<ellipse cx="50" cy="72" rx="29" ry="20" fill="#9FD49B"/>' +
        '<ellipse cx="50" cy="76" rx="17" ry="12" fill="#DDF2D2"/>' +
        '<ellipse cx="38" cy="73" rx="6" ry="4.5" fill="#86C383"/><ellipse cx="62" cy="73" rx="6" ry="4.5" fill="#86C383"/>' +
        G.frogHead() + '</svg>';
    },
    frogHead: function () {
      return '<ellipse cx="50" cy="46" rx="32" ry="21" fill="#9FD49B"/>' +
        '<circle cx="33" cy="30" r="12" fill="#9FD49B"/><circle cx="67" cy="30" r="12" fill="#9FD49B"/>' +
        '<circle cx="33" cy="30" r="7.5" fill="#fff"/><circle cx="67" cy="30" r="7.5" fill="#fff"/>' +
        '<circle class="pupil" cx="34" cy="31" r="4.2" fill="#292724"/><circle class="pupil" cx="68" cy="31" r="4.2" fill="#292724"/>' +
        '<circle cx="35.6" cy="29.2" r="1.4" fill="#fff"/><circle cx="69.6" cy="29.2" r="1.4" fill="#fff"/>' +
        '<ellipse cx="27" cy="51" rx="5.5" ry="3.2" fill="#F5C5D0"/><ellipse cx="73" cy="51" rx="5.5" ry="3.2" fill="#F5C5D0"/>' +
        '<path d="M42 51 q8 6.5 16 0" fill="none" stroke="#292724" stroke-width="2.4" stroke-linecap="round"/>';
    },
    /* 고개만 빼꼼 + 손 */
    frogPeek: function (cls) {
      return '<svg viewBox="0 8 100 64" class="' + (cls || '') + '" aria-hidden="true">' + G.frogHead() +
        '<ellipse cx="30" cy="66" rx="9" ry="6" fill="#86C383"/><ellipse cx="70" cy="66" rx="9" ry="6" fill="#86C383"/></svg>';
    },
    ring: '<svg viewBox="0 0 120 60" class="ring" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M70 6 C 30 2, 4 14, 6 32 C 8 52, 70 58, 100 46 C 122 36, 116 10, 82 6 C 74 5, 64 8, 60 12" stroke="#E65343" stroke-width="2.6" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 60 40" class="x" preserveAspectRatio="none" aria-hidden="true"><path d="M8 6 L52 34" stroke="#E65343" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M52 6 L8 34" stroke="#E65343" stroke-width="4" stroke-linecap="round" fill="none"/></svg>',
    /* Lucide 아이콘 (MIT) */
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" class="arrow-r" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>'
  };
  var starPop = '<span class="star-pop">' + G.sparkle('#FBE7A1') + '</span>';

  /* ── 질문 선택지 */
  var HUNGER = [
    { key: 1, label: '조금 출출해' },
    { key: 2, label: '밥 먹을 때 됐어' },
    { key: 3, label: '많이 배고파' },
    { key: 0, label: '뭐든 먹을 수 있어' }
  ];
  var TASTES = [
    { key: 'soup', label: '뜨끈한 국물' },
    { key: 'spicy', label: '매콤한 거' },
    { key: 'meat', label: '고기' },
    { key: 'light', label: '깔끔하고 담백한 거' },
    { key: 'rich', label: '느끼하고 고소한 거' },
    { key: 'unknown', label: '사실 잘 모르겠어' }
  ];
  var STYLES = [
    { key: 'hearty', label: '든든하게 한 끼' },
    { key: 'share', label: '이것저것 조금씩' },
    { key: 'mood', label: '분위기 좋은 곳' },
    { key: 'casual', label: '아무 데나 들어가기' }
  ];
  var EXCLUDES = ['한식', '중식', '일식', '양식', '분식', '고기', '해산물'];
  var REROLL = ['', '괜찮아, 다시 골라줄게.', '마음에 들 때까지 해도 돼.', '고민하는 얼굴도 귀엽다.', '사실 같이 먹으면 다 맛있어.'];
  var ORDER = ['intro', 'q1', 'q2', 'q3', 'q4', 'analyzing', 'result', 'done'];

  /* ── 상태 저장 · 복원 */
  var KEY = 'bab-meogeullae:v1';
  var INITIAL = function () {
    return { step: 'intro', answers: { hunger: null, tastes: [], style: null, excludes: [] }, shown: [], current: null, rerolls: 0, confirmedAt: null };
  };
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (!s || ORDER.indexOf(s.step) < 0) return INITIAL();
      if (s.step === 'analyzing') s.step = s.current ? 'result' : 'q4';
      return s;
    } catch (e) { return INITIAL(); }
  }
  function save() { if (typeof shared !== 'undefined' && shared) return; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 저장 불가 환경 */ } }
  function clearSave() { try { localStorage.removeItem(KEY); } catch (e) { /* noop */ } }
  var st = load();

  /* ── 공유 링크로 들어온 경우 (?r=메뉴id&d=20261127) */
  var shared = (function () {
    try {
      var q = new URLSearchParams(location.search), id = q.get('r'), d = q.get('d') || '';
      var m = MENUS.filter(function (x) { return x.id === id; })[0];
      if (!m) return null;
      var date = /^\d{8}$/.test(d) ? new Date(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)) : null;
      return { id: m.id, date: date };
    } catch (e) { return null; }
  })();
  if (shared) st = { step: 'done', answers: INITIAL().answers, shown: [], current: shared.id, rerolls: 0, confirmedAt: null, _celebrated: false };

  /* ── 추천 로직 */
  function allowed(a) {
    var ex = a.excludes.filter(function (e) { return e !== 'none'; });
    return MENUS.filter(function (m) {
      if (ex.indexOf(m.cat) >= 0) return false;
      if (ex.indexOf('고기') >= 0 && m.meat) return false;
      if (ex.indexOf('해산물') >= 0 && m.sea) return false;
      return true;
    });
  }
  function score(m, a) {
    var s = 0;
    if (a.hunger) s += 3 - Math.abs(m.full - a.hunger) * 1.5; else s += 1;
    var t = a.tastes.filter(function (x) { return x !== 'unknown'; });
    var hit = 0;
    t.forEach(function (x) { if (m.taste.indexOf(x) >= 0) { s += 3; hit++; } });
    if (t.length && !hit) s -= 2;
    if (a.style) {
      if (m.style.indexOf(a.style) >= 0) s += 3;
      else if (a.style === 'casual') s += 0.5;
    }
    return s;
  }
  /* 상위 적합도 중 랜덤, 이미 보여준 메뉴는 최대한 제외 */
  function pick(a, shown) {
    var pool = allowed(a);
    if (!pool.length) return null;
    var ranked = pool.map(function (m) { return { m: m, s: score(m, a) + Math.random() * 0.6 }; })
      .sort(function (x, y) { return y.s - x.s; });
    var fresh = ranked.filter(function (r) { return shown.indexOf(r.m.id) < 0; });
    var list = fresh.length ? fresh : ranked;
    var best = list[0].s;
    var top = list.filter(function (r) { return r.s >= best - 2.5; }).slice(0, 6);
    if (top.length < 3) top = list.slice(0, Math.min(3, list.length));
    return top[Math.floor(Math.random() * top.length)].m;
  }
  function byId(id) { for (var i = 0; i < MENUS.length; i++) if (MENUS[i].id === id) return MENUS[i]; return null; }

  /* ── 유틸 */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today(d) {
    d = d || new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()];
  }

  function art(id, cls) { return '<div class="food ' + (cls || '') + '">' + byId(id).svg + '</div>'; }

  /* ── 화면 그리기 */
  var lastStep = null;
  function go(step) { st.step = step; save(); render(); }

  function render() {
    var dir = lastStep && ORDER.indexOf(st.step) < ORDER.indexOf(lastStep) ? 'enter-back' : 'enter-fwd';
    var html = VIEWS[st.step]();
    app.innerHTML = '<main class="screen ' + (lastStep ? dir : '') + ' ' + st.step + '">' + html + '</main>';
    lastStep = st.step;
    window.scrollTo(0, 0);
    if (AFTER[st.step]) AFTER[st.step]();
  }

  function head(n) {
    var bars = '';
    for (var i = 1; i <= 4; i++) bars += '<span class="' + (i <= n ? 'on' : '') + '"></span>';
    return '<div class="head"><button class="icon-btn press" data-act="back" aria-label="이전">' + G.chevronLeft + '</button>' +
      '<div class="progress" aria-hidden="true">' + bars + '</div><span class="count" aria-label="4단계 중 ' + n + '단계">' + n + '/4</span></div>';
  }
  function title(q, t, sub, extra) {
    return '<div class="q-title"><span class="q">' + q + '</span><h2>' + t + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + (extra || '') + '</div>';
  }

  var VIEWS = {
    intro: function () {
      return '<div class="intro screen">' +
        '<header class="topbar"><span class="logo">' + G.sparkle() + 'What\'s for dinner?</span><time>' + today() + '</time></header>' +
        '<div class="hero" aria-hidden="true">' +
          '<div class="blob-y"></div><div class="blob-p"></div>' +
          '<div class="main">' + art('ramen', 'wobble') + '</div>' +
          '<div class="side1">' + art('sushi', 'bob') + '</div>' +
          '<div class="side2">' + art('pizza', 'bob late') + '</div>' +
          G.sparkle('#FBE7A1', 'twinkle').replace('class="twinkle"', 'class="twinkle" style="position:absolute;left:8%;top:10%;width:28px;height:28px"') +
          G.sparkle('#E65343', 'twinkle late').replace('class="twinkle late"', 'class="twinkle late" style="position:absolute;right:6%;bottom:18%;width:20px;height:20px"') +
          G.asterisk('spin-slow').replace('class="spin-slow"', 'class="spin-slow" style="position:absolute;right:24%;top:36%;width:16px;height:16px"') +
          '<div class="frog-sit">' + G.frog('bob late') + '</div>' +
          '<div class="note"><span class="sticker">오늘의 고민</span>' + G.arrow() + '</div>' +
        '</div>' +
        '<h1>맛있는 ' + '일월화수목금토'.charAt(new Date().getDay()) + '요일<em>!</em></h1>' + G.squiggle('#E65343') +
        '<p class="lead">오늘의 할 일.<br>만나기, 맛있는 거 먹기, 실컷 놀기.</p>' +
        '<div class="cta"><button class="btn btn-main" data-act="start">일단 밥부터 정하자</button></div>' +
      '</div>';
    },

    q1: function () {
      var a = st.answers, rows = '';
      HUNGER.forEach(function (h, i) {
        var on = a.hunger === h.key, lv = h.key || 4, bars = '';
        for (var j = 1; j <= 4; j++) bars += '<i class="' + (j <= lv ? 'f' : '') + '" style="height:' + (8 + j * 5) + 'px"></i>';
        rows += '<button class="press ' + (on ? 'on' : '') + '" data-hunger="' + h.key + '" aria-pressed="' + on + '"><span>' + h.label + '</span><span class="bars" aria-hidden="true">' + bars + '</span>' +
          (i === 3 ? '<span class="warn">위험</span>' : '') + (on ? starPop : '') + '</button>';
      });
      return head(1) + title('Q1.', '지금 얼마나<br>배고파?', '중요한 문제니까 신중하게.', '<div class="deco">' + art('gimbap', 'bob') + '</div>') +
        '<div class="gauge px">' + rows + '</div>';
    },

    q2: function () {
      var tilt = [-4, 3, -2, 5, -3, 2], chips = '';
      TASTES.forEach(function (t, i) {
        var on = st.answers.tastes.indexOf(t.key) >= 0;
        chips += '<button class="chip ' + (t.key === 'unknown' ? 'dashed ' : '') + (on ? 'on' : '') + '" data-taste="' + t.key + '" aria-pressed="' + on + '" style="transform:rotate(' + tilt[i] + 'deg)">' + t.label + (on ? starPop : '') + '</button>';
      });
      return head(2) + title('Q2.', '오늘은<br>뭐가 당겨?', '일단 침 고이는 걸로 골라봐. (여러 개 가능)') +
        '<div class="chips px">' + chips + G.arrow('#E65343') + '</div>' +
        '<div class="q-foot" style="padding-top:64px"><button class="btn btn-main" data-act="next2"></button></div>';
    },

    q3: function () {
      var items = '';
      STYLES.forEach(function (s, i) {
        var on = st.answers.style === s.key;
        items += '<li><button class="press ' + (on ? 'on' : '') + '" data-style="' + s.key + '" aria-pressed="' + on + '"><span class="lbl">' + s.label + (on ? G.ring : '') + '</span>' +
          '<span class="leader" aria-hidden="true"></span><span class="key">' + String.fromCharCode(65 + i) + '</span></button></li>';
      });
      return head(3) + title('Q3.', '오늘의<br>식사 스타일은?', '먹는 것도 나름 계획이 필요하니까.') +
        '<div class="board"><div class="board-head"><span>TODAY\'S STYLE</span>' + G.sparkle() + '</div><ul>' + items + '</ul></div>';
    },

    q4: function () {
      var ex = st.answers.excludes, tiles = '';
      EXCLUDES.forEach(function (k) {
        var on = ex.indexOf(k) >= 0;
        tiles += '<button class="tile press ' + (on ? 'on' : '') + '" data-ex="' + k + '" aria-pressed="' + on + '">' + k + (on ? G.x : '') + '</button>';
      });
      var none = ex.indexOf('none') >= 0;
      tiles += '<button class="tile none press ' + (none ? 'on' : '') + '" data-ex="none" aria-pressed="' + none + '">딱히 없어' + (none ? starPop : '') + '</button>';
      return head(4) + title('Q4.', '오늘 절대<br>먹기 싫은 건?', '') +
        '<div class="tiles px">' + tiles + '</div><div class="left-msg px" id="leftMsg"></div>' +
        '<div class="q-foot"><button class="btn btn-main" data-act="analyze"></button></div>';
    },

    analyzing: function () {
      return '<div class="analyzing screen" role="status" aria-live="polite"><div class="spinner"><div class="bg"></div><div id="spinFood"></div>' +
        G.sparkle('#E65343', 'twinkle s1') + G.sparkle('#F5C5D0', 'twinkle late s2') + '</div>' +
        '<p id="spinLine">입맛 분석 중...</p>' + G.dots('dots', '#E65343') + '</div>';
    },

    result: function () {
      var m = byId(st.current);
      if (!m || !allowed(st.answers).length) {
        return '<div class="empty screen">' + G.asterisk('', '#E65343') + '<h2>먹을 수 있는 게<br>하나도 안 남았어.</h2><p>먹기 싫은 걸 하나만 풀어줘.</p>' +
          '<button class="btn btn-main" data-act="back">조건 다시 고르기</button></div>';
      }
      var line = st.rerolls ? '<span>' + REROLL[Math.min(st.rerolls, REROLL.length - 1)] + ' <small>(' + st.rerolls + '번째 다시 뽑기)</small></span>' : '';
      return '<div class="result-top"><button class="icon-btn press" data-act="back" aria-label="이전">' + G.chevronLeft + '</button><span class="tag">TODAY\'S PICK</span></div>' +
        '<section class="pick" id="pick">' +
          '<div class="pick-art"><div class="blob"></div>' + art(m.id, 'wobble') +
            G.sparkle('#FBE7A1', 'twinkle s1') + G.sparkle('#E65343', 'twinkle late s2') +
            '<div class="cat"><span class="sticker butter">' + m.cat + '</span></div></div>' +
          '<p class="pre">오늘 저녁은</p><h2 class="' + (m.name.length > 5 ? 'long' : '') + '">' + esc(m.name) + '</h2>' + G.squiggle('#E65343') +
          '<p class="desc">' + esc(m.desc) + '</p>' +
          '<div class="reroll-line">' + line + '</div>' +
          '<div class="actions"><button class="btn btn-main" data-act="confirm">좋아. 이거 먹자!</button>' +
          '<button class="btn btn-sub" data-act="reroll">' + G.refresh + '흠... 다른 거</button></div>' +
        '</section>';
    },

    done: function () {
      var m = byId(st.current);
      if (!m) { st = INITIAL(); return VIEWS.intro(); }
      var date = today(shared && shared.date ? shared.date : st.confirmedAt ? new Date(st.confirmedAt) : new Date());
      var rows = [['DATE', date], ['PEOPLE', '2명'], ['MENU', m.name], ['DESSERT', '일단 먹고 생각하기'], ['STATUS', '<span class="stamp">결정 완료</span>']];
      var dl = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd class="' + (r[0] === 'MENU' ? 'menu' : '') + '">' + (r[0] === 'STATUS' ? r[1] : esc(r[1])) + '</dd></div>'; }).join('');
      var bc = '1101001011101001101011010011101'.split('').map(function (b) { return '<i style="width:' + (b === '1' ? 2 : 1) + 'px;opacity:' + (b === '1' ? 1 : 0.5) + '"></i>'; }).join('');
      return '<div class="done screen"><div class="confetti" id="confetti" aria-hidden="true"></div>' +
        '<div class="slot"></div><div class="receipt-clip"><div class="receipt">' +
          '<div class="r-head"><div><small>WHAT\'S FOR DINNER?</small><h2>오늘의 저녁 데이트</h2></div><div class="thumb">' + m.svg + '</div></div>' +
          '<div class="r-cut"></div><dl>' + dl + '</dl><div class="r-cut"></div>' +
          '<div class="barcode" aria-hidden="true">' + bc + '</div>' +
        '</div></div>' +
        '<div class="frog-peek">' + G.frogPeek() + '</div>' +
        (shared
          ? '<p class="fin">오늘 저녁은<br>이걸로 정했어.</p>'
          : '<p class="fin">드디어 정했다.<br>이제 만나기만 하면 돼.</p>') +
        '<div class="actions">' + (shared ? '' : '<button class="btn btn-main wide" data-act="share">' + G.send + '결과 링크 보내기</button>') +
          '<button class="btn btn-sub" data-act="saveImg">' + G.image + '이미지 저장</button>' +
          '<a class="btn btn-sub" href="https://map.naver.com/p/search/' + encodeURIComponent(m.name) + '" target="_blank" rel="noopener noreferrer">' + G.pin + '맛집 찾아보기</a>' +
          '<button class="text-btn wide" data-act="restart">' + G.rotate + (shared ? '나도 해보기' : '다시 정하기') + '</button></div>' +
      '</div>';
    }
  };

  /* 화면을 그린 뒤 실행할 것 */
  var timers = [];
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  var AFTER = {
    q2: updateQ2,
    q4: updateQ4,
    analyzing: function () {
      var foods = ['tteokbokki', 'burger', 'dimsum', 'steak', 'chicken'];
      var lines = ['입맛 분석 중...', '맛있는 거 생각 중...', '배고파서 빨리 결정하는 중...'];
      var i = 0;
      var tick = function () {
        var box = document.getElementById('spinFood');
        if (!box) return;
        box.innerHTML = art(foods[i % foods.length]);
        document.getElementById('spinLine').textContent = lines[Math.min(Math.floor(i / 1.7), 2)];
        i++;
        if (i < 5) timers.push(setTimeout(tick, 300));
      };
      tick();
      timers.push(setTimeout(function () { go('result'); }, 1500));
    },
    done: function () { if (!reduceMotion && !st._celebrated) confetti(); }
  };

  function updateQ2() {
    var n = st.answers.tastes.length, b = app.querySelector('[data-act="next2"]');
    b.disabled = !n;
    b.innerHTML = (n ? (st.answers.tastes[0] === 'unknown' ? '알아서 해줘' : n + '개 골랐어') : '하나는 골라야 해') + G.arrowRight;
  }
  function updateQ4() {
    var ex = st.answers.excludes, left = allowed(st.answers).length, b = app.querySelector('[data-act="analyze"]'), msg = document.getElementById('leftMsg');
    b.disabled = !ex.length || !left;
    b.innerHTML = (ex.indexOf('none') >= 0 ? '다 먹을 수 있어' : ex.length ? '이거 빼고 골라줘' : '하나는 골라야 해') + G.arrowRight;
    msg.className = 'left-msg px' + (ex.length && !left ? ' bad' : '');
    msg.innerHTML = !ex.length ? '' : !left ? '이러면 먹을 게 하나도 없어. 하나만 풀어줘.' : G.squiggle(null, '') + '남은 메뉴 ' + left + '개 중에서 골라볼게.';
  }

  /* 버튼 하나만 다시 그리기 (전체 화면 깜빡임 없이) */
  function setOn(btn, on, extra) {
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on);
    var old = btn.querySelector('.star-pop, .x, .ring');
    if (old) old.remove();
    if (on && extra) btn.insertAdjacentHTML('beforeend', extra);
  }

  function confetti() {
    var box = document.getElementById('confetti');
    if (!box) return;
    var html = '';
    for (var i = 0; i < 22; i++) {
      var k = i % 3;
      var inner = k === 0 ? G.heart() : k === 1 ? G.sparkle('#FBE7A1') : '';
      html += '<span class="' + (k === 2 ? 'rect' : '') + '" style="--dx:' + ((Math.random() - 0.5) * 320).toFixed(0) + 'px;--dy:' + (-120 - Math.random() * 200).toFixed(0) + 'px;--r:' + ((Math.random() - 0.5) * 360).toFixed(0) + 'deg;animation-delay:' + (0.75 + Math.random() * 0.2).toFixed(2) + 's">' + inner + '</span>';
    }
    box.innerHTML = html;
  }

  var toastT;
  function toast(t) {
    var old = document.querySelector('.toast');
    if (old) old.remove();
    document.body.insertAdjacentHTML('beforeend', '<div class="toast" role="status">' + t + '</div>');
    clearTimeout(toastT);
    toastT = setTimeout(function () { var el = document.querySelector('.toast'); if (el) el.remove(); }, 1800);
  }
  /* 결과 링크 만들기 — 받은 사람이 열면 같은 영수증이 바로 보임 */
  function resultUrl() {
    var d = st.confirmedAt ? new Date(st.confirmedAt) : new Date();
    var ymd = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    return location.origin + location.pathname + '?r=' + encodeURIComponent(st.current) + '&d=' + ymd;
  }
  function share() {
    if (!/^https?:/.test(location.protocol)) return toast('사이트에 올린 주소에서만 링크가 만들어져.');
    var url = resultUrl();
    var text = '오늘의 저녁 데이트\n메뉴 : ' + byId(st.current).name;
    var copy = function () {
      var full = text + '\n' + url;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(function () { toast('링크 복사했어.'); }, function () { fallback(full); });
      } else fallback(full);
    };
    if (navigator.share) {
      navigator.share({ title: '맛있는 ' + '일월화수목금토'.charAt(new Date().getDay()) + '요일', text: text, url: url }).catch(function (e) { if (e && e.name !== 'AbortError') copy(); });
    } else copy();
  }
  /* ── 영수증 이미지 만들기 (캔버스에 직접 그림) */
  function svgImg(svg, w, h) {
    return new Promise(function (ok) {
      var src = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" ');
      var img = new Image();
      img.onload = function () { ok(img); };
      img.onerror = function () { ok(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    });
  }
  function drawReceipt() {
    var m = byId(st.current);
    var d = shared && shared.date ? shared.date : st.confirmedAt ? new Date(st.confirmedAt) : new Date();
    var W = 360, H = 560, S = 3;
    var c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
    var x = c.getContext('2d'); x.scale(S, S);
    var fonts = document.fonts ? Promise.all([
      document.fonts.load('22px "Gasoek One"'), document.fonts.load('700 14px "Pretendard Variable"'), document.fonts.load('400 14px "Pretendard Variable"')
    ]).catch(function () {}) : Promise.resolve();
    return Promise.all([fonts, svgImg(m.svg, 200, 200), svgImg(G.frogPeek(), 100, 64)]).then(function (r) {
      var food = r[1], frog = r[2];
      var DISPLAY = '"Gasoek One", "Black Han Sans", "Pretendard Variable", sans-serif';
      var SANS = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif';
      // 배경 + 점무늬
      x.fillStyle = '#FFFBF2'; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(41,39,36,.07)';
      for (var i = 7; i < W; i += 14) for (var j = 7; j < H; j += 14) { x.beginPath(); x.arc(i, j, 1, 0, 7); x.fill(); }
      // 출력구
      x.fillStyle = INK; roundRect(x, 30, 28, 300, 14, 7); x.fill();
      // 영수증 (아래 지그재그)
      var L = 48, R = 312, T = 36, B = 430, z = 10;
      x.beginPath(); x.moveTo(L, T); x.lineTo(R, T); x.lineTo(R, B);
      for (var k = R; k > L; k -= z * 2) { x.lineTo(k - z, B + z); x.lineTo(Math.max(L, k - z * 2), B); }
      x.closePath(); x.fillStyle = '#fff'; x.fill();
      x.strokeStyle = 'rgba(41,39,36,.13)'; x.lineWidth = 1.5; x.stroke();
      // 머리
      x.textBaseline = 'alphabetic';
      x.fillStyle = 'rgba(41,39,36,.5)'; x.font = '700 10px ' + SANS; x.fillText("WHAT'S FOR DINNER?", L + 20, T + 30);
      x.fillStyle = INK; x.font = '22px ' + DISPLAY; x.fillText('오늘의 저녁 데이트', L + 20, T + 58);
      if (food) x.drawImage(food, R - 70, T + 8, 58, 58);
      dashed(x, L + 20, R - 20, T + 82);
      // 항목
      var rows = [['DATE', today(d)], ['PEOPLE', '2명'], ['MENU', m.name], ['DESSERT', '일단 먹고 생각하기'], ['STATUS', '결정 완료']];
      rows.forEach(function (row, n) {
        var y = T + 112 + n * 34;
        x.textAlign = 'left'; x.fillStyle = 'rgba(41,39,36,.5)'; x.font = '700 13px ' + SANS; x.fillText(row[0], L + 20, y);
        x.textAlign = 'right';
        if (row[0] === 'STATUS') {
          x.save(); x.translate(R - 52, y - 5); x.rotate(-0.05);
          x.strokeStyle = '#E65343'; x.lineWidth = 2; x.strokeRect(-34, -12, 68, 24);
          x.fillStyle = '#E65343'; x.font = '700 13px ' + SANS; x.textAlign = 'center'; x.fillText(row[1], 0, 5); x.restore();
        } else {
          x.fillStyle = row[0] === 'MENU' ? '#E65343' : INK;
          x.font = '700 ' + (row[0] === 'MENU' ? 17 : 13) + 'px ' + SANS; x.fillText(row[1], R - 20, y);
        }
      });
      x.textAlign = 'left';
      dashed(x, L + 20, R - 20, T + 290);
      // 바코드
      var bits = '1101001011101001101011010011101', bx = (L + R) / 2 - 56;
      bits.split('').forEach(function (b) {
        x.fillStyle = b === '1' ? INK : 'rgba(41,39,36,.5)';
        x.fillRect(bx, T + 308, b === '1' ? 2 : 1, 32); bx += (b === '1' ? 2 : 1) + 2;
      });
      // 개굴이
      if (frog) x.drawImage(frog, R - 70, B - 26, 64, 41);
      // 하단 문구
      x.textAlign = 'center'; x.fillStyle = INK; x.font = '21px ' + DISPLAY;
      var fin = shared ? ['오늘 저녁은', '이걸로 정했어.'] : ['드디어 정했다.', '이제 만나기만 하면 돼.'];
      x.fillText(fin[0], W / 2, 488); x.fillText(fin[1], W / 2, 518);
      return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); });
    });
  }
  function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function dashed(x, a, b, y) { x.save(); x.strokeStyle = 'rgba(41,39,36,.4)'; x.lineWidth = 2; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); x.restore(); }

  var imgBlob = null, imgData = null;
  var UA = navigator.userAgent || '';
  var IN_KAKAO = /KAKAOTALK/i.test(UA);
  var IN_APP = IN_KAKAO || /NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|everytimeApp|DaumApps/i.test(UA);
  function fileName() { return 'bab-meogeullae-' + st.current + '.jpg'; }
  function saveImage() {
    toast('영수증 뽑는 중...');
    drawReceipt().then(function (blob) {
      if (!blob) throw new Error('empty');
      imgBlob = blob;
      return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.readAsDataURL(blob); });
    }).then(function (data) {
      imgData = data;
      var old = document.querySelector('.modal'); if (old) old.remove();
      var t = document.querySelector('.toast'); if (t) t.remove();
      // 카톡·인스타 등 앱 안 브라우저는 다운로드가 막혀 있어서 '꾹 눌러 저장'으로 안내
      var body = IN_APP
        ? '<p class="hint"><b>이미지를 꾹 눌러서 저장해줘.</b><br>앱 안 브라우저에서는 저장 버튼이 막혀 있어.</p>' +
          (IN_KAKAO ? '<button class="btn btn-sub" data-act="openExternal">다른 브라우저로 열기</button>' : '')
        : '<p class="hint">안 되면 이미지를 꾹 눌러서 저장해.</p><button class="btn btn-main" data-act="downloadImg">' + G.image + '저장하기</button>';
      document.body.insertAdjacentHTML('beforeend',
        '<div class="modal" data-act="closeModal"><div class="img-modal">' +
        '<img src="' + imgData + '" alt="오늘의 저녁 데이트 영수증">' + body +
        '<button class="text-btn" data-act="closeModal">닫기</button></div></div>');
    }).catch(function () { toast('이미지를 못 만들었어. 다시 눌러줘.'); });
  }
  function downloadImage() {
    if (!imgBlob) return;
    var direct = function () {
      var a = document.createElement('a');
      a.href = imgData; a.download = fileName();
      document.body.appendChild(a); a.click(); a.remove();
    };
    var file;
    try { file = new File([imgBlob], fileName(), { type: 'image/jpeg' }); } catch (e) { file = null; }
    // 휴대폰: 공유 시트 → '이미지 저장' / 안 되면 바로 다운로드
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(function (e) { if (!e || e.name !== 'AbortError') direct(); });
      return;
    }
    direct();
  }
  function openExternal() {
    var url = location.href.split('#')[0];
    if (st.current && !shared) url = resultUrl();
    location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
  }

  function fallback(text) {
    document.body.insertAdjacentHTML('beforeend', '<div class="modal" data-act="closeModal"><div><p>자동 복사가 막혀 있어. 길게 눌러서 복사해줘.</p><textarea readonly>' + esc(text) + '</textarea><button class="btn btn-sub" data-act="closeModal">닫기</button></div></div>');
    var ta = document.querySelector('.modal textarea');
    ta.focus(); ta.select();
  }

  /* ── 클릭 처리 */
  var lock = false;
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, [data-act]');
    if (!t) return;
    var a = st.answers, d = t.dataset;

    if (d.act === 'closeModal') { if (e.target === t) document.querySelector('.modal').remove(); return; }
    if (d.act === 'start') return go('q1');
    if (d.act === 'back') {
      clearTimers();
      return go({ q1: 'intro', q2: 'q1', q3: 'q2', q4: 'q3', result: 'q4' }[st.step] || 'intro');
    }

    // Q1 — 고르면 반응 보여주고 자동으로 다음
    if (d.hunger != null) {
      if (lock) return; lock = true;
      a.hunger = +d.hunger;
      app.querySelectorAll('[data-hunger]').forEach(function (b) { setOn(b, b === t, starPop); });
      return timers.push(setTimeout(function () { lock = false; go('q2'); }, 320));
    }
    // Q2 — 복수 선택 ('잘 모르겠어'는 단독)
    if (d.taste) {
      var k = d.taste;
      if (k === 'unknown') a.tastes = a.tastes[0] === 'unknown' ? [] : ['unknown'];
      else {
        a.tastes = a.tastes.filter(function (x) { return x !== 'unknown'; });
        var i = a.tastes.indexOf(k);
        if (i >= 0) a.tastes.splice(i, 1); else a.tastes.push(k);
      }
      app.querySelectorAll('[data-taste]').forEach(function (b) {
        var on = a.tastes.indexOf(b.dataset.taste) >= 0;
        if (on !== b.classList.contains('on')) setOn(b, on, starPop);
      });
      save(); return updateQ2();
    }
    if (d.act === 'next2') return go('q3');
    // Q3
    if (d.style) {
      if (lock) return; lock = true;
      a.style = d.style;
      app.querySelectorAll('[data-style]').forEach(function (b) { setOn(b.querySelector('.lbl'), b === t, G.ring); b.classList.toggle('on', b === t); });
      return timers.push(setTimeout(function () { lock = false; go('q4'); }, 380));
    }
    // Q4 — 복수 선택 ('딱히 없어'는 단독)
    if (d.ex) {
      var x = d.ex;
      if (x === 'none') a.excludes = a.excludes[0] === 'none' ? [] : ['none'];
      else {
        a.excludes = a.excludes.filter(function (y) { return y !== 'none'; });
        var j = a.excludes.indexOf(x);
        if (j >= 0) a.excludes.splice(j, 1); else a.excludes.push(x);
      }
      app.querySelectorAll('[data-ex]').forEach(function (b) {
        var on = a.excludes.indexOf(b.dataset.ex) >= 0;
        if (on !== b.classList.contains('on')) setOn(b, on, b.dataset.ex === 'none' ? starPop : G.x);
      });
      save(); return updateQ4();
    }
    if (d.act === 'analyze') {
      var m = pick(a, []);
      st.current = m ? m.id : null; st.shown = m ? [m.id] : []; st.rerolls = 0; st._celebrated = false;
      return go('analyzing');
    }
    if (d.act === 'reroll') {
      var n = pick(a, st.shown);
      if (!n) return;
      st.current = n.id; st.shown.push(n.id); st.rerolls++;
      save(); render(); // 같은 화면 다시 그리기
      return;
    }
    if (d.act === 'confirm') { st.confirmedAt = new Date().toISOString(); return go('done'); }
    if (d.act === 'share') return share();
    if (d.act === 'saveImg') return saveImage();
    if (d.act === 'downloadImg') return downloadImage();
    if (d.act === 'openExternal') return openExternal();
    if (d.act === 'restart') {
      if (shared) { shared = null; try { history.replaceState(null, '', location.pathname); } catch (er) { /* noop */ } }
      clearSave(); st = INITIAL(); lastStep = 'done'; return render();
    }
  });

  // 확정 후 새로고침하면 색종이는 다시 안 터지게
  window.addEventListener('beforeunload', function () { if (st.step === 'done') { st._celebrated = true; save(); } });

  render();
})();
