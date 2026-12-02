/* 물리학 「전자기파」 — 자기(13장)와 빛(14장)을 잇는 다리.
   맥스웰의 종합: 변하는 E가 B를, 변하는 B가 E를 만들어 스스로 퍼져나가는 파동 = 빛.
   골든룰: c=1/√(μ₀ε₀) 는 두 상수에서 곱·제곱근으로 계산, 빛 이동 시간은 d/c, 스펙트럼 경계는 진동수에서, 복사압 P=I/c 와 돛 가속·속도는 SI 단위로 계산(시간만 압축),
   편광은 비편광 햇빛(절반)×말뤼스 cos²θ 를 두 장의 판에서 단계별로 계산.
   동작=이 파일, 텍스트=content/phys15.json. 엔진=engine.js, 수동적분은 E.frozen 가드(일시정지 호환). */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  var ERED='#ff8a6b';   // 전기장 E = 붉음
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<3) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-8*Math.cos(a-0.45),y2-8*Math.sin(a-0.45)); ctx.lineTo(x2-8*Math.cos(a+0.45),y2-8*Math.sin(a+0.45)); ctx.fill(); }

  var scenes=[

  // ══════════ 1. 전자기파의 탄생 — 맥스웰의 종합 ══════════
  { id:'phys15_01',
    enter:function(E){ var self=this; this.s={f:1.4,t:0,auto:false};
      E.controls('<div class="ctrl"><label>진동수 배율</label><input type="range" id="ff" min="0.6" max="2.6" step="0.1" value="1.4"><output id="ffo">1.4</output></div>');
      E.bind('#ff','input',function(e){ self.s.f=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); E.blip(220+self.s.f*120,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen) s.t+=1/60;
      var axY=H*0.46, x0=W*0.10, x1=W*0.92, amp=H*0.20, k=s.f*1.7, om=s.f*2.4, c=om/k;   // 길이 단위 u = 60픽셀
      var freq=om/(2*Math.PI), lam=2*Math.PI/k, bamp=amp/c;   // f, λ, 그리고 B 의 길이는 E/c
      ctx.strokeStyle='rgba(255,255,255,0.22)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0,axY); ctx.lineTo(x1,axY); ctx.stroke();
      arrow(E, x1-30,axY, x1+6,axY, 'rgba(255,255,255,0.5)', 2);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('진행 방향 (빛의 속력 c)', x1-186, axY-8);
      ctx.strokeStyle=ERED; ctx.lineWidth=2.6; ctx.beginPath();
      for(var x=x0;x<=x1;x+=3){ var ph=k*(x-x0)/60 - om*s.t, ey=axY - amp*Math.sin(ph); if(x===x0)ctx.moveTo(x,ey); else ctx.lineTo(x,ey); } ctx.stroke();
      for(var xv=x0+24;xv<x1;xv+=Math.max(40,90/s.f)){ var ph2=k*(xv-x0)/60-om*s.t, ey2=axY-amp*Math.sin(ph2); arrow(E,xv,axY,xv,ey2,'rgba(255,138,107,0.85)',2); }
      // B: 화면 앞쪽(+, 보는 사람 쪽)을 왼쪽 아래 대각선으로 그린다. E(위)에서 B(앞쪽)로 손가락을 감으면 엄지 = 오른쪽(진행 방향)
      var bsx=0.46, bsy=0.30;
      ctx.strokeStyle=BLU; ctx.lineWidth=2.2; ctx.beginPath();
      for(var x2=x0;x2<=x1;x2+=3){ var ph3=k*(x2-x0)/60-om*s.t, bz=bamp*Math.sin(ph3); if(x2===x0)ctx.moveTo(x2-bz*bsx,axY+bz*bsy); else ctx.lineTo(x2-bz*bsx,axY+bz*bsy); } ctx.stroke();
      for(var xb=x0+24;xb<x1;xb+=Math.max(40,90/s.f)){ var ph4=k*(xb-x0)/60-om*s.t, bz2=bamp*Math.sin(ph4); arrow(E,xb,axY,xb-bz2*bsx,axY+bz2*bsy,'rgba(122,184,255,0.7)',1.6); }
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=ERED; ctx.fillText('■ 전기장 E (세로)', x0, H*0.16);
      ctx.fillStyle=BLU;  ctx.fillText('■ 자기장 B (E에 수직, 화면 앞뒤 방향 — 길이는 E/c 에 비례)', x0, H*0.16+20);
      ctx.fillStyle=DIM;  ctx.fillText('E×B 방향 = 진행 방향 (E 에서 B 로 손가락을 감으면 엄지가 오른쪽) · E⊥B⊥진행 (횡파)', x0, H*0.16+40);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('f = '+freq.toFixed(2)+' Hz · λ = '+lam.toFixed(2)+' u · f×λ = '+(freq*lam).toFixed(2)+' u/s = c (진동수를 바꿔도 같은 값)', W/2, H*0.80);
      E.tapHint(W/2, H*0.93, '진동수 배율을 바꾸면 파장 λ가 변합니다 (c=fλ는 일정)', true);
      E.big('전자기파 — 스스로 퍼져나가는 빛  (c = f·λ 일정)', '맥스웰의 종합입니다.'); }
  },

  // ══════════ 2. 빛의 속력 c = 1/√(μ₀ε₀) ══════════
  { id:'phys15_02',
    enter:function(E){ var self=this; this.s={p:27,t:0};
      E.controls('<div class="ctrl"><label>거리 (로그 눈금, 4만 km ~ 1.6억 km)</label><input type="range" id="dd" min="0" max="100" step="1" value="27"><output id="ddo">달</output>'
        +' <button id="bmoon" type="button">달 (38.44만 km)</button> <button id="bsun" type="button">태양 (1.496억 km)</button></div>');
      this.s.exact=3.844e5;
      E.bind('#dd','input',function(e){ self.s.p=+e.target.value; self.s.exact=null; self.s.t=0; E.blip(300,0.06); });
      E.bind('#bmoon','click',function(){ self.s.exact=3.844e5; self.s.p=Math.round((Math.log10(3.844e5)-4.6)/3.6*100); document.getElementById('dd').value=self.s.p; self.s.t=0; E.blip(300,0.06); });
      E.bind('#bsun','click',function(){ self.s.exact=1.496e8; self.s.p=Math.round((Math.log10(1.496e8)-4.6)/3.6*100); document.getElementById('dd').value=self.s.p; self.s.t=0; E.blip(300,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var mu0=4*Math.PI*1e-7, eps0=8.8541878128e-12, prod=mu0*eps0, c=1/Math.sqrt(prod);   // c = 1/√(μ₀ε₀) (m/s)
      var distKm=s.exact?s.exact:Math.pow(10,4.6+3.6*s.p/100), travel=distKm*1000/c;   // 빛이 걸리는 시간 = d/c (초)
      var name=null; [['달',3.844e5],['태양',1.496e8]].forEach(function(L){ if(Math.abs(Math.log10(distKm/L[1]))<0.05) name=L[0]; });
      document.getElementById('ddo').textContent=name||(distKm>=1e6?(distKm/1e6).toFixed(1)+'백만 km':(distKm/1e3).toFixed(0)+'천 km');
      if(!E.frozen) s.t+=1/60; var prog=(s.t%3.6)/3;   // 같은 비율로 3초에 한 번 재생
      if(prog>1) prog=1;
      var ax=W*0.12, bx=W*0.88, ay=H*0.40;
      ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(ax,ay,16,0,7); ctx.fill();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('출발 (지구)', ax, ay+34);
      ctx.fillStyle='#c9c7c0'; ctx.beginPath(); ctx.arc(bx,ay,12,0,7); ctx.fill(); ctx.fillText(name?('도착 ('+name+')'):'도착', bx, ay+32);
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,ay); ctx.stroke();
      var px=ax+(bx-ax)*prog; ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(px,ay,7,0,7); ctx.fill();
      ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(px,ay); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('μ₀ = 4π×10⁻⁷ T·m/A,  ε₀ = 8.854×10⁻¹² F/m  →  μ₀ε₀ = '+prod.toExponential(3)+' s²/m²  →  c = 1/√(μ₀ε₀) = '+(c/1e8).toFixed(3)+'×10⁸ m/s', W/2, H*0.66);
      ctx.fillStyle=ORA; ctx.font='600 15px sans-serif';
      var tl=travel<10?travel.toFixed(2)+' 초':travel<120?travel.toFixed(1)+' 초':Math.floor(travel/60)+' 분 '+Math.floor(travel%60)+' 초 ('+travel.toFixed(0)+' 초)';
      ctx.fillText('거리 '+(distKm).toLocaleString('en-US',{maximumFractionDigits:0})+' km ÷ c = '+tl, W/2, H*0.74);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('달·태양 단추로 정확한 거리에 맞춥니다(슬라이더를 움직이면 해제) · 점의 이동은 실제 시간을 줄여 3초로 보여 줍니다', W/2, H*0.82);
      E.tapHint(W/2, H*0.93, '거리를 달과 태양에 맞춰 빛이 도달하는 시간을 보세요', true);
      E.big('빛의 속력 c = 1/√(μ₀ε₀) = 3.00×10⁸ m/s', '두 전기 상수만으로 빛의 속력이 나옵니다.'); }
  },

  // ══════════ 3. 전자기 스펙트럼 — 전파부터 감마선까지 모두 빛 ══════════
  { id:'phys15_03',
    enter:function(E){ var self=this; this.s={p:0.583};
      E.controls('<div class="ctrl"><label>파장 ↔ 진동수 (로그)</label><input type="range" id="pp" min="0" max="1" step="0.005" value="0.583"><output id="ppo">가시광</output></div>');
      E.bind('#pp','input',function(e){ self.s.p=+e.target.value; E.blip(200+self.s.p*900,0.05); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, c=2.998e8, h=6.626e-34;
      // log f: 10^6 Hz ... 10^21 Hz. 구간 경계(Hz): 전파|3e8, 마이크로파|3e11, 적외선|4e14, 가시광|7.5e14, 자외선|3e16, X선|3e19, 감마선
      var LO=6, SP=15, logf=LO+s.p*SP, f=Math.pow(10,logf), lam=c/f, Eph=h*f/1.602e-19;   // λ=c/f, 광자 에너지 E=hf (eV)
      function P(hz){ return (Math.log10(hz)-LO)/SP; }
      var edges=[0,P(3e8),P(3e11),P(4e14),P(7.5e14),P(3e16),P(3e19),1];
      var names=['전파','마이크로파','적외선','가시광','자외선','X선','감마선'], cols=['#3a6ea5','#2f8f8a','#a5532a','#9b6bff','#6b3aa5','#4a9b8f','#9b3a5a'];
      var bx=W*0.10, bw=W*0.80, by=H*0.40, bh=44;
      for(var i=0;i<7;i++){ ctx.fillStyle=cols[i]; ctx.globalAlpha=0.55; ctx.fillRect(bx+bw*edges[i], by, bw*(edges[i+1]-edges[i]), bh); ctx.globalAlpha=1;
        if(i!==3){ ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(names[i], bx+bw*(edges[i]+edges[i+1])/2, by-8-(i===1?0:0)); } }
      var visA=edges[3], visB=edges[4], visG=ctx.createLinearGradient(bx+bw*visA,0,bx+bw*visB,0); visG.addColorStop(0,'#ff4444'); visG.addColorStop(0.5,'#44ff44'); visG.addColorStop(1,'#6644ff');
      ctx.fillStyle=visG; ctx.fillRect(bx+bw*visA,by,bw*(visB-visA),bh);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('가시광', bx+bw*(visA+visB)/2, by-8);
      // 와이파이(2.4 GHz) 눈금
      var wx=bx+bw*P(2.4e9); ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(wx,by+bh); ctx.lineTo(wx,by+bh+10); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('와이파이 2.4 GHz', wx, by+bh+24);
      var ix=bx+bw*s.p; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ix,by-14); ctx.lineTo(ix,by+bh+14); ctx.stroke();
      arrow(E,ix,by+bh+34,ix,by+bh+14,'#fff',2);
      ctx.fillStyle='#f4f3ee'; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillText('진동수 f ≈ '+f.toExponential(1)+' Hz', W/2, H*0.68);
      ctx.fillText('파장 λ = c/f ≈ '+(lam>=1?lam.toExponential(1)+' m':(lam*1e9).toExponential(1)+' nm'), W/2, H*0.74);
      ctx.fillStyle=ORA; ctx.fillText('광자 한 알의 에너지 E = hf ≈ '+Eph.toExponential(1)+' eV', W/2, H*0.80);
      var k=0; for(var j=0;j<7;j++) if(s.p>=edges[j]) k=j;
      var labs=['전파 — 라디오·TV·무선통신','마이크로파 — 와이파이·전자레인지·휴대폰·레이더','적외선 — 열·리모컨','가시광 — 눈에 보이는 빛','자외선 — 햇볕·살균','X선 — 투과 촬영','감마선 — 핵·우주'];
      document.getElementById('ppo').textContent=names[k];
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText(labs[k], W/2, H*0.87);
      E.tapHint(W/2, H*0.93, '슬라이더로 전파→감마선까지 — 전부 같은 전자기파입니다', true);
      E.big('전자기 스펙트럼 — 전파도 X선도 모두 빛 (c = f·λ)', '진동수만 다를 뿐 본질은 하나.'); }
  },

  // ══════════ 4. 빛이 나르는 에너지와 복사압 ══════════
  { id:'phys15_04',
    enter:function(E){ var self=this; this.s={I:1.36,ref:0,t:0};
      E.controls('<div class="ctrl"><label>빛 세기 I (kW/m²)</label><input type="range" id="ii" min="0.5" max="6" step="0.02" value="1.36"><output id="iio">1.36</output>'
        +'<label style="margin-left:14px">돛 표면 (0 흡수 · 1 반사)</label><input type="range" id="rf" min="0" max="1" step="1" value="0"><output id="rfo">흡수</output></div>');
      this.s.I=1.36;
      E.bind('#ii','input',function(e){ self.s.I=+e.target.value; document.getElementById('iio').textContent=(+e.target.value).toFixed(2); self.s.t=0; E.blip(300,0.06); });
      E.bind('#rf','input',function(e){ self.s.ref=+e.target.value; document.getElementById('rfo').textContent=(+e.target.value)?'반사':'흡수'; self.s.t=0; E.blip(320,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, c=2.998e8, sigma=0.01;   // 돛 1 m² 당 질량 0.01 kg
      var Ipa=s.I*1e3, P=(s.ref?2:1)*Ipa/c, a=P/sigma;   // 복사압 P=I/c(흡수) 또는 2I/c(반사), 가속도 a=P/σ
      if(!E.frozen) s.t+=1/60;
      var days=s.t*8, sec=days*86400, v=a*sec, x=0.5*a*sec*sec;   // 화면 1초 = 8일 로 시간을 압축
      var XMAX=2.0e9; if(x>XMAX){ s.t=0; days=0; v=0; x=0; }
      var sailX=W*0.30+x/XMAX*W*0.5, cy=H*0.40;
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(W*0.08,cy,18,0,7); ctx.fill();
      for(var r=0;r<Math.round(s.I*2);r++){ var yy=cy-34+r*68/Math.max(1,Math.round(s.I*2)-1); ctx.strokeStyle='rgba(255,200,120,0.35)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(W*0.10,yy); ctx.lineTo(sailX-14,yy); ctx.stroke(); }
      ctx.fillStyle='rgba(180,200,230,0.85)'; ctx.fillRect(sailX-6,cy-44,7,88);
      ctx.strokeStyle='#cdd6e6'; ctx.lineWidth=2; ctx.strokeRect(sailX-6,cy-44,7,88);
      arrow(E,sailX+4,cy,sailX+24+P/1e-5*30,cy,GRN,3);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('태양돛', sailX, cy+62);
      ctx.fillStyle=ORA; ctx.font='600 14px sans-serif';
      ctx.fillText('복사압 P = '+(s.ref?'2I/c':'I/c')+' = '+(P*1e6).toFixed(2)+' μPa (참고: 대기압의 약 '+(P/1.013e5).toExponential(1)+'배)', W/2, H*0.70);
      ctx.fillStyle=GRN; ctx.fillText('가속도 a = P/σ = '+a.toExponential(2)+' m/s² (돛 1 m² 당 10 g)', W/2, H*0.77);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.fillText(days.toFixed(1)+' 일 뒤: 속도 '+(v*3.6).toFixed(0)+' km/h · 이동 '+(x/1e6/10).toFixed(1)+'만 km', W/2, H*0.84);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('빛 세기 1.36 kW/m² = 지구 근처 햇빛 (슬라이더 기본값) · 돛은 빛을 완전히 흡수하거나 완전히 반사한다고 가정 · 화면 1초 = 8일로 압축 · 돛이 오른쪽 끝에 닿으면 처음부터 다시', W/2, H*0.90);
      E.tapHint(W/2, H*0.94, '반사 돛은 압력이 2배 · 힘은 작아도 계속 가속하면 속도가 쌓입니다', true);
      E.big('빛은 에너지와 운동량을 나른다 — 복사압 P = I/c', '빛이 물체를 밀 수 있습니다.'); }
  },

  // ══════════ 5. 편광 — 빛의 진동 방향과 말뤼스 법칙 ══════════
  { id:'phys15_05',
    enter:function(E){ var self=this; this.s={th:30,sun:1,t:0};
      E.controls('<div class="ctrl"><label>둘째 편광판 각도 θ</label><input type="range" id="tt" min="0" max="90" step="5" value="30"><output id="tto">30°</output>'
        +'<label style="margin-left:14px">입사광 (0 이미 편광 · 1 햇빛)</label><input type="range" id="sn" min="0" max="1" step="1" value="1"><output id="sno">햇빛</output></div>');
      E.bind('#tt','input',function(e){ self.s.th=+e.target.value; document.getElementById('tto').textContent=e.target.value+'°'; E.blip(300+self.s.th*4,0.06); });
      E.bind('#sn','input',function(e){ self.s.sun=+e.target.value; document.getElementById('sno').textContent=(+e.target.value)?'햇빛':'편광'; E.blip(280,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen) s.t+=1/60;
      var th=s.th*Math.PI/180;
      var I1=s.sun?0.5:1, I2=I1*Math.cos(th)*Math.cos(th);   // 햇빛은 첫 판에서 절반, 둘째 판에서 말뤼스 cos²θ (I₀ = 1)
      var ax=W*0.08, p1=W*0.34, p2=W*0.64, bx=W*0.92, cy=H*0.40, amp=H*0.15;
      var a1=amp*Math.sqrt(I1), a2=amp*Math.sqrt(I2);
      function wave(xa,xb,A,x0){ ctx.beginPath(); for(var x=xa;x<=xb;x+=3){ var ph=(x-x0)/26 - s.t*4, ey=cy-A*Math.sin(ph); if(x===xa)ctx.moveTo(x,ey); else ctx.lineTo(x,ey); } ctx.stroke(); }
      // 입사광: 햇빛은 여러 진동 방향이 섞여 있다(옅은 여러 파), 이미 편광이면 세로 한 방향
      if(s.sun){ for(var d=0;d<5;d++){ ctx.strokeStyle='rgba(255,138,107,0.35)'; ctx.lineWidth=1.6; wave(ax,p1,amp*0.9*Math.abs(Math.cos(d*0.63+0.2))+4,ax+d*9); } }
      else { ctx.strokeStyle=ERED; ctx.lineWidth=2.4; wave(ax,p1,amp,ax); }
      function plate(x,ang){ ctx.save(); ctx.translate(x,cy); ctx.rotate(ang);
        ctx.strokeStyle='rgba(255,255,255,0.7)'; ctx.lineWidth=2; for(var g=-44;g<=44;g+=8){ ctx.beginPath(); ctx.moveTo(g,-50); ctx.lineTo(g,50); ctx.stroke(); }
        ctx.strokeStyle='rgba(150,200,255,0.9)'; ctx.lineWidth=3; ctx.strokeRect(-48,-52,96,104); ctx.restore(); }
      plate(p1,0); plate(p2,th);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('첫 편광판 (투과축 세로)', p1, cy+76); ctx.fillText('둘째 편광판 θ='+s.th+'°', p2, cy+76);
      ctx.strokeStyle='rgba(255,138,107,'+(0.4+0.5*I1)+')'; ctx.lineWidth=2.4; wave(p1,p2,a1,ax);
      ctx.strokeStyle='rgba(255,138,107,'+(0.3+0.6*I2)+')'; ctx.lineWidth=2.4; wave(p2,bx,a2,ax);
      // 진동 방향 단면 표시(빛이 오는 쪽에서 본 모습): 햇빛=사방, 첫 판 뒤=세로, 둘째 판 뒤=θ 기울어짐
      function dirIcon(x,y,angs){ ctx.strokeStyle='rgba(223,238,251,0.75)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(x,y,13,0,7); ctx.stroke(); angs.forEach(function(g){ ctx.beginPath(); ctx.moveTo(x-Math.sin(g)*11,y+Math.cos(g)*11); ctx.lineTo(x+Math.sin(g)*11,y-Math.cos(g)*11); ctx.stroke(); }); }
      var iy=cy-amp-36;
      dirIcon(W*0.20,iy,s.sun?[0,0.6,1.2,1.8,2.4]:[0]); dirIcon((p1+p2)/2,iy,[0]); dirIcon((p2+bx)/2,iy,[th]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(s.sun?'사방':'세로', W*0.20, iy+27); ctx.fillText('세로', (p1+p2)/2, iy+27); ctx.fillText('판 방향(θ)', (p2+bx)/2, iy+27);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('세기: 처음 100% → 첫 판 뒤 '+(I1*100).toFixed(0)+'% → 둘째 판 뒤 '+(I2*100).toFixed(1)+'%  (I₂ = I₁·cos²θ = '+(I1*100).toFixed(0)+'% × cos²('+s.th+'°))', W/2, H*0.76);
      var barW=W*0.30, bxx=W/2-barW/2, byy=H*0.82; ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.strokeRect(bxx,byy,barW,14); ctx.fillStyle=ORA; ctx.fillRect(bxx,byy,barW*I2,14);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(s.sun?'햇빛은 어느 방향 진동이든 섞여 있어 첫 판을 지나면 반으로 줄어듭니다':'이미 세로로 편광된 빛은 첫 판을 그대로 지나갑니다', W/2, H*0.92);
      E.tapHint(W/2, H*0.96, '둘째 판을 90°로 돌리면 차단됩니다 (cos²90°=0) · 햇빛으로 바꿔 절반을 확인하세요', true);
      E.big('편광 — 빛의 진동 방향 · 말뤼스 법칙 I = I₀cos²θ', '빛은 어느 방향으로 진동할까요.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
