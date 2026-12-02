/* 물리학 「가우스 법칙」 — 닫힌 면을 뚫는 전기선속은 갇힌 전하에만 비례한다(맥스웰 1법칙).
   전기선속·가우스법칙·구대칭·무한평면·도체차폐. 전기장(앞)과 전위(뒤)를 잇는 정전기학의 기둥.
   골든룰: 선속 Φ=EAcosθ·Φ=Q/ε₀, 구/평면/도체 전기장을 가우스 대칭으로 실시간 계산.
   단위: k=9×10⁹, ε₀=1/(4πk)=8.85×10⁻¹² 를 그대로 쓰고 전하는 nC, 길이는 m.
   동작=이 파일, 텍스트=content/phys23.json. 가우스법칙 장면은 phys11에서 옮겨 확장. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  var POS='#ff8a6b', NEG='#6ba8ff';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<3) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-8*Math.cos(a-0.45),y2-8*Math.sin(a-0.45)); ctx.lineTo(x2-8*Math.cos(a+0.45),y2-8*Math.sin(a+0.45)); ctx.fill(); }
  function charge(E,x,y,r,q){ var ctx=E.ctx; ctx.fillStyle=q>=0?POS:NEG; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x-r*0.5,y); ctx.lineTo(x+r*0.5,y); if(q>=0){ ctx.moveTo(x,y-r*0.5); ctx.lineTo(x,y+r*0.5); } ctx.stroke(); }

  var scenes=[

  // ══════════ 1. 전기선속 Φ = E·A·cosθ ══════════
  { id:'phys23_01',
    enter:function(E){ var self=this; this.s={th:0,Efield:3};
      E.controls('<div class="ctrl"><label>면 기울기 θ (도)</label><input type="range" id="tt" min="0" max="90" step="5" value="0"><output id="tto">0</output>'
        +'<label style="margin-left:14px">전기장 E (N/C)</label><input type="range" id="ee" min="1" max="5" step="0.5" value="3"><output id="eeo">3.0</output></div>');
      E.bind('#tt','input',function(e){ self.s.th=+e.target.value; document.getElementById('tto').textContent=e.target.value; E.blip(300+self.s.th*4,0.06); });
      E.bind('#ee','input',function(e){ self.s.Efield=+e.target.value; document.getElementById('eeo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var A=1, th=s.th*Math.PI/180, flux=s.Efield*A*Math.cos(th);   // Φ = E·A·cosθ, 면적 A = 1 m²
      var cx=W*0.42, cy=H*0.44, R=Math.min(W*0.13,H*0.19);
      // 전기력선: 세기 E에 비례하는 촘촘함(E=3 일 때 정면 면을 10줄이 지나도록), 가로(→) 방향
      var d=2*R*3/(10*s.Efield), nCross=0, nFull=0, lines=[];
      for(var i=-60;i<60;i++){ var dy=(i+0.5)*d; if(Math.abs(dy)>R*1.5) continue; lines.push(dy);
        if(Math.abs(dy)<R-1e-6) nFull++; if(Math.abs(dy)<R*Math.cos(th)-1e-6) nCross++; }
      lines.forEach(function(dy){ var cross=Math.abs(dy)<R*Math.cos(th)-1e-6;
        arrow(E,cx-R*1.7,cy+dy,cx+R*1.7,cy+dy,cross?'rgba(143,227,181,0.85)':'rgba(255,178,122,0.4)',cross?1.8:1.2); });
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('전기장 E →', cx-R*1.7, cy-R*1.62);
      // 면(법선 n 이 장과 θ 를 이룸). 면은 법선에 수직인 선분이라 θ=0 이면 장에 수직(세로), θ=90° 이면 장과 나란(가로)
      var nx=Math.cos(th), ny=Math.sin(th), fx=-ny*R, fy=nx*R;
      ctx.strokeStyle=BLU; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx-fx, cy-fy); ctx.lineTo(cx+fx, cy+fy); ctx.stroke();
      arrow(E,cx,cy,cx+nx*R*0.9,cy+ny*R*0.9,GRN,2); ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('법선', cx+nx*R*0.9+6, cy+ny*R*0.9+(ny>=0?12:-4));
      ctx.fillStyle=BLU; ctx.fillText('면 A', cx+fx+8, cy+fy+(fy>=0?14:-6));
      ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif'; ctx.textAlign='center';
      ctx.fillText('전기선속 Φ = E·A·cosθ = '+s.Efield.toFixed(1)+'×1×cos'+s.th+'° = '+flux.toFixed(2)+' N·m²/C', W/2, H*0.76);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('면을 지나는 초록 선 '+nCross+'줄 / 정면일 때 '+nFull+'줄 = '+(nFull?(nCross/nFull).toFixed(2):'0')+'   (cosθ = '+Math.cos(th).toFixed(2)+')'+(nFull&&Math.abs(nCross/nFull-Math.cos(th))>0.02?'  — 선은 정수 줄이라 cosθ 비율과 조금 어긋날 수 있습니다(촘촘할수록 가까워짐)':''), W/2, H*0.83);
      E.tapHint(W/2, H*0.92, '면을 기울이면 지나는 선이 cosθ로 줄어듭니다', true);
      E.big('전기선속 Φ = E·A·cosθ — 면을 뚫는 전기장의 양', '면을 통과하는 전기력선의 수입니다.'); }
  },

  // ══════════ 2. 가우스 법칙 Φ = Q/ε₀ ══════════
  { id:'phys23_02',
    enter:function(E){ var self=this; this.s={r:2.5,Q:2};
      E.controls('<div class="ctrl"><label>가우스면 반지름 r (m)</label><input type="range" id="rr" min="1.5" max="4" step="0.25" value="2.5"><output id="rro">2.50</output>'
        +'<label style="margin-left:14px">전하 Q (nC)</label><input type="range" id="qq" min="1" max="4" step="1" value="2"><output id="qqo">2</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(2); E.blip(360,0.07); });
      E.bind('#qq','input',function(e){ self.s.Q=+e.target.value; document.getElementById('qqo').textContent=e.target.value; E.blip(380,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, k=9e9, eps0=1/(4*Math.PI*k);   // ε₀ = 1/(4πk) = 8.85×10⁻¹² C²/(N·m²)
      var cx=W*0.40, cy=H*0.38, sc=Math.min(W*0.06,H*0.07), Qc=s.Q*1e-9;
      function Eat(r){ return k*Qc/(r*r); }                                   // 점전하의 장 kQ/r²
      function Phi(r){ return Eat(r)*4*Math.PI*r*r; }                          // (면 위 E) × (구면 넓이) — 면 위 어디서나 E 가 같으므로 곱 하나로 선속
      // 선 한 줄 = 선속 4πk·(1 nC)/8 — 현재 가우스면에서 계산한 선속을 줄 수로 환산
      var unit=4*Math.PI*k*1e-9/8, nlines=Math.round(Phi(s.r)/unit);
      for(var i=0;i<nlines;i++){ var a=i/nlines*6.2832; ctx.strokeStyle='rgba(122,184,255,0.35)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(cx+12*Math.cos(a),cy+12*Math.sin(a)); ctx.lineTo(cx+sc*4.4*Math.cos(a),cy+sc*4.4*Math.sin(a)); ctx.stroke(); }
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.arc(cx,cy,s.r*sc,0,7); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; for(var j=0;j<nlines;j++){ var b=j/nlines*6.2832; ctx.beginPath(); ctx.arc(cx+s.r*sc*Math.cos(b),cy+s.r*sc*Math.sin(b),2.2,0,7); ctx.fill(); }
      charge(E,cx,cy,14,s.Q);
      ctx.fillStyle=POS; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('Q = +'+s.Q+' nC', cx, cy+26);
      ctx.fillStyle=ORA; ctx.fillText('가우스면 (반지름 r='+s.r.toFixed(2)+' m)', cx, cy-s.r*sc-8);
      ctx.fillStyle='rgba(122,184,255,0.9)'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('면을 뚫는 선 '+nlines+'줄', W*0.70, H*0.20);
      // 세 반지름에서 직접 곱해 본 선속
      var rows=[1.5,s.r,4]; ctx.font='12px sans-serif'; ctx.textAlign='left'; var tx=W*0.10, ty=H*0.74;
      rows.forEach(function(r,i){ var isCur=(i===1); ctx.fillStyle=isCur?ORA:DIM;
        ctx.fillText((isCur?'▶ ':'  ')+'r = '+r.toFixed(2)+' m :  E = kQ/r² = '+Eat(r).toFixed(1)+' N/C   ×   넓이 4πr² = '+(4*Math.PI*r*r).toFixed(1)+' m²   =   '+Phi(r).toFixed(1)+' N·m²/C', tx, ty+i*17); });
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('Q/ε₀ = '+(Qc/eps0).toFixed(1)+' N·m²/C  — 세 반지름의 E·넓이와 같습니다 (ε₀ = '+(eps0*1e12).toFixed(2)+'×10⁻¹² C²/(N·m²))', W/2, H*0.74+17*3+14);
      E.tapHint(W/2, H*0.94, '반지름을 바꿔도 E×넓이(선속)는 일정 — 갇힌 전하 Q에만 비례', true);
      E.big('가우스 법칙: Φ = Q/ε₀ — 갇힌 전하만이 선속을 정한다', '닫힌 면을 뚫는 선속은 안의 전하에만 비례.'); }
  },

  // ══════════ 3. 구 대칭 — 가우스로 전기장 구하기 ══════════
  { id:'phys23_03',
    enter:function(E){ var self=this; this.s={r:2.6};
      E.controls('<div class="ctrl"><label>가우스면 반지름 r (m, 껍질 반지름 R=2 m)</label><input type="range" id="rr" min="0.4" max="5" step="0.1" value="2.6"><output id="rro">2.6</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, k=9e9, Q=4e-9, R=2;          // 껍질 전하 Q = +4 nC, R = 2 m
      // 구 대칭이라 가우스면 위 어디서나 E 의 크기가 같고 방향이 면에 수직 → Φ = E·4πr² = Q_안/ε₀ 에서 E = Q_안/(4πε₀ r²) = k·Q_안/r²
      var inside = s.r<R-1e-9, onShell = Math.abs(s.r-R)<0.05, Qenc = inside?0:Q;
      var Efield = k*Qenc/(s.r*s.r), Eout=k*Q/(R*R);
      var cx=W*0.34, cy=H*0.46, sc=Math.min(W*0.05,H*0.07);
      // 구껍질
      ctx.strokeStyle='rgba(255,178,122,0.8)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(cx,cy,R*sc,0,7); ctx.stroke();
      ctx.fillStyle='rgba(255,138,107,0.10)'; ctx.beginPath(); ctx.arc(cx,cy,R*sc,0,7); ctx.fill();
      ctx.fillStyle=POS; ctx.font='13px sans-serif'; ctx.textAlign='center'; for(var a=0;a<12;a++){ var th=a/12*6.28; ctx.fillText('+', cx+R*sc*Math.cos(th), cy+R*sc*Math.sin(th)+4); }
      ctx.fillStyle=DIM; ctx.fillText('대전 구껍질 R=2 m, Q=+4 nC', cx, cy+R*sc+22);
      // 가우스면(반지름 r)
      ctx.strokeStyle=GRN; ctx.lineWidth=1.8; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.arc(cx,cy,s.r*sc,0,7); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.fillText('가우스면 r='+s.r.toFixed(1)+' m', cx, cy-s.r*sc-6);
      if(Efield>0){ var px=cx+s.r*sc; arrow(E,px,cy,px+Math.min(40,Efield*4),cy,GRN,2.5); }
      // E(r) 곡선 — 껍질 표면에서 안쪽 0 ↔ 바깥쪽 9 N/C 로 뛰는 계단
      var gx0=W*0.60, gx1=W*0.94, gy0=H*0.78, gh=H*0.5;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('E (N/C)',gx0+3,gy0-gh+4); ctx.fillText('r (m)',gx1-30,gy0+14);
      ctx.fillText(Eout.toFixed(1), gx0-26, gy0-gh*0.92+4);
      function GX(r){ return gx0+(r/5)*(gx1-gx0); } function GY(e){ return gy0-Math.min(gh,e/Eout*gh*0.92); }
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(GX(0),GY(0)); ctx.lineTo(GX(R),GY(0)); ctx.stroke();
      ctx.beginPath(); for(var rr=R;rr<=5.0001;rr+=0.05){ var e2=k*Q/(rr*rr), x=GX(rr), y=GY(e2); if(rr===R)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      ctx.strokeStyle='rgba(255,178,122,0.4)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(GX(R),gy0); ctx.lineTo(GX(R),gy0-gh); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('R', GX(R), gy0+12);
      var mx=GX(s.r), my=GY(onShell?0:Efield); ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(mx,my,5,0,7); ctx.fill();
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      var msg = onShell ? '껍질 표면 r=R: 안쪽에서는 E = 0, 바깥쪽에서는 E = kQ/R² = '+Eout.toFixed(1)+' N/C (두께 없는 껍질의 이상화)'
        : inside ? '안쪽(r<R): 면 안의 전하 0 → Φ = E·4πr² = 0 → E = 0' : '바깥(r>R): 면 안의 전하 Q → E·4πr² = Q/ε₀ → E = kQ/r² = '+Efield.toFixed(1)+' N/C';
      ctx.fillText(msg, W/2, H*0.88);
      E.tapHint(W/2, H*0.94, '가우스면 반지름을 안팎으로 옮겨 보세요 — 안쪽 E=0, 바깥쪽은 점전하처럼 kQ/r²', true);
      E.big('구 대칭 — 가우스로 적분 없이: 내부 E=0, 외부 kQ/r²', '대칭이면 가우스가 전기장을 단숨에 줍니다.'); }
  },

  // ══════════ 4. 무한 평면 — 거리와 무관한 균일장 ══════════
  { id:'phys23_04',
    enter:function(E){ var self=this; this.s={sigma:3,d:10};
      E.controls('<div class="ctrl"><label>면전하밀도 σ (nC/m²)</label><input type="range" id="ss" min="1" max="5" step="0.5" value="3"><output id="sso">3.0</output>'
        +'<label style="margin-left:14px">평면에서 거리 d (m)</label><input type="range" id="dd" min="1" max="200" step="1" value="10"><output id="ddo">10</output></div>');
      E.bind('#ss','input',function(e){ self.s.sigma=+e.target.value; document.getElementById('sso').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.bind('#dd','input',function(e){ self.s.d=+e.target.value; document.getElementById('ddo').textContent=e.target.value; E.blip(300+self.s.d,0.05); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, eps0=8.854e-12, Rd=100;
      // 무한 평면: E∞ = σ/2ε₀ (가우스 알약 면에서). 실제로 반지름 Rd=100 m 인 원판이라면 축 위 d에서 E = E∞·(1 − d/√(d²+Rd²)) — 원판을 쪼개 더한 값
      function Edisk(d){ return E_inf*(1-d/Math.sqrt(d*d+Rd*Rd)); }
      var E_inf=s.sigma*1e-9/(2*eps0), Ed=Edisk(s.d);
      var px=W*0.20, cy=H*0.44;
      ctx.strokeStyle='rgba(255,178,122,0.9)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(px,cy-H*0.30); ctx.lineTo(px,cy+H*0.30); ctx.stroke();
      ctx.fillStyle=POS; ctx.font='12px sans-serif'; ctx.textAlign='center'; for(var y=cy-H*0.26;y<cy+H*0.28;y+=30){ ctx.fillText('+', px, y); }
      ctx.fillStyle=DIM; ctx.fillText('대전 평면 σ='+s.sigma.toFixed(1)+' nC/m²', px, cy-H*0.34);
      // 거리 d 에서의 장(화살표 길이 = 그 자리의 E, 최대 길이 = E∞)
      var span=W*0.28, xp=px+14+s.d/200*span, alen=Math.max(2,70*Ed/E_inf);
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.setLineDash([4,4]); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(px,cy+H*0.35); ctx.lineTo(xp,cy+H*0.35); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.textAlign='center'; ctx.fillText('d = '+s.d+' m', (px+xp)/2, cy+H*0.35+14);
      for(var yy=cy-H*0.18; yy<=cy+H*0.18; yy+=30){ arrow(E,px+8,yy,px+8+70,yy,'rgba(143,227,181,0.25)',1.2); arrow(E,xp,yy,xp+alen,yy,GRN,2.2); }
      ctx.fillStyle=GRN; ctx.fillText('d 에서의 E (흐린 화살표 = 평면 바로 앞의 E∞)', px+ (xp-px)/2+60, cy-H*0.24);
      // 오른쪽 그래프: d 에 따른 E / E∞
      var gx0=W*0.64, gx1=W*0.94, gy0=H*0.70, gh=H*0.42;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('E / E∞',gx0+3,gy0-gh-4); ctx.fillText('d (m)',gx1-30,gy0+14); ctx.fillText('0',gx0-8,gy0+14); ctx.fillText('200',gx1-12,gy0+28);
      ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(gx0,gy0-gh*0.92); ctx.lineTo(gx1,gy0-gh*0.92); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.fillText('무한 평면: 일정 (=1)', gx0+6, gy0-gh*0.92-5);
      ctx.strokeStyle=BLU; ctx.lineWidth=2; ctx.beginPath();
      for(var dd=0;dd<=200;dd+=2){ var xx=gx0+dd/200*(gx1-gx0), yy2=gy0-Edisk(dd)/E_inf*gh*0.92; if(dd===0)ctx.moveTo(xx,yy2); else ctx.lineTo(xx,yy2); } ctx.stroke();
      ctx.fillStyle=BLU; ctx.fillText('반지름 100 m 원판', gx0+ (gx1-gx0)*0.36, gy0-gh*0.35);
      var mx=gx0+s.d/200*(gx1-gx0), my=gy0-Ed/E_inf*gh*0.92; ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(mx,my,5,0,7); ctx.fill();
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('무한 평면 E = σ/2ε₀ = '+E_inf.toFixed(1)+' N/C   |   100 m 원판의 d = '+s.d+' m 에서 E = '+Ed.toFixed(1)+' N/C ('+(Ed/E_inf*100).toFixed(0)+'%)', W/2, H*0.86);
      E.tapHint(W/2, H*0.93, '거리 d를 키워 보세요 — 평면에 가까운 동안은 일정하다가, 판의 크기에 가까워지면 약해집니다', true);
      E.big('무한 평면 — E = σ/2ε₀ (거리와 무관한 균일장)', '평면이 만드는 장은 가까이서는 어디서나 같습니다.'); }
  },

  // ══════════ 5. 도체 차폐 — 내부 E=0 (패러데이 새장) ══════════
  { id:'phys23_05',
    enter:function(E){ var self=this; this.s={Eext:3,sig:0,hist:0};      // Eext: kN/C, sig: 유도 면전하 진폭 σ₀ (C/m²)
      E.controls('<div class="ctrl"><label>외부 전기장 E₀ (kN/C)</label><input type="range" id="ee" min="0" max="5" step="0.5" value="3"><output id="eeo">3.0</output></div>');
      E.bind('#ee','input',function(e){ self.s.Eext=+e.target.value; document.getElementById('eeo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, eps0=8.854e-12, tau=0.4;
      // 도체 속 자유전자는 안쪽에 남는 알짜 장 E_in 을 따라 흐르며 표면 전하를 σ(θ)=σ₀cosθ 꼴로 쌓는다.
      // 구 표면에 σ₀cosθ 가 쌓이면 안쪽에 균일한 장 −σ₀/3ε₀ 이 생기므로 E_in = E₀ − σ₀/3ε₀. E_in 이 0 이 될 때까지 전하가 이동.
      var Ein=s.Eext*1e3 - s.sig/(3*eps0);
      if(!E.frozen){ for(var n=0;n<4;n++){ Ein=s.Eext*1e3 - s.sig/(3*eps0); s.sig += (3*eps0/tau)*Ein*(1/60/4); } Ein=s.Eext*1e3 - s.sig/(3*eps0); }
      var cx=W*0.44, cy=H*0.44, R=Math.min(W*0.13,H*0.20), a0=s.Eext>0?0.12+0.1*s.Eext:0;
      // 외부 균일장(왼→오). 도체에 닿는 선은 왼쪽 − 전하에서 끝나고, 오른쪽 + 전하에서 다시 시작한다
      for(var yy=cy-H*0.26; yy<=cy+H*0.26; yy+=26){ var band=Math.abs(yy-cy)<R*0.95; if(a0<=0)break;
        if(band){ var hx=Math.sqrt(R*R-(yy-cy)*(yy-cy));
          arrow(E,W*0.10,yy,cx-hx-3,yy,'rgba(143,227,181,'+a0+')',1.8); arrow(E,cx+hx+3,yy,W*0.84,yy,'rgba(143,227,181,'+a0+')',1.8);
        } else { arrow(E,W*0.10,yy,W*0.84,yy,'rgba(143,227,181,'+a0+')',1.6); } }
      // 도체(원)
      ctx.fillStyle='rgba(180,190,210,0.18)'; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill();
      ctx.strokeStyle='rgba(200,210,230,0.8)'; ctx.lineWidth=2.5; ctx.stroke();
      // 유도전하: 표면 각 θ 의 밀도 σ₀cosθ 에 비례해 진하게 (오른쪽 +, 왼쪽 −)
      var smax=3*eps0*5e3; ctx.font='bold 14px sans-serif'; ctx.textAlign='center';
      for(var j=0;j<16;j++){ var th=j/16*6.2832, dens=s.sig*Math.cos(th)/smax, al=Math.min(1,Math.abs(dens)*1.1); if(al<0.04)continue;
        ctx.fillStyle=(dens>0?'rgba(255,138,107,':'rgba(107,168,255,')+al+')'; ctx.fillText(dens>0?'+':'−', cx+(R-9)*Math.cos(th), cy+(R-9)*Math.sin(th)+5); }
      // 도체 안의 알짜 장 E_in (화살표 길이 ∝ E_in)
      var il=Math.max(-60,Math.min(60,Ein/5e3*60));
      if(Math.abs(il)>2){ for(var iy=-1;iy<=1;iy++){ var hx2=Math.sqrt(Math.max(0,(R*0.6)*(R*0.6)-(iy*R*0.35)*(iy*R*0.35))); arrow(E,cx-il/2,cy+iy*R*0.35,cx+il/2,cy+iy*R*0.35,ORA,2); } }
      ctx.fillStyle=ORA; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('안쪽 E = '+(Math.abs(Ein)/1000<0.005?'0.00':(Ein/1000).toFixed(2))+' kN/C', cx, cy+R*0.78);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('도체', cx, cy+R+20);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('유도 면전하 σ₀ = '+(s.sig*1e9).toFixed(1)+' nC/m²   →   안쪽 E = E₀ − σ₀/3ε₀ = '+(Math.abs(Ein)/1000<0.005?'0.00':(Ein/1000).toFixed(2))+' kN/C', W/2, H*0.82);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(s.Eext>0?'안쪽 E는 외부 E₀의 '+(Math.abs(Ein)/(s.Eext*1e3)*100).toFixed(0)+'% 로 줄었습니다 — 외부장을 바꾸면 다시 커졌다가 약 2초(0.4초 × 5) 뒤 거의 0이 됩니다':'외부 장이 0이면 흐를 전하도 없습니다', W/2, H*0.89);
      E.tapHint(W/2, H*0.94, '외부 장을 바꿔 보세요 — 유도전하가 새로 쌓이며 도체 안의 장이 0으로 수렴합니다', true);
      E.big('도체 차폐 — 내부 E=0 (패러데이 새장)', '도체가 내부를 전기장에서 지킵니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
