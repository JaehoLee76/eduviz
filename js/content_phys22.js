/* 물리학 「전자기 유도」 — 변하는 자기장이 전기를 낳는다. 발전기·변압기·무선충전의 심장.
   자기선속·패러데이/렌츠 법칙·발전기·변압기·인덕턴스. 자기(앞 장)와 전자기파(뒤 장)를 잇는다.
   골든룰: 자기선속 Φ=BAcosθ 를 매 프레임 계산하고 유도기전력 ε=−N·dΦ/dt 는 그 Φ 의 시간 차분으로 구한다(발전기의 sin·자석의 곡선은 식이 아니라 Φ 에서 나온다).
   변압 Vs/Vp=Ns/Np, 인덕터 RL 회로 dI/dt=(V−RI)/L 수치 적분(수동 적분은 E.frozen 가드), 에너지 ½LI² 계산.
   동작=이 파일, 텍스트=content/phys22.json. 패러데이·발전기·변압기는 phys13(자기)에서 옮겨 확장. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  var NRED='#ff7a6b', SBLU='#6ba8ff';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }

  var scenes=[

  // ══════════ 1. 자기선속 Φ = B·A·cosθ ══════════
  { id:'phys22_01',
    enter:function(E){ var self=this; this.s={th:0,B:3};
      E.controls('<div class="ctrl"><label>코일 기울기 θ (도)</label><input type="range" id="tt" min="0" max="90" step="5" value="0"><output id="tto">0</output>'
        +'<label style="margin-left:14px">자기장 B (T)</label><input type="range" id="bb" min="1" max="5" step="0.5" value="3"><output id="bbo">3.0</output></div>');
      E.bind('#tt','input',function(e){ self.s.th=+e.target.value; document.getElementById('tto').textContent=e.target.value; E.blip(300+self.s.th*4,0.06); });
      E.bind('#bb','input',function(e){ self.s.B=+e.target.value; document.getElementById('bbo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var A=1, th=s.th*Math.PI/180, flux=s.B*A*Math.cos(th);   // Φ=B·A·cosθ (골든룰), A=1 m²
      var cx=W*0.42, cy=H*0.44, R=Math.min(W*0.14,H*0.20);
      // 옆에서 본 모습: 코일 원판은 선분, 자기장선은 가로 화살표. 장선 간격 = 2R/(2B) → 코일 높이 안의 장선 수 ∝ B
      var sp=2*R/(2*s.B), ph=R*Math.abs(Math.cos(th)), crossing=0;   // ph = 코일이 장선에 내미는 높이(투영)
      for(var yy=-R*1.5+sp/2; yy<=R*1.5; yy+=sp){ var on=Math.abs(yy)<ph; if(on) crossing++;
        ctx.strokeStyle=on?'rgba(143,227,181,0.85)':'rgba(122,184,255,0.35)'; ctx.lineWidth=on?2:1.3;
        arrow(E,cx-R*1.9,cy+yy,cx+R*1.9,cy+yy,on?'rgba(143,227,181,0.85)':'rgba(122,184,255,0.35)',on?1.8:1.3); }
      ctx.fillStyle=BLU; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('자기장 B (→)', cx+R*1.5, cy-R*1.55);
      // 코일 원판(옆모습=선분): 법선이 B 와 θ 만큼 벌어짐 → 선분이 θ 만큼 기울어짐
      var ux=Math.sin(th), uy=Math.cos(th);   // 선분 방향
      ctx.strokeStyle=ORA; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx-ux*R,cy+uy*R); ctx.lineTo(cx+ux*R,cy-uy*R); ctx.stroke();
      // 법선
      var nX=Math.cos(th), nY=Math.sin(th);
      arrow(E,cx,cy,cx+nX*R*0.9,cy-nY*R*0.9,GRN,2.2); ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('법선', cx+nX*R*0.9+6, cy-nY*R*0.9);
      ctx.fillStyle=ORA; ctx.textAlign='center'; ctx.fillText('코일(옆에서 본 모습)', cx, cy-R*1.78);
      ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('자기선속 Φ = B·A·cosθ = '+s.B.toFixed(1)+' T × 1 m² × cos '+s.th+'° = '+flux.toFixed(2)+' Wb', W/2, H*0.80);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText((s.th===0?'법선이 장과 나란 → 장선이 코일을 가장 많이 뚫음(최대 선속)':s.th>=90?'법선이 장과 수직(코일면이 장과 나란) → 뚫는 장선 0, 선속 0':'기울일수록 코일이 장선에 내미는 높이가 cosθ 로 줄어듭니다')+' · 초록 장선 '+crossing+'개', W/2, H*0.87);
      E.tapHint(W/2, H*0.93, '코일을 기울이면 통과하는 장선(초록)과 선속이 cosθ로 줄어듭니다', true);
      E.big('자기선속 Φ = B·A·cosθ — 코일을 뚫는 자기장의 양', '코일을 통과하는 자기장의 총량입니다.'); }
  },

  // ══════════ 2. 패러데이·렌츠 법칙 — 변화가 전기를 낳는다 ══════════
  { id:'phys22_02',
    enter:function(E){ var self=this; this.s={d:9,vmag:10,N:5,dir:-1,phiPrev:null,phi:0,emf:0};
      E.controls('<div class="ctrl"><label>자석 속력 (cm/s)</label><input type="range" id="vv" min="0" max="20" step="2.5" value="10"><output id="vvo">10.0</output>'
        +'<label style="margin-left:14px">감은 수 N</label><input type="range" id="nn" min="1" max="10" step="1" value="5"><output id="nno">5</output></div>');
      E.bind('#vv','input',function(e){ self.s.vmag=+e.target.value; document.getElementById('vvo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#nn','input',function(e){ self.s.N=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(340,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, dt=1/60;
      // d = 자석 N극 면에서 코일까지 거리(cm). 1~10 cm 를 오가며 코일에는 닿지 않는다.
      if(!E.frozen){ s.d += s.dir*s.vmag*dt; if(s.d<1){ s.d=1; s.dir=1; } if(s.d>10){ s.d=10; s.dir=-1; } }
      var PHI0=4;   // d=0 일 때의 선속(mWb)
      var phi=PHI0/Math.pow(1+Math.pow(s.d/3,2),1.5);   // 코일을 뚫는 선속 Φ(d), 가까울수록 큼
      if(!E.frozen){ s.emf = (s.phiPrev===null)?0:-s.N*(phi-s.phiPrev)/dt; s.phiPrev=phi; }   // ε = −N·ΔΦ/Δt (mWb/s = mV)
      s.phi=phi; var emf=s.emf, dPhi=-emf/s.N;
      var cx=W*0.50, cy=H*0.42, sc=Math.min(W*0.05,H*0.08);   // 1 cm = sc px
      var coilX=cx; ctx.strokeStyle=DIM; ctx.lineWidth=2.5;
      for(var i=0;i<Math.min(6,Math.max(1,s.N));i++){ ctx.beginPath(); ctx.ellipse(coilX+i*8,cy,9,34,0,0,7); ctx.stroke(); }
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('코일 N='+s.N, coilX+16, cy-44);
      var magX=cx-s.d*sc;   // N극 면의 위치
      ctx.fillStyle=NRED; ctx.fillRect(magX-34,cy-16,34,32); ctx.fillStyle=SBLU; ctx.fillRect(magX-68,cy-16,34,32);
      ctx.fillStyle='#fff'; ctx.font='bold 13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('N',magX-17,cy); ctx.fillText('S',magX-51,cy); ctx.textBaseline='alphabetic';
      // 검류계: 바늘 각도 ∝ ε (±100 mV 에서 끝)
      var gx=W*0.80, gy=H*0.42; ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(gx,gy,40,Math.PI,0); ctx.stroke();
      var ang=Math.max(-1.2,Math.min(1.2,emf/100*1.2)); ctx.strokeStyle=ORA; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(gx,gy); ctx.lineTo(gx+38*Math.sin(ang),gy-38*Math.cos(ang)); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('검류계 (바늘 방향 = ε 의 부호)', gx, gy+22);
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(coilX+16,cy+34); ctx.lineTo(gx-40,gy+4); ctx.moveTo(coilX+16,cy-34); ctx.lineTo(gx+40,gy+4); ctx.stroke();
      // 렌츠: 선속이 늘면 코일은 그 늘어남을 막도록 N극 면이 자석 쪽을 향한다(밀어냄), 줄면 S극 면(붙잡음)
      var lenz=Math.abs(emf)<0.5?'선속이 변하지 않음 → 유도 전류 없음':(dPhi>0?'자석이 다가와 선속이 늘어남 → 코일 왼쪽 면이 N극이 되어 자석을 밀어냅니다':'자석이 멀어져 선속이 줄어듦 → 코일 왼쪽 면이 S극이 되어 자석을 붙잡습니다');
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('Φ = '+phi.toFixed(2)+' mWb · dΦ/dt = '+dPhi.toFixed(1)+' mWb/s · ε = −N·dΦ/dt = '+(emf>=0?'+':'−')+Math.abs(emf).toFixed(1)+' mV', W/2, H*0.76);
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.fillText(lenz, W/2, H*0.83);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('Φ 는 N극 면이 코일에서 d='+s.d.toFixed(1)+' cm 일 때의 값입니다(가까울수록 큼)', W/2, H*0.89);
      E.tapHint(W/2, H*0.94, '자석이 빠를수록, 감은 수가 많을수록 큰 기전력 · 속력 0이면 ε=0 (변화가 핵심)', true);
      E.big('패러데이 법칙 EMF = −N·dΦ/dt (변화가 전기를 낳는다)', '자속이 변할 때만 전류가 흐릅니다.'); }
  },

  // ══════════ 3. 발전기 — 회전이 만드는 교류 ══════════
  { id:'phys22_03',
    enter:function(E){ var self=this; this.s={w:2,N:50,th:0,hist:[],phiPrev:null};
      E.controls('<div class="ctrl"><label>회전 속도 ω (rad/s)</label><input type="range" id="ww" min="0.5" max="5" step="0.5" value="2"><output id="wwo">2.0</output>'
        +'<label style="margin-left:14px">감은 수 N</label><input type="range" id="nn" min="10" max="100" step="10" value="50"><output id="nno">50</output></div>');
      E.bind('#ww','input',function(e){ self.s.w=+e.target.value; document.getElementById('wwo').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.w*60,0.07); });
      E.bind('#nn','input',function(e){ self.s.N=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(340,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, dt=1/60, B=0.5, A=0.01;   // B=0.5 T, A=0.01 m² (고정)
      var phi=B*A*Math.cos(s.th), emf=0;
      if(!E.frozen){ s.th += s.w*dt; var phiN=B*A*Math.cos(s.th); emf=(s.phiPrev===null)?0:-s.N*(phiN-s.phiPrev)/dt; s.phiPrev=phiN; phi=phiN;
        s.hist.push([phiN,emf]); if(s.hist.length>240) s.hist.shift(); }
      else if(s.hist.length) emf=s.hist[s.hist.length-1][1];
      var cx=W*0.24, cy=H*0.42, R=Math.min(W*0.10,H*0.16);
      // 위에서 본 모습: N극(왼쪽) → S극(오른쪽), 장선은 가로. 코일 원판은 선분, 법선이 B 와 θ(=ωt) 만큼 벌어짐
      ctx.fillStyle='rgba(255,122,107,0.15)'; ctx.fillRect(cx-R*2.0,cy-R*1.3,R*0.5,R*2.6);
      ctx.fillStyle='rgba(107,168,255,0.15)'; ctx.fillRect(cx+R*1.5,cy-R*1.3,R*0.5,R*2.6);
      ctx.fillStyle=NRED; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('N', cx-R*1.75, cy-R*1.45);
      ctx.fillStyle=SBLU; ctx.fillText('S', cx+R*1.75, cy-R*1.45);
      for(var k=-2;k<=2;k++) arrow(E,cx-R*1.45,cy+k*R*0.4,cx+R*1.45,cy+k*R*0.4,'rgba(122,184,255,0.35)',1.2);
      var ux=Math.sin(s.th), uy=Math.cos(s.th);
      ctx.strokeStyle=ORA; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx-ux*R,cy+uy*R); ctx.lineTo(cx+ux*R,cy-uy*R); ctx.stroke();
      arrow(E,cx,cy,cx+Math.cos(s.th)*R*0.8,cy-Math.sin(s.th)*R*0.8,GRN,2);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.fillText('회전 코일 (위에서 본 모습) · 초록=법선', cx, cy+R*1.7);
      // Φ(t), ε(t) 그래프 (같은 시간축)
      var gx0=W*0.46, gx1=W*0.93, gy0=H*0.40, gh=H*0.26, epk=s.N*B*A*s.w;   // 이 순간 설정의 최대 기전력(눈금 참고용)
      var emax=100*B*A*5;   // 눈금: N=100, ω=5 일 때의 최대값 = 2.5 V
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0-gh); ctx.lineTo(gx0,gy0+gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('V', gx0+3, gy0-gh+10); ctx.fillText('시간 → (폭 4초)', gx1-100, gy0+gh+2);
      ctx.fillText('±'+emax.toFixed(1)+' V', gx0-34, gy0-gh+10);
      ctx.strokeStyle='rgba(122,184,255,0.8)'; ctx.lineWidth=1.6; ctx.setLineDash([4,3]); ctx.beginPath();
      s.hist.forEach(function(v,i){ var x=gx0+(gx1-gx0)*i/240, y=gy0-(v[0]/(B*A))*gh*0.5; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath();
      s.hist.forEach(function(v,i){ var x=gx0+(gx1-gx0)*i/240, y=gy0-(v[1]/emax)*gh; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
      ctx.fillStyle=BLU; ctx.fillText('점선 = 선속 Φ', gx0+8, gy0+gh+16); ctx.fillStyle=ORA; ctx.fillText('주황 = 기전력 ε = −N·dΦ/dt', gx0+120, gy0+gh+16);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('Φ = BA cos(ωt) = '+phi.toFixed(4)+' Wb · ε = −N·dΦ/dt = '+emf.toFixed(2)+' V  (최대 NBAω = '+epk.toFixed(2)+' V)', W/2, H*0.80);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('B = 0.5 T · A = 0.01 m² 고정 · 한국 콘센트 60 Hz 는 코일이 초당 60바퀴 (ω = 2π×60 ≈ 377 rad/s)', W/2, H*0.87);
      E.tapHint(W/2, H*0.93, '빠르게 돌릴수록, 많이 감을수록 큰 교류가 나옵니다', true);
      E.big('발전기 — 코일 회전이 교류(AC)를 만든다  EMF = NBAω·sin(ωt)', '돌리면 교류가 나옵니다.'); }
  },

  // ══════════ 4. 변압기 — 전압을 올리고 내린다 ══════════
  { id:'phys22_04',
    enter:function(E){ var self=this; this.s={Np:4,Ns:8,R:20,ac:1,Vp:10,t:0};
      E.controls('<div class="ctrl"><label>1차 감은 수 Np</label><input type="range" id="np" min="2" max="10" step="1" value="4"><output id="npo">4</output>'
        +'<label style="margin-left:10px">2차 감은 수 Ns</label><input type="range" id="ns" min="2" max="12" step="1" value="8"><output id="nso">8</output>'
        +'<label style="margin-left:10px">부하 저항 R (Ω)</label><input type="range" id="rl" min="10" max="100" step="10" value="20"><output id="rlo">20</output>'
        +'<label style="margin-left:10px">전원 (0 직류 · 1 교류)</label><input type="range" id="ac" min="0" max="1" step="1" value="1"><output id="aco">교류</output></div>');
      E.bind('#np','input',function(e){ self.s.Np=+e.target.value; document.getElementById('npo').textContent=e.target.value; E.blip(360,0.07); });
      E.bind('#ns','input',function(e){ self.s.Ns=+e.target.value; document.getElementById('nso').textContent=e.target.value; E.blip(340,0.07); });
      E.bind('#rl','input',function(e){ self.s.R=+e.target.value; document.getElementById('rlo').textContent=e.target.value; E.blip(320,0.07); });
      E.bind('#ac','input',function(e){ self.s.ac=+e.target.value; document.getElementById('aco').textContent=(+e.target.value)?'교류':'직류'; E.blip(300,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var Vs=s.Vp*s.Ns/s.Np;   // 같은 dΦ/dt → 전압비 = 감은 수 비 (실효값)
      var Vs_eff=s.ac?Vs:0, Is=Vs_eff/s.R, Ip=s.ac?(Vs_eff*Is/s.Vp):0, Pp=s.Vp*Ip, Ps=Vs_eff*Is;   // 손실 없는 이상적 변압기: 전력 보존으로 Ip 를 정함
      var cy=H*0.40, ph=s.ac?Math.sin(2*Math.PI*0.6*s.t):1;   // 자속 위상(교류), 직류는 일정
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=6; ctx.strokeRect(W*0.20,cy-60,W*0.12,120);
      // 철심 속 자속 화살표 (교류: 크기·방향이 출렁임, 직류: 고정)
      var fl=40*ph; if(Math.abs(fl)>2) arrow(E,W*0.26-fl/2,cy-60,W*0.26+fl/2,cy-60,GRN,3);
      var px=W*0.18; ctx.strokeStyle=BLU; ctx.lineWidth=2.5; for(var i=0;i<s.Np;i++){ var y=cy-50+i*(100/(s.Np-1||1)); ctx.beginPath(); ctx.ellipse(px,y,10,6,0,0,7); ctx.stroke(); }
      var sx=W*0.34; ctx.strokeStyle=ORA; for(i=0;i<s.Ns;i++){ var y2=cy-50+i*(100/(s.Ns-1||1)); ctx.beginPath(); ctx.ellipse(sx,y2,10,6,0,0,7); ctx.stroke(); }
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(s.ac?'철심 속 자속 Φ (방향·크기가 출렁임)':'철심 속 자속 Φ (일정 → 변화 없음)', W*0.26, cy-72);
      ctx.fillStyle=BLU; ctx.font='13px sans-serif'; ctx.fillText('1차 Vp='+s.Vp+' V (Np='+s.Np+')', px, cy+80);
      ctx.fillStyle=ORA; ctx.fillText('2차 Vs='+Vs_eff.toFixed(1)+' V (Ns='+s.Ns+')', sx, cy+80);
      // 파형: 1차(파랑)·2차(주황)
      var gx0=W*0.52, gx1=W*0.93, gy0=cy, gh=H*0.26;
      var vscale=gh/(s.Vp*12/2*Math.SQRT2);
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.stroke();
      function wave(amp,col){ ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); for(var x=gx0;x<=gx1;x+=3){ var t=(x-gx0)/(gx1-gx0)*2.5; var v=s.ac?amp*Math.SQRT2*Math.sin(2*Math.PI*(t-s.t*0.6)):amp; var y=gy0-v*vscale; if(x===gx0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke(); }
      wave(s.Vp,BLU); wave(Vs_eff,ORA);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('전압 파형 (파랑 1차 · 주황 2차)', gx0, gy0-gh-4);
      ctx.fillStyle='#dfeefb'; ctx.font='600 13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('Vs/Vp = Ns/Np = '+s.Ns+'/'+s.Np+' → Vs = '+Vs_eff.toFixed(1)+' V', W/2, H*0.76);
      ctx.fillText('2차 전류 Is = Vs/R = '+Is.toFixed(2)+' A · 1차 전류 Ip = '+Ip.toFixed(2)+' A · 전력 Vp·Ip = '+Pp.toFixed(1)+' W = Vs·Is = '+Ps.toFixed(1)+' W', W/2, H*0.83);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(s.ac?'손실 없는 변압기라고 보면 전력이 보존되어(Vp·Ip=Vs·Is) 전압을 올린 만큼 전류는 줄어듭니다':'직류에서는 자속이 변하지 않아 2차에 기전력이 생기지 않습니다 (전압 표시는 모두 실효값)', W/2, H*0.89);
      var type = s.Ns>s.Np?'승압':(s.Ns<s.Np?'강압':'1:1');
      E.tapHint(W/2, H*0.94, '감은 수 비로 전압을 바꾸고, 전원을 직류로 돌려 보세요', true);
      E.big('변압기('+type+'): Vs/Vp = Ns/Np → Vs = '+Vs_eff.toFixed(1)+' V', '감은 수 비로 전압을 바꿉니다.'); }
  },

  // ══════════ 5. 인덕턴스 — 코일이 변화를 거부한다 (RL 회로, ½LI²) ══════════
  { id:'phys22_05',
    enter:function(E){ var self=this; this.s={L:3,R:6,I:0,t:0,on:true,ph:0,hist:[],dIdt:0};
      E.controls('<div class="ctrl"><label>인덕턴스 L (H)</label><input type="range" id="ll" min="1" max="6" step="0.5" value="3"><output id="llo">3.0</output>'
        +'<label style="margin-left:14px">저항 R (Ω)</label><input type="range" id="rr" min="3" max="12" step="1" value="6"><output id="rro">6</output></div>');
      E.bind('#ll','input',function(e){ self.s.L=+e.target.value; document.getElementById('llo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=e.target.value; E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, V0=12, dt=1/60, tau=s.L/s.R;
      // 스위치 닫힘: dI/dt=(V0−RI)/L (전류가 V0/R 로 오름). 스위치 열림(코일이 저항으로 방전): dI/dt=−RI/L. 오일러 적분.
      if(!E.frozen){ for(var k=0;k<6;k++){ var h=dt/6, d=(s.on?(V0-s.R*s.I):(-s.R*s.I))/s.L; s.I+=d*h; s.dIdt=d; }
        s.ph+=dt; var lim=4*tau+0.6; if(s.ph>lim){ s.on=!s.on; s.ph=0; if(s.on) s.hist=[]; }
        s.hist.push(s.I); if(s.hist.length>600) s.hist.shift(); }
      var emf=-s.L*s.dIdt, VR=s.I*s.R, energy=0.5*s.L*s.I*s.I;   // 역기전력 ε=−L·dI/dt, 저장 에너지 ½LI²
      // 회로 스케치(왼쪽): 전지 — 스위치 — 저항 R, 코일 L
      var x0=W*0.08, x1=W*0.36, y0=H*0.20, y1=H*0.58;
      ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=2; ctx.beginPath(); ctx.rect(x0,y0,x1-x0,y1-y0); ctx.stroke();
      ctx.fillStyle='#10141a'; ctx.fillRect(x0-12,(y0+y1)/2-14,24,28); ctx.strokeStyle=GRN; ctx.beginPath(); ctx.moveTo(x0-8,(y0+y1)/2-6); ctx.lineTo(x0+8,(y0+y1)/2-6); ctx.moveTo(x0-4,(y0+y1)/2+6); ctx.lineTo(x0+4,(y0+y1)/2+6); ctx.stroke();
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('전지 '+V0+' V', x0+16, (y0+y1)/2+4);
      ctx.strokeStyle=s.on?GRN:'#ff7a6b'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x0+(x1-x0)*0.30,y0); ctx.lineTo(x0+(x1-x0)*0.42,s.on?y0:y0-14); ctx.stroke();
      ctx.fillStyle=s.on?GRN:'#ff7a6b'; ctx.textAlign='center'; ctx.fillText(s.on?'스위치 닫힘':'스위치 열림 (전지 분리)', x0+(x1-x0)*0.5, y0-8);
      // 방전 경로: 스위치를 열면 전지를 떼고 이 길(코일→R→되돌이 선)로 전류가 계속 돈다
      var xb=x0+(x1-x0)*0.43; ctx.strokeStyle=s.on?'rgba(255,255,255,0.18)':GRN; ctx.lineWidth=s.on?1.5:3; ctx.setLineDash(s.on?[4,4]:[]); ctx.beginPath(); ctx.moveTo(xb,y0); ctx.lineTo(xb,y1); ctx.stroke(); ctx.setLineDash([]);
      if(!s.on){ arrow(E,xb,y0+(y1-y0)*0.35,xb,y0+(y1-y0)*0.55,GRN,2); ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('전류가 도는 길 (코일→R→이 선)', xb-6, y0+(y1-y0)*0.5); }
      ctx.strokeStyle=DIM; ctx.lineWidth=3; ctx.strokeRect(x0+(x1-x0)*0.45,y1-8,(x1-x0)*0.22,16); ctx.fillStyle=DIM; ctx.fillText('R='+s.R+' Ω', x0+(x1-x0)*0.56, y1+22);
      ctx.strokeStyle=ORA; ctx.lineWidth=3; for(var i=0;i<5;i++){ ctx.beginPath(); ctx.arc(x1-(x1-x0)*0.02, y0+(y1-y0)*0.18+i*(y1-y0)*0.14,(y1-y0)*0.08,-Math.PI/2,Math.PI/2); ctx.stroke(); }
      ctx.fillStyle=ORA; ctx.textAlign='left'; ctx.fillText('코일 L='+s.L.toFixed(1)+' H', x1+24, (y0+y1)/2);
      // I(t) 그래프
      var gx0=W*0.52, gx1=W*0.93, gy0=H*0.56, gh=H*0.36, Imax=V0/3;   // 최대 가능 평형전류 V0/Rmin
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('전류 I(t)', gx0+4, gy0-gh+10);
      var ieq=V0/s.R, yeq=gy0-ieq/Imax*gh; ctx.setLineDash([4,3]); ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(gx0,yeq); ctx.lineTo(gx1,yeq); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillText('V/R='+ieq.toFixed(1)+' A', gx1-70, yeq-4);
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.beginPath(); s.hist.forEach(function(v,i){ var x=gx0+(gx1-gx0)*i/600, y=gy0-v/Imax*gh; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('I = '+s.I.toFixed(2)+' A · 역기전력 ε = −L·dI/dt = '+emf.toFixed(2)+' V · 저항 전압 IR = '+VR.toFixed(2)+' V · U = ½LI² = '+energy.toFixed(2)+' J', W/2, H*0.80);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('시상수 τ = L/R = '+tau.toFixed(2)+' 초 (전류가 목표의 63%에 닿는 시간) — 닫는 첫 순간 ε 는 L 에 상관없이 −'+V0+' V, L 이 클수록 dI/dt = V/L 이 작아 오르는 데 오래 걸립니다', W/2, H*0.87);
      E.tapHint(W/2, H*0.94, 'L을 키우면 전류가 느리게 오르고, R을 키우면 빨리 평형에 닿습니다 (τ = L/R)', true);
      E.big('인덕턴스 — 코일은 전류 변화를 거부한다 (U = ½LI²)', '코일은 전류의 관성입니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
