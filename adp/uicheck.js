/* ADP Master — 화면 겹침 자동 검사기
   목적: "글자·버튼이 서로 겹친다"를 사람 눈이 아니라 기계가 잡는다.
   사용: 주소 끝에 ?uicheck=1 을 붙이면 실행되고, 결과를 <pre id="uicheck-report"> 에 남긴다.
        헤드리스 크롬으로 읽는 절차는 tools/ui_check.mjs (PC·모바일 진짜 폭으로 검사).
   검사 항목: 1) 요소 겹침 2) 가로 넘침 3) 11px 미만 글자 4) 화면 밖으로 나간 요소
   검사 상태: 기본 화면 + 각 Q&A 팝업을 하나씩 연 상태(팝업 안 내용도 잘리면 안 되므로). */
(function(){
  var SEL = [
    '.topbar a', '.topbar span', '.acct-bar', '.acct-btn', '.cw-wrap', '.cw-fab', '.cw-note',
    'h1', 'h2', 'h3', '.prob', '.lab', '.explore', '.ask', '.concl', '.trap', '.chk',
    'table', 'canvas', 'pre', '.labnav.bot a', '.ctrl', '.pc', '.probban', '.solban',
    'small.src2', '.flow li', '.quiz', '.recall', '.tutor', '.box', '.qna-btn', '.qna-x'
  ].join(',');

  function visible(e){
    var s = getComputedStyle(e);
    if(s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false;
    var r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }
  function related(a, b){ return a.contains(b) || b.contains(a); }
  function name(e){
    var id = e.id ? '#' + e.id : '';
    var cls = (e.className && typeof e.className === 'string') ? '.' + e.className.trim().split(/\s+/).slice(0,2).join('.') : '';
    var t = (e.textContent || '').replace(/\s+/g,' ').trim().slice(0, 22);
    return e.tagName.toLowerCase() + id + cls + (t ? ' "' + t + '"' : '');
  }
  /* 가로로 밀어 볼 수 있는 상자(overflow-x auto/scroll) 안에 있으면 '화면 밖'이 아니라 스크롤 영역이다. */
  function clippedByScroller(e){
    for(var p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement){
      var ox = getComputedStyle(p).overflowX;
      if(ox === 'auto' || ox === 'scroll') return true;
    }
    return false;
  }
  function overlapArea(a, b){
    var w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    var h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return (w > 0 && h > 0) ? w * h : 0;
  }

  /* scope: 검사 범위. 팝업이 열려 있으면 팝업 카드 안만 잰다
     (팝업은 본문 위를 덮는 게 정상이므로 본문과의 겹침은 오류가 아니다). */
  function scan(scope, label){
    var root = scope || document;
    var els = Array.prototype.slice.call(root.querySelectorAll(SEL)).filter(function(e){
      if(!visible(e)) return false;
      if(!scope && e.closest('.qna-ov')) return false;   // 기본 상태에서는 팝업 내부 제외
      return true;
    });
    var rects = els.map(function(e){ return e.getBoundingClientRect(); });
    var out = { state: label, overlaps: [], overflowX: null, tinyFont: [], offscreen: [], squeezed: [] };

    for(var i = 0; i < els.length; i++){
      for(var j = i + 1; j < els.length; j++){
        if(related(els[i], els[j])) continue;
        var area = overlapArea(rects[i], rects[j]);
        if(area > 6) out.overlaps.push({ a: name(els[i]), b: name(els[j]), area: Math.round(area) });
      }
    }

    if(scope){                                            // 팝업: 카드 안에서 가로로 삐져나가는지
      if(scope.scrollWidth > scope.clientWidth + 2)
        out.overflowX = { scrollWidth: scope.scrollWidth, viewport: scope.clientWidth };
    } else {
      var doc = document.documentElement;
      // 기기 폭 기준: 모바일은 내용이 넓으면 레이아웃 뷰포트(innerWidth)가 따라 늘어나므로 screen.width 와 견준다.
      var devW = Math.min(screen.width || innerWidth, innerWidth);
      var wide = Math.max(doc.scrollWidth, innerWidth);
      if(wide > devW + 2){
        var culprits = [];
        Array.prototype.forEach.call(document.body.querySelectorAll('*'), function(e){
          var cs = getComputedStyle(e); if(cs.display === 'none') return;
          if(clippedByScroller(e)) return;                  // 가로 스크롤 상자 안은 페이지 폭을 밀지 못한다
          var r = e.getBoundingClientRect();
          if(r.right > devW + 2) culprits.push({ el: name(e), right: Math.round(r.right) });
        });
        culprits.sort(function(a, b){ return b.right - a.right; });
        out.overflowX = { scrollWidth: wide, viewport: devW, culprits: culprits.slice(0, 6) };
      }
    }


    /* 찌그러진 칸: 표 칸·글 상자의 내용 폭이 글자 2.2 개보다 좁은데 글자가 4 자 이상이면 한 줄에 한두 글자씩 세로로 쌓인다
       (2026-12-09 물리 표 사고 — 첫 열 white-space:nowrap 이 긴 문장을 한 줄로 늘려 나머지 열을 한 글자 폭으로 밀었다).
       PC(폭 1000 이상)에서는 표 상자가 가로 스크롤을 만들면 그것도 잡는다 — PC 에서 표는 폭 안에 들어와야 한다. */
    var cand = (scope || document).querySelectorAll('td,th,li,p,dd,dt,.ctrl label');
    Array.prototype.forEach.call(cand, function(e){
      if(!visible(e)) return;
      if(!scope && e.closest('.qna-ov')) return;
      var t = (e.textContent || '').replace(/\s+/g, ''); if(t.length < 4) return;
      var cs = getComputedStyle(e), fs = parseFloat(cs.fontSize) || 14;
      var w = e.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      // 실제로 접힌 줄 수로 판정한다(좁아도 한 줄에 들어가면 정상): 줄 3 개 이상이고 한 줄 평균 2.5 자 이하
      var rg = document.createRange(); rg.selectNodeContents(e);
      // 첨자·MathML 조각은 같은 줄 안에서 위아래로 조금씩 어긋난다 — 줄 높이의 0.6 보다 가까운 조각은 한 줄로 묶는다(2026-12-09 ₙCᵣ 머리칸 오탐)
      var ys = []; Array.prototype.forEach.call(rg.getClientRects(), function(r){ if(r.width > 0) ys.push(r.top + r.height / 2); });
      ys.sort(function(a, b){ return a - b; });
      var lines = 0, last = -1e9, gap = fs * 0.6;
      ys.forEach(function(y){ if(y - last > gap){ lines++; last = y; } });
      if(w > 0 && lines >= 3 && t.length / lines <= 2.5) out.squeezed.push({ el: name(e), width: Math.round(w), chars: t.length, lines: lines });
    });
    /* 코드 블록 속 수학 마이너스(U+2212): 파이썬 코드를 복사해 돌리면 SyntaxError(2026-12-09 AI 4장 KFold 코드에서 발견).
       렌더 뒤 텍스트로 재므로 JS 가 숫자를 채워 넣은 코드 블록도 잡는다. */
    if(!scope){
      Array.prototype.forEach.call(document.querySelectorAll('pre, code'), function(e){
        if(e.parentElement && e.parentElement.closest('pre')) return;
        var tx = e.textContent || '';
        if(!/(^|\n)\s*(import |from \w+ import|print\(|def )|np\.|pd\./.test(tx)) return;
        var lines = tx.split('\n').filter(function(l){ var code = l.replace(/#.*$/, '').replace(/(["'])(?:\\.|(?!\1).)*\1/g, ''); return code.indexOf('\u2212') >= 0 && !/[가-힣]/.test(code); });   // 문자열 안·주석·한글 설명 줄(여러 줄 문자열 속 문장)의 −는 정상
        if(lines.length) out.squeezed.push({ el: name(e), width: 0, chars: 0, codeMinus: lines.length, sample: lines[0].trim().slice(0, 40) });
      });
    }
    if(!scope && innerWidth >= 1000){
      Array.prototype.forEach.call(document.querySelectorAll('table'), function(tb){
        if(!visible(tb)) return;
        var box = tb.parentElement;
        if(box && box.scrollWidth > box.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(box).overflowX))
          out.squeezed.push({ el: name(tb), width: box.clientWidth, chars: 0, pcScroll: box.scrollWidth });
      });
    }

    els.forEach(function(e, k){
      var fs = parseFloat(getComputedStyle(e).fontSize);
      var own = Array.prototype.some.call(e.childNodes, function(n){ return n.nodeType === 3 && n.textContent.trim(); });
      if(own && fs && fs < 11) out.tinyFont.push({ el: name(e), px: fs });
      var r = rects[k];
      if(clippedByScroller(e)) return;
      if(r.right > Math.min(screen.width || innerWidth, innerWidth) + 2 || r.left < -2) out.offscreen.push({ el: name(e), left: Math.round(r.left), right: Math.round(r.right) });
    });
    return out;
  }

  function bad(r){ return r.overlaps.length + r.tinyFont.length + r.offscreen.length + (r.squeezed ? r.squeezed.length : 0) + (r.overflowX ? 1 : 0); }
  function wait(ms){ return new Promise(function(res){ setTimeout(res, ms); }); }

  async function run(){
    var states = [scan(null, '기본 화면')];

    // Q&A 팝업을 하나씩 열어 그 안도 검사한다(모바일 시트에서 잘리는지 확인).
    if(window.AdpQna && AdpQna.count()){
      for(var i = 0; i < AdpQna.count(); i++){
        AdpQna.openIndex(i);
        await wait(320);
        var card = document.querySelector('.qna-ov.on .qna-card');
        if(card) states.push(scan(card, 'Q&A 팝업 ' + (i + 1)));
        AdpQna.close();
        await wait(160);
      }
    }

    var report = { url: location.pathname + location.search, viewport: innerWidth + 'x' + innerHeight, states: states };
    var total = states.reduce(function(a, s){ return a + bad(s); }, 0);
    var pre = document.createElement('pre');
    pre.id = 'uicheck-report';
    pre.textContent = (total ? 'UICHECK FAIL ' + total : 'UICHECK OK') + '\n' + JSON.stringify(report, null, 1);
    pre.style.cssText = 'position:absolute;left:-99999px;top:0;white-space:pre';
    document.body.appendChild(pre);
    document.title = (total ? '[UICHECK FAIL ' + total + '] ' : '[UICHECK OK] ') + document.title;
  }

  // 로그인·AI 버튼이 붙고 글꼴이 적용된 뒤에 재야 정확하다.
  function later(){ setTimeout(run, 1600); }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(later); else later();
})();
