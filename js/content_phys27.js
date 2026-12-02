/* 물리학 「자기장의 원천」 — 전류가 자기장을 만든다. 앙페르 법칙(자기의 가우스).
   직선전류 자기장·앙페르 법칙·솔레노이드·평행전류 힘·자성체. 자기(앞)와 전자기유도(뒤)를 잇는다.
   골든룰: 모든 값은 SI 단위(A·m·T)로 계산한다. 앙페르 장면은 고리를 720조각으로 쪼개 B∥·dl 을 실제로 합산하고,
   그 합을 고리 안 전류(점-내부 판정)로 구한 μ₀I 와 견준다. 자성체는 구역별 되돌림 문턱을 가진 이력 모델.
   동작=이 파일, 텍스트=content/phys27.json. 솔레노이드는 phys13에서 옮김. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', NRED='#ff7a6b', SBLU='#6ba8ff';
  var MU0=4*Math.PI*1e-7;   // 진공 투자율 (T·m/A)
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<3) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-8*Math.cos(a-0.45),y2-8*Math.sin(a-0.45)); ctx.lineTo(x2-8*Math.cos(a+0.45),y2-8*Math.sin(a+0.45)); ctx.fill(); }
  // 도선 단면 기호: 나옴 ⊙ / 들어감 ⊗
  function wireDot(E,x,y,out,col,rad){ var ctx=E.ctx; ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,rad,0,7); ctx.fill();
    ctx.strokeStyle='#10141a'; ctx.fillStyle='#10141a'; ctx.lineWidth=2;
    if(out){ ctx.beginPath(); ctx.arc(x,y,rad*0.32,0,7); ctx.fill(); }
    else { var k=rad*0.5; ctx.beginPath(); ctx.moveTo(x-k,y-k); ctx.lineTo(x+k,y+k); ctx.moveTo(x+k,y-k); ctx.lineTo(x-k,y+k); ctx.stroke(); } }
  function hash(i){ var x=Math.sin(i*12.9898)*43758.5; return x-Math.floor(x); }
  // 직선 전류 하나(위치 wx,wy 미터, 세기 I, +는 화면에서 나옴)가 점 (px,py)에 만드는 B 벡터(T). B = μ₀I/(2πρ), 방향 = ẑ×ρ̂
  function bWire(I,wx,wy,px,py){ var dx=px-wx, dy=py-wy, r2=dx*dx+dy*dy; if(r2<1e-12) return [0,0]; var k=MU0*I/(2*Math.PI*r2); return [-k*dy, k*dx]; }

  var scenes=[

  // ══════════ 1. 직선 전류의 자기장 — B = μ₀I/2πr ══════════
  { id:'phys27_01',
    enter:function(E){ var self=this; this.s={I:20,r:2.5};
      E.controls('<div class="ctrl"><label>전류 I (A)</label><input type="range" id="ii" min="5" max="40" step="5" value="20"><output id="iio">20</output>'
        +'<label style="margin-left:14px">거리 r (cm)</label><input type="range" id="rr" min="1" max="5" step="0.5" value="2.5"><output id="rro">2.5</output></div>');
      E.bind('#ii','input',function(e){ self.s.I=+e.target.value; document.getElementById('iio').textContent=e.target.value; E.blip(360,0.06); });
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var Bt=MU0*s.I/(2*Math.PI*(s.r/100)), Bu=Bt*1e6;   // B=μ₀I/(2πr) (T → μT)
      var cx=W*0.40, cy=H*0.46, sc=Math.min(W*0.06,H*0.085);   // 화면 1 cm = sc px
      wireDot(E,cx,cy,true,ORA,10);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('전류 I='+s.I+' A (화면 밖으로 나옴)', cx, cy-sc*4-12);
      // 동심원 자기장선(반시계, 오른손 법칙) — 굵기 ∝ B
      [1,2,3,4].forEach(function(rr){ var bb=MU0*s.I/(2*Math.PI*rr/100)*1e6; ctx.strokeStyle='rgba(122,184,255,'+Math.min(0.7,0.15+bb/1000)+')'; ctx.lineWidth=Math.max(1,bb/120); ctx.beginPath(); ctx.arc(cx,cy,rr*sc,0,7); ctx.stroke();
        arrow(E,cx+rr*sc,cy+6,cx+rr*sc,cy-6,'rgba(122,184,255,0.6)',1.4); });
      // 측정점 r + B 접선 화살표(길이 ∝ B, 800 μT 에서 55px)
      var px=cx+s.r*sc; arrow(E,px,cy,px,cy-Math.max(3,Bu/800*55),GRN,2.5);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.fillText('측정점 r='+s.r.toFixed(1)+' cm', px, cy+18);
      ctx.fillStyle='#dfeefb'; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillText('B = μ₀I/2πr = (2×10⁻⁷ T·m/A × '+s.I+' A) ÷ '+(s.r/100).toFixed(3)+' m = '+Bu.toFixed(1)+' μT', W/2, H*0.80);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('참고: 지구 자기장 ≈ 50 μT · 화살표 길이 = B (800 μT 에서 55픽셀)', W/2, H*0.87);
      E.tapHint(W/2, H*0.93, '전류를 키우거나 거리를 줄이면 B가 커지고, 거리를 2배로 하면 B는 절반입니다 (1/r)', true);
      E.big('직선 전류의 자기장 B = μ₀I/2πr', '전류가 둘레에 동심원 자기장을 만듭니다.'); }
  },

  // ══════════ 2. 앙페르 법칙 — ∮B·dl = μ₀I (자기의 가우스) ══════════
  { id:'phys27_02',
    enter:function(E){ var self=this; this.s={r:2.5,q:1,e:0,I2:0};
      E.controls('<div class="ctrl"><label>고리 세로 반지름 (cm)</label><input type="range" id="rr" min="1.5" max="4.5" step="0.5" value="2.5"><output id="rro">2.5</output>'
        +'<label style="margin-left:10px">가로/세로 비</label><input type="range" id="qq" min="0.6" max="1.6" step="0.2" value="1"><output id="qqo">1.0</output>'
        +'<label style="margin-left:10px">고리 중심 이동 (cm)</label><input type="range" id="ee" min="-3" max="3" step="0.5" value="0"><output id="eeo">0.0</output>'
        +'<label style="margin-left:10px">전선2 전류 (A)</label><input type="range" id="i2" min="-20" max="20" step="10" value="0"><output id="i2o">0</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.bind('#qq','input',function(e){ self.s.q=+e.target.value; document.getElementById('qqo').textContent=(+e.target.value).toFixed(1); E.blip(350,0.06); });
      E.bind('#ee','input',function(e){ self.s.e=+e.target.value; document.getElementById('eeo').textContent=(+e.target.value).toFixed(1); E.blip(340,0.06); });
      E.bind('#i2','input',function(e){ self.s.I2=+e.target.value; document.getElementById('i2o').textContent=e.target.value; E.blip(330,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var sc=Math.min(W*0.05,H*0.07), cx=W*0.36, cy=H*0.44;   // 1 cm = sc px
      var I1=20, w1=[0,0], w2=[4,0], rx=s.r*s.q, ry=s.r, ex=s.e;   // 전선1 (원점, 20 A) · 전선2 (오른쪽 4 cm) — cm
      // 720조각으로 고리를 쪼개 ∑ B·dl 을 실제로 합한다 (B 는 두 전선의 합, dl 은 고리 접선 방향 조각)
      var N=720, S=0, S1=0, S2=0, th, i;
      for(i=0;i<N;i++){ th=(i+0.5)/N*2*Math.PI;
        var X=(ex+rx*Math.cos(th))/100, Y=(ry*Math.sin(th))/100, dX=-rx*Math.sin(th)/100*(2*Math.PI/N), dY=ry*Math.cos(th)/100*(2*Math.PI/N);
        var b1=bWire(I1,0,0,X,Y), b2=bWire(s.I2,w2[0]/100,0,X,Y);
        S1+=b1[0]*dX+b1[1]*dY; S2+=b2[0]*dX+b2[1]*dY; }
      S=S1+S2;
      function inside(wx){ return Math.pow((wx-ex)/rx,2)<1; }   // 전선이 x축 위(y=0)에 있으니 타원 안쪽 판정
      var in1=inside(w1[0]), in2=inside(w2[0]);
      var Ienc=(in1?I1:0)+(in2?s.I2:0), rhs=MU0*Ienc;
      var onLoop=(Math.abs(Math.abs(w1[0]-ex)-rx)<0.3)||(s.I2!==0&&Math.abs(Math.abs(w2[0]-ex)-rx)<0.3);   // 전선이 고리 위(또는 조각 간격 가까이)
      // 전선
      wireDot(E,cx+w1[0]*sc,cy,true,ORA,9); ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('전선1 '+I1+' A', cx, cy+22);
      if(s.I2!==0){ wireDot(E,cx+w2[0]*sc,cy,s.I2>0,PNK,9); ctx.fillStyle=PNK; ctx.fillText('전선2 '+(s.I2>0?'+':'')+s.I2+' A', cx+w2[0]*sc, cy+22); }
      // 앙페르 고리(점선) + 조각별 B∥ 화살표(24곳)
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.ellipse(cx+ex*sc,cy,rx*sc,ry*sc,0,0,7); ctx.stroke(); ctx.setLineDash([]);
      for(var a=0;a<24;a++){ th=(a+0.5)/24*2*Math.PI; var Xc=ex+rx*Math.cos(th), Yc=ry*Math.sin(th);
        var bb1=bWire(I1,0,0,Xc/100,Yc/100), bb2=bWire(s.I2,w2[0]/100,0,Xc/100,Yc/100); var bx=bb1[0]+bb2[0], by=bb1[1]+bb2[1];
        var tx=-rx*Math.sin(th), ty=ry*Math.cos(th), tl=Math.hypot(tx,ty); tx/=tl; ty/=tl; var par=bx*tx+by*ty;   // 고리 방향 성분 B∥ (T)
        var len=par*1e6/600*30, px=cx+Xc*sc, py=cy-Yc*sc;
        if(Math.abs(len)>1) arrow(E,px,py,px+tx*len,py-ty*len,par>0?BLU:NRED,1.8); }
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      if(onLoop){ ctx.fillStyle=ORA; ctx.fillText('전선이 고리 위(또는 바로 곁)에 있습니다 — 고리가 전류를 가로지르는 경계 사례라 앙페르 법칙의 전제(전류가 고리 안이나 밖에 분명히 있음)가 깨져 값이 정해지지 않습니다. 고리를 조금 키우거나 줄여 주세요', W/2, H*0.78); }
      else {
        ctx.fillText('고리를 따라 합한 값 ∮B·dl = '+(S*1e6).toFixed(2)+' μT·m  (720조각의 B∥×dl 을 모두 더함)', W/2, H*0.76);
        ctx.fillStyle=GRN; ctx.fillText('고리 안 전류 I_enc = '+(in1?'전선1 ':'')+(in2&&s.I2!==0?'+ 전선2 ':'')+'= '+Ienc+' A  →  μ₀·I_enc = '+(rhs*1e6).toFixed(2)+' μT·m', W/2, H*0.83);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('전선별 몫: 전선1 '+(S1*1e6).toFixed(2)+' · 전선2 '+(S2*1e6).toFixed(2)+' μT·m (고리 밖 전선의 몫은 0에 가깝습니다)', W/2, H*0.89); }
      E.tapHint(W/2, H*0.94, '고리 모양·위치를 바꿔도 합은 고리 안 전류만 따라갑니다. 전선2를 고리 밖으로 빼 보세요', true);
      E.big('앙페르 법칙 ∮B·dl = μ₀·I_enc', '닫힌 고리의 자기장 적분 = 갇힌 전류.'); }
  },

  // ══════════ 3. 솔레노이드 — 균일 자기장 (전자석) ══════════
  { id:'phys27_03',
    enter:function(E){ var self=this; this.s={I:4,N:8};
      E.controls('<div class="ctrl"><label>전류 I (A)</label><input type="range" id="ii" min="1" max="8" step="1" value="4"><output id="iio">4</output>'
        +'<label style="margin-left:14px">감은 수 N (길이 5 cm 고정)</label><input type="range" id="nn" min="4" max="14" step="1" value="8"><output id="nno">8</output></div>');
      E.bind('#ii','input',function(e){ self.s.I=+e.target.value; document.getElementById('iio').textContent=e.target.value; E.blip(360,0.07); });
      E.bind('#nn','input',function(e){ self.s.N=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(340,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var ell=0.05, n=s.N/ell, Bt=MU0*n*s.I;   // 길이 ℓ=5 cm 고정이라 n=N/ℓ, 내부 B=μ₀nI (T)
      var cx=W*0.42, cy=H*0.44, L=W*0.4, x0=cx-L/2, x1=cx+L/2, ry=40;
      // 바깥으로 되돌아오는 약한 장(점선, 흐리게)
      ctx.strokeStyle='rgba(122,184,255,0.2)'; ctx.lineWidth=1.2; ctx.setLineDash([3,4]);
      ctx.beginPath(); ctx.moveTo(x1+8,cy); ctx.bezierCurveTo(x1+60,cy-ry*2.2,x0-60,cy-ry*2.2,x0-8,cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1+8,cy); ctx.bezierCurveTo(x1+60,cy+ry*2.2,x0-60,cy+ry*2.2,x0-8,cy); ctx.stroke(); ctx.setLineDash([]);
      // 코일(옆에서 본 모습) + 앞쪽 전선의 전류 방향(아래로)
      ctx.strokeStyle=ORA; ctx.lineWidth=2.5;
      for(var i=0;i<s.N;i++){ var x=x0+L*i/(s.N-1); ctx.beginPath(); ctx.ellipse(x,cy,8,ry,0,0,7); ctx.stroke(); arrow(E,x+8,cy-8,x+8,cy+8,ORA,1.6); }
      var nl=Math.max(2,Math.min(7,Math.round(Bt*1e3/1.2)));   // 장선 개수 ∝ B (mT)
      for(var k=0;k<nl;k++){ var yy=cy-ry*0.55+k*(ry*1.1/(nl-1||1)); arrow(E,x0+6,yy,x1-6,yy,'rgba(122,184,255,0.65)',2); }
      // 앙페르 고리(직사각형): 안쪽 변은 코일 속, 바깥 변은 코일 밖
      var ra=x0+L*0.30, rb=x0+L*0.70, ryIn=cy+4, ryOut=cy-ry-26;
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.strokeRect(ra,ryOut,rb-ra,ryIn-ryOut); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('앙페르 고리(점선)', (ra+rb)/2, ryOut-6);
      ctx.fillStyle=NRED; ctx.font='bold 16px sans-serif'; ctx.fillText('N', x1+24, cy+5);
      ctx.fillStyle=SBLU; ctx.fillText('S', x0-24, cy+5);
      ctx.fillStyle='#dfeefb'; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillText('n = N/ℓ = '+s.N+'/0.05 m = '+n.toFixed(0)+' 회/m   →   B = μ₀nI = '+(Bt*1e3).toFixed(2)+' mT', W/2, H*0.80);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('길이가 같으면 N·I = '+(s.N*s.I)+' 가 클수록 B 가 큽니다 · 장선 개수 = B', W/2, H*0.87);
      E.tapHint(W/2, H*0.93, '전류·감은 수를 키우면 내부 자기장이 강해집니다', true);
      E.big('솔레노이드: 내부 균일 자기장 B = μ₀·n·I', '촘촘히 감으면 막대자석 같은 전자석.'); }
  },

  // ══════════ 4. 평행 전류 사이의 힘 — 암페어의 정의 ══════════
  { id:'phys27_04',
    enter:function(E){ var self=this; this.s={I1:5,I2:5,d:1};
      E.controls('<div class="ctrl"><label>전류1 (A)</label><input type="range" id="i1" min="1" max="10" step="1" value="5"><output id="i1o">5</output>'
        +'<label style="margin-left:10px">전류2 (A, −는 반대 방향)</label><input type="range" id="ii" min="-10" max="10" step="1" value="5"><output id="iio">+5</output>'
        +'<label style="margin-left:10px">간격 d (m)</label><input type="range" id="dd" min="0.5" max="3" step="0.5" value="1"><output id="ddo">1.0</output></div>');
      E.bind('#i1','input',function(e){ self.s.I1=+e.target.value; document.getElementById('i1o').textContent=e.target.value; E.blip(380,0.06); });
      E.bind('#ii','input',function(e){ self.s.I2=+e.target.value; document.getElementById('iio').textContent=(self.s.I2>=0?'+':'')+self.s.I2; E.blip(360,0.06); });
      E.bind('#dd','input',function(e){ self.s.d=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value).toFixed(1); E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, I1=s.I1;
      var B1=MU0*I1/(2*Math.PI*s.d);   // 전선1 이 전선2 자리에 만든 장 (T)
      var FL=s.I2*B1;                   // 전선2 의 단위길이당 힘 F/L = I₂·B₁ (N/m), 부호 = 방향
      var attract=(I1*s.I2)>0, cy=H*0.42, sc=W*0.045, cx=W*0.42;
      var x1=cx-s.d*sc/2-20, x2=cx+s.d*sc/2+20;
      [[x1,I1,'전류1 '+I1+' A'],[x2,s.I2,'전류2 '+(s.I2>=0?'+':'')+s.I2+' A']].forEach(function(L){
        ctx.strokeStyle=ORA; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(L[0],cy-H*0.24); ctx.lineTo(L[0],cy+H*0.24); ctx.stroke();
        var dir=L[1]>=0?-1:1; if(L[1]!==0) arrow(E,L[0],cy,L[0],cy+dir*40,GRN,2);
        ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(L[2], L[0], cy-H*0.26); });
      // 1단계: 전선1 의 장이 전선2 자리에서 향하는 쪽(오른쪽은 들어감 ⊗) · 전선2 의 장이 전선1 자리에서 향하는 쪽
      wireDot(E,x2+34,cy-20,I1<=0,'rgba(122,184,255,0.9)',8);
      ctx.fillStyle=BLU; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('B₁(전선2 자리)', x2+46, cy-16);
      if(s.I2!==0){ wireDot(E,x1-34,cy-20,s.I2>0,'rgba(122,184,255,0.9)',8); ctx.textAlign='right'; ctx.fillText('B₂(전선1 자리)', x1-46, cy-16); }
      // 2단계: 그 장 속의 전류가 받는 힘
      if(s.I2!==0){ var fl=Math.abs(FL)*1e6/40*70, d1=attract?1:-1, yF=cy+70;   // 40 μN/m 에서 70px
        arrow(E,x1-(attract?0:6),yF,x1+d1*Math.max(6,fl),yF, attract?GRN:NRED,3);
        arrow(E,x2+(attract?0:6),yF,x2-d1*Math.max(6,fl),yF, attract?GRN:NRED,3); }
      ctx.fillStyle=attract?GRN:NRED; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillText((s.I2===0?'전류2 없음':(attract?'같은 방향 → 인력(서로 당김)':'반대 방향 → 척력(서로 밂)')), W/2, H*0.78);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.fillText('B₁ = μ₀I₁/2πd = '+(B1*1e6).toFixed(2)+' μT  →  F/L = I₂·B₁ = '+(Math.abs(FL)*1e6).toFixed(2)+' μN/m', W/2, H*0.85);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('전류 1 A·1 A·간격 1 m 이면 F/L = 0.20 μN/m (2×10⁻⁷ N/m) · 힘 화살표 40 μN/m 에서 70픽셀', W/2, H*0.90);
      E.tapHint(W/2, H*0.94, '같은 방향 전류는 당기고, 반대 방향은 밉니다', true);
      E.big('평행 전류의 힘 F/L = μ₀I₁I₂/2πd', '두 전류가 서로 당기거나 밉니다.'); }
  },

  // ══════════ 5. 자성체 — 자기구역의 정렬과 이력 ══════════
  { id:'phys27_05',
    enter:function(E){ var self=this;
      this.s={H:0,T:0,dom:[],trace:[],lastH:null,lastT:null};
      for(var i=0;i<35;i++) this.s.dom.push(hash(i+3)<0.5?-1:1);   // 처음엔 구역 방향이 제멋대로(소자 상태)
      E.controls('<div class="ctrl"><label>외부 자기장 H (오른쪽 +)</label><input type="range" id="bb" min="-10" max="10" step="0.5" value="0"><output id="bbo">0.0</output>'
        +'<label style="margin-left:14px">온도 (T/T퀴리)</label><input type="range" id="tt" min="0" max="1.4" step="0.1" value="0"><output id="tto">0.0</output></div>');
      E.bind('#bb','input',function(e){ self.s.H=+e.target.value; document.getElementById('bbo').textContent=(+e.target.value).toFixed(1); E.blip(300+Math.abs(self.s.H)*40,0.06); });
      E.bind('#tt','input',function(e){ self.s.T=+e.target.value; document.getElementById('tto').textContent=(+e.target.value).toFixed(1); E.blip(280,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, cols=7, rows=5, n=cols*rows, i;
      // 구역마다 방향을 뒤집는 문턱 h_i(1~8) 가 있다. |H| 가 문턱을 넘으면 그 방향으로 뒤집히고, 넘지 못하면 이전 방향을 기억한다(이력).
      // 퀴리 온도(T≥1) 위에서는 기억이 사라지고 장에 약하게 비례해 따라간다(상자성).
      var ferro=s.T<1;
      for(i=0;i<n;i++){ var th=(1+hash(i+40)*7)*(1-s.T);
        if(ferro){ if(s.H>th) s.dom[i]=1; else if(s.H<-th) s.dom[i]=-1; }
        else s.dom[i]=((hash(i+90)*2-1)<s.H/10)?1:-1; }
      var M=0; for(i=0;i<n;i++) M+=s.dom[i]; M/=n;   // 자화 M = 오른쪽 구역 비율 − 왼쪽 구역 비율
      if(s.lastH!==s.H||s.lastT!==s.T){ s.lastH=s.H; s.lastT=s.T; if(ferro){ s.trace.push([s.H,M]); if(s.trace.length>300) s.trace.shift(); } else s.trace=[]; }
      var ox=W*0.10, oy=H*0.18, cell=Math.min(W*0.058,H*0.085);
      for(var r=0;r<rows;r++) for(var c=0;c<cols;c++){ var k=r*cols+c, cxx=ox+c*cell+cell/2, cyy=oy+r*cell+cell/2, tilt=(hash(k+7)*2-1)*0.35;
        var ang=(s.dom[k]>0?0:Math.PI)+tilt, dx=Math.cos(ang)*cell*0.32, dy=Math.sin(ang)*cell*0.32, col=s.dom[k]>0?GRN:'rgba(200,200,210,0.65)';
        arrow(E,cxx-dx,cyy-dy,cxx+dx,cyy+dy,col,2); }
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.strokeRect(ox,oy,cols*cell,rows*cell);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('화살표 하나 = 자기구역 하나 (초록=오른쪽, 회색=왼쪽)', ox, oy-8);
      // 외부장 표시(방향·세기)
      if(Math.abs(s.H)>0){ var fx=ox+cols*cell/2, fy=oy+rows*cell+18, fl=Math.abs(s.H)/10*60, sg=s.H>0?1:-1; arrow(E,fx-sg*fl/2,fy,fx+sg*fl/2,fy,BLU,3); ctx.fillStyle=BLU; ctx.textAlign='center'; ctx.fillText('외부 자기장 H='+s.H.toFixed(1), fx, fy+16); }
      // M–H 이력 곡선
      var gx=W*0.58, gy=H*0.18, gw=W*0.34, gh=H*0.50;
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1; ctx.strokeRect(gx,gy,gw,gh);
      ctx.beginPath(); ctx.moveTo(gx,gy+gh/2); ctx.lineTo(gx+gw,gy+gh/2); ctx.moveTo(gx+gw/2,gy); ctx.lineTo(gx+gw/2,gy+gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('자화 M (위=오른쪽)', gx, gy-8); ctx.textAlign='right'; ctx.fillText('H →', gx+gw, gy+gh/2-5);
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); s.trace.forEach(function(p,j){ var X=gx+gw/2+p[0]/10*gw/2, Y=gy+gh/2-p[1]*gh/2; if(j===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); }); ctx.stroke();
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(gx+gw/2+s.H/10*gw/2,gy+gh/2-M*gh/2,5,0,7); ctx.fill();
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      var msg;
      if(!ferro) msg='퀴리 온도 위 — 열운동이 정렬을 흩어 기억이 없고, 약한 장에는 약하게만 따라갑니다 (M = '+M.toFixed(2)+')';
      else if(Math.abs(s.H)<0.01 && Math.abs(M)>0.25) msg='외부장 H=0 인데도 M = '+M.toFixed(2)+' 가 남았습니다 — 잔류자기(영구자석)';
      else if(Math.abs(s.H)<0.01) msg='외부장 0, 정렬 거의 없음 (M = '+M.toFixed(2)+') — 처음의 소자 상태';
      else msg='외부장이 구역을 한 방향으로 정렬시키는 중 (M = '+M.toFixed(2)+')';
      ctx.fillText(msg, W/2, H*0.80);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('이렇게 해 보세요: H 를 +10 까지 올렸다가 0 으로 내려 보세요 → 정렬이 남습니다. 온도를 1.0 이상으로 올리면 사라집니다', W/2, H*0.87);
      E.tapHint(W/2, H*0.94, 'H를 올렸다 내리면 M이 되돌아가지 않습니다 · 온도를 올리면 잔류자기가 사라집니다', true);
      E.big('자성체 — 자기구역이 정렬하면 자석이 된다', '작은 자석(구역)들이 줄을 맞춥니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
