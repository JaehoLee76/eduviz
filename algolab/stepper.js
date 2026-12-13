/* 알고리즘 — 단계 실행 상자 (공용 부품)
 *
 * 문서 안에  <div class="stepper" data-scene="algo_br_huffman"></div>  를 두면,
 * 장면형 알고리즘 화면이 쓰던 동작(js/content_algo_br.js 의 code·build·draw)을 그대로 불러
 * 왼쪽(좁은 화면에서는 위)에 코드 패널(줄 번호·실행 줄 강조), 캔버스, 캡션, ◂ 이전 / 다음 ▸ / 자동 / 처음으로 를 붙입니다.
 * 장면 파일은 끝에서 Engine.addScenes(scenes) 를 부르므로, 이 파일이 엔진 흉내(shim)를 잠시 걸어 장면을 모읍니다.
 *
 * 선택 속성: data-title(상자 머리글) · data-ratio(캔버스 높이/너비, 기본 넓은 화면 0.8 · 좁은 화면 0.9) · data-occ(같은 id 가 둘일 때 몇 번째, 0부터)
 * 표시값은 전부 장면의 build() 가 실제로 돌려 얻은 프레임에서 옵니다(Math.random·Date.now 없음).
 * 키: 상자에 초점이 있을 때 ← 이전 · → 다음.
 */
(function(){
  if(window.EduStepper) return;
  var SELF=(document.currentScript&&document.currentScript.src)||'';
  var JS_BASE=SELF.replace(/[?#].*$/,'').replace(/\/algolab\/stepper\.js$/,'/js/');
  var MIN_W=380;            // 캔버스 논리 너비 하한(이보다 좁으면 논리 크기는 유지하고 CSS 로 비율 축소 — 장면 글자 11px 이상이 0.9배 아래로 내려가지 않는 폭)
  var WIDE_AT=780;          // 상자 안쪽 너비가 이 이상이면 코드 왼쪽 · 캔버스 오른쪽
  var AUTO_MS=820;          // 장면형 화면의 자동 재생 간격과 같음

  /* ── 스타일(한 번) ── */
  var CSS=[
    '.stp{background:#10131b;color:#dfe6f0;border:1px solid #2a3344;border-radius:12px;margin:1.1rem 0;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Helvetica Neue",sans-serif;line-height:1.5}',
    '.stp:focus{outline:none}.stp:focus-visible{box-shadow:0 0 0 2px #7ab8ff}',
    '.stp *{box-sizing:border-box}',
    '.stp-head{display:flex;gap:.6rem;align-items:center;padding:.5rem .9rem;border-bottom:1px solid #2a3344;font-size:13px;color:#9db6d6}',
    '.stp-head b{color:#bfe0ff;font-weight:700;font-size:13.5px}',
    '.stp-head .stp-in{margin-left:auto;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;color:#cfeede;background:rgba(143,227,181,.10);border:1px solid rgba(143,227,181,.4);border-radius:8px;padding:2px 9px}',
    '.stp-main{display:flex;flex-direction:column}',
    '.stp.wide .stp-main{flex-direction:row}',
    '.stp-code{flex:0 0 auto;max-height:230px;overflow:auto;padding:.5rem 0;background:#0b0d13;border-bottom:1px solid #2a3344;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;line-height:1.65;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
    '.stp.wide .stp-code{flex:0 0 38%;max-height:none;max-height:var(--stp-h,460px);border-bottom:0;border-right:1px solid #2a3344}',
    '.stp-cl{display:flex;gap:12px;padding:1px 14px;white-space:pre;min-width:max-content}',
    '.stp-cl .ln{color:#59627a;flex:0 0 22px;text-align:right;user-select:none}',
    '.stp-cl .ct{color:#c2cbd8}',
    '.stp-cl.on{background:rgba(79,147,214,.28);box-shadow:inset 3px 0 0 #7ab8ff}',
    '.stp-cl.on .ct{color:#fff;font-weight:600}',
    '.stp-view{flex:1 1 auto;min-width:0}',
    '.stp-cv{display:block;width:100%;background:#10131b;touch-action:manipulation}',
    '.stp-cap{margin:0;padding:.7rem .95rem;border-top:1px solid #2a3344;border-left:3px solid #7ab8ff;background:rgba(122,184,255,.07);font-size:15px;line-height:1.55;color:#ece9e0;min-height:3.6em}',
    '.stp-cap b{color:#bfe0ff;font-weight:600}',
    '.stp-bar{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:center;padding:.6rem .8rem;border-top:1px solid #2a3344}',
    '.stp-bar button{min-height:40px;min-width:40px;padding:.35rem .9rem;border-radius:9px;border:1px solid #3a4a66;background:#182032;color:#dfe6f0;font:inherit;font-size:14px;cursor:pointer}',
    '.stp-bar button:hover:not(:disabled){background:#22304a;border-color:#7ab8ff}',
    '.stp-bar button:disabled{opacity:.4;cursor:default}',
    '.stp-bar button.on{background:#274a78;border-color:#7ab8ff}',
    '.stp-bar .stp-pos{font-family:ui-monospace,Menlo,monospace;font-size:13.5px;color:#9db6d6;min-width:5.5em;text-align:center;font-weight:700}',
    '.stp-wait{padding:1.2rem;font-size:13px;color:#7f8ea8;text-align:center}'
  ].join('\n');
  function injectCss(){ if(document.getElementById('stepper-css')) return; var s=document.createElement('style'); s.id='stepper-css'; s.textContent=CSS; document.head.appendChild(s); }

  /* ── 장면 파일 불러오기(엔진 흉내) ──
   * 파일마다 한 번만 불러오고, 여러 상자가 같은 약속(Promise)을 공유한다. 한 번에 한 파일씩(Engine 대역이 하나뿐이라서). */
  var registry={}, loads={}, chain=Promise.resolve();
  function loadScript(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.async=false; s.onload=function(){res();}; s.onerror=function(){ rej(new Error('load fail '+src)); }; document.head.appendChild(s); }); }
  function loadFile(name){
    if(loads[name]) return loads[name];
    return loads[name]=chain=chain.then(function(){
      var prevE=window.Engine, got=[];
      window.Engine={ addScenes:function(a){ for(var i=0;i<a.length;i++) got.push(a[i]); } };
      return loadScript(JS_BASE+name).then(function(){ restore(); }, function(e){ restore(); throw e; });
      function restore(){ if(prevE===undefined) delete window.Engine; else window.Engine=prevE; var n=0;
        got.forEach(function(sc){ if(!sc||!sc.id) return; (registry[sc.id]=registry[sc.id]||[]).push(sc); n++; }); }
    }).catch(function(e){ console.warn('[stepper]',e.message); });
  }
  var helpersP=null;
  function loadHelpers(){ return helpersP||(helpersP=window.AV?Promise.resolve():loadScript(JS_BASE+'algo_helpers.js').catch(function(e){ console.warn('[stepper]',e.message); })); }
  function findScene(id,occ){
    var f=[]; var m=/^algo(\d)_/.exec(id); if(m) f.push('content_algo'+m[1]+'.js'); f.push('content_algo_br.js');
    return loadHelpers().then(function(){
      var i=0; function next(){ var L=registry[id]; if(L&&L.length>(occ||0)) return L[occ||0]; if(i>=f.length) return null; return loadFile(f[i++]).then(next); }
      return next();
    });
  }

  /* ── 엔진 멤버 대역: 장면이 build(V)/draw(V,f)/enter 에서 쓰는 것만 ── */
  function makeShim(inst){
    var noop=function(){};
    var sh={
      get ctx(){ return inst.ctx; }, get W(){ return inst.W; }, get H(){ return inst.H; }, get frame(){ return inst.frameN; }, get frozen(){ return false; },
      setOn:noop, big:noop, tapHint:noop, blip:noop, say:noop, controls:noop, bind:noop, quiz:noop, introEnd:noop, blink:noop, next:noop, hudSuspend:noop,
      COL:{}, S:function(){ return {}; }, P:{}
    };
    return sh;
  }

  /* ── 상자 하나 ── */
  var instances=[];
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function Stepper(el){
    var self=this; this.el=el; this.id=el.getAttribute('data-scene'); this.occ=parseInt(el.getAttribute('data-occ')||'0',10)||0;
    this.i=0; this.frames=[]; this.sc=null; this.W=0; this.H=0; this.frameN=0; this.timer=null; this.dead=false; this.ready=false; this.warned=false;
    this.shim=makeShim(this); instances.push(this);
    el.innerHTML='<div class="stp-wait">불러오는 중…</div>';
    this.readyP=findScene(this.id,this.occ).then(function(sc){
      if(!sc||!sc.code||!sc.build){ console.warn('[stepper] 장면을 찾지 못했거나 code·build 가 없습니다:',self.id); self.dead=true; el.style.display='none'; return; }
      self.sc=sc; self.mount(); self.ready=true;
    }).catch(function(e){ console.warn('[stepper]',self.id,e); self.dead=true; el.style.display='none'; });
  }
  Stepper.prototype.mount=function(){
    var self=this, el=this.el, sc=this.sc, title=el.getAttribute('data-title')||'';
    el.innerHTML='';
    var box=document.createElement('div'); box.className='stp'; box.tabIndex=0; box.setAttribute('role','group'); box.setAttribute('aria-label',(title||'단계 실행')+' — ← → 키로 단계를 넘깁니다');
    var h='<div class="stp-head"><b>'+esc(title||'단계 실행')+'</b>'+(sc.input?'<span class="stp-in">'+sc.input+'</span>':'')+'</div>';
    h+='<div class="stp-main"><div class="stp-code">';
    for(var k=0;k<sc.code.length;k++) h+='<div class="stp-cl" data-i="'+k+'"><span class="ln">'+k+'</span><span class="ct">'+esc(sc.code[k])+'</span></div>';
    h+='</div><div class="stp-view"><canvas class="stp-cv" role="img" aria-label="알고리즘 실행 화면"></canvas><div class="stp-cap"></div></div></div>';
    h+='<div class="stp-bar"><button type="button" data-a="reset">⟲ 처음으로</button><button type="button" data-a="prev">◂ 이전</button><span class="stp-pos"></span><button type="button" data-a="next">다음 ▸</button><button type="button" data-a="auto">▶ 자동</button></div>';
    box.innerHTML=h; el.appendChild(box); this.box=box;
    this.codeEl=box.querySelector('.stp-code'); this.cv=box.querySelector('canvas'); this.capEl=box.querySelector('.stp-cap'); this.posEl=box.querySelector('.stp-pos');
    this.btn={}; [].forEach.call(box.querySelectorAll('button'),function(b){ self.btn[b.getAttribute('data-a')]=b; });
    this.ctx=this.cv.getContext('2d');
    this.btn.next.onclick=function(){ self.stopAuto(); self.go(self.i+1); };
    this.btn.prev.onclick=function(){ self.stopAuto(); self.go(self.i-1); };
    this.btn.reset.onclick=function(){ self.stopAuto(); self.go(0); };
    this.btn.auto.onclick=function(){ self.toggleAuto(); };
    box.addEventListener('keydown',function(e){
      if(e.altKey||e.ctrlKey||e.metaKey) return;
      if(e.key==='ArrowRight'){ self.stopAuto(); self.go(self.i+1); e.preventDefault(); }
      else if(e.key==='ArrowLeft'){ self.stopAuto(); self.go(self.i-1); e.preventDefault(); }
    });
    if(window.ResizeObserver){ var raf=0; this.ro=new ResizeObserver(function(){ if(raf) return; raf=requestAnimationFrame(function(){ raf=0; self.layout(); }); }); this.ro.observe(el); }
    else window.addEventListener('resize',function(){ self.layout(); });
    this.layout(true);
  };
  /* 크기 정하기: 논리 크기 W×H(장면이 좌표를 계산하는 크기)는 상자 폭 그대로(하한 MIN_W), 화면 크기는 CSS 로 맞춘다. */
  Stepper.prototype.layout=function(first){
    if(!this.box||this.dead) return;
    var inner=this.box.clientWidth||this.el.clientWidth||MIN_W; var wide=inner>=WIDE_AT;
    this.box.classList.toggle('wide',wide);
    var viewW=this.cv.parentNode.clientWidth||inner; if(viewW<10) viewW=inner;
    var W=Math.max(MIN_W,Math.round(viewW));
    var ratio=parseFloat(this.el.getAttribute('data-ratio'))||(wide?0.8:0.9);
    var H=Math.round(W*ratio);
    var dpr=window.devicePixelRatio||1;
    var changed=(W!==this.W||H!==this.H||dpr!==this.dpr);
    this.dpr=dpr;
    if(changed){
      this.W=W; this.H=H; this.cv.width=Math.round(W*dpr); this.cv.height=Math.round(H*dpr);
      var cssH=Math.round(viewW*H/W); this.cv.style.height=cssH+'px';
      if(wide) this.box.style.setProperty('--stp-h',(cssH+(this.capEl.offsetHeight||60))+'px'); else this.box.style.removeProperty('--stp-h');
      this.rebuild();
    }
    if(first||changed) this.paint();
  };
  Stepper.prototype.rebuild=function(){
    var keep=this.i; this.warned=false;
    try{ this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0); this.frames=this.sc.build(this.shim)||[]; }
    catch(e){ console.warn('[stepper] build 오류',this.id,e); this.frames=[]; }
    this.i=Math.max(0,Math.min(keep,this.frames.length-1));
  };
  Stepper.prototype.go=function(n){ if(!this.frames.length) return; this.i=Math.max(0,Math.min(this.frames.length-1,n)); this.paint(); };
  Stepper.prototype.paint=function(){
    var f=this.frames[this.i]||{}, n=this.frames.length, ctx=this.ctx, k;
    /* 캔버스 */
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0); ctx.clearRect(0,0,this.W,this.H); ctx.fillStyle='#10131b'; ctx.fillRect(0,0,this.W,this.H);
    ctx.textAlign='left'; ctx.textBaseline='alphabetic'; ctx.globalAlpha=1; ctx.lineWidth=1; ctx.setLineDash&&ctx.setLineDash([]);
    this.frameN++;
    if(this.frames.length){ try{ this.sc.draw(this.shim,f); }catch(e){ if(!this.warned){ this.warned=true; console.warn('[stepper] draw 오류',this.id,e); } } }
    /* 코드 줄 강조 */
    var cls=this.codeEl.querySelectorAll('.stp-cl'); for(k=0;k<cls.length;k++) cls[k].classList.remove('on');
    var lines=(f.line!=null)?(Array.isArray(f.line)?f.line:[f.line]):[], first=null;
    lines.forEach(function(ln){ var el=this.codeEl.querySelector('.stp-cl[data-i="'+ln+'"]'); if(el){ el.classList.add('on'); if(!first) first=el; } },this);
    if(first){ var c=this.codeEl, top=first.offsetTop, bot=top+first.offsetHeight;   // 페이지가 아니라 코드 패널만 굴린다
      if(top<c.scrollTop+4) c.scrollTop=Math.max(0,top-8); else if(bot>c.scrollTop+c.clientHeight-4) c.scrollTop=bot-c.clientHeight+8; }
    /* 캡션·위치·단추 */
    this.capEl.innerHTML=f.cap||'';
    this.posEl.textContent=n?((this.i+1)+' / '+n):'0 / 0';
    this.btn.prev.disabled=(this.i<=0); this.btn.reset.disabled=(this.i<=0); this.btn.next.disabled=(this.i>=n-1);
  };
  Stepper.prototype.stopAuto=function(){ if(this.timer){ clearInterval(this.timer); this.timer=null; } if(this.btn){ this.btn.auto.textContent='▶ 자동'; this.btn.auto.classList.remove('on'); } };
  Stepper.prototype.toggleAuto=function(){
    var self=this; if(this.timer){ this.stopAuto(); return; } if(!this.frames.length) return;
    if(this.i>=this.frames.length-1) this.go(0);
    this.btn.auto.textContent='⏸ 정지'; this.btn.auto.classList.add('on');
    this.timer=setInterval(function(){ if(self.i>=self.frames.length-1){ self.stopAuto(); return; } self.go(self.i+1); },AUTO_MS);
  };

  /* ── 붙이기: 화면에 들어올 때(여유 300px) 한 번 ── */
  function attach(el){
    if(el.__stp) return; el.__stp=true; injectCss();
    var start=function(){ if(el.__stpInst) return; el.__stpInst=new Stepper(el); };
    if(window.IntersectionObserver){
      var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.disconnect(); start(); } }); },{rootMargin:'300px 0px'});
      io.observe(el);
    } else start();
  }
  function scan(root){ [].forEach.call((root||document).querySelectorAll('.stepper[data-scene]'),attach); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ scan(); }); else scan();

  window.EduStepper={
    scan:scan, instances:instances,
    /* 시험·검사용: 화면에 들어오기를 기다리지 않고 모든 상자를 지금 만든다 */
    startAll:function(){ [].forEach.call(document.querySelectorAll('.stepper[data-scene]'),function(el){ injectCss(); el.__stp=true; if(!el.__stpInst) el.__stpInst=new Stepper(el); }); return Promise.all(instances.map(function(s){ return s.readyP; })); },
    registry:registry
  };
})();
