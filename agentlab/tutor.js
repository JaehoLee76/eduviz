/* Manufacturing Agent Lab — AI 질문 + 구글 로그인 연결기
   ADP 실험실과 같은 공용 위젯(js/chat-config.js · account.js · chat.js)을 불러와
   상단바 안에 [로그인][🤖 AI 질문] 버튼을 넣는다.
   튜터가 읽는 맥락 = 숨은 요소(sceneTitle·crumb·conceptExtra). conceptExtra 에는
   지금 화면에 보이는 절의 본문을 넣고, 스크롤할 때마다 갈아 끼운다(질문이 그 절 기준이 되도록). */
(function(){
  var inLab = /\/labs\//.test(location.pathname);
  var BASE = inLab ? '../../js/' : '../js/';

  function hidden(id){
    var e = document.getElementById(id);
    if(e) return e;
    e = document.createElement('span');
    e.id = id;
    e.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
    document.body.appendChild(e);
    return e;
  }
  function clean(s){ return (s || '').replace(/\s+/g, ' ').trim(); }

  /* 절 머리글(본문 h2) 목록. id 가 없으면 sec-1… 을 붙인다(있으면 그대로). */
  var heads = [];
  function collectHeads(){
    var main = document.querySelector('main') || document.querySelector('.wrap');
    if(!main) return;
    var hs = main.querySelectorAll('h2'), used = {};
    for(var i = 0; i < hs.length; i++) if(hs[i].id) used[hs[i].id] = 1;
    for(var j = 0; j < hs.length; j++){
      var h = hs[j], no = h.querySelector('.no');
      if(!h.id){ var k = j + 1; while(used['sec-' + k]) k++; h.id = 'sec-' + k; used[h.id] = 1; }
      var nm = clean(h.textContent), nn = no ? clean(no.textContent) : '';
      if(nn && nm.indexOf(nn) === 0) nm = clean(nm.slice(nn.length));
      heads.push({ el:h, no:nn, name:nm });
    }
  }
  // 화면 위쪽 1/3 지점을 지난 마지막 머리글(없으면 -1)
  function currentIdx(){
    var y = window.innerHeight * 0.33, pick = -1;
    for(var i = 0; i < heads.length; i++){
      if(heads[i].el.getBoundingClientRect().top <= y) pick = i; else break;
    }
    return pick;
  }
  // 그 절의 머리글부터 다음 머리글 직전까지의 글
  function sectionText(idx){
    var main = document.querySelector('main') || document.querySelector('.wrap') || document.body;
    try{
      var r = document.createRange();
      if(idx >= 0){ r.setStartBefore(heads[idx].el); } else { r.selectNodeContents(main); r.collapse(true); }
      if(idx + 1 < heads.length) r.setEndBefore(heads[idx + 1].el);
      else r.setEndAfter(main.lastChild || main);
      return clean(r.toString());
    }catch(e){ return clean(main.innerText || main.textContent); }
  }
  function plant(){
    var h1 = document.querySelector('h1');
    var title = clean(h1 ? h1.textContent : document.title);
    var idx = currentIdx();
    var head = idx >= 0 ? heads[idx] : null;
    hidden('sceneTitle').textContent = title;
    hidden('crumb').textContent = 'Manufacturing Agent Lab · ' + title + (head ? ' · ' + (head.no ? head.no + ' ' : '') + head.name : '');
    hidden('conceptExtra').textContent = heads.length ? sectionText(idx) : clean((document.querySelector('main') || document.body).innerText);
  }

  function style(){
    var s = document.createElement('style');
    s.textContent =
      // 공용 위젯이 쓰는 색 이름을 이 트랙의 색에 잇는다(라이트·다크 모두 따라감)
      ':root{--text-1:var(--ink);--text-2:var(--ink);--text-3:var(--soft);--border:var(--rule);' +
      '--panel-bg:var(--card);--accent-light:var(--accent2);--accent-soft:var(--tint)}' +
      '.topbar .acct-btn{background:var(--card);border:1px solid var(--rule)}' +
      '.topbar .acct-bar,.topbar .cw-wrap{position:static!important;margin:0!important}' +
      'main h2[id],.wrap h2[id]{scroll-margin-top:calc(var(--al-top,56px) + 14px)}';
    document.head.appendChild(s);
  }

  function load(list){
    var i = 0;
    (function next(){
      if(i >= list.length) return;
      var s = document.createElement('script');
      s.src = BASE + list[i++];
      s.onload = next;
      s.onerror = next;          // 하나가 실패해도 페이지는 그대로 동작
      document.head.appendChild(s);
    })();
  }


  /* ───── 문서형 틀: 상단 고정 바 + 좌측 차례 + 읽음 기록 (PC 폭 1000px 이상에서만 보인다) ───── */
  var LABS_URL = inLab ? '../labs.js' : 'labs.js';
  var HUB_URL = inLab ? '../index.html' : 'index.html';
  var curId = (location.pathname.match(/\/labs\/(\d{4})-/) || [])[1] || '';

  function rd(k){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? null : v; }catch(e){ return null; } }
  function wr(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function addTo(k, id){
    var a = rd(k); if(!Array.isArray(a)) a = [];
    if(a.indexOf(id) < 0){ a.push(id); wr(k, a); }
  }
  function arr(k){ var a = rd(k); return Array.isArray(a) ? a : []; }

  var FRAME_CSS =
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
    ':root{--al-w:280px}' +
    'body{padding-left:var(--al-w)}' +
    'html.al-tocoff body{padding-left:0}' +
    'html.al-tocoff .al-nav{display:none}' +
    '.al-ov{display:none}' +
    '.al-nav{width:var(--al-w);transform:none;visibility:visible;transition:none;box-shadow:none;z-index:40}' +
    '.topbar{flex-wrap:nowrap;gap:.9rem;padding:.4rem 1rem;z-index:50}' +
    '.topbar .tb-home.al-hide,.topbar .tb-title.al-hide{display:none}' +
    '.topbar .tb-grow{flex:0 0 0}' +
    '.al-brand{display:inline-flex;align-items:center;color:var(--accent);font-weight:800;font-size:1rem;' +
      'text-decoration:none;white-space:nowrap;letter-spacing:-.005em}' +
    '.al-brand:hover{text-decoration:underline}' +
    '.al-doctitle{display:block;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
      'color:var(--ink);font-size:.95rem;font-weight:600;padding-left:.9rem;border-left:1px solid var(--rule)}' +
    '.al-doctitle .no{color:var(--soft);font-weight:700;margin-right:.5rem;font-variant-numeric:tabular-nums}' +
    '}' +
    '.al-nav a{color:var(--ink);text-decoration:none}' +
    '.al-nav a:focus-visible{outline:2px solid var(--accent);outline-offset:1px}' +
    '.al-nav .al-top{display:block;margin-top:.9rem;padding:.3rem .5rem .3rem .75rem;font-weight:700;font-size:.875rem;color:var(--ink);' +
      'border-left:3px solid transparent}' +
    '.al-nav .al-top.cur{border-left-color:var(--accent);background:var(--tint)}' +
    '.al-nav .al-top:hover{text-decoration:underline}' +
    '.al-prog{margin:.15rem .5rem .2rem .75rem;color:var(--soft);font-size:.75rem}' +
    '.al-prog .bar{height:3px;background:var(--track);border-radius:2px;margin-top:.3rem;overflow:hidden}' +
    '.al-prog .bar i{display:block;height:100%;background:var(--good);width:0}' +
    '.al-nav .al-sh{margin:1.15rem .5rem .25rem .75rem;font-size:.75rem;font-weight:700;color:var(--soft);line-height:1.35}' +
    '.al-nav a.al-it{display:flex;align-items:baseline;gap:.5rem;padding:.3rem .5rem .3rem .75rem;border-left:3px solid transparent;' +
      'border-radius:0 6px 6px 0}' +
    '.al-nav a.al-it:hover{background:var(--tint)}' +
    '.al-nav a.al-it .n{flex:0 0 2.3rem;color:var(--soft);font-variant-numeric:tabular-nums;font-weight:600}' +
    '.al-nav a.al-it .t{flex:1 1 auto;min-width:0}' +
    '.al-nav a.al-it .ck{flex:0 0 .9rem;color:var(--good);font-weight:800;text-align:right}' +
    '.al-nav a.al-it.seen .t,.al-nav a.al-it.seen .n{color:var(--accent)}' +
    '.al-nav a.al-it.cur{border-left-color:var(--accent);background:var(--tint)}' +
    '.al-nav a.al-it.cur .t{font-weight:700;color:var(--ink)}' +
    '.al-nav a.al-it.cur .n{color:var(--accent);font-weight:800}' +
    '.al-doctitle .sc{color:var(--soft);font-weight:500}' +
    '.al-doctitle .sc b{color:var(--accent);font-weight:700;margin-right:.3rem}' +
    '.al-subs{margin:.1rem 0 .35rem 0;padding-left:3.05rem}' +
    '.al-nav a.al-sub{display:block;padding:.2rem .4rem .2rem .6rem;font-size:.75rem;line-height:1.4;color:var(--soft);' +
      'border-left:2px solid var(--rule)}' +
    '.al-nav a.al-sub:hover{color:var(--ink);background:var(--tint)}' +
    '.al-nav a.al-sub b{font-weight:700;margin-right:.3rem;font-variant-numeric:tabular-nums}' +
    '.al-nav a.al-sub.on{color:var(--ink);font-weight:700;border-left-color:var(--accent);background:var(--tint)}' +
    '.al-nav a.al-sub.on b{color:var(--accent)}' +
    '@media(min-width:1000px){main.wrap [class^="two"]>*,main.wrap .cols3>*{min-width:0}' +
    'main.wrap pre{max-width:100%;overflow-x:auto}}';

  function el(tag, cls, txt){
    var e = document.createElement(tag);
    if(cls) e.className = cls;
    if(txt != null) e.textContent = txt;
    return e;
  }

  /* ───── 좁은 화면(<1000px) 상단 바: 한 줄 ─────
     ☰ · 트랙 이름 · AI 질문 · ⋯. 홈·테마·로그인(공용 위젯의 단추를 옮겨 와 그대로 씀)은 ⋯ 메뉴에 둔다.
     넓은 화면으로 돌아가면 옮긴 단추를 제자리에 되돌린다. */
  var MB_CSS =
    '.mb-more,.mb-menu,.al-posl{display:none}' +
    '.al-tg .lb{margin-left:.3rem}' +
    '.al-brand .sh{display:none}' +
    '@media(max-width:999px){' +
    '.topbar.mb{flex-wrap:nowrap;gap:.35rem;padding:.35rem .5rem;min-height:56px}' +
    '.topbar.mb .al-tg{padding:0;justify-content:center;width:44px;min-width:44px;font-size:1.05rem}' +
    '.topbar.mb .al-tg .lb{display:none}' +
    '.topbar.mb .tb-home,.topbar.mb .tb-title,.topbar.mb .tb-pos,.topbar.mb .tb-grow,.topbar.mb .tb-theme,' +
      '.topbar.mb .fb-top,.topbar.mb #barExtra{display:none}' +
    '.topbar.mb .al-brand{display:block;flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
      'font-size:.95rem;padding:0 .25rem;color:var(--accent);font-weight:800;text-decoration:none}' +
    '.topbar.mb .al-brand .full{display:none}.topbar.mb .al-brand .sh{display:inline}' +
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

  var dtSec = null, dtBase = '';
  function buildNav(LABS){
    var bar = document.querySelector('.topbar');
    if(!bar || !LABS || !LABS.length) return;
    var st = document.createElement('style'); st.textContent = FRAME_CSS; document.head.appendChild(st);

    // 상단 바: 트랙 이름 + 지금 편 (바는 새로 만들지 않고 기존 것을 고쳐 쓴다)
    var cur = null;
    for(var i = 0; i < LABS.length; i++) if(LABS[i].id === curId) cur = LABS[i];
    if(cur || !inLab){
      var home = bar.querySelector('.tb-home'), ttl = bar.querySelector('.tb-title');
      var brand = el('a', 'al-brand'); brand.href = HUB_URL;
      brand.appendChild(el('span', 'full', 'Manufacturing Agent Lab')); brand.appendChild(el('span', 'sh', 'Agent Lab'));
      var dt = el('span', 'al-doctitle');
      if(cur){ dt.appendChild(el('span', 'no', cur.id)); dt.appendChild(document.createTextNode(cur.title)); dt.title = cur.id + ' ' + cur.title; }
      else dt.appendChild(document.createTextNode('들어가며'));
      dtSec = el('span', 'sc'); dt.appendChild(dtSec); dtBase = dt.title || '';
      if(home && cur) home.classList.add('al-hide');
      if(ttl) ttl.classList.add('al-hide');
      bar.insertBefore(dt, bar.firstChild); bar.insertBefore(brand, dt);
    }

    // 좌측 차례 (PC: 고정 펼침, 좁은 화면: 왼쪽에서 나오는 서랍)
    var nav = el('nav', 'al-nav'); nav.id = 'alNav'; nav.setAttribute('aria-label', '실험실 차례');
    var ov = el('div', 'al-ov'); ov.setAttribute('aria-hidden', 'true');
    var mq = window.matchMedia ? window.matchMedia('(min-width:1000px)') : { matches:true };
    var tg = el('button', 'al-tg'); tg.type = 'button';
    tg.appendChild(el('span', '', '☰')); tg.appendChild(el('span', 'lb', '차례'));
    tg.setAttribute('aria-controls', 'alNav'); tg.title = '차례 열고 닫기';
    bar.insertBefore(tg, bar.firstChild);
    var isOpen = false, lockY = 0;
    function wide(){ return mq.matches; }
    function collapsed(){ return rd('agentlab_toc_collapsed') === true; }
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
        wr('agentlab_toc_collapsed', off); syncAria();
      }else if(isOpen) closeNav(true); else openNav();
    });
    ov.addEventListener('click', function(){ closeNav(true); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && isOpen){ e.preventDefault(); closeNav(true); } });
    nav.addEventListener('click', function(e){ if(isOpen && e.target.closest && e.target.closest('a')) closeNav(true); });
    var onMq = function(){ if(isOpen) closeNav(false); syncAria(); };
    if(mq.addEventListener) mq.addEventListener('change', onMq); else if(mq.addListener) mq.addListener(onMq);
    syncAria();
    var top = el('a', 'al-top' + (cur ? '' : ' cur'), '들어가며'); top.href = HUB_URL;
    var prog = el('div', 'al-prog'); var ptxt = el('div', ''); var pbar = el('div', 'bar'); var pfill = el('i');
    pbar.appendChild(pfill); prog.appendChild(ptxt); prog.appendChild(pbar);
    nav.appendChild(prog); nav.appendChild(top);
    var items = {}, lastStage = null;
    for(var j = 0; j < LABS.length; j++){
      var L = LABS[j];
      if(L.stage !== lastStage){ nav.appendChild(el('div', 'al-sh', L.stage)); lastStage = L.stage; }
      var a = el('a', 'al-it'); a.href = (inLab ? '' : 'labs/') + L.file;
      a.appendChild(el('span', 'n', L.id)); a.appendChild(el('span', 't', L.title)); a.appendChild(el('span', 'ck', ''));
      if(L.id === curId){ a.className += ' cur'; a.setAttribute('aria-current', 'page'); }
      nav.appendChild(a); items[L.id] = a;
    }
    // 지금 편(또는 들어가며) 바로 아래에 절 목록을 펼친다
    var subs = [];
    if(heads.length){
      var box = el('div', 'al-subs'), anchor = cur ? items[cur.id] : top;
      for(var h = 0; h < heads.length; h++){
        var sa = el('a', 'al-sub'); sa.href = '#' + heads[h].el.id;
        if(heads[h].no) sa.appendChild(el('b', '', heads[h].no));
        sa.appendChild(document.createTextNode(heads[h].name));
        sa.title = (heads[h].no ? heads[h].no + ' ' : '') + heads[h].name;
        (function(i, link){
          link.addEventListener('click', function(ev){
            ev.preventDefault();
            closeNav(true);
            heads[i].el.scrollIntoView({ behavior:'smooth', block:'start' });
            try{ history.replaceState(null, '', '#' + heads[i].el.id); }catch(e){}
          });
        })(h, sa);
        box.appendChild(sa); subs.push(sa);
      }
      if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }
    document.body.appendChild(ov); document.body.appendChild(nav);

    // 스크롤 따라 현재 절 강조 · 상단 바 절 이름 · 차례가 가려지면 차례만 스크롤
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
      if(dtSec){
        dtSec.textContent = '';
        if(idx >= 0){
          dtSec.appendChild(document.createTextNode(' › '));
          if(heads[idx].no) dtSec.appendChild(el('b', '', heads[idx].no));
          dtSec.appendChild(document.createTextNode(heads[idx].name));
        }
        if(dt0) dt0.title = dtBase + (idx >= 0 ? ' › ' + (heads[idx].no ? heads[idx].no + ' ' : '') + heads[idx].name : '');
      }
      if(idx >= 0 && subs[idx]){
        var nr = nav.getBoundingClientRect(), ar = subs[idx].getBoundingClientRect();
        if(ar.top < nr.top + 8 || ar.bottom > nr.bottom - 8)
          nav.scrollTop += (ar.top - nr.top) - nav.clientHeight / 2;
      }
    }
    var dt0 = dtSec ? dtSec.parentNode : null;
    window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(follow); } }, { passive:true });
    window.addEventListener('resize', follow);
    follow();

    function refresh(){
      var seen = arr('agentlab_seen'), done = arr('agentlab_done'), nd = 0;
      for(var id in items){
        var isDone = done.indexOf(id) >= 0, isSeen = isDone || seen.indexOf(id) >= 0;
        if(isDone) nd++;
        var a2 = items[id], cls = 'al-it' + (isSeen ? ' seen' : '') + (id === curId ? ' cur' : '');
        a2.className = cls;
        a2.lastChild.textContent = isDone ? '✓' : '';
        a2.title = isDone ? '끝까지 읽음' : (isSeen ? '연 적 있음' : '');
      }
      ptxt.textContent = LABS.length + '편 중 ' + nd + '편 읽음';
      pfill.style.width = (100 * nd / LABS.length) + '%';
    }

    // 기록: 연 편 · 끝까지 읽은 편 · 마지막 편
    if(cur){
      addTo('agentlab_seen', cur.id); wr('agentlab_last', cur.id);
      var check = function(){
        var h = document.documentElement.scrollHeight;
        if(window.scrollY + window.innerHeight >= h - 200){
          if(arr('agentlab_done').indexOf(cur.id) < 0){ addTo('agentlab_done', cur.id); refresh(); }
        }
      };
      window.addEventListener('scroll', check, { passive:true });
      setTimeout(check, 600);
    }
    refresh();
    window.addEventListener('storage', refresh);

    // 들어가며 끝: 이어서 보기 / 처음부터 (링크 자리 #start 가 있을 때만)
    var slot = !inLab ? document.getElementById('start') : null;
    if(slot){
      var last = rd('agentlab_last'), tgt = null;
      for(var q = 0; q < LABS.length; q++) if(LABS[q].id === last) tgt = LABS[q];
      var ra = el('a', '', tgt ? '이어서 보기: ' + tgt.id + ' ' + tgt.title + ' →' : LABS[0].id + '부터 시작 →');
      ra.href = 'labs/' + (tgt ? tgt.file : LABS[0].file);
      slot.appendChild(ra);
    }

    // 상단 바 높이만큼 차례를 내리고, 지금 편을 차례 가운데로
    var barH = function(){ document.documentElement.style.setProperty('--al-top', bar.offsetHeight + 'px'); };
    barH();
    if(window.ResizeObserver) new ResizeObserver(barH).observe(bar);
    window.addEventListener('resize', barH);
    // 좁은 화면: 한 줄 바 + ⋯ 메뉴. 본문 위 이동줄의 옛 '허브' 링크는 이름을 바꾼다
    mobileBar(bar, { tg:tg, nav:nav, closeNav:closeNav, links:[
      cur ? ['들어가며', HUB_URL] : null,
      ['EduViz 홈', inLab ? '../../home.html' : '../home.html']
    ] });
    var ln = document.querySelectorAll('.labnav a');
    for(var z = 0; z < ln.length; z++) if(/index\.html(#labs)?$/.test(ln[z].getAttribute('href') || '')){
      ln[z].textContent = '← 들어가며'; ln[z].setAttribute('href', HUB_URL);
    }
    var c = nav.querySelector('a.cur.al-it');
    if(c) nav.scrollTop = Math.max(0, c.offsetTop - nav.clientHeight / 2);
  }

  function frame(){
    var s = document.createElement('script');
    s.src = LABS_URL;
    s.onload = function(){ try{ buildNav(window.AGENTLAB_LABS); }catch(e){} };
    s.onerror = function(){};
    document.head.appendChild(s);
  }

  function start(){
    style();
    collectHeads();
    if(location.hash.length > 1){
      var tg = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if(tg) setTimeout(function(){ tg.scrollIntoView(); }, 0);
    }
    plant();
    frame();
    var tid = 0;
    window.addEventListener('scroll', function(){ clearTimeout(tid); tid = setTimeout(plant, 200); }, { passive:true });
    document.addEventListener('pointerdown', function(e){       // AI 질문 버튼을 누르는 순간 맥락을 최신으로
      if(e.target && e.target.closest && e.target.closest('.cw-fab')) plant();
    }, true);
    if(navigator.onLine === false) return;                      // 오프라인: 학습만
    load(['chat-config.js', 'account.js', 'chat.js']);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.addEventListener('online', function(){
    if(!document.querySelector('.cw-wrap')) load(['chat-config.js', 'account.js', 'chat.js']);
  }, { once:true });
})();
