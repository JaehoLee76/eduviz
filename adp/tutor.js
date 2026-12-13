/* ADP Master — AI 튜터 연결기
   목적: 실험실 페이지에서도 EduViz의 AI 질문 기능(+구글 로그인)을 그대로 쓰게 한다.
   방식: 1) 이 페이지가 무엇을 보여 주고 있는지를 튜터가 읽을 수 있는 형태(숨은 요소)로 심고
        2) 온라인일 때만 공용 위젯 스크립트를 불러온다(오프라인이면 조용히 넘어감 — 자기완결 유지).
   주의: adp/ 는 GitHub Pages 하위 폴더이므로 공용 스크립트 경로는 ../js/ 이다.
   빅데이터 트랙(bda/)도 이 파일 하나를 쓴다. 공용 자원(개념 사전·Q&A·검사기·주제 목차)은 이 스크립트가
   놓인 폴더(ROOT)에서, 트랙 홈·실험실 목록·이전/다음·읽음 집계는 지금 페이지가 속한 트랙 폴더에서 찾는다. */
(function(){
  var SELF = (document.currentScript && document.currentScript.src) || '';
  var ROOT = SELF ? SELF.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') : '';   // 이 파일이 있는 폴더(끝에 /)
  // 트랙은 페이지 위치로 판정한다(adp/ · bda/ · calclab/ · mathlab/ · physlab/ · ailab/ · pylab/ · cpplab/ · algolab/). 트랙마다 달라지는 것만 이 표에 둔다.
  var TRACKS = {
    adp:     { name:'ADP Master',   crumb:'ADP 실기 · ',      navLabel:'ADP 차례',    topics:true,  ctxSection:false, seenKey:'adp_seen',   doneKey:'adp_done' },
    bda:     { name:'빅데이터분석', crumb:'빅데이터분석 · ',  navLabel:'빅데이터분석 차례', topics:true,  ctxSection:false, seenKey:'adp_seen',   doneKey:'adp_done' },
    // 미적분: 개념 사전(ADP 통계 주제)은 관련이 없어 숨기고, 읽음 기록은 ADP 와 번호(0001)가 겹치므로 따로 둔다.
    // ctxSection = AI 튜터가 읽는 맥락을 화면 위쪽 1/3 에 걸친 절로 갈아 끼움, widgetColors = 공용 위젯 색을 트랙 색에 잇기.
    calclab: { name:'미적분학',     crumb:'미적분 실험실 · ', navLabel:'미적분학 차례', topics:false, ctxSection:true,  seenKey:'calc_seen',  doneKey:'calc_done', widgetColors:true },
    // 수학: 미적분과 같은 방식(개념 사전 숨김, 읽음 기록 따로).
    mathlab: { name:'수학',         crumb:'수학 실험실 · ',   navLabel:'수학 차례',     topics:false, ctxSection:true,  seenKey:'math_seen',  doneKey:'math_done', widgetColors:true },
    // 물리학: 수학과 같은 방식(개념 사전 숨김, 읽음 기록 따로).
    physlab: { name:'물리학',       crumb:'물리 실험실 · ',   navLabel:'물리 차례',     topics:false, ctxSection:true,  seenKey:'phys_seen',  doneKey:'phys_done', widgetColors:true },
    // 인공지능: 수학과 같은 방식(개념 사전 숨김, 읽음 기록 따로).
    ailab:   { name:'인공지능',     crumb:'AI 실험실 · ',     navLabel:'인공지능 차례', topics:false, ctxSection:true,  seenKey:'ai_seen',    doneKey:'ai_done',   widgetColors:true },
    // 파이썬: 수학과 같은 방식(개념 사전 숨김, 읽음 기록 따로).
    pylab:   { name:'파이썬',       crumb:'파이썬 실험실 · ', navLabel:'파이썬 차례',   topics:false, ctxSection:true,  seenKey:'py_seen',    doneKey:'py_done',   widgetColors:true },
    // C++: 수학과 같은 방식(개념 사전 숨김, 읽음 기록 따로).
    cpplab:  { name:'C++',          crumb:'C++ 실험실 · ',    navLabel:'C++ 차례',      topics:false, ctxSection:true,  seenKey:'cpp_seen',   doneKey:'cpp_done',  widgetColors:true },
    // 알고리즘: 수학과 같은 방식(개념 사전 숨김, 읽음 기록 따로). 문서 안 단계 실행 상자는 algolab/stepper.js.
    algolab: { name:'알고리즘',     crumb:'알고리즘 실험실 · ', navLabel:'알고리즘 차례', topics:false, ctxSection:true,  seenKey:'algo_seen',  doneKey:'algo_done', widgetColors:true }
  };
  var TRACK = /\/algolab\//.test(location.pathname) ? 'algolab' : /\/cpplab\//.test(location.pathname) ? 'cpplab' : /\/pylab\//.test(location.pathname) ? 'pylab' : /\/ailab\//.test(location.pathname) ? 'ailab' : /\/physlab\//.test(location.pathname) ? 'physlab' : /\/mathlab\//.test(location.pathname) ? 'mathlab' : /\/calclab\//.test(location.pathname) ? 'calclab' : (/\/bda\//.test(location.pathname) ? 'bda' : 'adp');
  var TK = TRACKS[TRACK];
  var TRACK_NAME = TK.name;
  var BASE = (function(){
    if(ROOT) return ROOT + '../js/';
    // labs/0002-....html 처럼 한 단계 더 들어간 경우를 자동 판별
    var p = location.pathname;
    return /\/labs\//.test(p) ? '../../js/' : '../js/';
  })();
  function shared(){ return ROOT || (/\/labs\//.test(location.pathname) ? '../' : './'); }   // 공용 자원 폴더

  // ── 1) 페이지 맥락을 숨은 요소로 심기 ────────────────────────────────
  // 공용 위젯은 학습 엔진의 DOM(id: sceneTitle·crumb·conceptExtra)에서 맥락을 읽는다.
  // ADP 페이지엔 엔진이 없으므로, 같은 id로 화면의 실제 내용을 넣어 준다.
  function plant(){
    var wrap = document.querySelector('.wrap') || document.body;
    if(!wrap) return;
    function hidden(id, text){
      if(document.getElementById(id)) return;
      var e = document.createElement('span');
      e.id = id;
      e.textContent = text || '';
      e.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
      document.body.appendChild(e);
    }
    var title = (document.title || TRACK_NAME).replace(/\s*·.*$/, '');
    var pos = (document.querySelector('.labnav .pos') || {}).textContent || '';
    var h1 = document.querySelector('h1');
    hidden('sceneTitle', (h1 ? h1.textContent : title).trim());
    hidden('crumb', (TK.crumb + (pos || title)).trim());
    // 본문 전체(위젯이 알아서 잘라 쓴다) — 지금 화면에 보이는 설명·표·문제가 그대로 맥락이 된다.
    hidden('conceptExtra', (wrap.innerText || wrap.textContent || '').replace(/\s+/g, ' ').trim());
  }

  // 화면 위쪽 1/3 지점에 걸친 절을 AI 튜터 맥락으로 쓴다(ctxSection 트랙만). 스크롤할 때마다 갈아 끼운다.
  function plantSection(){
    var secs = document.querySelectorAll('main section, .wrap section'), y = window.innerHeight * 0.33, pick = null;
    for(var i = 0; i < secs.length; i++){
      var r = secs[i].getBoundingClientRect();
      if(r.top <= y && r.bottom > y){ pick = secs[i]; break; }
      if(r.top > y && !pick){ pick = secs[i]; break; }
    }
    var c = function(t){ return (t || '').replace(/\s+/g, ' ').trim(); };
    var h1 = document.querySelector('h1'), title = c(h1 ? h1.textContent : document.title);
    var head = pick ? pick.querySelector('h2, h3') : null;
    var set = function(id, t){ var e = document.getElementById(id); if(e) e.textContent = t; };
    set('sceneTitle', title);
    set('crumb', TK.crumb + title + (head ? ' · ' + c(head.textContent) : ''));
    var src = pick || document.querySelector('main') || document.querySelector('.wrap') || document.body;
    set('conceptExtra', c(src.innerText || src.textContent));
  }
  function ctxSectionInit(){
    plantSection();
    var tid = 0;
    window.addEventListener('scroll', function(){ clearTimeout(tid); tid = setTimeout(plantSection, 200); }, { passive:true });
    document.addEventListener('pointerdown', function(e){      // AI 질문 버튼을 누르는 순간 맥락을 최신으로
      if(e.target && e.target.closest && e.target.closest('.cw-fab')) plantSection();
    }, true);
  }
  // 공용 위젯이 쓰는 색 이름을 트랙 색에 잇는다(라이트·다크 모두 따라감)
  function widgetColors(){
    var s = document.createElement('style');
    s.textContent = ':root{--text-1:var(--ink);--text-2:var(--ink);--text-3:var(--soft);--border:var(--rule);' +
      '--panel-bg:var(--card);--accent-light:var(--accent2);--accent-soft:var(--tint)}' +
      '.topbar .acct-btn{background:var(--card);border:1px solid var(--rule)}';
    document.head.appendChild(s);
  }

  // ── 1) -1.5 테마(라이트 · 다크 · 기기 설정) ──────────────────────────
  // 기본은 우리가 설계한 라이트. 기기가 다크여도 따라가지 않는다(따라가길 원하면 '기기'를 고르면 된다).
  // 고른 값은 이 기기(localStorage)에 바로 남고, 로그인해 두면 계정(KV)에도 올라가
  // 다른 기기에서 같은 계정으로 열 때 그 테마로 보인다. 늦게 쓴 쪽이 이긴다(시각 비교).
  var THEMES = [
    { v:'light', label:'☀ 라이트' },
    { v:'dark',  label:'🌙 다크' },
    { v:'auto',  label:'🖥 기기' }
  ];
  function thGet(){ try{ return localStorage.getItem('adp_theme') || 'light'; }catch(e){ return 'light'; } }
  function thTs(){ try{ return parseInt(localStorage.getItem('adp_theme_ts') || '0', 10) || 0; }catch(e){ return 0; } }
  function thApply(v){
    var root = document.documentElement;
    if(v === 'light') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', v);
    // 주소창·상태바 색도 같이 맞춘다(홈 화면에 추가해 쓰는 경우).
    var paper = getComputedStyle(root).getPropertyValue('--paper').trim();
    var meta = document.querySelector('meta[name="theme-color"]');
    if(meta && paper) meta.setAttribute('content', paper);
    var btn = document.querySelector('.tb-theme');
    if(btn){ for(var i=0;i<THEMES.length;i++) if(THEMES[i].v===v) btn.textContent = THEMES[i].label; }
    // 캔버스 그림은 그릴 때 CSS 변수에서 색을 읽어 가므로, 이미 그려진 그림은 다시 그려야 새 색이 된다.
    // 실험실들은 크기 변화에 맞춰 다시 그리는 길을 이미 열어 두었으니 그 길을 쓴다.
    try{ window.dispatchEvent(new Event('resize')); }catch(e){}
  }
  function thSet(v, ts, push){
    try{ localStorage.setItem('adp_theme', v); localStorage.setItem('adp_theme_ts', String(ts)); }catch(e){}
    thApply(v);
    if(push !== false) thPush(v, ts);
  }
  function thPush(v, ts){                                 // 계정에 올리기(로그인 상태에서만)
    var S = window.EduvizStore;
    if(S && S.setPref && S.loggedIn && S.loggedIn()) S.setPref('theme', { v:v, ts:ts });
  }
  function thPull(){                                      // 계정에서 내려받기(늦게 쓴 쪽이 이김)
    var S = window.EduvizStore;
    if(!(S && S.getPref && S.loggedIn && S.loggedIn())) return;
    var cloud = S.getPref('theme'), mine = thGet(), myTs = thTs();
    if(cloud && cloud.v && (cloud.ts || 0) > myTs){ if(cloud.v !== mine) thSet(cloud.v, cloud.ts, false);
      else { try{ localStorage.setItem('adp_theme_ts', String(cloud.ts)); }catch(e){} } }
    else if(myTs > ((cloud && cloud.ts) || 0)) thPush(mine, myTs);   // 이 기기 선택이 더 최신이면 올려 둔다
  }
  function themeBtn(bar){
    var b = document.createElement('button');
    b.className = 'tb-theme';
    b.type = 'button';
    b.title = '테마 — 누를 때마다 라이트 → 다크 → 기기 설정 순서로 바뀝니다';
    b.setAttribute('aria-label', '테마 바꾸기');
    b.onclick = function(){
      var cur = thGet(), i = 0;
      for(var k=0;k<THEMES.length;k++) if(THEMES[k].v===cur) i = k;
      thSet(THEMES[(i+1) % THEMES.length].v, Date.now(), true);
    };
    bar.appendChild(b);
    thApply(thGet());                                     // 버튼 글자를 현재 상태로
  }

  // ── 1) -2 상단바 만들기 (겹침 방지의 핵심) ────────────────────────────
  // 공용 로그인·AI 버튼은 .topbar 가 있으면 그 안에 '흐름대로' 들어가고,
  // 없으면 화면 우상단에 고정(fixed)으로 떠서 본문 글자와 겹친다.
  // → ADP 페이지에도 진짜 상단바를 만들어 모든 버튼이 그 안에 줄지어 서게 한다.
  function topbar(){
    if(document.querySelector('.topbar')) return;
    var css = document.createElement('style');
    css.textContent = [
      // 본문과 완전히 분리된 고정 영역 — 어떤 스크롤에도 따라 움직이지 않는다.
      '.topbar{position:fixed;top:0;left:0;right:0;z-index:45;display:flex;align-items:center;',
      ' gap:.5rem;flex-wrap:wrap;padding:.45rem .8rem;background:var(--paper,#0f1a20);',
      ' border-bottom:1px solid var(--rule,#2b4451);margin:0}',
      '.topbar .tb-home{display:inline-flex;align-items:center;min-height:38px;padding:.25rem .7rem;',
      ' border:1px solid var(--rule,#2b4451);border-radius:9px;color:var(--accent,#2fa8d8);',
      ' text-decoration:none;font-weight:700;font-size:.85rem}',
      '.topbar .tb-theme{display:inline-flex;align-items:center;gap:.25rem;min-height:38px;',
      ' padding:.25rem .6rem;border:1px solid var(--rule,#2b4451);border-radius:9px;',
      ' background:var(--card,#182831);color:var(--accent,#2fa8d8);font-family:inherit;',
      ' font-weight:700;font-size:.82rem;cursor:pointer;white-space:nowrap}',
      '.topbar .tb-pos{font-size:.8rem;color:var(--soft,var(--ink-soft,#a3b4bd))}',
      '.topbar .tb-grow{flex:1 1 12px}',
      '.topbar .acct-bar,.topbar .cw-wrap{position:static!important;margin:0!important}',
      '@media(max-width:520px){.topbar{padding:.4rem .6rem}.topbar .tb-pos{width:100%;order:9}}'
    ].join('');
    document.head.appendChild(css);

    var pos = document.querySelector('.labnav .pos');
    var inLab = /\/labs\//.test(location.pathname);
    var isHub = /(^|\/)index\.html$/.test(location.pathname) || /\/(adp|bda|calclab|mathlab|physlab|ailab|pylab|cpplab|algolab)\/$/.test(location.pathname);
    var bar = document.createElement('header');
    bar.className = 'topbar';
    bar.innerHTML = (isHub
        ? '<span class="tb-home" style="border:0;padding-left:0;font-size:1rem">' + TRACK_NAME + '</span>'
        : '<a class="tb-home" href="' + (inLab ? '../index.html' : './index.html') + '">← 홈</a>') +
      '<span class="tb-pos">' + (isHub ? '' : ((pos && pos.textContent) || '')) + '</span>' +
      '<span class="tb-grow"></span>';
    document.body.insertBefore(bar, document.body.firstChild);
    // 허브의 진행률 줄은 고정 영역 안(둘째 줄)으로 올린다 — 스크롤해도 늘 보이게.
    var eh = document.createElement('a');                // EduViz 전체 홈 — 테마 단추 바로 왼쪽
    eh.className = 'tb-home tb-eh'; eh.href = shared() + '../home.html'; eh.textContent = 'EduViz 홈';
    eh.title = 'EduViz 첫 화면(모든 트랙)으로';
    bar.appendChild(eh);
    themeBtn(bar);                                       // 테마 버튼(라이트·다크·기기)
    var extra = document.getElementById('barExtra');
    if(extra) bar.appendChild(extra);

    // 본문 위쪽의 옛 이동줄은 상단바와 역할이 겹치므로 숨긴다(아래쪽 이전·다음 줄은 유지).
    var top = document.querySelector('.labnav:not(.bot)');
    if(top) top.style.display = 'none';

    // 고정 영역이 본문을 가리지 않도록 그 높이만큼 자리를 비워 둔다.
    // 로그인·AI 버튼이 나중에 붙거나 화면이 좁아져 줄이 접히면 높이가 바뀌므로 계속 따라간다.
    function reserve(){ document.body.style.paddingTop = (bar.offsetHeight + 10) + 'px'; }
    reserve();
    if(window.ResizeObserver) new ResizeObserver(reserve).observe(bar);
    window.addEventListener('resize', reserve);
    setTimeout(reserve, 1200);                 // 공용 위젯이 늦게 붙는 경우 대비
  }

  // ── 1) -3 최근 본 실험실 기록 ────────────────────────────────────────
  // 실험실이 수백 개가 되면 "아까 보던 것"으로 돌아가는 길이 가장 자주 쓰인다.
  // 허브가 이 기록을 읽어 맨 위에 띄운다. (이 기기에만 저장)
  function remember(){
    if(!/\/labs\//.test(location.pathname)) return;
    try{
      var h1 = document.querySelector('h1');
      var title = h1 ? h1.childNodes[0].textContent.trim() : document.title;
      var item = { href: 'labs/' + location.pathname.split('/').pop(), title: title, at: Date.now() };
      var list = JSON.parse(localStorage.getItem('adp_recent') || '[]')
                     .filter(function(x){ return x.href !== item.href; });
      list.unshift(item);
      localStorage.setItem('adp_recent', JSON.stringify(list.slice(0, 8)));
    }catch(e){}
  }

  // ── 1) -4 학습 기록(간격 반복) ──────────────────────────────────────
  // 실험실 맨 아래에 "지금 얼마나 자신 있나"를 묻는 줄을 자동으로 붙인다.
  // 답에 따라 다음에 볼 날짜를 잡아 두고, 허브가 "오늘 할 것"으로 띄운다.
  // 실험실마다 따로 만들 필요 없이 이 파일 하나가 모든 실험실에 붙인다.
  var SRS_DAYS = { hard: 1, ok: 3, easy: 7 };          // 처음 간격(일). 반복할수록 늘어난다.
  function srsLoad(){ try{ return JSON.parse(localStorage.getItem('adp_srs') || '{}'); }catch(e){ return {}; } }
  function srsSave(v){ try{ localStorage.setItem('adp_srs', JSON.stringify(v)); }catch(e){} }
  function rateBar(){
    if(!/\/labs\//.test(location.pathname)) return;
    var href = 'labs/' + location.pathname.split('/').pop();
    var h1 = document.querySelector('h1');
    var title = h1 ? h1.childNodes[0].textContent.trim() : document.title;
    var css = document.createElement('style');
    css.textContent = [
      '.srs{margin:2.2rem 0 1rem;padding:1rem;border:1px dashed var(--rule,#2b4451);border-radius:12px;',
      ' background:var(--card,#182831)}',
      '.srs .t{font-weight:800;font-size:.92rem;margin:0 0 .2rem;color:var(--accent,#2fa8d8)}',
      '.srs .s{font-size:.82rem;color:var(--soft,var(--ink-soft,#a3b4bd));margin:0 0 .7rem}',
      '.srs .row{display:flex;gap:.5rem;flex-wrap:wrap}',
      '.srs button{flex:1 1 30%;min-height:46px;border:1px solid var(--rule,#2b4451);border-radius:10px;',
      ' background:transparent;color:var(--ink,#e6f0f4);font-family:inherit;font-size:.88rem;font-weight:700;cursor:pointer}',
      '.srs button:active{border-color:var(--accent,#2fa8d8)}',
      '.srs .done{font-size:.86rem;color:var(--good,#5fd6a8);font-weight:700;margin:.6rem 0 0}'
    ].join('');
    document.head.appendChild(css);

    var box = document.createElement('div');
    box.className = 'srs';
    box.innerHTML = '<p class="t">여기까지 보셨다면 — 지금 얼마나 자신 있으신가요?</p>' +
      '<p class="s">답에 따라 다음에 다시 볼 날을 잡아 둡니다. 잊을 때쯤 홈에서 알려 드립니다.</p>' +
      '<div class="row">' +
      '<button data-r="hard">다시 봐야 함</button>' +
      '<button data-r="ok">보통</button>' +
      '<button data-r="easy">자신 있음</button></div><p class="done" style="display:none"></p>';
    var nav = document.querySelector('.labnav.bot');
    if(nav) nav.parentNode.insertBefore(box, nav); else document.body.appendChild(box);

    box.addEventListener('click', function(e){
      var b = e.target.closest('button[data-r]'); if(!b) return;
      var r = b.getAttribute('data-r');
      var all = srsLoad(), rec = all[href] || { n: 0 };
      // 반복할수록 간격을 늘린다(1 → 3 → 7 → 14 → 30일). "다시 봐야 함"은 처음으로 되돌린다.
      rec.n = (r === 'hard') ? 0 : (rec.n || 0) + 1;
      var step = [SRS_DAYS[r], 3, 7, 14, 30][Math.min(rec.n, 4)];
      rec.title = title; rec.last = Date.now(); rec.due = Date.now() + step * 864e5; rec.ease = r;
      all[href] = rec; srsSave(all);
      var msg = box.querySelector('.done');
      msg.textContent = '기록했습니다 — ' + step + '일 뒤에 다시 보여 드리겠습니다.';
      msg.style.display = '';
    });
  }


  // ── 1) -5 이전·홈·다음 이동줄 자동 생성 ────────────────────────────
  // 각 실험실 파일에 링크를 손으로 박으면 실험실을 추가할 때마다 앞뒤 파일을 함께 고쳐야 한다.
  // 공유 목록(labs.js)의 순서를 보고 이 파일이 매번 만들어 준다. 앞이나 뒤가 없으면 그 버튼은 감춘다.
  function chain(){
    if(!/\/labs\//.test(location.pathname)) return;
    var bot = document.querySelector('.labnav.bot');
    if(!bot || !window.ADP_LABS) return;
    var here = 'labs/' + location.pathname.split('/').pop();
    var i = ADP_LABS.map(function(l){ return l.href; }).indexOf(here);
    var prev = i > 0 ? ADP_LABS[i - 1] : null;
    var next = (i >= 0 && i < ADP_LABS.length - 1) ? ADP_LABS[i + 1] : null;
    var html = '';
    html += prev ? '<a href="../' + prev.href + '">← ' + prev.title + '</a>' : '<span class="sp"></span>';
    html += '<a class="ghost" href="../index.html">홈</a>';
    html += next ? '<a href="../' + next.href + '">' + next.title + ' →</a>' : '<span class="sp"></span>';
    bot.innerHTML = html;
  }


  // ── 1) -6 문서형 틀: 상단 고정 바(트랙·지금 편·지금 절) + 좌측 차례 + 읽음 기록 ──
  // PC 폭 1000px 이상에서만 보인다. 그보다 좁으면 기존 모양 그대로(차례·제목줄은 숨김).
  // 바는 새로 만들지 않고 topbar() 가 만든 것을 고쳐 쓴다(바가 두 개 생기지 않게).
  var IN_LAB = /\/labs\//.test(location.pathname);
  var CUR_NO = (location.pathname.match(/\/labs\/(\d{4})-/) || [])[1] || '';
  var IS_TOPICS = /topics\.html$/.test(location.pathname);
  var HUB_URL = IN_LAB ? '../index.html' : 'index.html';
  var TOP_URL = shared() + 'topics.html';                 // 개념 사전은 ADP 쪽 하나만 둔다

  function rd(k){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? null : v; }catch(e){ return null; } }
  function wr(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function arr(k){ var a = rd(k); return Array.isArray(a) ? a : []; }
  function addTo(k, id){ var a = arr(k); if(a.indexOf(id) < 0){ a.push(id); wr(k, a); } }
  function clean(s){ return (s || '').replace(/\s+/g, ' ').trim(); }
  function el(tag, cls, txt){ var e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; }

  // 절 머리글(본문 h2). 번호 칸(.no·.step)이 있으면 번호로 따로 둔다. 숨겨진 것은 뺀다.
  var heads = [];
  function collectHeads(){
    var main = document.querySelector('.wrap'); if(!main) return;
    var hs = main.querySelectorAll('h2'), used = {};
    for(var i = 0; i < hs.length; i++) if(hs[i].id) used[hs[i].id] = 1;
    for(var j = 0; j < hs.length; j++){
      var h = hs[j];
      if(!h.getClientRects().length) continue;
      var no = h.querySelector('.no,.step'), nn = no ? clean(no.textContent) : '';
      var nm = clean(h.textContent);
      if(nn && nm.indexOf(nn) === 0) nm = clean(nm.slice(nn.length));
      if(!nm) continue;
      if(!h.id){ var k = j + 1; while(used['sec-' + k]) k++; h.id = 'sec-' + k; used[h.id] = 1; }
      heads.push({ el:h, no:nn, name:nm });
    }
  }
  function currentIdx(){
    var y = window.innerHeight * 0.33, pick = -1;
    for(var i = 0; i < heads.length; i++){
      if(heads[i].el.getBoundingClientRect().top <= y) pick = i; else break;
    }
    return pick;
  }

  var FRAME_CSS =
    ':root{--al-w:280px;--al-tint:color-mix(in srgb,var(--accent) 10%,transparent);--al-track:color-mix(in srgb,var(--soft) 28%,transparent)}' +
    '.al-brand,.al-doctitle{display:none}' +
    '.topbar .al-tg{display:inline-flex;align-items:center;min-height:44px;min-width:44px;padding:.25rem .7rem;' +
      'border:1px solid var(--rule);border-radius:9px;background:var(--card);color:var(--accent);font-weight:700;' +
      'font-size:.85rem;font-family:inherit;cursor:pointer;white-space:nowrap}' +
    '.topbar .al-tg:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.al-nav{display:block;position:fixed;left:0;bottom:0;top:var(--al-top,52px);width:min(320px,86vw);overflow-y:auto;' +
      'overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:var(--paper);' +
      'border-right:1px solid var(--rule);padding:1rem .8rem 2.5rem .6rem;z-index:48;font-size:.8125rem;line-height:1.45;' +
      'transform:translateX(-102%);visibility:hidden;transition:transform .18s ease,visibility 0s .18s}' +
    '.al-nav.open{transform:none;visibility:visible;transition:transform .18s ease,visibility 0s;box-shadow:6px 0 24px rgba(0,0,0,.28)}' +
    '.al-ov{position:fixed;left:0;right:0;bottom:0;top:var(--al-top,52px);z-index:47;background:rgba(0,0,0,.45);' +
      'opacity:0;visibility:hidden;transition:opacity .18s ease,visibility 0s .18s}' +
    '.al-ov.open{opacity:1;visibility:visible;transition:opacity .18s ease,visibility 0s}' +
    '@media(max-width:999px){.al-nav a.al-it,.al-nav .al-top{padding-top:.55rem;padding-bottom:.55rem}.al-nav a.al-sub{padding-top:.4rem;padding-bottom:.4rem}}' +
    '@media(prefers-reduced-motion:reduce){.al-nav,.al-nav.open,.al-ov,.al-ov.open{transition:none}}' +
    '@media(min-width:1000px){' +
    'body{padding-left:calc(var(--al-w) + 1rem)}' +
    'html.al-tocoff body{padding-left:0}' +
    'html.al-tocoff .al-nav{display:none}' +
    '.al-ov{display:none}' +
    '.al-nav{width:var(--al-w);transform:none;visibility:visible;transition:none;box-shadow:none;z-index:40}' +
    '.topbar.al-nw{flex-wrap:nowrap}' +
    '.topbar .tb-home.al-hide,.topbar .tb-pos.al-hide{display:none}' +
    '.topbar.al-nw .tb-grow{flex:0 0 0}' +
    '.al-brand{display:inline-flex;align-items:center;color:var(--accent);font-weight:800;font-size:1rem;' +
      'text-decoration:none;white-space:nowrap;letter-spacing:-.005em;padding:0 .3rem}' +
    '.al-brand:hover{text-decoration:underline}' +
    '.al-doctitle{display:block;flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
      'color:var(--ink);font-size:.95rem;font-weight:600;padding-left:.9rem;border-left:1px solid var(--rule)}' +
    '.al-doctitle .no{color:var(--soft);font-weight:700;margin-right:.5rem;font-variant-numeric:tabular-nums}' +
    '.al-doctitle .sc{color:var(--soft);font-weight:500}' +
    '.al-doctitle .sc:empty{display:none}' +
    '.al-doctitle .sc b{color:var(--accent);font-weight:700;margin-right:.3rem}' +
    '.wrap h2[id]{scroll-margin-top:calc(var(--al-top,56px) + 14px)}' +
    '.wrap pre{max-width:100%;overflow-x:auto}' +
    '}' +
    '.wrap h2[id]{scroll-margin-top:calc(var(--al-top,56px) + 14px)}' +
    '.search{top:var(--al-top,52px)}' +
    '.al-nav a{color:var(--ink);text-decoration:none}' +
    '.al-nav a:focus-visible{outline:2px solid var(--accent);outline-offset:1px}' +
    '.al-nav .al-top{display:block;margin-top:.6rem;padding:.3rem .5rem .3rem .75rem;font-weight:700;font-size:.875rem;' +
      'border-left:3px solid transparent}' +
    '.al-nav .al-top.cur{border-left-color:var(--accent);background:var(--al-tint)}' +
    '.al-nav .al-top:hover{text-decoration:underline}' +
    '.al-prog{margin:.15rem .5rem .2rem .75rem;color:var(--soft);font-size:.75rem}' +
    '.al-prog .bar{height:3px;background:var(--al-track);border-radius:2px;margin-top:.3rem;overflow:hidden}' +
    '.al-prog .bar i{display:block;height:100%;background:var(--good);width:0}' +
    '.al-nav .al-sh{margin:1.15rem .5rem .25rem .75rem;font-size:.75rem;font-weight:700;color:var(--soft);line-height:1.35}' +
    '.al-nav a.al-it{display:flex;align-items:baseline;gap:.5rem;padding:.3rem .5rem .3rem .75rem;border-left:3px solid transparent;' +
      'border-radius:0 6px 6px 0}' +
    '.al-nav a.al-it:hover{background:var(--al-tint)}' +
    '.al-nav a.al-it .n{flex:0 0 2.3rem;color:var(--soft);font-variant-numeric:tabular-nums;font-weight:600}' +
    '.al-nav a.al-it .t{flex:1 1 auto;min-width:0}' +
    '.al-nav a.al-it .ck{flex:0 0 .9rem;color:var(--good);font-weight:800;text-align:right}' +
    '.al-nav a.al-it.seen .t,.al-nav a.al-it.seen .n{color:var(--accent)}' +
    '.al-nav a.al-it.cur{border-left-color:var(--accent);background:var(--al-tint)}' +
    '.al-nav a.al-it.cur .t{font-weight:700;color:var(--ink)}' +
    '.al-nav a.al-it.cur .n{color:var(--accent);font-weight:800}' +
    '.al-subs{margin:.1rem 0 .35rem 0;padding-left:3.05rem}' +
    '.al-nav a.al-sub{display:block;padding:.2rem .4rem .2rem .6rem;font-size:.75rem;line-height:1.4;color:var(--soft);' +
      'border-left:2px solid var(--rule)}' +
    '.al-nav a.al-sub:hover{color:var(--ink);background:var(--al-tint)}' +
    '.al-nav a.al-sub b{font-weight:700;margin-right:.3rem;font-variant-numeric:tabular-nums}' +
    '.al-nav a.al-sub.on{color:var(--ink);font-weight:700;border-left-color:var(--accent);background:var(--al-tint)}' +
    '.al-nav a.al-sub.on b{color:var(--accent)}';

  /* ───── 좁은 화면(<1000px) 상단 바: 한 줄 ─────
     ☰ · 트랙 이름 · AI 질문 · ⋯. 홈·테마·로그인(공용 위젯의 단추를 옮겨 와 그대로 씀)은 ⋯ 메뉴에 둔다.
     넓은 화면으로 돌아가면 옮긴 단추를 제자리에 되돌린다. */
  var MB_CSS =
    '.mb-more,.mb-menu,.al-posl{display:none}' +
    '.topbar .acct-btn{color:var(--ink);background:var(--card);border:1px solid var(--rule)}' +
    '.al-tg .lb{margin-left:.3rem}' +
    '@media(max-width:999px){' +
    '.topbar.mb{flex-wrap:nowrap;gap:.35rem;padding:.35rem .5rem;min-height:56px}' +
    '.topbar.mb .al-tg{padding:0;justify-content:center;width:44px;min-width:44px;font-size:1.05rem}' +
    '.topbar.mb .al-tg .lb{display:none}' +
    '.topbar.mb .tb-home,.topbar.mb .tb-title,.topbar.mb .tb-pos,.topbar.mb .tb-grow,.topbar.mb .tb-theme,' +
      '.topbar.mb .fb-top,.topbar.mb #barExtra{display:none}' +
    '.topbar.mb .al-brand{display:block;flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
      'font-size:.95rem;padding:0 .25rem;color:var(--accent);font-weight:800;text-decoration:none}' +
    '.topbar.mb #eduToolbar{order:50;margin:0;flex:0 0 auto}' +
    '.topbar.mb .cw-wrap{align-items:center}' +
    '.topbar.mb .cw-sub,.topbar.mb .cw-key{display:none}' +
    '.topbar.mb .cw-fab{min-height:44px;padding:0 .8rem;font-size:.85rem}' +
    '.topbar.mb .mb-more{order:60;display:inline-flex;align-items:center;justify-content:center;width:44px;min-width:44px;' +
      'min-height:44px;padding:0;border:1px solid var(--rule);border-radius:9px;background:var(--card);color:var(--accent);' +
      'font:inherit;font-size:1.25rem;font-weight:800;line-height:1;cursor:pointer}' +
    '.topbar.mb .mb-more[aria-expanded="true"]{background:var(--tint,var(--card));border-color:var(--accent)}' +
    '.mb-more:focus-visible,.mb-menu a:focus-visible,.mb-menu button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.mb-menu.open{display:flex}' +
    '.mb-menu{position:fixed;right:.5rem;top:calc(var(--al-top,56px) + 6px);width:min(300px,calc(100vw - 1rem));' +
      'max-height:calc(100vh - var(--al-top,56px) - 20px);overflow-y:auto;overscroll-behavior:contain;' +
      '-webkit-overflow-scrolling:touch;flex-direction:column;gap:.35rem;padding:.45rem;background:var(--card);color:var(--ink);' +
      'border:1px solid var(--rule);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.35);z-index:49}' +
    '.mb-slot:empty{display:none}' +
    '.mb-menu a.mb-it,.mb-menu .tb-theme,.mb-menu .fb-top,.mb-menu .acct-btn{display:flex;align-items:center;justify-content:flex-start;' +
      'gap:.5rem;width:100%;min-height:44px;padding:.4rem .8rem;border:1px solid var(--rule);border-radius:9px;background:var(--paper);' +
      'color:var(--ink);font:inherit;font-size:.9rem;font-weight:600;text-decoration:none;box-shadow:none;cursor:pointer;' +
      'white-space:normal;text-align:left}' +
    '.mb-menu .tb-theme::before{content:"테마";color:var(--soft);font-weight:500;margin-right:.2rem}' +
    '.al-posl{display:block;margin:0 .5rem .4rem .75rem;color:var(--soft);font-size:.8125rem}' +
    '}';

  function mobileBar(bar, cfg){
    var st = document.createElement('style'); st.textContent = MB_CSS; document.head.appendChild(st);
    bar.classList.add('mb');
    var mqw = window.matchMedia ? window.matchMedia('(min-width:1000px)') : { matches:true };
    var more = el('button', 'mb-more', '⋯'); more.type = 'button';
    more.setAttribute('aria-haspopup', 'true'); more.setAttribute('aria-expanded', 'false');
    more.setAttribute('aria-controls', 'mbMenu'); more.setAttribute('aria-label', '메뉴 열기'); more.title = '홈 · 테마 · 로그인';
    bar.appendChild(more);
    var menu = el('div', 'mb-menu'); menu.id = 'mbMenu'; menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', '메뉴');
    for(var i = 0; i < cfg.links.length; i++){
      if(!cfg.links[i]) continue;
      var la = el('a', 'mb-it', cfg.links[i][0]); la.href = cfg.links[i][1]; menu.appendChild(la);
    }
    var slots = { fb:el('div', 'mb-slot'), th:el('div', 'mb-slot'), lg:el('div', 'mb-slot') };
    menu.appendChild(slots.fb); menu.appendChild(slots.th); menu.appendChild(slots.lg);
    document.body.appendChild(menu);
    if(cfg.posText && cfg.nav) cfg.nav.insertBefore(el('div', 'al-posl', cfg.posText), cfg.nav.firstChild);

    var moved = [], isOpen = false;
    var PICK = [['th', '.tb-theme'], ['fb', '.fb-top'], ['lg', '#eduToolbar .acct-btn']];
    function sync(){
      if(mqw.matches){                                   // 넓은 화면: 제자리로
        while(moved.length){ var m = moved.pop(); if(m.ph.parentNode){ m.ph.parentNode.insertBefore(m.e, m.ph); m.ph.parentNode.removeChild(m.ph); } }
        return;
      }
      for(var k = 0; k < PICK.length; k++){
        var e = bar.querySelector(PICK[k][1]);
        if(!e) continue;
        var ph = document.createComment('mb'); e.parentNode.insertBefore(ph, e);
        moved.push({ e:e, ph:ph }); slots[PICK[k][0]].appendChild(e);
      }
    }
    function openMenu(){
      if(isOpen || mqw.matches) return;
      cfg.closeNav(false);
      isOpen = true; menu.classList.add('open'); more.setAttribute('aria-expanded', 'true');
    }
    function closeMenu(toBtn){
      if(!isOpen) return;
      isOpen = false; menu.classList.remove('open'); more.setAttribute('aria-expanded', 'false');
      if(toBtn) more.focus({ preventScroll:true });
    }
    more.addEventListener('click', function(){ if(isOpen) closeMenu(true); else openMenu(); });
    cfg.tg.addEventListener('click', function(){ closeMenu(false); });
    document.addEventListener('pointerdown', function(e){
      if(isOpen && !menu.contains(e.target) && !more.contains(e.target)) closeMenu(false);
    }, true);
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && isOpen){ e.preventDefault(); closeMenu(true); } });
    // 로그인 단추: 공용 위젯이 제 일(작은 창 띄우기)을 먼저 하고, 그다음 메뉴를 닫는다(창이 메뉴에 가리지 않게)
    menu.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('.acct-btn')) closeMenu(false); });
    var onChange = function(){ closeMenu(false); sync(); };
    if(mqw.addEventListener) mqw.addEventListener('change', onChange); else if(mqw.addListener) mqw.addListener(onChange);
    if(window.MutationObserver) new MutationObserver(function(){ if(!mqw.matches) sync(); }).observe(bar, { childList:true, subtree:true });
    sync();
  }

  /* 문서 페이지 안전망: 긴 낱말·표·수식이 좁은 화면(모바일)에서 페이지 폭을 밀어 내지 않게 한다.
     레이아웃 폭이 늘면 고정 상단바도 따라 늘어나므로, 본문이 안 밀리는 것이 상단바 수리의 근본이다. */
  var SAFETY_CSS =
    'code,kbd,samp{overflow-wrap:anywhere}' +
    'pre{max-width:100%;overflow-x:auto}' +
    'math[display="block"]{display:block math;max-width:100%;overflow-x:auto;overflow-y:hidden}' +
    'body{overflow-wrap:break-word}' +
    /* 표 칸은 한글을 낱말 단위로만 접는다 — 기본(글자 단위)이면 다른 열에 밀린 칸이 한 줄에 한 글자씩 세로로 쌓인다(2026-12-09). 칸 최소 폭 6em — 열이 많으면 좁은 화면에서 찌그러지지 않고 표 상자가 가로로 굴러간다 */
    'th,td{word-break:keep-all;min-width:6em}' +
    '.tblw,.ovx{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '.tblw{margin:.6rem 0}.tblw>table{margin:0}' +
    'img,svg,canvas,video{max-width:100%}' +
    '.hs-r{box-shadow:inset -12px 0 10px -10px rgba(0,0,0,.45)}' +
    '.hs-l{box-shadow:inset 12px 0 10px -10px rgba(0,0,0,.45)}' +
    '.hs-l.hs-r{box-shadow:inset -12px 0 10px -10px rgba(0,0,0,.45),inset 12px 0 10px -10px rgba(0,0,0,.45)}';
  function wrapTables(){
    var ts = document.querySelectorAll('table');
    for(var i = 0; i < ts.length; i++){
      var t = ts[i], p = t.parentNode;
      if(!p || p.classList.contains('tblw') || p.closest('.tblw,.tbwrap,.qna,.qna-ov')) continue;
      if(t.offsetWidth <= p.clientWidth + 2) continue;           // 폭 안에 들어오는 표는 그대로 둔다
      var cs = getComputedStyle(p).overflowX;
      if(cs === 'auto' || cs === 'scroll') continue;
      var w = document.createElement('div'); w.className = 'tblw';
      p.insertBefore(w, t); w.appendChild(t);
    }
  }

  /* 그래도 폭을 넘는 블록(긴 인라인 수식 등)은 그 블록만 가로로 밀어 보게 한다 — 가장 안쪽 것만. 쪽 전체가 밀리지 않게. */
  var MATHNS = 'http://www.w3.org/1998/Math/MathML';
  function fixOverflow(){
    wrapTables();
    var all = document.body.querySelectorAll('p,li,dt,dd,div,blockquote,figure,figcaption,h1,h2,h3,h4,summary,span,label');
    var hits = [], i, e, p;
    for(i = 0; i < all.length; i++){
      e = all[i];
      if(e.namespaceURI === MATHNS || e.classList.contains('ovx') || e.closest('.topbar,.al-nav,.mb-menu,.qna-ov,.cw-wrap,.acct-bar')) continue;
      if(e.clientWidth < 2 || e.scrollWidth <= e.clientWidth + 2) continue;
      var cs = getComputedStyle(e);
      if(cs.overflowX !== 'visible' || cs.position === 'fixed') continue;
      var inScroll = false;
      for(p = e.parentElement; p && p !== document.body; p = p.parentElement){
        var ox = getComputedStyle(p).overflowX;
        if(ox === 'auto' || ox === 'scroll' || ox === 'hidden'){ inScroll = true; break; }
      }
      if(!inScroll) hits.push(e);
    }
    for(i = 0; i < hits.length; i++){
      var deepest = true;
      for(var j = 0; j < hits.length; j++) if(i !== j && hits[i].contains(hits[j])){ deepest = false; break; }
      if(deepest) hits[i].classList.add('ovx');
    }
    markScrollers();
  }
  /* 옆으로 밀어 볼 수 있는 상자(넓은 수식·표)에는 가려진 쪽 가장자리에 그림자를 띄워 '더 있다'를 알린다. */
  function hsUpdate(e){
    var more = e.scrollWidth > e.clientWidth + 2;
    e.classList.toggle('hs-r', more && e.scrollLeft + e.clientWidth < e.scrollWidth - 2);
    e.classList.toggle('hs-l', more && e.scrollLeft > 2);
  }
  function markScrollers(){
    var els = document.querySelectorAll('math[display="block"],.ovx,.tblw,.tbwrap,.eq,pre');
    for(var i = 0; i < els.length; i++){
      var e = els[i];
      if(!e._hs){ e._hs = 1; e.addEventListener('scroll', function(){ hsUpdate(this); }, {passive:true}); }
      hsUpdate(e);
    }
  }
  function startOverflowGuard(){
    var t = null;
    function go(){ clearTimeout(t); t = setTimeout(fixOverflow, 250); }
    window.addEventListener('resize', go); window.addEventListener('orientationchange', go);
    window.addEventListener('load', function(){ go(); setTimeout(fixOverflow, 1500); });
    if(document.readyState === 'complete') go();
  }

  var dtSec = null, dt0 = null, dtBase = '';
  function buildNav(LABS){
    var bar = document.querySelector('.topbar');
    if(!bar || !LABS || !LABS.length) return;
    var st = document.createElement('style'); st.textContent = FRAME_CSS + SAFETY_CSS; document.head.appendChild(st);
    startOverflowGuard();

    var cur = null, i;
    for(i = 0; i < LABS.length; i++) if(LABS[i].no === CUR_NO) cur = LABS[i];
    var pageName = cur ? cur.title : (IS_TOPICS ? '개념 사전' : '트랙 홈');

    // 상단 바: 트랙 이름 + 지금 편 › 지금 절 (기존 바를 고쳐 쓴다)
    bar.classList.add('al-nw');
    var home = bar.querySelector('.tb-home'), pos = bar.querySelector('.tb-pos');
    if(home) home.classList.add('al-hide');
    if(pos) pos.classList.add('al-hide');
    var brand = el('a', 'al-brand', TRACK_NAME); brand.href = HUB_URL;
    var dt = el('span', 'al-doctitle');
    if(cur) dt.appendChild(el('span', 'no', cur.no));
    dt.appendChild(document.createTextNode(pageName));
    dt.title = (cur ? cur.no + ' ' : '') + pageName; dtBase = dt.title;
    dtSec = el('span', 'sc'); dt.appendChild(dtSec); dt0 = dt;
    bar.insertBefore(dt, bar.firstChild); bar.insertBefore(brand, dt);

    // 좌측 차례: 진도 → 트랙 홈 → 개념 사전 → 파트별 편 목록
    var nav = el('nav', 'al-nav'); nav.id = 'alNav'; nav.setAttribute('aria-label', TK.navLabel);
    var ov = el('div', 'al-ov'); ov.setAttribute('aria-hidden', 'true');
    var mq = window.matchMedia ? window.matchMedia('(min-width:1000px)') : { matches:true };
    var tg = el('button', 'al-tg'); tg.type = 'button';
    tg.appendChild(el('span', '', '☰')); tg.appendChild(el('span', 'lb', '차례'));
    tg.setAttribute('aria-controls', 'alNav'); tg.title = '차례 열고 닫기';
    bar.insertBefore(tg, bar.firstChild);
    var isOpen = false, lockY = 0;
    function wide(){ return mq.matches; }
    function collapsed(){ return rd('adp_toc_collapsed') === true; }
    function syncAria(){
      var on = wide() ? !collapsed() : isOpen;
      tg.setAttribute('aria-expanded', on ? 'true' : 'false');
      tg.setAttribute('aria-label', on ? '차례 닫기' : '차례 열기');
    }
    function setLock(on){
      var b = document.body;
      if(on){
        lockY = window.pageYOffset;
        b.style.position = 'fixed'; b.style.top = (-lockY) + 'px'; b.style.left = '0'; b.style.right = '0';
      }else{
        b.style.position = ''; b.style.top = ''; b.style.left = ''; b.style.right = '';
        window.scrollTo(0, lockY);
      }
    }
    function openNav(){
      if(isOpen || wide()) return;
      isOpen = true; setLock(true);
      nav.classList.add('open'); ov.classList.add('open'); syncAria();
      var f = nav.querySelector('a'); if(f) f.focus({ preventScroll:true });
    }
    function closeNav(toBtn){
      if(!isOpen) return;
      isOpen = false; nav.classList.remove('open'); ov.classList.remove('open'); setLock(false); syncAria();
      if(toBtn) tg.focus({ preventScroll:true });
    }
    if(wide() && collapsed()) document.documentElement.classList.add('al-tocoff');
    tg.addEventListener('click', function(){
      if(wide()){
        var off = !document.documentElement.classList.contains('al-tocoff');
        document.documentElement.classList.toggle('al-tocoff', off);
        wr('adp_toc_collapsed', off); syncAria();
      }else if(isOpen) closeNav(true); else openNav();
    });
    ov.addEventListener('click', function(){ closeNav(true); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && isOpen){ e.preventDefault(); closeNav(true); } });
    nav.addEventListener('click', function(e){ if(isOpen && e.target.closest && e.target.closest('a')) closeNav(true); });
    var onMq = function(){ if(isOpen) closeNav(false); syncAria(); };
    if(mq.addEventListener) mq.addEventListener('change', onMq); else if(mq.addListener) mq.addListener(onMq);
    syncAria();
    var prog = el('div', 'al-prog'), ptxt = el('div', ''), pbar = el('div', 'bar'), pfill = el('i');
    pbar.appendChild(pfill); prog.appendChild(ptxt); prog.appendChild(pbar);
    nav.appendChild(prog);
    var isHub = !cur && !IS_TOPICS;
    var top1 = el('a', 'al-top' + (isHub ? ' cur' : ''), '트랙 홈'); top1.href = HUB_URL;
    nav.appendChild(top1);
    if(TK.topics){ var top2 = el('a', 'al-top' + (IS_TOPICS ? ' cur' : ''), '개념 사전'); top2.href = TOP_URL; nav.appendChild(top2); }
    var items = {}, lastPart = null;
    for(var j = 0; j < LABS.length; j++){
      var L = LABS[j];
      if(L.part !== lastPart){ nav.appendChild(el('div', 'al-sh', L.part)); lastPart = L.part; }
      var a = el('a', 'al-it'); a.href = (IN_LAB ? '../' : '') + L.href;
      a.appendChild(el('span', 'n', L.no)); a.appendChild(el('span', 't', L.title)); a.appendChild(el('span', 'ck', ''));
      if(L.no === CUR_NO){ a.className += ' cur'; a.setAttribute('aria-current', 'page'); }
      nav.appendChild(a); items[L.no] = a;
    }
    // 지금 페이지 바로 아래에 절 목록을 펼친다
    var subs = [];
    if(heads.length){
      var box = el('div', 'al-subs'), anchor = cur ? items[cur.no] : (IS_TOPICS ? top2 : top1);
      for(var h = 0; h < heads.length; h++){
        var sa = el('a', 'al-sub'); sa.href = '#' + heads[h].el.id;
        if(heads[h].no) sa.appendChild(el('b', '', heads[h].no));
        sa.appendChild(document.createTextNode(heads[h].name));
        sa.title = (heads[h].no ? heads[h].no + ' ' : '') + heads[h].name;
        (function(n, link){
          link.addEventListener('click', function(ev){
            ev.preventDefault();
            closeNav(true);
            heads[n].el.scrollIntoView({ behavior:'smooth', block:'start' });
            try{ history.replaceState(null, '', '#' + heads[n].el.id); }catch(e){}
          });
        })(h, sa);
        box.appendChild(sa); subs.push(sa);
      }
      if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }
    document.body.appendChild(ov); document.body.appendChild(nav);

    // 스크롤 따라 현재 절 강조 · 바의 절 이름 · 가려진 차례 항목은 차례만 스크롤
    var lastIdx = -2, ticking = false;
    function follow(){
      ticking = false;
      var idx = currentIdx();
      if(idx === lastIdx) return;
      lastIdx = idx;
      for(var k = 0; k < subs.length; k++){
        if(k === idx){ subs[k].classList.add('on'); subs[k].setAttribute('aria-current', 'location'); }
        else { subs[k].classList.remove('on'); subs[k].removeAttribute('aria-current'); }
      }
      dtSec.textContent = '';
      if(idx >= 0){
        dtSec.appendChild(document.createTextNode(' › '));
        if(heads[idx].no) dtSec.appendChild(el('b', '', heads[idx].no));
        dtSec.appendChild(document.createTextNode(heads[idx].name));
      }
      dt0.title = dtBase + (idx >= 0 ? ' › ' + (heads[idx].no ? heads[idx].no + ' ' : '') + heads[idx].name : '');
      if(idx >= 0 && subs[idx]){
        var nr = nav.getBoundingClientRect(), ar = subs[idx].getBoundingClientRect();
        if(ar.top < nr.top + 8 || ar.bottom > nr.bottom - 8)
          nav.scrollTop += (ar.top - nr.top) - nav.clientHeight / 2;
      }
    }
    window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(follow); } }, { passive:true });
    window.addEventListener('resize', follow);
    follow();

    function refresh(){
      var seen = arr(TK.seenKey), done = arr(TK.doneKey), rec = arr('adp_recent'), nd = 0, hrefNo = {};
      for(var q = 0; q < LABS.length; q++) hrefNo[LABS[q].href] = LABS[q].no;
      var recNo = {};                                   // 기존 최근 본 기록(adp_recent)도 '연 적 있음'으로 친다
      for(var r = 0; r < rec.length; r++){ var rn = rec[r] && rec[r].href && hrefNo[rec[r].href]; if(rn) recNo[rn] = 1; }   // 번호가 아니라 이 트랙 목록의 주소로 대조(트랙끼리 0001 이 겹쳐도 섞이지 않게)
      for(var id in items){
        var isDone = done.indexOf(id) >= 0, isSeen = isDone || seen.indexOf(id) >= 0 || !!recNo[id];
        if(isDone) nd++;
        var a2 = items[id];
        a2.className = 'al-it' + (isSeen ? ' seen' : '') + (id === CUR_NO ? ' cur' : '');
        a2.lastChild.textContent = isDone ? '✓' : '';
        a2.title = isDone ? '끝까지 읽음' : (isSeen ? '연 적 있음' : '');
      }
      ptxt.textContent = LABS.length + '편 중 ' + nd + '편 읽음';
      pfill.style.width = (100 * nd / LABS.length) + '%';
    }
    if(cur){
      addTo(TK.seenKey, cur.no);
      var check = function(){
        if(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 200){
          if(arr(TK.doneKey).indexOf(cur.no) < 0){ addTo(TK.doneKey, cur.no); refresh(); }
        }
      };
      window.addEventListener('scroll', check, { passive:true });
      setTimeout(check, 600);
    }
    refresh();
    window.addEventListener('storage', refresh);

    // 상단 바 높이만큼 차례를 내리고, 지금 편을 차례 가운데로
    var barH = function(){ document.documentElement.style.setProperty('--al-top', bar.offsetHeight + 'px'); };
    barH();
    if(window.ResizeObserver) new ResizeObserver(barH).observe(bar);
    window.addEventListener('resize', barH);
    // 좁은 화면: 한 줄 바 + ⋯ 메뉴
    mobileBar(bar, { tg:tg, nav:nav, closeNav:closeNav, posText:(pos && pos.textContent || '').trim(), links:[
      isHub ? null : ['트랙 홈', HUB_URL],
      ['EduViz 홈', IN_LAB ? '../../home.html' : '../home.html']
    ] });
    var c = nav.querySelector('a.cur.al-it');
    if(c) nav.scrollTop = Math.max(0, c.offsetTop - nav.clientHeight / 2);
  }

  // ── 2) 온라인일 때만 공용 위젯 로드 ──────────────────────────────────
  function load(list, done){
    var i = 0;
    (function next(){
      if(i >= list.length){ if(done) done(); return; }
      var s = document.createElement('script');
      s.src = BASE + list[i++];
      s.onload = next;
      s.onerror = next;          // 한 개가 실패해도 페이지는 그대로 동작
      document.head.appendChild(s);
    })();
  }

  function start(){
    plant();
    if(TK.widgetColors) widgetColors();
    if(TK.ctxSection) ctxSectionInit();
    topbar();                                            // 버튼들이 들어앉을 자리를 먼저 만든다
    var up = /\/labs\//.test(location.pathname) ? '../' : './';   // 지금 트랙 폴더(실험실 목록)
    var sh = shared();                                   // 공용 자원 폴더
    var labs = document.createElement('script');         // 실험실 목록(이동줄 생성용, 허브와 공유)
    labs.src = up + 'labs.js';
    labs.onload = labs.onerror = function(){ chain(); try{ collectHeads(); buildNav(window.ADP_LABS);
      if(location.hash.length > 1){ var tg = document.getElementById(decodeURIComponent(location.hash.slice(1))); if(tg) tg.scrollIntoView(); } }catch(e){} };
    document.head.appendChild(labs);
    var idx = document.createElement('script');          // 설명 주제 목차(버튼 글자·개념 사전용)
    idx.src = sh + 'topics/index.js';
    document.head.appendChild(idx);
    var drill = document.createElement('script');        // 훈련 장치(새 문제 뽑기·백지 훈련)
    drill.src = sh + 'drill.js';
    var qna = document.createElement('script');          // 장면별 Q&A 팝업(오프라인에서도 동작)
    qna.src = sh + 'qna.js';
    idx.onload = idx.onerror = function(){ document.head.appendChild(qna); document.head.appendChild(drill); };
    if(/\/labs\//.test(location.pathname)) load(['feedback.js']);   // 절마다 의견 남기기(실험실만, 오프라인에서도 동작)
    remember();                                          // 최근 본 실험실 기록(허브에서 다시 찾아가기 쉽게)
    rateBar();                                           // 학습 기록 줄(간격 반복)
    window.addEventListener('eduviz-prefs', thPull);     // 계정 기록이 도착하면 테마를 맞춘다
    setTimeout(thPull, 2500); setTimeout(thPull, 6000);   // 로그인·복원이 늦어도 한 번 더 확인
    if(location.search.indexOf('uicheck') >= 0){          // 겹침 자동 검사 모드(개발용)
      var u = document.createElement('script');
      u.src = sh + 'uicheck.js';
      document.head.appendChild(u);
    }
    if(navigator.onLine === false) return;               // 오프라인: 질문 버튼 없이 학습만
    load(['chat-config.js', 'account.js', 'chat.js']);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  // 오프라인으로 열었다가 인터넷이 붙으면 그때 한 번 더 시도한다.
  window.addEventListener('online', function(){
    if(!document.querySelector('.cw-wrap')) load(['chat-config.js', 'account.js', 'chat.js']);
  }, { once:true });
})();
