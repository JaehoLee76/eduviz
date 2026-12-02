/* 물리학 제6장 중력 — PhysLab pointGravity(1/r²)로 실제 궤도를 적분
   만유인력 F=GMm/r², 중력가속도 g=GM/R², 궤도(원/타원), 케플러 2법칙(면적속도), 탈출속도.
   궤도는 닫힌 공식을 베끼지 않고 매 프레임 1/r² 힘을 적분해 '생성'.
   골든룰: 표시 수치는 전부 현재 상태(r,v,에너지)에서 실시간 계산.
   텍스트=content/phys6.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  var GM=30, R0=4, VC=Math.sqrt(GM/R0);   // 중심중력 세기, 기준 반지름, 원궤도 속력

  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2.5;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-10*Math.cos(a-0.4),y2-10*Math.sin(a-0.4)); ctx.lineTo(x2-10*Math.cos(a+0.4),y2-10*Math.sin(a+0.4)); ctx.fill(); }

  // 궤도의 근일점 rp·원일점 ra: 에너지(단위질량당 E)와 각운동량 L 의 보존식 E·r² + GM·r − L²/2 = 0 의 두 근
  function orbitState(p){ var r=Math.hypot(p.x,p.y), v2=p.vx*p.vx+p.vy*p.vy; return {r:r, E:0.5*v2-GM/r, L:Math.abs(p.x*p.vy-p.y*p.vx)}; }
  function apsides(En,L){ var D=GM*GM+2*En*L*L; if(D<0) D=0; var q=Math.sqrt(D); return {rp:L*L/(GM+q), ra:(En<0&&GM-q>1e-9)?L*L/(GM-q):Infinity}; }

  var scenes=[

  // ══════════ 6.1 만유인력 F = GMm/r² (역제곱) ══════════
  { id:'phys6_01',
    enter:function(E){ var self=this; this.s={r:3,M:10,m:1};
      E.controls('<div class="ctrl"><label>거리 r</label><input type="range" id="rr" min="1" max="6" step="0.25" value="3"><output id="rro">3.00</output>'
        +'<label style="margin-left:14px">큰 질량 M</label><input type="range" id="mm" min="5" max="20" step="5" value="10"><output id="mmo">10</output>'
        +'<label style="margin-left:14px">작은 질량 m</label><input type="range" id="m2" min="1" max="4" step="1" value="1"><output id="m2o">1</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(2); E.blip(500-self.s.r*40,0.07); });
      E.bind('#mm','input',function(e){ self.s.M=+e.target.value; document.getElementById('mmo').textContent=e.target.value; E.blip(320,0.07); });
      E.bind('#m2','input',function(e){ self.s.m=+e.target.value; document.getElementById('m2o').textContent=e.target.value; E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, Gc=1, M=s.M, m=s.m;
      var F=Gc*M*m/(s.r*s.r), Fmax=Gc*M*m;      // Fmax: r=1 에서의 힘
      var cy=H*0.36, x0=W*0.14, scale=(W*0.46)/6, x1=x0+s.r*scale, rM=10+M*0.7, rm=6+m*3;
      // 두 질량(크기는 질량에 따라)
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(x0,cy,rM,0,7); ctx.fill();
      ctx.fillStyle='#10141a'; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('M', x0, cy); ctx.textBaseline='alphabetic';
      ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(x1,cy,rm,0,7); ctx.fill();
      ctx.fillStyle='#10141a'; ctx.textBaseline='middle'; ctx.fillText('m', x1, cy); ctx.textBaseline='alphabetic';
      // 거리선
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(x0,cy+rM+10); ctx.lineTo(x1,cy+rM+10); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('r = '+s.r.toFixed(2), (x0+x1)/2, cy+rM+26);
      // 인력 화살표(서로 끌림 — 두 화살표의 길이가 같다: 작용·반작용)
      var gap=(x1-rm-2)-(x0+rM+2), al=Math.max(4,Math.min(gap*0.45,F*9));
      arrow(E,x1-rm-2,cy,x1-rm-2-al,cy,GRN,3); arrow(E,x0+rM+2,cy,x0+rM+2+al,cy,GRN,3);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('F = '+F.toFixed(2), (x0+x1)/2, cy-rM-8);
      // 1/r² 곡선(세로 눈금: r=1 에서의 힘 = G·M·m)
      var gx0=W*0.64, gx1=W*0.93, gy0=H*0.86, gh=H*0.40;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('F  (r=1 일 때 '+Fmax.toFixed(0)+')', gx0+4, gy0-gh+4); ctx.textAlign='center';
      for(var t=1;t<=6;t++){ ctx.fillText(t, gx0+(t-1)/5*(gx1-gx0), gy0+14); } ctx.textAlign='right'; ctx.fillText('r', gx1+10, gy0+14);
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.beginPath();
      for(var k=0;k<=60;k++){ var rr=1+k/60*5, ff=Gc*M*m/(rr*rr), x=gx0+(rr-1)/5*(gx1-gx0), y=gy0-ff/Fmax*gh*0.95; if(k===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      var mx=gx0+(s.r-1)/5*(gx1-gx0), my=gy0-F/Fmax*gh*0.95;
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(mx,my,5,0,7); ctx.fill();
      // 읽기판
      var xr=W*0.06, yr=H*0.66, dy=H*0.065;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('F = G·M·m / r² = '+Gc+' × '+M+' × '+m+' / '+s.r.toFixed(2)+'² = '+F.toFixed(2)+'   (상대 단위)', xr, yr);
      ctx.fillStyle=DIM; ctx.fillText('G = 1 로 두었습니다: 계산하기 쉬운 단위일 뿐, 실제 G = 6.674×10⁻¹¹ N·m²/kg²', xr, yr+dy);
      ctx.fillText('M·m 을 2배로 하면 F 도 2배, r 을 2배로 하면 F 는 1/4  (화살표는 두 질량 사이에 들어가는 길이까지만 그립니다)', xr, yr+2*dy);
      E.tapHint(W/2, H*0.94, '거리 r·질량 M, m 을 바꿔 F 가 어떻게 변하는지 보세요', true);
      E.big('만유인력 F = G·M·m / r² = '+F.toFixed(2), '세상의 모든 질량은 서로를 끌어당깁니다.'); }
  },

  // ══════════ 6.2 중력가속도 g = GM/R² ══════════
  { id:'phys6_02',
    enter:function(E){ var self=this; this.s={M:1,R:1,fall:0,done:false};
      var w=PhysLab.world({g:9.8, floor:0, rest:0.4}); this.s.w=w;
      this.s.b=w.add({x:-0.6,y:5,m:1,r:0.3,color:GRN}); this.s.b2=w.add({x:0.6,y:5,m:5,r:0.3,color:PNK});
      var bst='background:transparent;border:1px solid #7ab8ff;color:#7ab8ff;border-radius:6px;padding:3px 10px;font-size:12px;cursor:pointer;margin-left:6px';
      E.controls('<div class="ctrl"><label>행성 질량 M (지구=1, 눈금은 10배씩)</label><input type="range" id="mm" min="-2" max="2.6" step="0.05" value="0"><output id="mmo">1.00</output>'
        +'<label style="margin-left:14px">행성 반지름 R (지구=1)</label><input type="range" id="rr" min="-0.6" max="1.1" step="0.05" value="0"><output id="rro">1.00</output>'
        +'<span style="margin-left:14px"><button id="pE" style="'+bst+'">지구</button><button id="pM" style="'+bst+'">달</button><button id="pJ" style="'+bst+'">목성</button></span></div>');
      function setMR(M,R){ self.s.M=M; self.s.R=R; document.getElementById('mm').value=Math.log10(M); document.getElementById('rr').value=Math.log10(R);
        document.getElementById('mmo').textContent=self.fmt(M); document.getElementById('rro').textContent=self.fmt(R); self.restart(); E.blip(380,0.07); }
      E.bind('#mm','input',function(e){ self.s.M=Math.pow(10,+e.target.value); document.getElementById('mmo').textContent=self.fmt(self.s.M); self.restart(); E.blip(380,0.07); });
      E.bind('#rr','input',function(e){ self.s.R=Math.pow(10,+e.target.value); document.getElementById('rro').textContent=self.fmt(self.s.R); self.restart(); E.blip(420,0.07); });
      E.bind('#pE','click',function(){ setMR(1,1); }); E.bind('#pM','click',function(){ setMR(0.0123,0.273); }); E.bind('#pJ','click',function(){ setMR(317.8,11.2); });
      E.setOn([]); },
    fmt:function(v){ return v<0.1?v.toFixed(3):(v<10?v.toFixed(2):v.toFixed(1)); },
    restart:function(){ var s=this.s; [s.b,s.b2].forEach(function(q){ q.y=5; q.vy=0; }); s.w.t=0; s.done=false; s.fall=0; },
    tap:function(E){ this.restart(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, b2=s.b2, ctx=E.ctx, W=E.W, H=E.H;
      var g=9.8*s.M/(s.R*s.R); w.g=g; w.step(1/60,6);
      if(!s.done && b.y<=0.3001){ s.done=true; s.fall=w.t; }
      if(s.done && b.y<=0.3001 && Math.abs(b.vy)<0.3){ this.restart(); }
      var topY=H*0.16, botY=H*0.70, scale=(botY-topY)/5.2, cx=W*0.40;
      // 지면
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-90,botY); ctx.lineTo(cx+90,botY); ctx.stroke();
      ctx.fillStyle='rgba(122,184,255,0.12)'; ctx.fillRect(cx-90,botY,180,26);
      // 두 공: 가벼운 공(1 kg)과 무거운 공(5 kg)을 같은 높이에서 동시에 놓는다
      ctx.strokeStyle='rgba(255,255,255,0.1)'; ctx.lineWidth=1; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(cx-60,botY-5*scale); ctx.lineTo(cx+60,botY-5*scale); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('출발 높이 5 m', cx+66, botY-5*scale+4);
      [[b,-28,8,GRN,'1 kg'],[b2,28,12,PNK,'5 kg']].forEach(function(o){ var py=botY-o[0].y*scale+0; ctx.fillStyle=o[3]; ctx.beginPath(); ctx.arc(cx+o[1],py,o[2],0,7); ctx.fill();
        ctx.fillStyle='#10141a'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(o[4].split(' ')[0], cx+o[1], py); ctx.textBaseline='alphabetic'; });
      // g 막대(지구 대비, 가득 = 지구의 3배)
      var bx=W*0.74, baseY=H*0.68, bh=H*0.40, ratio=g/9.8, fillH=Math.min(1,ratio/3)*bh;
      ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx,baseY-bh,40,bh);
      ctx.fillStyle=ORA; ctx.globalAlpha=0.85; ctx.fillRect(bx,baseY-fillH,40,fillH); ctx.globalAlpha=1;
      ctx.strokeStyle='rgba(122,184,255,0.5)'; ctx.setLineDash([4,3]); var ey=baseY-(1/3)*bh; ctx.beginPath(); ctx.moveTo(bx-8,ey); ctx.lineTo(bx+48,ey); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=BLU; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('지구 g', bx+52, ey+4);
      ctx.fillStyle=ORA; ctx.textAlign='center'; ctx.fillText('g', bx+20, baseY+16);
      ctx.fillStyle=DIM; ctx.fillText(ratio>3?'막대 눈금(지구의 3배)을 넘음':'막대 가득 = 지구의 3배', bx+20, baseY+32);
      // 읽기판
      var xr=W*0.04, yr=H*0.80, dy=H*0.062, hf=4.7;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('g = g지구 × (M/M지구) / (R/R지구)² = 9.8 × '+this.fmt(s.M)+' / '+this.fmt(s.R)+'² = '+g.toFixed(2)+' m/s²  (지구의 '+ratio.toFixed(2)+'배)', xr, yr);
      ctx.fillStyle=GRN; ctx.fillText('두 공이 땅에 닿기까지 걸린 시간: '+(s.done?s.fall.toFixed(2)+' s':'측정 중')+'   (같은 높이 5 m, 질량이 달라도 같은 시각에 닿음)', xr, yr+dy);
      ctx.fillStyle=DIM; ctx.fillText('높이 5 m 는 행성 반지름에 비해 아주 작아서 표면 값 g 를 그대로 씁니다. 왼쪽 위 단추로 달과 목성을 불러 보세요.', xr, yr+2*dy);
      E.tapHint(W/2, H*0.95, '화면 탭 = 다시 떨어뜨리기', true);
      E.big('중력가속도 g = GM/R² = '+g.toFixed(2)+' m/s²  (지구의 '+(g/9.8).toFixed(2)+'배)', '행성이 무거울수록 세게 당기고 중심에서 멀수록 약해집니다.'); }
  },

  // ══════════ 6.3 궤도 운동 — 1/r² 힘이 만드는 원·타원 ══════════
  { id:'phys6_03',
    enter:function(E){ var self=this; this.s={vf:1.0,trail:[],note:0,msg:'',el:null,rv:6};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var sun=w.add({x:0,y:0,m:1000,r:0.5,fixed:true,color:ORA}); this.s.sun=sun;
      var p=w.add({x:R0,y:0,m:1,r:0.22,vx:0,vy:VC,color:BLU}); this.s.p=p;
      w.force(PhysLab.F.pointGravity(sun, GM));
      E.controls('<div class="ctrl"><label>발사 속력 (원궤도 속력의 몇 배, 1.00 = 원궤도)</label><input type="range" id="vf" min="0.75" max="1.6" step="0.01" value="1.00"><output id="vfo">1.00</output></div>');
      E.bind('#vf','input',function(e){ self.s.vf=+e.target.value; document.getElementById('vfo').textContent=(+e.target.value).toFixed(2); self.relaunch(); E.blip(380,0.07); });
      this.relaunch(); E.setOn([]); },
    relaunch:function(msg){ var s=this.s, p=s.p; p.x=R0; p.y=0; p.vx=0; p.vy=s.vf*VC; s.trail=[]; s.msg=msg||''; s.note=msg?150:0;
      var st=orbitState(p); s.el=apsides(st.E,st.L); s.rv=(st.E<0)?Math.min(Math.max(6,s.el.ra*1.1),22):16; },
    tap:function(E){ this.relaunch(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, p=s.p, sun=s.sun, ctx=E.ctx, W=E.W, H=E.H;
      w.step(1/60,6);
      var st=orbitState(p), r=st.r, v=Math.hypot(p.vx,p.vy);
      if(r<sun.r+p.r+0.05 || r>s.rv*1.3) this.relaunch(st.E<0?'아주 길쭉한 타원이라 한참 걸려서 돌아옵니다 — 처음 자리에서 다시 발사합니다':'에너지가 0 이상이라 영영 떠났습니다 — 처음 자리에서 다시 발사합니다');
      var sc=Math.min(W*0.30,H*0.40)/s.rv, ox=W*0.44, oy=H*0.44, view=PhysLab.view(ox,oy,sc); s.view=view;
      if(!E.frozen){ s.trail.push([p.x,p.y]); if(s.trail.length>700) s.trail.shift(); if(s.note>0) s.note--; }
      ctx.strokeStyle='rgba(122,184,255,0.4)'; ctx.lineWidth=1.5; ctx.beginPath();
      s.trail.forEach(function(q,i){ if(i===0)ctx.moveTo(view.X(q[0]),view.Y(q[1])); else ctx.lineTo(view.X(q[0]),view.Y(q[1])); }); ctx.stroke();
      // 태양
      ctx.fillStyle=ORA; ctx.globalAlpha=0.9; ctx.beginPath(); ctx.arc(ox,oy,12,0,7); ctx.fill(); ctx.globalAlpha=1;
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('태양', ox, oy+26);
      // 출발점은 언제나 근일점(빠르게 쏨) 또는 원일점(느리게 쏨). 반대편 끝은 에너지·각운동량 보존식으로 구한 값
      var circ=Math.abs(s.vf-1)<0.015, fast=s.vf>1, other=fast?s.el.ra:s.el.rp;
      if(!circ){
        ctx.font='12px sans-serif'; ctx.fillStyle=DIM; ctx.textAlign='center';
        ctx.beginPath(); ctx.arc(view.X(R0),view.Y(0),3,0,7); ctx.fill(); ctx.fillText(fast?'근일점':'원일점', view.X(R0), view.Y(0)+18);
        if(other<s.rv*1.2){ ctx.beginPath(); ctx.arc(view.X(-other),view.Y(0),3,0,7); ctx.fill(); ctx.fillText(fast?'원일점':'근일점', view.X(-other), view.Y(0)+18); }
      }
      // 행성 + 속도
      var px=view.X(p.x), py=view.Y(p.y);
      arrow(E,px,py,px+p.vx/v*v*12,py-p.vy/v*v*12,GRN,2);
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v='+v.toFixed(2), px+p.vx*12+4, py-p.vy*12-6);
      ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(px,py,7,0,7); ctx.fill();
      var type=circ?'원궤도':(st.E<0?'타원궤도 (묶임)':'탈출 궤도 (영영 떠남)');
      var where='';
      if(st.E<0){ if(Math.abs(r-s.el.ra)<0.03*s.el.ra) where=' · 지금 원일점 근처'; else if(Math.abs(r-s.el.rp)<0.03*s.el.rp) where=' · 지금 근일점 근처'; }
      // 읽기판
      var xr=W*0.04, yr=H*0.78, dy=H*0.062;
      ctx.textAlign='left'; ctx.font='600 14px sans-serif'; ctx.fillStyle=circ?GRN:(st.E<0?BLU:ORA);
      ctx.fillText(type+'   E = ½v² − GM/r = '+st.E.toFixed(2)+(st.E<0?'  (0보다 작으면 묶임)':'  (0 이상이면 탈출)'), xr, yr);
      ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('GM = '+GM+', 출발 반지름 '+R0+' (단위 없는 값) · 출발 속력 v₀ = '+s.vf.toFixed(2)+' × √(GM/r) = '+(s.vf*VC).toFixed(2), xr, yr+dy);
      ctx.fillStyle=DIM; ctx.fillText('지금 r = '+r.toFixed(2)+'  · 근일점 rp = '+s.el.rp.toFixed(2)+(isFinite(s.el.ra)?'  · 원일점 ra = '+s.el.ra.toFixed(2):'  · 원일점 없음(탈출)')+where, xr, yr+2*dy);
      if(s.note>0){ ctx.fillStyle=ORA; ctx.textAlign='center'; ctx.font='13px sans-serif'; ctx.fillText(s.msg, W/2, H*0.10); }
      E.tapHint(W/2, H*0.94, '화면 탭 = 재발사', true);
      E.big(type+' — r = '+r.toFixed(2)+', v = '+v.toFixed(2), '행성은 끈에 매여 있지 않습니다 — 오직 중력에 끊임없이 안쪽으로 휘어지며 도는 것이죠.'); }
  },

  // ══════════ 6.4 케플러 2법칙 — 같은 시간, 같은 면적 ══════════
  { id:'phys6_04',
    enter:function(E){ var self=this; this.s={trail:[],done:[],cur:[],areal0:1};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var sun=w.add({x:0,y:0,m:1000,r:0.5,fixed:true,color:ORA}); this.s.sun=sun;
      var p=w.add({x:R0,y:0,m:1,r:0.22,vx:0,vy:0.78*VC,color:BLU}); this.s.p=p;   // 타원(출발점이 원일점, 안쪽으로 떨어짐)
      w.force(PhysLab.F.pointGravity(sun, GM));
      this.restart(); E.setOn([]); },
    restart:function(){ var s=this.s, p=s.p; p.x=R0; p.y=0; p.vx=0; p.vy=0.78*VC; s.trail=[]; s.done=[]; s.cur=[[p.x,p.y]]; s.areal0=0.5*Math.abs(p.x*p.vy-p.y*p.vx); },
    tap:function(E){ this.restart(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, p=s.p, sun=s.sun, ctx=E.ctx, W=E.W, H=E.H;
      w.step(1/60,6);
      var r=Math.hypot(p.x,p.y), v=Math.hypot(p.vx,p.vy);
      if(r<sun.r+p.r+0.05 || r>16) this.restart();
      var sc=Math.min(W*0.26,H*0.34)/5.4, ox=W*0.36, oy=H*0.44, view=PhysLab.view(ox,oy,sc); s.view=view;
      // 면적속도(케플러2) = ½|x·vy − y·vx|. 0.5초(30프레임)마다 한 부채꼴을 마감하고 그 넓이를 셈
      var areal=0.5*Math.abs(p.x*p.vy-p.y*p.vx);
      if(!E.frozen){ s.trail.push([p.x,p.y]); if(s.trail.length>1200) s.trail.shift();
        s.cur.push([p.x,p.y]);
        if(s.cur.length>30){ var pts=s.cur, ar=0, rs=0; for(var i=0;i<pts.length-1;i++){ ar+=0.5*(pts[i][0]*pts[i+1][1]-pts[i+1][0]*pts[i][1]); } pts.forEach(function(q){ rs+=Math.hypot(q[0],q[1]); });
          s.done.push({pts:pts,area:Math.abs(ar),rm:rs/pts.length}); if(s.done.length>11) s.done.shift(); s.cur=[[p.x,p.y]]; } }
      // 궤도 자취
      ctx.strokeStyle='rgba(122,184,255,0.3)'; ctx.lineWidth=1.2; ctx.beginPath();
      s.trail.forEach(function(q,i){ if(i===0)ctx.moveTo(view.X(q[0]),view.Y(q[1])); else ctx.lineTo(view.X(q[0]),view.Y(q[1])); }); ctx.stroke();
      // 마감된 부채꼴(각각 0.5초 동안 쓸고 간 넓이)
      function fan(pts,alpha,col){ ctx.fillStyle=col; ctx.globalAlpha=alpha; ctx.beginPath(); ctx.moveTo(ox,oy); pts.forEach(function(q){ ctx.lineTo(view.X(q[0]),view.Y(q[1])); }); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1; }
      s.done.forEach(function(d,i){ fan(d.pts,0.16,i%2?'#5fd6a8':'#7ab8ff'); });
      fan(s.cur,0.35,'#5fd6a8');
      // 가장 가까울 때와 가장 멀 때의 부채꼴을 강조하고 넓이를 적는다
      var nearD=null, farD=null; s.done.forEach(function(d){ if(!nearD||d.rm<nearD.rm) nearD=d; if(!farD||d.rm>farD.rm) farD=d; });
      if(nearD&&farD&&farD.rm-nearD.rm>0.3){ [[nearD,'#ffb27a'],[farD,'#f4a0c0']].forEach(function(o){ var d=o[0]; ctx.strokeStyle=o[1]; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(ox,oy); d.pts.forEach(function(q){ ctx.lineTo(view.X(q[0]),view.Y(q[1])); }); ctx.closePath(); ctx.stroke();
        var mid=d.pts[15]; ctx.fillStyle=o[1]; ctx.font='12px sans-serif'; ctx.textAlign='center'; var dx=view.X(mid[0])-ox, dy=view.Y(mid[1])-oy, dd=Math.hypot(dx,dy)||1; ctx.fillText('넓이 '+d.area.toFixed(2), ox+dx+dx/dd*34, oy+dy+dy/dd*18); }); }
      // 태양·행성·반지름선
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(view.X(p.x),view.Y(p.y)); ctx.stroke();
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(ox,oy,11,0,7); ctx.fill();
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('태양', ox, oy+25);
      ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(view.X(p.x),view.Y(p.y),7,0,7); ctx.fill();
      // 면적속도 막대(눈금: 처음 값의 1.6배까지, 점선 = 처음 값)
      var bx=W*0.80, baseY=H*0.66, bh=H*0.36, full=s.areal0*1.6, hh=Math.min(1,areal/full)*bh;
      ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx,baseY-bh,40,bh);
      ctx.fillStyle=GRN; ctx.globalAlpha=0.85; ctx.fillRect(bx,baseY-hh,40,hh); ctx.globalAlpha=1;
      ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(bx-6,baseY-s.areal0/full*bh); ctx.lineTo(bx+46,baseY-s.areal0/full*bh); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(areal.toFixed(3), bx+20, baseY-hh-6);
      ctx.fillStyle=GRN; ctx.fillText('dA/dt', bx+20, baseY+16);
      // 읽기판
      var xr=W*0.04, yr=H*0.80, dy=H*0.062;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('면적속도 dA/dt = ½|r × v| = '+areal.toFixed(3)+'  (처음 값 '+s.areal0.toFixed(3)+')  ·  같은 시간 = 0.5초  ·  지금 r = '+r.toFixed(1)+', v = '+v.toFixed(2), xr, yr);
      if(nearD&&farD&&farD.rm-nearD.rm>0.3){ ctx.fillStyle=ORA; ctx.fillText('가까울 때(r 평균 '+nearD.rm.toFixed(1)+') 쓸고 간 넓이 = '+nearD.area.toFixed(3), xr, yr+dy);
        ctx.fillStyle=PNK; ctx.fillText('멀 때(r 평균 '+farD.rm.toFixed(1)+') 쓸고 간 넓이 = '+farD.area.toFixed(3)+'  → 같다', xr, yr+2*dy); }
      else { ctx.fillStyle=DIM; ctx.fillText('한 바퀴 돌며 0.5초마다 부채꼴을 쌓는 중입니다…', xr, yr+dy); }
      E.tapHint(W/2, H*0.95, '화면 탭=재시작 — 근일점(빠름)·원일점(느림)', true);
      E.big('면적속도 dA/dt = '+areal.toFixed(2)+'  (어디서나 일정)', '케플러 2법칙: 태양–행성 선분이 같은 시간에 같은 넓이를 쓸어냅니다.'); }
  },

  // ══════════ 6.5 탈출속도 — 묶일까, 벗어날까(에너지) ══════════
  { id:'phys6_05',
    enter:function(E){ var self=this; this.s={vf:1.0,trail:[],note:0,msg:'',el:null,rv:6,mx:9};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var sun=w.add({x:0,y:0,m:1000,r:0.5,fixed:true,color:ORA}); this.s.sun=sun;
      var p=w.add({x:R0,y:0,m:1,r:0.22,vx:0,vy:VC,color:BLU}); this.s.p=p;
      w.force(PhysLab.F.pointGravity(sun, GM));
      E.controls('<div class="ctrl"><label>발사 속력 (원궤도=1.00, 탈출=√2≈1.41)</label><input type="range" id="vf" min="0.6" max="1.6" step="0.01" value="1.00"><output id="vfo">1.00</output></div>');
      E.bind('#vf','input',function(e){ self.s.vf=+e.target.value; document.getElementById('vfo').textContent=(+e.target.value).toFixed(2); self.relaunch(); E.blip(380,0.07); });
      this.relaunch(); E.setOn([]); },
    relaunch:function(msg){ var s=this.s, p=s.p; p.x=R0; p.y=0; p.vx=0; p.vy=s.vf*VC; s.trail=[]; s.msg=msg||''; s.note=msg?150:0;
      var st=orbitState(p); s.el=apsides(st.E,st.L); s.rv=(st.E<0)?Math.min(Math.max(6,s.el.ra*1.1),22):16;
      s.mx=Math.max(GM/s.el.rp, st.E+GM/s.el.rp, Math.abs(st.E))*1.08; },   // 막대 눈금: 이 궤도에서 나올 수 있는 가장 큰 값까지 들어가게
    tap:function(E){ this.relaunch(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, p=s.p, sun=s.sun, ctx=E.ctx, W=E.W, H=E.H;
      w.step(1/60,6);
      var r=Math.hypot(p.x,p.y), v=Math.hypot(p.vx,p.vy);
      if(r<sun.r+p.r+0.05 || r>s.rv*1.3) this.relaunch(s.vf<Math.SQRT2-0.0001?'에너지 합이 0보다 작아 묶여 있지만 아주 멀리 갔다 와서 — 처음 자리에서 다시 발사합니다':'에너지 합이 0 이상이라 영영 떠났습니다 — 처음 자리에서 다시 발사합니다');
      var sc=Math.min(W*0.22,H*0.30)/s.rv, ox=W*0.30, oy=H*0.44, view=PhysLab.view(ox,oy,sc); s.view=view;
      if(!E.frozen){ s.trail.push([p.x,p.y]); if(s.trail.length>700) s.trail.shift(); if(s.note>0) s.note--; }
      ctx.strokeStyle='rgba(122,184,255,0.35)'; ctx.lineWidth=1.3; ctx.beginPath();
      s.trail.forEach(function(q,i){ if(i===0)ctx.moveTo(view.X(q[0]),view.Y(q[1])); else ctx.lineTo(view.X(q[0]),view.Y(q[1])); }); ctx.stroke();
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(ox,oy,11,0,7); ctx.fill();
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('태양', ox, oy+25);
      var px=view.X(p.x), py=view.Y(p.y);
      arrow(E,px,py,px+p.vx*12,py-p.vy*12,GRN,2);
      ctx.fillStyle=GRN; ctx.textAlign='left'; ctx.fillText('v='+v.toFixed(2), px+p.vx*12+4, py-p.vy*12-6);
      ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(px,py,6,0,7); ctx.fill();
      // 에너지: 운동E=½v², 위치E=−GM/r(무한히 먼 곳을 0으로 잡음), 합
      var KE=0.5*v*v, PE=-GM/r, tot=KE+PE, vesc=Math.SQRT2*VC, bound=tot<0;
      var bx=W*0.62, baseY=H*0.52, bh=H*0.22, mx=s.mx;   // 0 기준 위=+, 아래=−
      [['운동E',KE],['위치E',PE],['합',tot]].forEach(function(it,i){ var val=it[1], x=bx+i*76, hh=Math.max(-1,Math.min(1,val/mx))*bh;
        ctx.fillStyle=(i===0?GRN:i===1?PNK:(bound?BLU:ORA)); ctx.globalAlpha=0.85;
        if(hh>=0) ctx.fillRect(x,baseY-hh,48,hh); else ctx.fillRect(x,baseY,48,-hh); ctx.globalAlpha=1;
        ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(val.toFixed(1), x+24, val>=0?baseY-hh-5:baseY+14);
        ctx.fillStyle=DIM; ctx.fillText(it[0], x+24, baseY+bh+16); });
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(bx-10,baseY); ctx.lineTo(bx+236,baseY); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('0 = 무한히 먼 곳의 위치E', bx-10, baseY+bh+34);
      // 읽기판
      var xr=W*0.04, yr=H*0.80, dy=H*0.062;
      ctx.textAlign='left'; ctx.font='600 14px sans-serif'; ctx.fillStyle=bound?BLU:ORA;
      ctx.fillText('합 E = '+KE.toFixed(2)+' + ('+PE.toFixed(2)+') = '+tot.toFixed(2)+(bound?'  → 0보다 작음: 묶임(되돌아옴)':'  → 0 이상: 탈출(영영 떠남)'), xr, yr);
      ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('발사 속력 v₀ = '+(s.vf*VC).toFixed(2)+'  vs  탈출속력 √(2GM/r₀) = '+vesc.toFixed(2)+'   (질량 m = 1, GM = '+GM+')', xr, yr+dy);
      if(s.note>0){ ctx.fillStyle=ORA; ctx.textAlign='center'; ctx.fillText(s.msg, W/2, H*0.10); }
      E.tapHint(W/2, H*0.94, '화면 탭 = 재발사', true);
      E.big('v = '+v.toFixed(2)+'  vs  탈출속도 '+vesc.toFixed(2)+'  →  '+(bound?'묶임(궤도로 되돌아옴)':'탈출!(영영 떠남)'), '총 에너지의 부호 하나가 운명을 가릅니다.'); }
  },

  // ─── 심화: 케플러 3법칙 T²∝a³ (branchOf phys6_03) ───
  { id:'phys6_03_kepler3', branchOf:'phys6_03', ord:1,
    enter:function(E){ var self=this; this.s={a:4};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var sun=w.add({x:0,y:0,m:1000,r:0.5,fixed:true,color:ORA}); this.s.sun=sun;
      this.s.pl=[{a:4,col:BLU,name:'파랑'},{a:2.5,col:GRN,name:'초록'},{a:6,col:PNK,name:'분홍'}];
      this.s.pl.forEach(function(q){ q.b=w.add({x:q.a,y:0,m:1,r:0.22,vx:0,vy:Math.sqrt(GM/q.a),color:q.col}); self.reset(q); });
      w.force(PhysLab.F.pointGravity(sun, GM));
      E.controls('<div class="ctrl"><label>파랑 행성의 궤도 반지름 a</label><input type="range" id="aa" min="2" max="8" step="0.5" value="4"><output id="aao">4.0</output></div>');
      E.bind('#aa','input',function(e){ var q=self.s.pl[0]; q.a=+e.target.value; q.b.x=q.a; q.b.y=0; q.b.vx=0; q.b.vy=Math.sqrt(GM/q.a); self.reset(q); document.getElementById('aao').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    reset:function(q){ q.trail=[]; q.T=null; q.cum=0; q.prev=0; q.t0=this.s.w.t; },
    draw:function(E){ var s=this.s, w=s.w, ctx=E.ctx, W=E.W, H=E.H;
      // 한 화면 프레임에 두 걸음 진행(주기를 기다리는 시간을 줄임). 각 행성이 한 바퀴(누적 각 2π)를 돈 시간을 직접 잼
      for(var k=0;k<2;k++){ w.step(1/60,6);
        if(!E.frozen) s.pl.forEach(function(q){ var b=q.b, ang=Math.atan2(b.y,b.x), d=ang-q.prev; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI;
          q.cum+=d; q.prev=ang; if(q.T===null && q.cum>=2*Math.PI) q.T=(w.t-q.t0)-(q.cum-2*Math.PI)/d*(1/60); }); }
      if(!E.frozen) s.pl.forEach(function(q){ q.trail.push([q.b.x,q.b.y]); if(q.trail.length>400) q.trail.shift(); });
      var sc=Math.min(W*0.024,H*0.04), ox=W*0.28, oy=H*0.40, v=PhysLab.view(ox,oy,sc); s.view=v;
      s.pl.forEach(function(q){
        ctx.strokeStyle='rgba(255,255,255,0.08)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(ox,oy,q.a*sc,0,7); ctx.stroke();
        ctx.strokeStyle=q.col; ctx.globalAlpha=0.35; ctx.lineWidth=1.4; ctx.beginPath(); q.trail.forEach(function(t,i){ if(i===0)ctx.moveTo(v.X(t[0]),v.Y(t[1])); else ctx.lineTo(v.X(t[0]),v.Y(t[1])); }); ctx.stroke(); ctx.globalAlpha=1;
        ctx.fillStyle=q.col; ctx.beginPath(); ctx.arc(v.X(q.b.x),v.Y(q.b.y),6,0,7); ctx.fill(); });
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(ox,oy,10,0,7); ctx.fill();
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('태양', ox, oy+24);
      // 이론 기울기 4π²/GM 과 잰 값 비교
      var kth=4*Math.PI*Math.PI/GM;
      var gx0=W*0.62, gx1=W*0.94, gy0=H*0.62, gh=H*0.44, a3max=512;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('T² (잰 값)',gx0+3,gy0-gh+4); ctx.textAlign='right'; ctx.fillText('a³',gx1,gy0+16);
      ctx.strokeStyle='rgba(95,214,168,0.7)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0-gh); ctx.stroke();
      ctx.fillStyle=GRN; ctx.textAlign='right'; ctx.fillText('이론 직선 T² = '+kth.toFixed(3)+'·a³', gx1, gy0-gh-6);
      s.pl.forEach(function(q){ if(q.T!==null){ var a3=q.a*q.a*q.a, x=gx0+a3/a3max*(gx1-gx0), y=gy0-(q.T*q.T)/(kth*a3max)*gh; ctx.fillStyle=q.col; ctx.beginPath(); ctx.arc(x,y,5,0,7); ctx.fill(); } });
      // 읽기판: 행성마다 잰 주기와 T²/a³
      var xr=W*0.04, yr=H*0.76, dy=H*0.06;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      s.pl.forEach(function(q,i){ ctx.fillStyle=q.col; var a3=q.a*q.a*q.a;
        ctx.fillText(q.name+' 행성  a = '+q.a.toFixed(1)+'  ·  '+(q.T===null?'한 바퀴 도는 시간을 재는 중…':'잰 주기 T = '+q.T.toFixed(2)+'  →  T²/a³ = '+(q.T*q.T/a3).toFixed(3)), xr, yr+i*dy); });
      ctx.fillStyle=DIM; ctx.fillText('이론: T²/a³ = 4π²/GM = '+kth.toFixed(3)+'  (GM = '+GM+')', xr, yr+3*dy);
      E.tapHint(W/2, H*0.96, '궤도 반지름 a를 바꿔도 T²/a³는 일정', true);
      E.big('케플러 3법칙: T² ∝ a³  (이론 T²/a³ = '+kth.toFixed(3)+')', '공전주기의 제곱은 궤도 반지름의 세제곱에 비례합니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
