/* 물리학 제7장 진동 — PhysLab spring(후크 F=-kx)으로 단순조화운동을 적분
   SHM x=A cos(ωt), 주기 T=2π√(m/k), 에너지 KE↔PE, 진자(ODE 적분), 공명.
   닫힌 사인 공식을 베끼지 않고 -kx 힘을 매 프레임 적분해 진동을 '생성'.
   골든룰: 표시 수치는 전부 현재 상태(x,v,에너지,측정 진폭)에서 실시간 계산.
   텍스트=content/phys7.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', REST=3;

  function coil(E,x1,y,x2,n,col){ var ctx=E.ctx, dx=(x2-x1)/n; ctx.strokeStyle=col||DIM; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x1,y); for(var i=1;i<n;i++) ctx.lineTo(x1+dx*(i-0.5), y+(i%2?-9:9)); ctx.lineTo(x2,y); ctx.stroke(); }
  function wall(E,x,y,h){ var ctx=E.ctx; ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,y-h); ctx.lineTo(x,y+h); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; for(var i=-h;i<h;i+=8){ ctx.beginPath(); ctx.moveTo(x,y+i); ctx.lineTo(x-8,y+i+8); ctx.stroke(); } }
  function massBox(E,cx,cy,s,col,label){ var ctx=E.ctx; ctx.fillStyle=col; ctx.globalAlpha=0.22; ctx.fillRect(cx-s/2,cy-s/2,s,s); ctx.globalAlpha=1;
    ctx.strokeStyle=col; ctx.lineWidth=2; ctx.strokeRect(cx-s/2,cy-s/2,s,s); if(label){ ctx.fillStyle=col; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(label,cx,cy+4); } }
  // 천장(매단 용수철 지지) — 수평 빗금 바
  function ceiling(E,cx,y,hw){ var ctx=E.ctx; ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-hw,y); ctx.lineTo(cx+hw,y); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; for(var i=-hw;i<hw;i+=8){ ctx.beginPath(); ctx.moveTo(cx+i,y); ctx.lineTo(cx+i-8,y-8); ctx.stroke(); } }
  // 세로 코일(천장 y1 → 추 y2)
  function vcoil(E,x,y1,y2,n,col){ var ctx=E.ctx, dy=(y2-y1)/n; ctx.strokeStyle=col||DIM; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x,y1); for(var i=1;i<n;i++) ctx.lineTo(x+(i%2?-9:9), y1+dy*(i-0.5)); ctx.lineTo(x,y2); ctx.stroke(); }
  function tgraph(E,gx0,gy0,gw,gh,hist,amp,col){ var ctx=E.ctx, half=gh*0.5;
    // ── 축을 뚜렷하게(흰색·굵게·화살촉) ──
    ctx.strokeStyle='rgba(255,255,255,0.6)'; ctx.lineWidth=2.5; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0+gw+24,gy0); ctx.stroke();                 // X축(시간)
    ctx.beginPath(); ctx.moveTo(gx0,gy0+half); ctx.lineTo(gx0,gy0-half-24); ctx.stroke();          // Y축(변위)
    ctx.lineCap='butt'; ctx.fillStyle='rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.moveTo(gx0+gw+24,gy0); ctx.lineTo(gx0+gw+12,gy0-7); ctx.lineTo(gx0+gw+12,gy0+7); ctx.closePath(); ctx.fill();   // X 화살촉
    ctx.beginPath(); ctx.moveTo(gx0,gy0-half-24); ctx.lineTo(gx0-7,gy0-half-12); ctx.lineTo(gx0+7,gy0-half-12); ctx.closePath(); ctx.fill();   // Y 화살촉
    // ── 진동 곡선 ──
    ctx.strokeStyle=col; ctx.lineWidth=2.6; ctx.beginPath();
    hist.forEach(function(v,i){ var x=gx0+gw*i/hist.length, y=gy0-(v/amp)*half; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke(); }

  // 같은 방향으로 영점을 지나는 시각의 간격으로 주기를 잰다(값이 +에서 −로 넘어가는 순간을 선형 보간)
  function mk(){ return {pv:null,pt:0,last:null,T:null}; }
  function feed(m,v,t){ if(m.pv!==null && m.pv>0 && v<=0){ var tc=m.pt+(t-m.pt)*m.pv/(m.pv-v); if(m.last!==null) m.T=tc-m.last; m.last=tc; } m.pv=v; m.pt=t; }
  // 산술-기하 평균: 큰 진폭 진자의 정확한 주기 T = T₀ / AGM(1, cos(θ₀/2))
  function agm(a,b){ for(var i=0;i<30;i++){ var an=(a+b)/2, bn=Math.sqrt(a*b); a=an; b=bn; } return a; }
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<4) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }

  var scenes=[

  // ══════════ 7.1 단순조화운동(SHM) — 용수철의 -kx ══════════
  { id:'phys7_01',
    enter:function(E){ var self=this; this.s={k:8,m:1,A:2,hist:[],mt:mk()};
      this.build(); E.setOn([]);
      E.controls('<div class="ctrl"><label>용수철 상수 k (N/m)</label><input type="range" id="kk" min="2" max="20" step="1" value="8"><output id="kko">8</output>'
        +'<label style="margin-left:14px">질량 m (kg)</label><input type="range" id="mm" min="0.5" max="4" step="0.5" value="1"><output id="mmo">1.0</output>'
        +'<label style="margin-left:14px">진폭 A (m)</label><input type="range" id="aa" min="0.5" max="2.2" step="0.1" value="2.0"><output id="aao">2.0</output></div>');
      E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=e.target.value; self.build(); E.blip(360,0.07); });
      E.bind('#mm','input',function(e){ self.s.m=+e.target.value; document.getElementById('mmo').textContent=(+e.target.value).toFixed(1); self.build(); E.blip(300,0.07); });
      E.bind('#aa','input',function(e){ self.s.A=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(1); self.build(); E.blip(330,0.07); }); },
    build:function(){ var s=this.s; var w=PhysLab.world({g:0}); s.w=w;
      var b=w.add({x:REST+s.A,y:0,m:s.m,r:0.3,color:GRN}); s.b=b; s.hist=[]; s.mt=mk();
      w.force(PhysLab.F.spring(b,0,0,s.k,REST)); },
    tap:function(E){ this.build(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6);
      // 천장에 매달린 용수철 — 위아래(세로)로 진동. 변위 x 는 추의 무게와 용수철 힘이 맞아 멈추는 평형 자리에서 잰다.
      var cx=W*0.30, oy=H*0.30, sc=(H*0.26)/6;
      function Y(x){ return oy+x*sc; }
      ceiling(E,cx,oy,46);
      vcoil(E,cx,oy,Y(b.x)-13,16,DIM);
      massBox(E,cx,Y(b.x),26,GRN,s.m+'kg');
      // 평형선(수평 점선)
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(cx-38,Y(REST)); ctx.lineTo(cx+38,Y(REST)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('평형', cx+44, Y(REST)+4);
      // x-t 그래프(실선) + A·cos(ωt) 와의 비교(점선)
      var w0=Math.sqrt(s.k/s.m), T=2*Math.PI/w0;
      if(!E.frozen){ s.hist.push(b.x-REST); if(s.hist.length>180) s.hist.shift(); feed(s.mt,b.x-REST,w.t); }
      var gx0=W*0.10, gy0=H*0.74, gw=W*0.80, gh=H*0.26, half=gh*0.5, amp=2.3;
      tgraph(E, gx0, gy0, gw, gh, s.hist, amp, BLU);
      ctx.strokeStyle=ORA; ctx.lineWidth=1.4; ctx.setLineDash([4,4]); ctx.beginPath();
      s.hist.forEach(function(v,i){ var tt=w.t-(s.hist.length-1-i)/60, x=gx0+gw*i/s.hist.length, y=gy0-(s.A*Math.cos(w0*tt)/amp)*half; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=BLU; ctx.font='700 30px sans-serif'; ctx.textAlign='left'; ctx.fillText('변위 x', gx0+14, gy0-half-12);
      ctx.fillStyle='#dfeefb'; ctx.textAlign='right'; ctx.fillText('시간 t', W-14, gy0+12);
      // 읽기판
      var xr=W*0.56, yr=H*0.16, dy=H*0.072;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('가속도 a = −(k/m)·x = −('+s.k+'/'+s.m.toFixed(1)+')·x', xr, yr);
      ctx.fillStyle=GRN; ctx.fillText('ω = √(k/m) = '+w0.toFixed(2)+' rad/s', xr, yr+dy);
      ctx.fillStyle=BLU; ctx.fillText('주기 T = 2π/ω = '+T.toFixed(2)+' s (식)', xr, yr+2*dy);
      ctx.fillStyle=ORA; ctx.fillText(s.mt.T===null?'잰 주기: 두 번 지나가길 기다리는 중':'잰 주기 = '+s.mt.T.toFixed(2)+' s (같은 방향으로 평형을 지나는 시간 간격)', xr, yr+3*dy);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('점선 = A·cos(ωt), 진폭 A = '+s.A.toFixed(1)+' m', xr, yr+4*dy);
      E.tapHint(W/2, H*0.95, '화면 탭 = 다시 당기기', true);
      E.big('T = 2π√(m/k) = '+T.toFixed(2)+' s   (ω = '+w0.toFixed(2)+' rad/s)', '평형에서 벗어난 만큼 되돌리는 힘이 사인 곡선을 만듭니다.'); }
  },

  // ══════════ 7.2 주기 T=2π√(m/k) — 무거우면 느리게 ══════════
  { id:'phys7_02',
    enter:function(E){ var self=this; this.s={k:10,m1:1,m2:3,A1:1.5,A2:1.5,t1:mk(),t2:mk()};
      this.build(); E.setOn([]);
      E.controls('<div class="ctrl"><label>용수철 상수 k (공통)</label><input type="range" id="kk" min="4" max="20" step="1" value="10"><output id="kko">10</output>'
        +'<label style="margin-left:14px">오른쪽 질량 m₂ (왼쪽 m₁ = 1 kg)</label><input type="range" id="m2" min="1" max="6" step="1" value="3"><output id="m2o">3</output>'
        +'<label style="margin-left:14px">오른쪽 진폭 A₂ (왼쪽 A₁ = 1.5 m)</label><input type="range" id="a2" min="0.5" max="2.3" step="0.1" value="1.5"><output id="a2o">1.5</output></div>');
      E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=e.target.value; self.build(); E.blip(360,0.07); });
      E.bind('#m2','input',function(e){ self.s.m2=+e.target.value; document.getElementById('m2o').textContent=e.target.value; self.build(); E.blip(300,0.07); });
      E.bind('#a2','input',function(e){ self.s.A2=+e.target.value; document.getElementById('a2o').textContent=(+e.target.value).toFixed(1); self.build(); E.blip(330,0.07); }); },
    build:function(){ var s=this.s; var w=PhysLab.world({g:0}); s.w=w;
      var a=w.add({x:REST+s.A1,y:1,m:s.m1,r:0.3,color:GRN}); var b=w.add({x:REST+s.A2,y:-1,m:s.m2,r:0.3,color:ORA}); s.a=a; s.b=b; s.t1=mk(); s.t2=mk();
      w.force(PhysLab.F.spring(a,0,1,s.k,REST)); w.force(PhysLab.F.spring(b,0,-1,s.k,REST)); },
    tap:function(E){ this.build(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6);
      if(!E.frozen){ feed(s.t1,s.a.x-REST,w.t); feed(s.t2,s.b.x-REST,w.t); }
      // 천장에 나란히 매단 두 용수철 — 각자 당겨 놓은 폭(진폭)에서 놓고 주기를 비교
      var oy=H*0.26, sc=(H*0.36)/6;
      function Y(x){ return oy+x*sc; }
      [[s.a, W*0.28, GRN, s.m1],[s.b, W*0.62, ORA, s.m2]].forEach(function(o){ var b=o[0], cx=o[1];
        ceiling(E,cx,oy,32); vcoil(E,cx,oy,Y(b.x)-12,16,DIM); massBox(E,cx,Y(b.x),26,o[2],o[3]+'kg');
        ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(cx-26,Y(REST)); ctx.lineTo(cx+26,Y(REST)); ctx.stroke(); ctx.setLineDash([]); });
      var T1=2*Math.PI*Math.sqrt(s.m1/s.k), T2=2*Math.PI*Math.sqrt(s.m2/s.k);
      ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      [[W*0.28,GRN,s.m1,s.A1,T1,s.t1],[W*0.62,ORA,s.m2,s.A2,T2,s.t2]].forEach(function(o,i){ var x=o[0]; ctx.fillStyle=o[1];
        ctx.fillText('m'+(i?'₂':'₁')+' = '+o[2]+' kg · 진폭 '+o[3].toFixed(1)+' m', x, H*0.70);
        ctx.fillText('식 T = '+o[4].toFixed(2)+' s', x, H*0.77);
        ctx.fillText(o[5].T===null?'잰 주기: 기다리는 중':'잰 주기 = '+o[5].T.toFixed(2)+' s', x, H*0.84); });
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif';
      ctx.fillText(s.t1.T!==null&&s.t2.T!==null?'T₂/T₁ = '+(s.t2.T/s.t1.T).toFixed(3)+' (잰 값)   ·   √(m₂/m₁) = '+Math.sqrt(s.m2/s.m1).toFixed(3):'T₂/T₁ (잰 값) vs √(m₂/m₁) = '+Math.sqrt(s.m2/s.m1).toFixed(3)+'  — 한 바퀴씩 돌길 기다리는 중', W*0.45, H*0.92);
      E.tapHint(W/2, H*0.97, '화면 탭 = 다시 당기기', true);
      E.big('T = 2π√(m/k) — 무거울수록 느리게 진동', '질량이 클수록 주기가 깁니다(T∝√m). 진폭은 주기에 영향을 주지 않습니다.'); }
  },

  // ══════════ 7.3 SHM 에너지 — KE ↔ 탄성PE ══════════
  { id:'phys7_03',
    enter:function(E){ var self=this; this.s={k:8,m:1,A:2};
      this.build(); E.setOn([]);
      E.controls('<div class="ctrl"><label>용수철 상수 k (N/m)</label><input type="range" id="kk" min="3" max="18" step="1" value="8"><output id="kko">8</output>'
        +'<label style="margin-left:14px">진폭 A (m)</label><input type="range" id="aa" min="0.5" max="2.3" step="0.1" value="2.0"><output id="aao">2.0</output></div>');
      E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=e.target.value; self.build(); E.blip(360,0.07); });
      E.bind('#aa','input',function(e){ self.s.A=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(1); self.build(); E.blip(330,0.07); }); },
    build:function(){ var s=this.s; var w=PhysLab.world({g:0}); s.w=w;
      var b=w.add({x:REST+s.A,y:0,m:s.m,r:0.3,color:GRN}); s.b=b; s.E0=0.5*s.k*s.A*s.A;
      w.force(PhysLab.F.spring(b,0,0,s.k,REST)); },
    tap:function(E){ this.build(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6);
      var ox=W*0.08, sc=(W*0.42)/6, baseY=H*0.30;
      function X(x){ return ox+x*sc; }
      wall(E,X(0),baseY,40); coil(E,X(0),baseY,X(b.x)-14,16,DIM); massBox(E,X(b.x),baseY,26,GRN,s.m+'kg');
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(X(REST),baseY+22); ctx.lineTo(X(REST),baseY+42); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('평형', X(REST), baseY+56);
      var dx=b.x-REST, PE=0.5*s.k*dx*dx, KE=0.5*b.m*b.vx*b.vx, tot=PE+KE;
      // 막대(눈금은 A=2.3, 같은 k 일 때 나올 수 있는 최댓값까지 고정 — 진폭을 바꾸면 막대 높이도 바뀐다)
      var baseB=H*0.78, bh=H*0.38, mx=0.5*s.k*2.3*2.3*1.08;
      [['운동E',KE,GRN],['탄성PE',PE,BLU],['합계',tot,ORA]].forEach(function(it,i){ var x=W*0.60+i*66, hh=Math.min(1,it[1]/mx)*bh;
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x,baseB-bh,46,bh); ctx.fillStyle=it[2]; ctx.globalAlpha=0.85; ctx.fillRect(x,baseB-hh,46,hh); ctx.globalAlpha=1;
        ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(it[1].toFixed(1),x+23,baseB-hh-6); ctx.fillStyle=it[2]; ctx.fillText(it[0],x+23,baseB+18); });
      // 읽기판
      var xr=W*0.06, yr=H*0.58, dy=H*0.07;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('총 에너지 E = ½kA² = ½ × '+s.k+' × '+s.A.toFixed(1)+'² = '+s.E0.toFixed(1)+' J', xr, yr);
      ctx.fillStyle=ORA; ctx.fillText('지금: 운동E + 탄성PE = '+KE.toFixed(1)+' + '+PE.toFixed(1)+' = '+tot.toFixed(1)+' J', xr, yr+dy);
      ctx.fillStyle=DIM; ctx.fillText('진폭 A 를 2배로 하면 E 는 4배가 됩니다', xr, yr+2*dy);
      E.tapHint(W/2, H*0.94, '화면 탭 = 다시 당기기', true);
      E.big('운동E '+KE.toFixed(1)+' ⇄ 탄성PE '+PE.toFixed(1)+'  (합 '+tot.toFixed(1)+' 일정)', '진동하는 동안 에너지가 운동E와 탄성위치E 사이를 끊임없이 오갑니다.'); }
  },

  // ══════════ 7.4 진자 — T=2π√(L/g) (진자 ODE 적분) ══════════
  { id:'phys7_04',
    enter:function(E){ var self=this; this.s={L:2,th:0.5236,om:0,g:9.8,th0:0.5236,t:0,mt:mk()};
      E.controls('<div class="ctrl"><label>실 길이 L (m)</label><input type="range" id="ll" min="0.5" max="3.5" step="0.25" value="2"><output id="llo">2.00</output>'
        +'<label style="margin-left:14px">처음 각도 θ₀ (도)</label><input type="range" id="a0" min="5" max="60" step="5" value="30"><output id="a0o">30</output></div>');
      E.bind('#ll','input',function(e){ self.s.L=+e.target.value; document.getElementById('llo').textContent=(+e.target.value).toFixed(2); self.rst(); E.blip(420-self.s.L*60,0.07); });
      E.bind('#a0','input',function(e){ self.s.th0=+e.target.value*Math.PI/180; document.getElementById('a0o').textContent=e.target.value; self.rst(); E.blip(380,0.07); });
      E.setOn([]); },
    rst:function(){ var s=this.s; s.th=s.th0; s.om=0; s.t=0; s.mt=mk(); },
    tap:function(E){ this.rst(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var h=1/60/6; if(!E.frozen)for(var i=0;i<6;i++){ s.om += -(s.g/s.L)*Math.sin(s.th)*h; s.th += s.om*h; s.t+=h; feed(s.mt,s.th,s.t); }   // 진자: θ'' = −(g/L)·sinθ
      var px=W*0.34, py=H*0.16, sc=Math.min(W*0.14,H*0.18), L=s.L*sc;
      var bx=px+L*Math.sin(s.th), by=py+L*Math.cos(s.th);
      // 천장·실·추
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(px-40,py); ctx.lineTo(px+40,py); ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(bx,by); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('L = '+s.L.toFixed(2)+' m', px+48, py+16);
      // 수직 기준선 + 각도 호
      ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px,py+L+10); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(px,py,34,Math.PI/2,Math.PI/2-s.th,s.th>0); ctx.stroke();
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('θ', px+(s.th>0?22:-22), py+48);
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(bx,by,13,0,7); ctx.fill();
      var w0=Math.sqrt(s.g/s.L), T=2*Math.PI/w0;
      // 읽기판
      var xr=W*0.60, yr=H*0.22, dy=H*0.072;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle=ORA;
      ctx.fillText('θ = '+s.th.toFixed(2)+' rad = '+(s.th*180/Math.PI).toFixed(0)+'°', xr, yr);
      ctx.fillStyle=DIM; ctx.fillText('sinθ = '+Math.sin(s.th).toFixed(3)+'  ≈  θ = '+s.th.toFixed(3)+' (라디안)', xr, yr+dy);
      ctx.fillStyle=BLU; ctx.fillText('T₀ = 2π√(L/g) = '+T.toFixed(2)+' s (작은 각 근사)', xr, yr+2*dy);
      ctx.fillStyle=GRN; ctx.fillText(s.mt.T===null?'잰 주기: 한 번 왕복하길 기다리는 중':'잰 주기 = '+s.mt.T.toFixed(2)+' s ('+(100*(s.mt.T/T-1)>=0?'+':'')+(100*(s.mt.T/T-1)).toFixed(1)+'%)', xr, yr+3*dy);
      E.tapHint(W/2, H*0.92, '화면 탭 = 다시 놓기', true);
      E.big('T = 2π√(L/g) = '+T.toFixed(2)+' s   (θ = '+(s.th*180/Math.PI).toFixed(0)+'°)', '진자도 작은 각에서는 단순조화운동입니다.'); }
  },

  // ══════════ 7.5 공명 — 고유진동수에서 폭발적으로 ══════════
  { id:'phys7_05',
    enter:function(E){ var self=this; this.s={wd:2.0,k:8,m:1,c:1.0,F0:4,maxw:[],pw:[]};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:REST,y:0,m:1,r:0.3,color:GRN}); this.s.b=b;
      w.force(PhysLab.F.spring(b,0,0,self.s.k,REST));
      w.force(PhysLab.F.drag(b,self.s.c));
      w.force(function(ww){ b.fx += self.s.F0*Math.cos(self.s.wd*ww.t); });   // 주기적 구동력
      E.controls('<div class="ctrl"><label>구동 진동수 ωd (rad/s)</label><input type="range" id="wd" min="0.5" max="5" step="0.1" value="2.0"><output id="wdo">2.0</output></div>');
      E.bind('#wd','input',function(e){ self.s.wd=+e.target.value; document.getElementById('wdo').textContent=(+e.target.value).toFixed(1); self.s.maxw=[]; self.s.pw=[]; E.blip(300+self.s.wd*60,0.07); });
      E.setOn([]); },
    tap:function(E){ var b=this.s.b; b.x=REST; b.vx=0; this.s.w.t=0; this.s.maxw=[]; this.s.pw=[]; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6);
      var dx=b.x-REST, Fd=s.F0*Math.cos(s.wd*w.t);
      if(!E.frozen){ s.maxw.push(Math.abs(dx)); if(s.maxw.length>240) s.maxw.shift(); s.pw.push(Fd*b.vx); if(s.pw.length>240) s.pw.shift(); }
      var amp=s.maxw.length?Math.max.apply(null,s.maxw):0;   // 최근 4초 동안 잰 진폭
      var Pm=0; s.pw.forEach(function(q){ Pm+=q; }); Pm=s.pw.length?Pm/s.pw.length:0;
      var ox=W*0.08, sc=(W*0.40)/6, baseY=H*0.30;
      function X(x){ return ox+x*sc; }
      wall(E,X(0),baseY,36); coil(E,X(0),baseY,X(b.x)-14,16,DIM); massBox(E,X(b.x),baseY,24,GRN,'');
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(X(REST),baseY+20); ctx.lineTo(X(REST),baseY+38); ctx.stroke(); ctx.setLineDash([]);
      // 구동력(주황)과 속도(파랑) 화살표 — 같은 방향이면 힘이 운동을 보태는 중
      arrow(E,X(b.x),baseY-30,X(b.x)+Fd*7,baseY-30,ORA,2.5); ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('구동력', X(b.x)+Math.max(Fd*7,0)+6, baseY-34);
      arrow(E,X(b.x),baseY+34,X(b.x)+b.vx*14,baseY+34,BLU,2.5); ctx.fillStyle=BLU; ctx.fillText('속도', X(b.x)+Math.max(b.vx*14,0)+6, baseY+50);
      var w0=Math.sqrt(s.k/s.m);
      // 이론 공명 곡선 A(ωd) = (F0/m) / √((ω0²−ωd²)²+(γωd)²), γ = c/m
      var gx0=W*0.56, gx1=W*0.95, gy0=H*0.80, gh=H*0.40;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('진폭', gx0+3, gy0-gh+4); ctx.fillText('ωd', gx1-16, gy0+14);
      function Ath(wd){ var d=(w0*w0-wd*wd), g=(s.c/s.m)*wd; return (s.F0/s.m)/Math.sqrt(d*d+g*g); }
      var Amax=Ath(w0)*1.1;
      ctx.strokeStyle='rgba(122,184,255,0.6)'; ctx.lineWidth=2; ctx.beginPath();
      for(var kx=0;kx<=60;kx++){ var wd=0.5+kx/60*4.5, x=gx0+(wd-0.5)/4.5*(gx1-gx0), y=gy0-Math.min(gh,Ath(wd)/Amax*gh); if(kx===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      var w0x=gx0+(w0-0.5)/4.5*(gx1-gx0); ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(w0x,gy0); ctx.lineTo(w0x,gy0-gh); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.textAlign='center'; ctx.fillText('ω₀='+w0.toFixed(1), w0x, gy0-gh-2);
      var mxk=gx0+(s.wd-0.5)/4.5*(gx1-gx0), myk=gy0-Math.min(gh,amp/Amax*gh);
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(mxk,myk,5,0,7); ctx.fill();
      // 읽기판
      var xr=W*0.04, yr=H*0.50, dy=H*0.07;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle=DIM;
      ctx.fillText('고정값: k = '+s.k+', m = '+s.m+', 저항 c = '+s.c.toFixed(1)+', 구동력 크기 F₀ = '+s.F0+'   (γ = c/m = '+(s.c/s.m).toFixed(1)+')', xr, yr);
      ctx.fillStyle='#dfeefb'; ctx.fillText('구동 ωd = '+s.wd.toFixed(1)+' rad/s  (진동수 f = ωd/2π = '+(s.wd/2/Math.PI).toFixed(2)+' Hz)', xr, yr+dy);
      ctx.fillStyle=GRN; ctx.fillText('최근 4초 진폭 = '+amp.toFixed(2)+'   (이론 정상값 '+Ath(s.wd).toFixed(2)+')', xr, yr+2*dy);
      ctx.fillStyle=ORA; ctx.fillText('구동력이 해 주는 일률(평균) = '+Pm.toFixed(2)+' W — 구동력과 속도가 같은 방향일수록 큼', xr, yr+3*dy);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('ωd 를 바꾼 뒤 약 10초 기다리면 진폭이 이론 정상값에 가까워집니다', xr, yr+4*dy);
      E.tapHint(W/2, H*0.94, '화면 탭 = 초기화  (구동 진동수를 ω₀에 맞춰 보세요)', true);
      E.big('구동 ωd = '+s.wd.toFixed(1)+' vs 고유 ω₀ = '+w0.toFixed(1)+'  → 진폭 '+amp.toFixed(2), '구동 진동수가 고유진동수에 가까울수록 진폭이 폭발적으로 커집니다 — 공명.'); }
  },

  // ─── 심화: 감쇠진동 (under/critical/over) ───
  { id:'phys7_01_damp', branchOf:'phys7_01', ord:1,
    enter:function(E){ var self=this; this.s={c:1,k:8,m:1,settle:0};
      this.build(); E.setOn([]);
      E.controls('<div class="ctrl"><label>저항 계수 c (N·s/m)</label><input type="range" id="cc" min="0" max="9" step="0.1" value="1"><output id="cco">1.0</output></div>');
      E.bind('#cc','input',function(e){ self.s.c=+e.target.value; self.build(); document.getElementById('cco').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); }); },
    build:function(){ var s=this.s; var w=PhysLab.world({g:0}); s.w=w; var b=w.add({x:REST+2,y:0,m:s.m,r:0.3,color:GRN}); s.b=b;
      w.force(PhysLab.F.spring(b,0,0,s.k,REST)); w.force(PhysLab.F.drag(b,s.c)); s.hist=[]; s.settle=0; },
    tap:function(E){ this.build(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6); var dx=b.x-REST;
      if(!E.frozen){ if(Math.abs(dx)<0.04 && Math.abs(b.vx)<0.04){ s.settle++; if(s.settle>90) this.build(); } else s.settle=0;
        s.hist.push(dx); if(s.hist.length>260) s.hist.shift(); }
      // 천장에 매단 용수철 — 세로 진동(감쇠)
      var cx=W*0.30, oy=H*0.31, sc=(H*0.19)/6; function Y(x){return oy+x*sc;}
      ceiling(E,cx,oy,38); vcoil(E,cx,oy,Y(b.x)-12,16,DIM); massBox(E,cx,Y(b.x),24,GRN,'');
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(cx-30,Y(REST)); ctx.lineTo(cx+30,Y(REST)); ctx.stroke(); ctx.setLineDash([]);
      // x-t
      tgraph(E, W*0.10, H*0.72, W*0.82, H*0.30, s.hist, 2.3, BLU);
      ctx.fillStyle=BLU; ctx.font='700 30px sans-serif'; ctx.textAlign='left'; ctx.fillText('변위 x', W*0.10+14, H*0.72-H*0.15-12);
      ctx.fillStyle='#dfeefb'; ctx.textAlign='right'; ctx.fillText('시간 t', W-14, H*0.72+12);
      var ccrit=2*Math.sqrt(s.k*s.m), tol=0.06, regime = s.c<ccrit-tol?'미흡감쇠(진동하며 잦아듦)':(s.c>ccrit+tol?'과대감쇠(천천히 복귀)':'거의 임계감쇠 (c_c ±'+tol+' 안)');
      // 읽기판
      var xr=W*0.56, yr=H*0.14, dy=H*0.07;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle=DIM;
      ctx.fillText('k = '+s.k+' N/m, m = '+s.m+' kg (고정)', xr, yr);
      ctx.fillStyle='#dfeefb'; ctx.fillText('저항 힘 = −c·v  (v 는 속도), c = '+s.c.toFixed(1)+' N·s/m', xr, yr+dy);
      ctx.fillStyle=ORA; ctx.fillText('임계 c_c = 2√(km) = '+ccrit.toFixed(2)+' N·s/m  (c 가 c_c 보다 작으면 미흡, 크면 과대)', xr, yr+2*dy);
      ctx.fillStyle=GRN; ctx.font='600 13px sans-serif'; ctx.fillText(regime, xr, yr+3*dy);
      if(s.settle>20){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('거의 멈췄습니다 — 잠시 뒤 다시 당겨 시작합니다', xr, yr+4*dy); }
      E.tapHint(W/2, H*0.95, '저항 c 를 바꿔 세 가지 거동을 보세요', true);
      E.big('감쇠진동 — '+regime+' (임계 c_c=2√(km)='+ccrit.toFixed(2)+')', '저항이 있으면 진동은 점점 잦아듭니다.'); }
  },

  // ─── 심화: 대진폭 진자 (등시성이 깨진다) ───
  { id:'phys7_04_amp', branchOf:'phys7_04', ord:1,
    enter:function(E){ var self=this; this.s={L:2,g:9.8,a:[0.3,2.4],om:[0,0],t:0,mt:[mk(),mk()]};
      E.controls('<div class="ctrl"><label>오른쪽 진자 시작각 (도)</label><input type="range" id="ag" min="20" max="170" step="10" value="140"><output id="ago">140</output></div>');
      E.bind('#ag','input',function(e){ self.s.a[1]=+e.target.value*Math.PI/180; self.reset(); document.getElementById('ago').textContent=e.target.value; E.blip(360,0.07); });
      this.s.a[1]=140*Math.PI/180; this.reset(); E.setOn([]); },
    reset:function(){ var s=this.s; s.th=[s.a[0],s.a[1]]; s.om=[0,0]; s.t=0; s.mt=[mk(),mk()]; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var h=1/60/6; if(!E.frozen)for(var k=0;k<6;k++){ for(var i=0;i<2;i++){ s.om[i]+= -(s.g/s.L)*Math.sin(s.th[i])*h; s.th[i]+=s.om[i]*h; } s.t+=h; feed(s.mt[0],s.th[0],s.t); feed(s.mt[1],s.th[1],s.t); }
      var L=Math.min(W*0.12,H*0.17)*s.L*0.6;
      var T0=2*Math.PI*Math.sqrt(s.L/s.g), th0=s.a[1], Tapprox=T0*(1+th0*th0/16), Texact=T0/agm(1,Math.cos(th0/2));
      [[W*0.26,'작은 각',GRN,0],[W*0.66,'큰 각',ORA,1]].forEach(function(c){ var px=c[0],py=H*0.16,th=s.th[c[3]];
        var bx=px+L*Math.sin(th), by=py+L*Math.cos(th);
        ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(px-30,py); ctx.lineTo(px+30,py); ctx.stroke();
        ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px,py+L+6); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(bx,by); ctx.stroke();
        ctx.fillStyle=c[2]; ctx.beginPath(); ctx.arc(bx,by,12,0,7); ctx.fill();
        ctx.fillStyle=c[2]; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(c[1]+' '+(s.a[c[3]]*180/Math.PI).toFixed(0)+'° ('+s.a[c[3]].toFixed(2)+' rad)', px, py+L+30); });
      // 읽기판: 두 진자의 잰 주기와 근사식
      var yb=H*0.16+L+54, dy=H*0.06;
      ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle=GRN; ctx.fillText('식 T₀ = '+T0.toFixed(2)+' s', W*0.26, yb);
      ctx.fillText(s.mt[0].T===null?'잰 주기: 기다리는 중':'잰 주기 = '+s.mt[0].T.toFixed(2)+' s', W*0.26, yb+dy);
      ctx.fillStyle=ORA; ctx.fillText(s.mt[1].T===null?'잰 주기: 기다리는 중':'잰 주기 = '+s.mt[1].T.toFixed(2)+' s  ('+(s.mt[1].T/T0).toFixed(2)+'배)', W*0.66, yb);
      ctx.fillStyle=DIM; ctx.fillText('보정식 T₀(1+θ₀²/16) = '+Tapprox.toFixed(2)+' s  (작은 각 근사)', W*0.66, yb+dy);
      ctx.fillText('정확한 값 T₀/AGM(1, cos(θ₀/2)) = '+Texact.toFixed(2)+' s', W*0.66, yb+2*dy);
      E.tapHint(W/2, H*0.96, '큰 진폭일수록 주기가 길어집니다(등시성 깨짐)', true);
      E.big('대진폭 진자 — 작은각 T₀='+T0.toFixed(2)+'s, 큰각 잰 주기 '+(s.mt[1].T===null?'…':s.mt[1].T.toFixed(2))+'s', '큰 진폭에서는 주기가 길어져 등시성이 깨집니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
