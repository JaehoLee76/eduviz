/* 물리학 제5장 회전운동 — 회전 EOM을 매 프레임 적분(병진 PhysLab의 회전판)
   각속도/각가속도, 토크 τ=Iα, 관성모멘트 I, 각운동량 보존 L=Iω, 구심력(스프링 끈).
   회전은 ω,θ를 반암시적 오일러로 직접 적분(엔진 시뮬레이션 정신). 구심력은 PhysLab 스프링으로.
   골든룰: 표시 수치는 전부 현재 상태(θ,ω,I,v,r)에서 실시간 계산.
   텍스트=content/phys5.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';

  // 회전 반암시적 오일러 적분(서브스텝)
  function spin(s, alpha){ var h=1/60/6; for(var i=0;i<6;i++){ s.om += alpha*h; s.th += s.om*h; } }
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2.5;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-10*Math.cos(a-0.4),y2-10*Math.sin(a-0.4)); ctx.lineTo(x2-10*Math.cos(a+0.4),y2-10*Math.sin(a+0.4)); ctx.fill(); }
  function disk(E,cx,cy,R,col){ var ctx=E.ctx; ctx.fillStyle=col; ctx.globalAlpha=0.14; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill(); ctx.globalAlpha=1;
    ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke(); }

  var scenes=[

  // ══════════ 5.1 각속도·각가속도 — v = rω ══════════
  { id:'phys5_01',
    enter:function(E){ var self=this; this.s={alpha:1.2,th:0,om:0,r:2,note:0};
      E.controls('<div class="ctrl"><label>각가속도 α (rad/s²)</label><input type="range" id="aa" min="0" max="3" step="0.2" value="1.2"><output id="aao">1.2</output></div>');
      E.bind('#aa','input',function(e){ self.s.alpha=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(1); E.blip(380,0.07); });
      E.setOn([]); },
    tap:function(E){ this.s.th=0; this.s.om=0; this.s.note=0; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      if(!E.frozen){ spin(s, s.alpha); if(s.om>7){ s.om=0; s.th=0; s.note=150; } if(s.note>0) s.note--; }
      var cx=W*0.34, cy=H*0.46, R=Math.min(W*0.20,H*0.30), v=s.r*s.om;
      disk(E,cx,cy,R,BLU);
      // 회전 표시 반경선 + 점들
      for(var k=0;k<6;k++){ var a=s.th+k*Math.PI/3; ctx.strokeStyle='rgba(122,184,255,0.4)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+R*Math.cos(a),cy+R*Math.sin(a)); ctx.stroke(); }
      var rx=cx+R*Math.cos(s.th), ry=cy+R*Math.sin(s.th);
      arrow(E,cx,cy,rx,ry,ORA,3);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('r='+s.r+' m', cx+R*0.5*Math.cos(s.th)-12, cy+R*0.5*Math.sin(s.th)-8);
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(rx,ry,8,0,7); ctx.fill();
      // 접선 속도 벡터(반경에 수직)
      var tx=-Math.sin(s.th), ty=Math.cos(s.th), vl=v*10;
      arrow(E,rx,ry,rx+tx*vl,ry+ty*vl,GRN,2.5);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('v='+v.toFixed(1), rx+tx*vl+6, ry+ty*vl);
      // 읽기판: 각도·각속도·각가속도 — 모두 지금 상태에서 읽은 값
      var px0=W*0.64, py0=H*0.26, dy=H*0.075;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle=ORA; ctx.fillText('θ 각도 = '+s.th.toFixed(2)+' rad  ('+(s.th/(2*Math.PI)).toFixed(2)+' 바퀴)', px0, py0);
      ctx.fillStyle=BLU; ctx.fillText('ω 각속도 = '+s.om.toFixed(2)+' rad/s', px0, py0+dy);
      ctx.fillStyle='#dfeefb'; ctx.fillText('α 각가속도 = '+s.alpha.toFixed(1)+' rad/s²', px0, py0+2*dy);
      ctx.fillStyle=GRN; ctx.fillText('v = r·ω = '+s.r+' × '+s.om.toFixed(2)+' = '+v.toFixed(2)+' m/s', px0, py0+3*dy);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      var msg=s.note>0?'ω 가 7 rad/s 에 닿아 처음부터 다시 가속합니다':(s.alpha===0&&s.om===0?'α = 0 이면 ω 가 늘지 않아 원판이 서 있습니다. α 를 올려 보세요':'');
      if(msg){ ctx.textAlign='center'; ctx.fillText(msg, cx, cy+R+24); }
      E.tapHint(W/2, H*0.88, '화면 탭 = 멈춤·재가속', true);
      E.big('ω = '+s.om.toFixed(2)+' rad/s,   v = rω = '+v.toFixed(2)+' m/s', '도는 물체는 각도로 이야기합니다: 각가속도 α가 각속도 ω를 키우고(ω=∫α dt), 그 ω가 각도 θ를 늘립니다. 가장자리 한 점이 실제로 내달리는 속력은 v=rω, 중심에서 멀수록 빠릅니다(r='+s.r+' m).'); }
  },

  // ══════════ 5.2 토크 τ = r·F — 회전의 '힘' ══════════
  { id:'phys5_02',
    enter:function(E){ var self=this; this.s={r:1.5,F:4,phi:90,th:-0.4,om:0,I:2,note:0};
      E.controls('<div class="ctrl"><label>지렛대 r (m)</label><input type="range" id="rr" min="0.5" max="2.5" step="0.1" value="1.5"><output id="rro">1.5</output>'
        +'<label style="margin-left:14px">힘 F (N)</label><input type="range" id="ff" min="1" max="8" step="0.5" value="4"><output id="ffo">4.0</output>'
        +'<label style="margin-left:14px">힘의 방향 φ (도)</label><input type="range" id="ph" min="0" max="180" step="15" value="90"><output id="pho">90</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#ff','input',function(e){ self.s.F=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.07); });
      E.bind('#ph','input',function(e){ self.s.phi=+e.target.value; document.getElementById('pho').textContent=e.target.value; E.blip(400,0.07); });
      E.setOn([]); },
    tap:function(E){ this.s.th=-0.4; this.s.om=0; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 지렛대 방향(rx,ry)과 힘의 방향(dx,dy). 토크 = r × F 의 크기와 부호를 벡터 곱으로 계산 = r·F·sinφ
      var ph=s.phi*Math.PI/180, rx=Math.cos(s.th), ry=Math.sin(s.th), dx=Math.cos(s.th+ph), dy=Math.sin(s.th+ph);
      var tau=s.r*s.F*(rx*dy-ry*dx), alpha=tau/s.I;
      if(!E.frozen){ spin(s, alpha); if(s.om>7){ s.om=0; s.th=-0.4; s.note=150; } if(s.note>0) s.note--; }
      var cx=W*0.34, cy=H*0.46, scale=Math.min(W*0.12,H*0.17);
      // 돌려지는 물체(I=2 고정: 지렛대 길이를 바꿔도 이 물체는 그대로)
      disk(E,cx,cy,0.42*scale,BLU);
      ctx.fillStyle=DIM; ctx.beginPath(); ctx.arc(cx,cy,5,0,7); ctx.fill();
      // 지렛대(길이 r)
      var ex=cx+s.r*scale*rx, ey=cy+s.r*scale*ry;
      ctx.strokeStyle='rgba(223,238,251,0.75)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(ex,ey); ctx.stroke();
      // 끝에 걸리는 힘(방향 φ)
      arrow(E,ex,ey,ex+dx*s.F*10,ey+dy*s.F*10,ORA,3);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign=(dx>=0?'left':'right'); ctx.fillText('F='+s.F.toFixed(1)+' N', ex+dx*s.F*10+(dx>=0?8:-8), ey+dy*s.F*10+(dy>=0?12:-4));
      ctx.fillStyle=DIM; ctx.fillText('r='+s.r.toFixed(1)+' m', (cx+ex)/2+6, (cy+ey)/2-8);
      // 읽기판
      var px0=W*0.62, py0=H*0.26, ddy=H*0.075;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle=BLU; ctx.fillText('I = '+s.I+' kg·m² (돌려지는 물체, 고정)', px0, py0-ddy);
      ctx.fillStyle=DIM; ctx.fillText('φ = 지렛대와 힘 사이의 각 = '+s.phi+'°', px0, py0);
      ctx.fillStyle=GRN; ctx.fillText('τ = r·F·sinφ = '+s.r.toFixed(1)+' × '+s.F.toFixed(1)+' × '+Math.sin(ph).toFixed(2)+' = '+tau.toFixed(1)+' N·m', px0, py0+ddy);
      ctx.fillStyle='#dfeefb'; ctx.fillText('α = τ/I = '+tau.toFixed(1)+' / '+s.I+' = '+alpha.toFixed(2)+' rad/s²', px0, py0+2*ddy);
      ctx.fillStyle=BLU; ctx.fillText('ω = '+s.om.toFixed(2)+' rad/s', px0, py0+3*ddy);
      if(Math.abs(Math.sin(ph))<0.05){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('힘이 지렛대와 나란해서 돌리지 못합니다', px0, py0+4*ddy); }
      if(s.note>0){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('ω 가 7 rad/s 에 닿아 처음부터 다시 가속합니다', px0, py0+5*ddy); }
      E.tapHint(W/2, H*0.88, '화면 탭 = 정지', true);
      E.big('토크 τ = r·F·sinφ = '+tau.toFixed(1)+' N·m  →  α = τ/I = '+alpha.toFixed(2)+' rad/s²', '토크는 돌리는 능력입니다.'); }
  },

  // ══════════ 5.3 관성모멘트 I — 질량 분포가 회전 저항 ══════════
  { id:'phys5_03',
    enter:function(E){ var self=this; this.s={d:1.5,th:0,om:0,tau:6,m:1,note:0};
      E.controls('<div class="ctrl"><label>질량 위치 d (m)</label><input type="range" id="dd" min="0.4" max="2.4" step="0.1" value="1.5"><output id="ddo">1.5</output></div>');
      E.bind('#dd','input',function(e){ self.s.d=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    tap:function(E){ this.s.th=0; this.s.om=0; this.s.note=0; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var I=2*s.m*s.d*s.d, alpha=s.tau/I; if(!E.frozen){ spin(s, alpha); if(s.om>7){ s.om=0; s.note=120; } if(s.note>0) s.note--; }
      var cx=W*0.36, cy=H*0.46, scale=Math.min(W*0.14,H*0.19);
      ctx.fillStyle=DIM; ctx.beginPath(); ctx.arc(cx,cy,5,0,7); ctx.fill();
      // 막대(축) 양끝에 질량
      var tx=Math.cos(s.th), ty=Math.sin(s.th), L=s.d*scale;
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-tx*L,cy-ty*L); ctx.lineTo(cx+tx*L,cy+ty*L); ctx.stroke();
      [1,-1].forEach(function(sgn){ var mx=cx+sgn*tx*L, my=cy+sgn*ty*L; ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(mx,my,12,0,7); ctx.fill();
        ctx.fillStyle='#10141a'; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('m', mx, my); ctx.textBaseline='alphabetic'; });
      // 거리 d 라벨(중심→한쪽 질량)
      // 읽기판 — 질량·토크·I·α 를 모두 보여 줘서 손으로도 확인할 수 있게
      var px0=W*0.62, py0=H*0.26, dy=H*0.075;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle=ORA; ctx.fillText('질량 m = '+s.m+' kg 두 개, 같은 토크 τ = '+s.tau+' N·m', px0, py0);
      ctx.fillStyle=BLU; ctx.fillText('I = Σmr² = m·d² + m·d² = 2 × '+s.m+' × '+s.d.toFixed(1)+'² = '+I.toFixed(2)+' kg·m²', px0, py0+dy);
      ctx.fillStyle='#dfeefb'; ctx.fillText('α = τ/I = '+s.tau+' / '+I.toFixed(2)+' = '+alpha.toFixed(2)+' rad/s²', px0, py0+2*dy);
      ctx.fillStyle=GRN; ctx.fillText('ω = '+s.om.toFixed(2)+' rad/s', px0, py0+3*dy);
      if(s.note>0){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('ω 가 7 rad/s 에 닿아 처음부터 다시 가속합니다', cx, cy+scale+34); }
      E.tapHint(W/2, H*0.88, '화면 탭 = 정지', true);
      E.big('I = 2m·d² = '+I.toFixed(2)+' kg·m²  →  같은 토크에 α = '+alpha.toFixed(2)+' rad/s²', '관성모멘트 I는 돌려지지 않으려는 고집입니다.'); }
  },

  // ══════════ 5.4 각운동량 보존 L = Iω — 피겨 스핀 ══════════
  { id:'phys5_04',
    enter:function(E){ var self=this; this.s={r:1.8,th:0,Icore:0.4,m:1,L0:null};
      // 처음 상태: 팔 r0=1.8 m 를 편 채 ω0=2 rad/s 로 돌고 있었다 → 이 순간의 L 이 보존값
      var I0=0.4+2*1*1.8*1.8; this.s.L0=I0*2.0;
      E.controls('<div class="ctrl"><label>팔 길이 r (m)</label><input type="range" id="rr" min="0.3" max="2.2" step="0.1" value="1.8"><output id="rro">1.8</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(420-(+e.target.value)*40,0.07); });
      E.setOn([]); },
    tap:function(E){ this.s.th=0; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var I=s.Icore+2*s.m*s.r*s.r, om=s.L0/I;        // 각운동량 보존: ω = L0 / I
      var h=1/60/6; if(!E.frozen)for(var i=0;i<6;i++){ s.th += om*h; }
      var cx=W*0.36, cy=H*0.44, scale=Math.min(W*0.12,H*0.17);
      // 몸통
      disk(E,cx,cy,18,BLU);
      // 두 팔(질량)
      var tx=Math.cos(s.th), ty=Math.sin(s.th), L=s.r*scale;
      [1,-1].forEach(function(sgn){ var mx=cx+sgn*tx*L, my=cy+sgn*ty*L;
        ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(mx,my); ctx.stroke();
        ctx.fillStyle=PNK; ctx.beginPath(); ctx.arc(mx,my,10,0,7); ctx.fill(); });
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('r='+s.r.toFixed(1)+' m', cx+tx*L*0.5, cy+ty*L*0.5-8);
      // 막대 그래프: 막대마다 눈금이 다르다(가득 찬 높이 = 그 양이 낼 수 있는 최댓값). L 만 늘 같은 높이.
      var Imax=0.4+2*1*2.2*2.2, omMax=s.L0/(0.4+2*1*0.3*0.3);
      var baseY=H*0.78, bh=H*0.30, items=[['L',s.L0,s.L0*1.15,GRN],['I',I,Imax*1.05,BLU],['ω',om,omMax*1.05,ORA]];
      var bx0=W*0.64;
      items.forEach(function(it,i){ var x=bx0+i*64, hh=Math.min(1,it[1]/it[2])*bh;
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x,baseY-bh,44,bh); ctx.fillStyle=it[3]; ctx.globalAlpha=0.85; ctx.fillRect(x,baseY-hh,44,hh); ctx.globalAlpha=1;
        ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(it[1].toFixed(2), x+22, baseY-hh-6);
        ctx.fillStyle=it[3]; ctx.font='12px sans-serif'; ctx.fillText(it[0], x+22, baseY+16); });
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('L (kg·m²/s) · I (kg·m²) · ω (rad/s) — 막대마다 눈금이 따로입니다', bx0, baseY+34);
      // 읽기판
      var py0=H*0.20, dy=H*0.075, px0=W*0.64, K=0.5*I*om*om;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle='#dfeefb'; ctx.fillText('I × ω = '+I.toFixed(2)+' × '+om.toFixed(2)+' = '+(I*om).toFixed(2), px0, py0);
      ctx.fillStyle=GRN; ctx.fillText('L = '+s.L0.toFixed(2)+' (처음 값, 변하지 않음)', px0, py0+dy);
      ctx.fillStyle=PNK; ctx.fillText('운동에너지 ½Iω² = '+K.toFixed(1)+' J', px0, py0+2*dy);
      E.tapHint(W/2, H*0.92, '팔을 당기면(r↓) 회전이 빨라집니다', true);
      E.big('L = Iω = '+s.L0.toFixed(2)+' (보존)   ω = '+om.toFixed(2)+' rad/s', '각운동량 L=Iω는 밖에서 비트는 토크가 없으면 변하지 않습니다.'); }
  },

  // ══════════ 5.5 구심력·원운동 — 줄을 끊으면 직선으로(엔진) ══════════
  { id:'phys5_05',
    enter:function(E){ var self=this; this.s={v0:3.2,r0:2.4,cut:false,trail:[],k:0};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:2.4,y:0,m:1,r:0.3,vx:0,vy:3.2,color:GRN}); this.s.b=b;
      this.relaunch(); E.setOn([]);
      E.controls('<div class="ctrl"><label>속력 v (m/s)</label><input type="range" id="vv" min="1.5" max="5" step="0.5" value="3.2"><output id="vvo">3.2</output></div>');
      E.bind('#vv','input',function(e){ self.s.v0=+e.target.value; document.getElementById('vvo').textContent=(+e.target.value).toFixed(1); self.relaunch(); E.blip(380,0.07); });
    },
    setSpring:function(){ var s=this.s, b=s.b; s.w.clearForces();
      if(!s.cut){ s.k=40; s.w.force(PhysLab.F.spring(b,0,0,s.k,s.L0)); } },   // 줄: 세기 k=40 N/m, 자연 길이 L0=2 m 로 고정(늘어난 만큼 당김)
    relaunch:function(){ var s=this.s, b=s.b; s.L0=2; s.r0=(s.L0+Math.sqrt(s.L0*s.L0+4*b.m*s.v0*s.v0/40))/2;   // 줄 당김 k(r−L0) 이 mv²/r 과 맞는 반지름에서 출발
      b.x=s.r0; b.y=0; b.vx=0; b.vy=s.v0; s.cut=false; s.trail=[]; this.setSpring(); },
    tap:function(E){ var s=this.s; if(!s.cut){ s.cut=true; this.setSpring(); E.blip(240,0.16); } else { this.relaunch(); E.blip(420,0.12); } },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6);
      var cx=W*0.40, cy=H*0.48, scale=Math.min(W*0.11,H*0.16);
      var v=PhysLab.view(cx,cy,scale); s.view=v;
      // 자취
      if(!E.frozen){ s.trail.push([b.x,b.y]); if(s.trail.length>140) s.trail.shift(); }
      ctx.strokeStyle='rgba(95,214,168,0.35)'; ctx.lineWidth=1.5; ctx.beginPath();
      s.trail.forEach(function(p,i){ if(i===0)ctx.moveTo(v.X(p[0]),v.Y(p[1])); else ctx.lineTo(v.X(p[0]),v.Y(p[1])); }); ctx.stroke();
      // 중심
      ctx.fillStyle=DIM; ctx.beginPath(); ctx.arc(cx,cy,5,0,7); ctx.fill();
      var px=v.X(b.x), py=v.Y(b.y), r=Math.hypot(b.x,b.y), sp=Math.hypot(b.vx,b.vy);
      var Fcalc=b.m*sp*sp/r, om=sp/r;
      // 줄이 실제로 당기는 힘: 줄의 늘어남 r 로 잰 값 k·r (식 mv²/r 로 계산한 값이 아님)
      var Ftens=s.cut?0:s.k*(r-s.L0);
      if(!s.cut){ ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py); ctx.stroke();
        // 구심력 화살표(공→중심 방향, 길이 ∝ 줄이 당기는 힘)
        var ux=(cx-px), uy=(cy-py), ud=Math.hypot(ux,uy)||1, fl=Math.min(ud*0.85, Ftens*7);
        arrow(E,px,py,px+ux/ud*fl,py+uy/ud*fl,ORA,2.5);
        ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('줄의 당김 '+Ftens.toFixed(1)+' N', px+ux/ud*fl+4, py+uy/ud*fl);
      }
      // 속도 화살표(접선)
      arrow(E,px,py,px+b.vx*14,py-b.vy*14,BLU,2.5);
      ctx.fillStyle=BLU; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v='+sp.toFixed(1), Math.max(6,Math.min(W-60,px+b.vx*14+4)), Math.max(14,Math.min(H-24,py-b.vy*14)));
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(px,py,8,0,7); ctx.fill();
      // 읽기판
      var px0=W*0.66, py0=H*0.24, dy=H*0.075;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle=DIM; ctx.fillText('공 m = '+b.m+' kg, r = '+r.toFixed(2)+' m · 줄: k = 40 N/m, 자연 길이 2 m', px0, py0);
      if(!s.cut){
        ctx.fillStyle=ORA; ctx.fillText('줄의 당김 = k·(r − L₀) = 40 × '+(r-s.L0).toFixed(3)+' = '+Ftens.toFixed(2)+' N', px0, py0+dy);
        ctx.fillStyle='#dfeefb'; ctx.fillText('mv²/r = '+b.m+' × '+sp.toFixed(2)+'² / '+r.toFixed(2)+' = '+Fcalc.toFixed(2)+' N', px0, py0+2*dy);
        ctx.fillStyle=BLU; ctx.fillText('ω = v/r = '+om.toFixed(2)+' rad/s', px0, py0+3*dy);
      } else { ctx.fillStyle=ORA; ctx.fillText('줄의 당김 = 0 N → 속도가 그대로(직진)', px0, py0+dy); }
      E.tapHint(W/2, H*0.90, s.cut?'화면 탭=줄 다시 매기':'화면을 눌러 줄 끊기', true);
      if(s.cut) E.big('줄을 끊으면 직선으로! (관성)', '당겨 주던 힘이 사라지면 공은 가던 방향, 즉 접선으로 곧장 날아갑니다.');
      else E.big('구심력 F = mv²/r = '+Fcalc.toFixed(2)+' N (중심 방향)', '속력이 한결같은 원운동도 가속 운동입니다. 속도의 방향이 계속 바뀌기 때문입니다.'); }
  },

  // ─── 심화: 굴림운동 경주 (관성모멘트가 결정) ───
  { id:'phys5_03_rolling', branchOf:'phys5_03', ord:1,
    enter:function(E){ this.s={ang:25,d:[0,0,0],v:[0,0,0]}; E.setOn([]);
      var self=this; E.controls('<div class="ctrl"><label>경사각 θ (도)</label><input type="range" id="ag" min="10" max="40" step="5" value="25"><output id="ago">25</output></div>');
      E.bind('#ag','input',function(e){ self.s.ang=+e.target.value; self.s.d=[0,0,0]; self.s.v=[0,0,0]; document.getElementById('ago').textContent=e.target.value; E.blip(360,0.07); }); },
    tap:function(E){ this.s.d=[0,0,0]; this.s.v=[0,0,0]; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, g=9.8, th=s.ang*Math.PI/180;
      // I/mr² : 속이 꽉 찬 구 0.4, 원판 0.5, 고리 1.0 → a = g sinθ/(1+I/mr²)
      var objs=[['속이 꽉 찬 구 (I=0.4mr²)',0.4,GRN],['꽉 찬 원판 (I=0.5mr²)',0.5,ORA],['속 빈 고리 (I=1.0mr²)',1.0,PNK]];
      var dx=Math.cos(th), dy=Math.sin(th), nx=-Math.sin(th), ny=Math.cos(th);   // 진행·법선 방향
      var ox=W*0.14, oy=H*0.42, L=Math.min(W*0.52,H*0.40), laneV=Math.min(H*0.10,58), R=11, fin=L/40;
      objs.forEach(function(o,i){
        var lx=ox, ly=oy+i*laneV;                                   // 평행 레인(같은 기울기·수직 분리 → 겹치지 않음)
        ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(lx+dx*L,ly+dy*L); ctx.stroke();
        if(!E.frozen){ var a=g*Math.sin(th)/(1+o[1]); s.v[i]+=a*(1/60); s.d[i]+=s.v[i]*(1/60); }
        if(s.d[i]>fin) s.d[i]=fin;
        var f=s.d[i]/fin, px=lx+dx*L*f, py=ly+dy*L*f, cx=px-nx*R, cy=py-ny*R, done=s.d[i]>=fin;   // 공은 경사면 위에 얹힘
        var rot=(L*f)/R;                                            // 미끄러지지 않고 굴러간 길이 = R·회전각
        if(i===0){ var gr=ctx.createRadialGradient(cx-R*0.35,cy-R*0.35,1,cx,cy,R); gr.addColorStop(0,'#eafff5'); gr.addColorStop(1,o[2]); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill(); }          // 구: 입체 음영
        else if(i===1){ ctx.fillStyle=o[2]; ctx.globalAlpha=0.28; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill(); ctx.globalAlpha=1; ctx.strokeStyle=o[2]; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,R*0.55,0,7); ctx.stroke(); }   // 원판: 속이 채워진 납작한 판
        ctx.strokeStyle=o[2]; ctx.lineWidth=(i===2?4:2.5); ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke();     // 고리: 굵은 테두리만
        ctx.strokeStyle='#10141a'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+R*Math.cos(rot),cy+R*Math.sin(rot)); ctx.stroke();   // 굴러가는 표시선
        ctx.fillStyle=o[2]; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText(o[0]+'  a='+(g*Math.sin(th)/(1+o[1])).toFixed(2)+' m/s²'+(done?'  ✓ 도착':''), lx-2, ly-7); });
      E.tapHint(W/2, H*0.92, '경사각을 바꾸거나 화면을 눌러 다시 출발시켜 보세요', true);
      E.big('굴림운동: a = g·sinθ/(1+I/mr²) — 관성모멘트가 순위를 정함', '굴러 내려오는 물체의 가속도는 질량·반지름과 무관하고 I/mr²로만 정해집니다.'); }
  },

  // ─── 심화: 토크 평형 (정역학·시소) ───
  { id:'phys5_02_torqeq', branchOf:'phys5_02', ord:1,
    enter:function(E){ var self=this; this.s={m1:3,d1:2,m2:2,d2:2.5};
      E.controls('<div class="ctrl"><label>왼쪽 추(3 kg) 위치 d₁</label><input type="range" id="d1" min="0.5" max="3" step="0.5" value="2"><output id="d1o">2.0</output>'
        +'<label style="margin-left:14px">오른쪽 추 m₂ (kg)</label><input type="range" id="m2" min="1" max="5" step="1" value="2"><output id="m2o">2</output>'
        +'<label style="margin-left:14px">오른쪽 추 위치 d₂</label><input type="range" id="d2" min="0.5" max="3" step="0.5" value="2.5"><output id="d2o">2.5</output></div>');
      E.bind('#d1','input',function(e){ self.s.d1=+e.target.value; document.getElementById('d1o').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#m2','input',function(e){ self.s.m2=+e.target.value; document.getElementById('m2o').textContent=e.target.value; E.blip(340,0.07); });
      E.bind('#d2','input',function(e){ self.s.d2=+e.target.value; document.getElementById('d2o').textContent=(+e.target.value).toFixed(1); E.blip(380,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 토크는 m·g·d 인데 g 는 양쪽에 똑같이 곱해지므로 m·d 끼리 견주면 된다. 오른쪽이 더 크면(net>0) 오른쪽이 내려간다.
      var tau1=s.m1*s.d1, tau2=s.m2*s.d2, net=tau2-tau1, ang=Math.max(-0.25,Math.min(0.25,net*0.03));
      var cx=W*0.40, cy=H*0.42, sc=Math.min(W*0.07,H*0.10);
      // 받침대
      ctx.fillStyle=DIM; ctx.beginPath(); ctx.moveTo(cx-14,cy+40); ctx.lineTo(cx+14,cy+40); ctx.lineTo(cx,cy+6); ctx.fill();
      // 막대(기울기 ang): 오른쪽이 무거우면 오른쪽 끝이 내려간다
      var c=Math.cos(ang), sn=Math.sin(ang);
      function pt(dx){ return [cx+dx*sc*c, cy + dx*sc*sn]; }
      var lp=pt(-3.5), rp=pt(3.5); ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(lp[0],lp[1]); ctx.lineTo(rp[0],rp[1]); ctx.stroke();
      function wt(dx,m,col,dlab){ var p=pt(dx), sz=12+m*4; ctx.fillStyle=col; ctx.globalAlpha=0.3; ctx.fillRect(p[0]-sz/2,p[1]-sz,sz,sz); ctx.globalAlpha=1; ctx.strokeStyle=col; ctx.lineWidth=2; ctx.strokeRect(p[0]-sz/2,p[1]-sz,sz,sz); ctx.fillStyle=col; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(m+'kg',p[0],p[1]-sz/2+4);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('d='+dlab.toFixed(1)+'m',p[0],p[1]+14); }
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('받침점 O', cx, cy+56);
      wt(-s.d1,s.m1,GRN,s.d1); wt(s.d2,s.m2,ORA,s.d2);
      var bal=Math.abs(net)<0.01;
      // 읽기판
      var px0=W*0.64, py0=H*0.22, dy=H*0.075;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle=GRN; ctx.fillText('왼쪽  m₁·d₁ = '+s.m1+' × '+s.d1.toFixed(1)+' = '+tau1.toFixed(1), px0, py0);
      ctx.fillStyle=ORA; ctx.fillText('오른쪽 m₂·d₂ = '+s.m2+' × '+s.d2.toFixed(1)+' = '+tau2.toFixed(1), px0, py0+dy);
      ctx.fillStyle=bal?GRN:'#ff7a6b'; ctx.font='600 13px sans-serif'; ctx.fillText(bal?'두 값이 같다 → 평형, 막대는 수평':(net>0?'오른쪽이 크다 → 오른쪽이 내려감':'왼쪽이 크다 → 왼쪽이 내려감'), px0, py0+2*dy);
      E.tapHint(W/2, H*0.90, '세 슬라이더를 움직여 막대가 수평이 되는 조합을 여러 개 찾아보세요', true);
      E.big('토크 평형: m₁d₁ = '+tau1.toFixed(1)+' vs m₂d₂ = '+tau2.toFixed(1)+(bal?'  → 평형!':(net>0?'  → 오른쪽으로 기욺':'  → 왼쪽으로 기욺')), '양쪽 토크가 같으면 막대가 수평으로 멈춥니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
