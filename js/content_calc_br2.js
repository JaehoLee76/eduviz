/* 미적분학 — 심화학습(분기) 2차. 각 장의 두 번째 핵심 심화. content_calc*.js 뒤 로드.
   텍스트=content/calc_br2.json. 보라 테마. 골든룰=표시값 전부 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  function ndf(f,x){ return (f(x+1e-4)-f(x-1e-4))/2e-4; }
  function integ(f,a,b){ var n=2000,h=(b-a)/n,s=0; for(var i=0;i<n;i++) s+=f(a+(i+0.5)*h)*h; return s; }
  function arr(ctx,x1,y1,x2,y2,col,w){ ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=w||2; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1),L=9; ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-L*Math.cos(a-0.45),y2-L*Math.sin(a-0.45)); ctx.lineTo(x2-L*Math.cos(a+0.45),y2-L*Math.sin(a+0.45)); ctx.fill(); }
  function sld(E,html,id,fmt,set){ E.controls(html); E.bind('#'+id,'input',function(e){ set(+e.target.value); var o=document.getElementById(id+'o'); if(o)o.textContent=fmt(+e.target.value); E.blip(420,0.06); }); }
  function ctrl(label,id,min,max,step,val){ return '<div class="ctrl"><label>'+label+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output id="'+id+'o">'+val+'</output></div>'; }
  function heat(E,f,lo,hi){ var ctx=E.ctx,P=E.Plot,nx=44,ny=40,x0=P.X(P.xmin),y0=P.Y(P.ymax),cw=(P.X(P.xmax)-x0)/nx,ch=(P.Y(P.ymin)-y0)/ny;
    for(var i=0;i<nx;i++)for(var j=0;j<ny;j++){ var wx=P.xmin+(i+0.5)/nx*(P.xmax-P.xmin),wy=P.ymax-(j+0.5)/ny*(P.ymax-P.ymin),t=(f(wx,wy)-lo)/(hi-lo); t=t<0?0:t>1?1:t; ctx.fillStyle='rgb('+((40+t*215)|0)+','+((55+t*155)|0)+','+((120+t*60)|0)+')'; ctx.fillRect(x0+i*cw,y0+j*ch,cw+1,ch+1); } }

  var scenes = [

  // ── ch1 연속복리와 e (branchOf calc1_04) ──
  { id:'calc1_04_compound', branchOf:'calc1_04', ord:1,
    enter:function(E){ var s=this.s={n:1}; E.Plot.range(0,50,0.8,3).lab('n','(1+1/n)ⁿ'); sld(E,ctrl('나누는 횟수 n','cpn',1,48,1,1),'cpn',function(v){return ''+v;},function(v){s.n=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,N=s.n;
      ctx.strokeStyle='rgba(126,224,176,0.55)'; ctx.lineWidth=1.4; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(Math.E)); ctx.lineTo(P.X(50),P.Y(Math.E)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = e ≈ 2.718 (n이 한없이 커질 때 가는 값)', P.X(26),P.Y(Math.E)-6);
      var A=1; for(var k=1;k<=48;k++){ var a=Math.pow(1+1/k,k); ctx.fillStyle=k<=N?VIO:'rgba(185,156,255,0.25)'; ctx.beginPath(); ctx.arc(P.X(k),P.Y(a),k===N?5:3,0,7); ctx.fill(); if(k===N)A=a; }
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign=N>24?'right':'left'; ctx.fillText('(1+1/n)ⁿ = '+A.toFixed(4)+'  (n='+N+', e까지 '+(Math.E-A).toFixed(4)+')', P.X(N)+(N>24?-10:8),P.Y(A)+(N>24?22:-4));
      P.axes();
      E.big('원금 1을 '+N+'번 나눠 복리 → '+A.toFixed(4), '연 100% 이자를 잘게 나눠 받을수록 (1+1/n)ⁿ → e. ‘연속복리’의 극한이 e입니다'); }
  },

  // ── ch2 중간값정리 (branchOf calc2_02) ──
  { id:'calc2_02_ivt', branchOf:'calc2_02', ord:1,
    enter:function(E){ var s=this.s={y0:0.3}; E.Plot.range(-2,2,-3,3).lab('x','f(x)'); sld(E,ctrl('목표값 y','ivy',-2.5,2.5,0.05,0.3),'ivy',function(v){return v.toFixed(2);},function(v){s.y0=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,y0=s.y0; function f(x){return x*x*x-2*x+0.3;}
      P.axes(); P.curve(f, VIO);
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left'; /* 식은 아래 오른쪽에 표시 */
      ctx.strokeStyle=GLD; ctx.lineWidth=1.8; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(P.X(-2),P.Y(y0)); ctx.lineTo(P.X(2),P.Y(y0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.fillText('y = '+y0.toFixed(2)+' (목표값)', P.X(-1.95),P.Y(y0)-6);
      // f(x)=y0 인 c 찾기(부호변화 스캔)
      var prev=f(-2)-y0, cs=[]; for(var x=-2;x<=2;x+=0.005){ var cur=f(x)-y0; if(prev*cur<=0&&prev!==cur){ if(!cs.length||x-cs[cs.length-1]>0.05) cs.push(x); } prev=cur; }
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='center';
      cs.forEach(function(c,i){ P.dot(c,y0,GRN); ctx.fillText('c'+(i+1)+'≈'+c.toFixed(2), P.X(c),P.Y(y0)+(i%2?32:16)); });
      var gg=P.geom(); ctx.fillStyle=DIM; ctx.textAlign='right'; ctx.fillText('f(x) = x³ − 2x + 0.3', gg.right-8, gg.bot-10);
      E.big(cs.length?'f(c) = '+y0.toFixed(2)+' 인 c 가 '+cs.length+'곳 ('+cs.map(function(c){return c.toFixed(2);}).join(', ')+')':'이 구간 범위 밖',
        '연속함수는 두 끝값 사이의 모든 값을 적어도 한 번 지납니다 — 중간값정리(근의 존재 보장)'); }
  },

  // ── ch3 일반 지수의 도함수 (branchOf calc3_05) ──  (aˣ)′ = aˣ ln a
  { id:'calc3_05_genexp', branchOf:'calc3_05', ord:1,
    enter:function(E){ var s=this.s={a:2}; E.Plot.range(-2,2.2,-0.5,6).lab('x','aˣ'); sld(E,ctrl('밑 a','gea',1.2,4,0.1,2),'gea',function(v){return v.toFixed(1);},function(v){s.a=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,a=s.a; function f(t){return Math.pow(a,t);}
      P.axes(); P.curve(f, VIO); var x0=0.6, y=f(x0), m=y*Math.log(a), num=ndf(f,x0);
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = aˣ (a='+a.toFixed(1)+')', P.X(1.3),P.Y(Math.min(f(1.55),5.3)));
      ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(P.X(x0-1.2),P.Y(y+num*(-1.2))); ctx.lineTo(P.X(x0+1.2),P.Y(y+num*1.2)); ctx.stroke(); P.dot(x0,y,GRN);
      var gg=P.geom(); ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('공식 aˣ·ln a = '+m.toFixed(3)+' (ln a = '+Math.log(a).toFixed(3)+')', gg.right+14, gg.top+20);
      ctx.fillText('직접 잰 접선 기울기 = '+num.toFixed(3), gg.right+14, gg.top+40);
      E.big('(aˣ)′ = aˣ·ln a   ·   공식 '+m.toFixed(3)+' = 잰 값 '+num.toFixed(3), 'eˣ만 (eˣ)′=eˣ로 깔끔한 건 ln e=1이기 때문 — 다른 밑은 ln a 배가 붙습니다 (x=0.6에서 비교)'); }
  },

  // ── ch4 역함수의 미분 (branchOf calc4_02) ──  (f⁻¹)′ = 1/f′
  { id:'calc4_02_invderiv', branchOf:'calc4_02', ord:1,
    enter:function(E){ var s=this.s={a:0.6}; E.Plot.range(-2,5,-2,5).lab('x','y'); sld(E,ctrl('점 a','ida',-1.5,1.5,0.05,0.6),'ida',function(v){return v.toFixed(2);},function(v){s.a=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,a=s.a;
      ctx.strokeStyle='rgba(155,153,163,0.45)'; ctx.lineWidth=1.2; ctx.setLineDash([5,5]); ctx.beginPath(); ctx.moveTo(P.X(-2),P.Y(-2)); ctx.lineTo(P.X(5),P.Y(5)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = x (대칭축)', P.X(3.2),P.Y(3.7));
      P.curve(function(x){return Math.exp(x);}, VIO);
      P.curve(function(x){return x>0?Math.log(x):NaN;}, GLD);
      var ea=Math.exp(a), fp=ea, gp=1/ea;
      ctx.fillStyle=VIO; ctx.fillText('f = eˣ', P.X(1.25),P.Y(Math.exp(1.25))-4);
      ctx.fillStyle=GLD; ctx.fillText('f⁻¹ = ln x', P.X(3.6),P.Y(Math.log(3.6))-6);
      P.dot(a,ea,VIO); P.dot(ea,a,GLD);
      ctx.fillStyle=VIO; ctx.fillText('(a, eᵃ)', P.X(a)+8,P.Y(ea)-2);
      ctx.fillStyle=GLD; ctx.fillText('(eᵃ, a)', P.X(ea)+8,P.Y(a)+4);
      E.big("f′("+a.toFixed(2)+") = "+fp.toFixed(2)+"   ·   (f⁻¹)′("+ea.toFixed(2)+") = "+gp.toFixed(3),
        '거울상(y=x 대칭)이라 대응점의 기울기는 서로 역수 — (f⁻¹)′(b) = 1/f′(a)'); }
  },

  // ── ch5 오목·볼록과 변곡점 (branchOf calc5_01, ord:2) ──
  { id:'calc5_01_concave', branchOf:'calc5_01', ord:2,
    enter:function(E){ var s=this.s={x:-1}; E.Plot.range(-2.5,2.5,-4,4).lab('x','f(x)'); sld(E,ctrl('점 x','cvx',-2.2,2.2,0.05,-1),'cvx',function(v){return v.toFixed(2);},function(v){s.x=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,x=s.x; function f(t){return t*t*t-3*t;}
      P.axes(); P.curve(f, VIO);
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x) = x³−3x', P.X(-2.4),P.Y(3.4));
      P.dot(0,0,'rgba(255,210,122,0.5)');  // 변곡점 x=0
      ctx.fillStyle='rgba(255,210,122,0.75)'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('변곡점 (x=0)', P.X(0),P.Y(0)-12);
      var f2=(f(x+1e-3)-2*f(x)+f(x-1e-3))/1e-6, infl=Math.abs(f2)<0.3;
      P.dot(x,f(x),infl?GLD:GRN);
      ctx.fillStyle=infl?GLD:GRN; ctx.font='12px sans-serif'; ctx.textAlign=x<0?'right':'left'; ctx.fillText('f″ = '+f2.toFixed(2), P.X(x)+(x<0?-8:8),P.Y(f(x))-4);
      E.big('f″('+x.toFixed(2)+') = '+f2.toFixed(2)+(infl?'  ← 변곡점!':''),
        infl?'2계도함수 부호가 바뀌는 곳 = 변곡점(오목↔볼록 전환)':f2>0?'f″>0: 아래로 볼록(컵 ∪)':'f″<0: 위로 오목(돔 ∩)'); }
  },

  // ── ch6 적분의 평균값 정리 (branchOf calc6_03) ──
  { id:'calc6_03_mvt', branchOf:'calc6_03', ord:1,
    enter:function(E){ var s=this.s={c:1}; E.Plot.range(-0.3,4.3,-0.4,2.4).lab('x','f(x)'); sld(E,ctrl('점 c','imc',0.1,4,0.04,1),'imc',function(v){return v.toFixed(2);},function(v){s.c=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,c=s.c,b=4; function f(t){return 1+Math.sin(t);}
      var m=integ(f,0,b)/b;
      var n=160,h=b/n; for(var k=0;k<n;k++){ var xm=h*(k+0.5); ctx.fillStyle='rgba(185,156,255,0.16)'; ctx.fillRect(P.X(k*h),P.Y(f(xm)),P.X((k+1)*h)-P.X(k*h),P.Y(0)-P.Y(f(xm))); }
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(m)); ctx.lineTo(P.X(b),P.Y(m)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('평균값 = '+m.toFixed(3), P.X(0.1),P.Y(m)-6);
      P.axes(); P.curve(f, VIO);
      ctx.fillStyle=VIO; ctx.fillText('f(x) = 1+sin x', P.X(2.3),P.Y(f(2.0))+4);
      var match=Math.abs(f(c)-m)<0.03; P.dot(c,f(c),match?GLD:VIO);
      ctx.fillStyle=match?GLD:VIO; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('c='+c.toFixed(2), P.X(c),P.Y(f(c))-10);
      E.big('평균 = '+m.toFixed(3)+'  ·  f(c) = '+f(c).toFixed(3)+(match?'  ← 일치!':''),
        '구간 어딘가에 ‘함숫값 = 평균값’인 점 c가 반드시 있습니다 — 적분의 평균값 정리'); }
  },

  // ── ch7 워셔법(구멍 뚫린 회전체) (branchOf calc7_02, ord:2) ──  x축 회전
  { id:'calc7_02_washer', branchOf:'calc7_02', ord:2,
    enter:function(E){ var s=this.s={n:6}; E.Plot.range(-0.3,2.3,-2.4,2.4).lab('x','y'); sld(E,ctrl('고리 수 n','wsn',2,30,1,6),'wsn',function(v){return ''+v;},function(v){s.n=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,n=s.n,a=0,b=2; function R(t){return 2;} function r(t){return t*t/2;}
      function wsum(m){ var hh=(b-a)/m,t=0; for(var k=0;k<m;k++){ var xm=a+(k+0.5)*hh,Ro=R(xm),ri=r(xm); t+=Math.PI*(Ro*Ro-ri*ri)*hh; } return t; }
      var h=(b-a)/n, vol=wsum(n); for(var k=0;k<n;k++){ var xm=a+(k+0.5)*h, Ro=R(xm), ri=r(xm);
        for(var sg=-1;sg<=1;sg+=2){ ctx.fillStyle='rgba(185,156,255,0.18)'; ctx.fillRect(P.X(a+k*h),P.Y(sg*Ro),P.X(a+(k+1)*h)-P.X(a+k*h),P.Y(sg*ri)-P.Y(sg*Ro));
          ctx.strokeStyle='rgba(185,156,255,0.45)'; ctx.lineWidth=0.7; ctx.strokeRect(P.X(a+k*h),P.Y(sg*Ro),P.X(a+(k+1)*h)-P.X(a+k*h),P.Y(sg*ri)-P.Y(sg*Ro)); } }
      P.axes(); P.curve(R, BLU); P.curve(r, GLD); P.curve(function(t){return -R(t);}, 'rgba(122,184,255,0.45)'); P.curve(function(t){return -r(t);}, 'rgba(255,210,122,0.45)');
      var ref=wsum(2000), gg=P.geom();
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=BLU; ctx.fillText('R(x)=2 (바깥)', P.X(0.05),P.Y(2)-6);
      ctx.fillStyle=GLD; ctx.fillText('r(x)=x²/2 (안쪽)', P.X(1.0),P.Y(r(1.0))+16);
      ctx.fillStyle=DIM; ctx.fillText('회전축 = x축 (영역 y=x²/2 ~ y=2, 0≤x≤2)', gg.left+8, gg.top+16);
      ctx.fillText('아주 얇게(2000개) 쌓은 값 = '+ref.toFixed(3)+'  ·  지금 합과의 차이 '+Math.abs(vol-ref).toFixed(3), gg.left+8, gg.top+34);
      E.big('V = ∫π(R² − r²) dx ≈ '+vol.toFixed(3)+'  ('+n+'개)', '두 곡선 사이를 x축 둘레로 회전 → 도넛 단면(고리). 바깥 원판에서 안쪽 구멍을 뺍니다'); }
  },

  // ── ch8 삼각치환 (branchOf calc8_01) ──  ∫√(1−x²)
  { id:'calc8_01_trigsub', branchOf:'calc8_01', ord:1,
    enter:function(E){ var s=this.s={b:0.6}; E.Plot.range(-0.2,1.15,-0.2,1.2).lab('x','√(1−x²)'); sld(E,ctrl('윗끝 b','tsb',0.05,1,0.02,0.6),'tsb',function(v){return v.toFixed(2);},function(v){s.b=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,b=s.b; function f(t){return Math.sqrt(Math.max(0,1-t*t));}
      var n=160,h=b/n; for(var k=0;k<n;k++){ var xm=h*(k+0.5); ctx.fillStyle='rgba(185,156,255,0.22)'; ctx.fillRect(P.X(k*h),P.Y(f(xm)),P.X((k+1)*h)-P.X(k*h),P.Y(0)-P.Y(f(xm))); }
      P.axes(); P.curve(f, VIO);
      var val=integ(f,0,b), thb=Math.asin(b), closed=0.5*(thb+Math.sin(thb)*Math.cos(thb));   // x=sinθ → θ 는 0 → arcsin b
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = √(1−x²) (사분원)', P.X(0.45),P.Y(f(0.35)));
      ctx.fillStyle='rgba(185,156,255,0.85)'; ctx.font='13px sans-serif'; ctx.fillText('넓이 = '+val.toFixed(4), P.X(0.12),P.Y(0.18));
      ctx.fillStyle=GLD; ctx.textAlign='center'; ctx.fillText('b='+b.toFixed(2), P.X(b),P.Y(0)+14);
      E.big('∫₀ᵇ √(1−x²) dx = '+val.toFixed(4)+'  (b=1 → π/4 ≈ 0.785)', 'x = sin θ 로 두면 θ 는 0 → arcsin b = '+thb.toFixed(3)+' 이고 넓이는 ½(θ + sin θ cos θ) = '+closed.toFixed(4)+' — 위 값과 같습니다'); }
  },

  // ── ch9 단진동(무마찰) (branchOf calc9_03) ──  mx''+kx=0
  { id:'calc9_03_shm', branchOf:'calc9_03', ord:1,
    enter:function(E){ var s=this.s={k:4,A:1.6}; E.Plot.range(0,12,-2,2).lab('t','x');
      E.controls(ctrl('탄성 k','shk',1,9,0.2,4)+ctrl('진폭 A','sha',0.4,1.8,0.1,1.6));
      E.bind('#shk','input',function(e){ s.k=+e.target.value; var o=document.getElementById('shko'); if(o)o.textContent=(+e.target.value).toFixed(1); E.blip(420,0.06); });
      E.bind('#sha','input',function(e){ s.A=+e.target.value; var o=document.getElementById('shao'); if(o)o.textContent=(+e.target.value).toFixed(1); E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,k=s.k,A=s.A,m=1;
      P.axes();
      var t=0,x=A,v=0,h=0.003,tz=-1; ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(x));
      while(t<12){ var xo=x; v+=(-k/m*x)*h; x+=v*h; t+=h; if(tz<0&&x<=0) tz=t-h+h*xo/(xo-x); ctx.lineTo(P.X(t),P.Y(x)); } ctx.stroke();
      var w=Math.sqrt(k/m), T=2*Math.PI/w, Tm=4*tz;
      ctx.strokeStyle='rgba(126,224,176,0.35)'; ctx.lineWidth=1; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(A)); ctx.lineTo(P.X(12),P.Y(A)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('진폭 A='+A.toFixed(1), P.X(9.4),P.Y(A)-5);
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.fillText('x(t)  ·  T='+T.toFixed(2), P.X(0.2),P.Y(-1.5));
      E.big('ω = √(k/m) = '+w.toFixed(2)+'   ·   주기 T = 2π/ω = '+T.toFixed(2), '곡선이 처음 0 을 지나는 시각 × 4 = '+Tm.toFixed(2)+' 로 같은 값 — 진폭 A 를 바꿔도 주기는 그대로이고, k 를 키워야 빨라집니다 (질량 m=1)'); }
  },

  // ── ch10 매개변수 호의 길이(사이클로이드) (branchOf calc10_01) ──
  { id:'calc10_01_arclen', branchOf:'calc10_01', ord:1,
    enter:function(E){ var s=this.s={t:3}; E.Plot.range(-0.5,7,-0.5,2.6).lab('x','y'); sld(E,ctrl('매개변수 t','alt',0,6.28,0.04,3),'alt',function(v){return v.toFixed(2);},function(v){s.t=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,t=s.t; function px(u){return u-Math.sin(u);} function py(u){return 1-Math.cos(u);}
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(P.X(-0.5),P.Y(0)); ctx.lineTo(P.X(7),P.Y(0)); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('구르는 바닥', P.X(5.6),P.Y(0)+14);
      ctx.strokeStyle=VIO; ctx.lineWidth=2.4; ctx.beginPath(); for(var u=0;u<=t+1e-9;u+=0.03){ var X=P.X(px(u)),Y=P.Y(py(u)); if(u===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.fillText('사이클로이드 (x,y)=(t−sin t, 1−cos t)', P.X(0.1),P.Y(2.45));
      P.dot(px(t),py(t),GLD);
      var L=integ(function(u){return Math.sqrt((1-Math.cos(u))*(1-Math.cos(u))+Math.sin(u)*Math.sin(u));},0,t);
      var Lc=4*(1-Math.cos(t/2));   // 속도의 크기 √(2−2cos t) = 2 sin(t/2) 를 적분한 식
      ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.fillText('t='+t.toFixed(2)+'  L='+L.toFixed(2), P.X(px(t))+8,P.Y(py(t))-4);
      E.big('호의 길이 = ∫√(x′² + y′²) dt = '+L.toFixed(3)+'  (한 아치 = 8)', 'x′=dx/dt=1−cos t, y′=dy/dt=sin t 라 속도의 크기 √(2−2cos t) = 2 sin(t/2) 이고, ∫₀ᵗ 2 sin(t/2) dt = 4(1−cos(t/2)) = '+Lc.toFixed(3)+' (t=2π 에서 정확히 8)'); }
  },

  // ── ch11 라이프니츠 π 급수 (branchOf calc11_02) ──
  { id:'calc11_02_leibniz', branchOf:'calc11_02', ord:1,
    enter:function(E){ var s=this.s={N:5}; E.Plot.range(0,60,2.4,4).lab('N','근삿값'); sld(E,ctrl('항 수 N','lbn',1,60,1,5),'lbn',function(v){return ''+v;},function(v){s.N=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,N=s.N;
      ctx.strokeStyle='rgba(126,224,176,0.55)'; ctx.lineWidth=1.4; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(Math.PI)); ctx.lineTo(P.X(60),P.Y(Math.PI)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = π ≈ 3.14159 (극한)', P.X(40),P.Y(Math.PI)-6);
      var sum=0; ctx.strokeStyle=VIO; ctx.lineWidth=2; ctx.beginPath();
      for(var k=0;k<60;k++){ sum+=(k%2?-1:1)/(2*k+1); var y=4*sum; if(k===0)ctx.moveTo(P.X(k+1),P.Y(y)); else ctx.lineTo(P.X(k+1),P.Y(y)); if(k<N){} }
      ctx.stroke();
      ctx.fillStyle=VIO; ctx.fillText('부분합 Sₙ', P.X(8),P.Y(3.55));  // y축 이름 '근삿값'(좌상단)과 안 겹치게 오른쪽·아래로
      var ssum=0; for(var j=0;j<N;j++) ssum+=(j%2?-1:1)/(2*j+1); var approx=4*ssum; P.dot(N,approx,GLD);
      ctx.fillStyle=GLD; ctx.fillText('S_'+N+'='+approx.toFixed(4), P.X(N)+7,P.Y(approx)+(approx>Math.PI?-6:14));
      P.axes();
      (function(){ var g=P.geom(); ctx.fillStyle=E.COL.txt; ctx.font='11px sans-serif'; ctx.textAlign='center'; for(var t=10;t<=60;t+=10) ctx.fillText(''+t,P.X(t),g.bot+14); })();
      E.big('4·(1 − ⅓ + ⅕ − ⅐ + …) = '+approx.toFixed(5)+'  (→ π)', '교대급수로 π를 — 위아래로 진동하며 수렴하지만 매우 느립니다(정밀도엔 비효율)'); }
  },

  // ── ch12 벡터 정사영 (branchOf calc12_03) ──
  { id:'calc12_03_proj', branchOf:'calc12_03', ord:1,
    enter:function(E){ var s=this.s={th:0.8}; E.Plot.range(-4,5,-3.2,3.2).lab('x','y'); sld(E,ctrl('v 방향 θ','prt',0,3.14,0.03,0.8),'prt',function(v){return v.toFixed(2);},function(v){s.th=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,th=s.th; var u=[3,0], v=[3*Math.cos(th),3*Math.sin(th)]; var O=[P.X(0),P.Y(0)];
      P.axes();
      var uu=u[0]*u[0]+u[1]*u[1], d=(v[0]*u[0]+v[1]*u[1])/uu, pjx=d*u[0], pjy=d*u[1];
      var sp=d*Math.sqrt(uu);                    // 부호 있는 그림자 길이 = v·u/|u|
      var perp=[v[0]-pjx,v[1]-pjy], chk=perp[0]*u[0]+perp[1]*u[1];   // 나머지(수직 성분)와 u 의 내적
      ctx.strokeStyle='rgba(126,224,176,0.5)'; ctx.lineWidth=1; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(P.X(v[0]),P.Y(v[1])); ctx.lineTo(P.X(pjx),P.Y(pjy)); ctx.stroke(); ctx.setLineDash([]);
      arr(ctx,O[0],O[1],P.X(u[0]),P.Y(u[1]),BLU,2.5);
      arr(ctx,O[0],O[1],P.X(v[0]),P.Y(v[1]),GLD,2.5);
      ctx.strokeStyle=GRN; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(O[0],O[1]); ctx.lineTo(P.X(pjx),P.Y(pjy)); ctx.stroke();
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=BLU; ctx.fillText('u', P.X(u[0])+6,P.Y(u[1])+18);
      ctx.fillStyle=GLD; ctx.fillText('v', P.X(v[0])+6,P.Y(v[1])-8);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.fillText('proj_u v', P.X(pjx*0.5)-14,P.Y(pjy*0.5)+30);
      ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.fillText('(v − proj_u v)·u = '+(Math.abs(chk)<5e-9?0:chk).toFixed(3), P.X(-3.9), P.Y(3.0));
      ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('그림자 길이 = v·u/|u| = '+sp.toFixed(2)+(sp<-0.005?'  (음수 — u 의 반대 방향에 떨어짐)':'  (부호 있는 길이)'), 14, P.geom().bot+32);
      E.big('proj_u v = (v·u / |u|²) u   ·   그림자 길이 = '+sp.toFixed(2), sp<-0.005?'길이가 음수입니다 — v가 u와 반대쪽을 향해, 그림자가 u의 반대 방향(−x쪽)에 떨어지기 때문입니다 (부호 있는 길이)':'v를 u 방향으로 비춘 그림자(초록). 나란하면 가장 길고(3), 수직이면 0, 둔각이면 반대쪽에 떨어져 음수 — 나머지 v−proj는 u와 수직입니다'); }
  },

  // ── ch13 접평면 (branchOf calc13_01) ──  곡면의 선형근사
  { id:'calc13_01_tangplane', branchOf:'calc13_01', ord:1,
    enter:function(E){ var s=this.s={d:0.4}; E.Plot.range(-1.8,1.8,-1.3,1.3).lab('d','z'); sld(E,ctrl('떨어진 거리 d','tpd',0,1.6,0.04,0.4),'tpd',function(v){return v.toFixed(2);},function(v){s.d=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,d=s.d; function F(x,y){return Math.sin(x)*Math.cos(y);}
      var px=0.6,py=0.5, q=Math.SQRT1_2, f0=F(px,py);
      var fx=(F(px+1e-3,py)-F(px-1e-3,py))/2e-3, fy=(F(px,py+1e-3)-F(px,py-1e-3))/2e-3;   // 점 P에서 x, y 방향으로 한 걸음 갈 때 높이가 변하는 비율
      var m=(fx+fy)*q;                                   // 접평면을 P에서 대각선 방향으로 자른 단면 = 기울기 m 인 직선
      P.axes();
      P.curve(function(t){ return F(px+t*q,py+t*q); }, VIO, 2.6);                  // 곡면의 단면(곡선)
      P.curve(function(t){ return f0+m*t; }, GLD, 2);                              // 접평면의 단면(직선)
      var actual=F(px+d*q,py+d*q), approx=f0+m*d;
      ctx.strokeStyle=RED; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(P.X(d),P.Y(actual)); ctx.lineTo(P.X(d),P.Y(approx)); ctx.stroke();
      P.dot(0,f0,'#ffffff'); P.dot(d,actual,'#ffffff'); P.dot(d,approx,GLD);
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('곡면 단면', P.X(-1.7),P.Y(-0.9));
      ctx.fillStyle=GLD; ctx.fillText('접평면 단면 (직선)', P.X(-1.7),P.Y(-1.15));
      (function(){ var g=P.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.fillText('z = sin x·cos y,  P = (0.6, 0.5):  fₓ = '+fx.toFixed(3)+',  f_y = '+fy.toFixed(3), 14, g.bot+32); ctx.fillText('Q 는 P 에서 대각선으로 d 떨어진 점 (Δx = Δy = d/√2) — 곡면 단면(보라) vs 접평면 단면(금색 직선)', 14, g.bot+48); })();
      E.big('접평면 근사 '+approx.toFixed(3)+'  vs  실제 '+actual.toFixed(3)+'  (오차 '+Math.abs(approx-actual).toFixed(3)+')',
        'z = sin x·cos y, P = (0.6, 0.5): fₓ = '+fx.toFixed(3)+', f_y = '+fy.toFixed(3)+'. P에서 대각선으로 d 만큼 떨어진 Q의 높이는 보라 곡선, 접평면은 금색 직선입니다 (Δx=Δy=d/√2) — 가까우면 붙고 멀어질수록 벌어집니다'); }
  },

  // ── ch14 야코비안(변수변환 넓이배율) (branchOf calc14_01) ──
  { id:'calc14_01_jacobian', branchOf:'calc14_01', ord:1,
    enter:function(E){ var s=this.s={a:1.5,b:0.4,c:0,d:1.5}; E.Plot.range(-1.6,3.8,-1.6,3.8).lab('x','y');
      E.controls('<div class="ctrl">'+['a:0.5:2.5:1.5','b:-1:1:0.4'].map(function(q){ var p=q.split(':'); return '<label'+(p[0]==='b'?' style="margin-left:12px"':'')+'>'+p[0]+'</label><input type="range" id="jb'+p[0]+'" min="'+p[1]+'" max="'+p[2]+'" step="0.1" value="'+p[3]+'"><output id="jb'+p[0]+'o">'+(+p[3]).toFixed(1)+'</output>'; }).join('')+'</div>'
        +'<div class="ctrl">'+['c:-1:1:0','d:0.5:2.5:1.5'].map(function(q){ var p=q.split(':'); return '<label'+(p[0]==='d'?' style="margin-left:12px"':'')+'>'+p[0]+'</label><input type="range" id="jb'+p[0]+'" min="'+p[1]+'" max="'+p[2]+'" step="0.1" value="'+p[3]+'"><output id="jb'+p[0]+'o">'+(+p[3]).toFixed(1)+'</output>'; }).join('')+'</div>');
      ['a','b','c','d'].forEach(function(k){ E.bind('#jb'+k,'input',function(e){ s[k]=+e.target.value; document.getElementById('jb'+k+'o').textContent=(+e.target.value).toFixed(1); E.blip(420,0.06); }); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s; var a=s.a,b=s.b,c=s.c,d=s.d;
      P.axes();
      // 변환 (u,v) → (x,y) = (a·u + b·v,  c·u + d·v)  ←  행렬 [[a, b],[c, d]]
      function M(u,v){ return [a*u+b*v, c*u+d*v]; }
      ctx.strokeStyle='rgba(155,153,163,0.6)'; ctx.lineWidth=1.4; ctx.strokeRect(P.X(0),P.Y(1),P.X(1)-P.X(0),P.Y(0)-P.Y(1));
      var q=[M(0,0),M(1,0),M(1,1),M(0,1)];
      ctx.fillStyle='rgba(185,156,255,0.22)'; ctx.strokeStyle=VIO; ctx.lineWidth=2; ctx.beginPath();
      q.forEach(function(p,i){ if(i===0)ctx.moveTo(P.X(p[0]),P.Y(p[1])); else ctx.lineTo(P.X(p[0]),P.Y(p[1])); }); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 변환된 도형의 넓이를 꼭짓점 좌표에서 직접 잼(신발끈 공식)
      function shoelace(pp){ var t=0; for(var i=0;i<pp.length;i++){ var A=pp[i],B=pp[(i+1)%pp.length]; t+=A[0]*B[1]-B[0]*A[1]; } return t/2; }
      var meas=shoelace(q), det=a*d-b*c, ctr=M(0.5,0.5);
      
      // 극좌표 변환 (r,θ)→(x,y) 는 점마다 배율이 다름: 같은 크기(Δr=Δθ=0.02)의 작은 칸을 옮겨 넓이를 잼
      var dr=0.02, lines=[]; [0.5,1,2].forEach(function(r){ var pp=[[r-dr/2,0],[r+dr/2,0],[r+dr/2,dr],[r-dr/2,dr]].map(function(p){ return [p[0]*Math.cos(p[1]),p[0]*Math.sin(p[1])]; }); lines.push('r='+r+' → '+(Math.abs(shoelace(pp))/(dr*dr)).toFixed(2)); });
      ctx.textAlign='left'; ctx.font='12px sans-serif'; ctx.fillStyle='rgba(255,255,255,0.85)';
      ctx.fillStyle=GRN; ctx.fillText('극좌표 변환의 작은 칸 넓이 ÷ ΔrΔθ:  '+lines.join('   '), P.X(-1.55), P.Y(-1.4));
      (function(){ var g=P.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.fillText('행렬 [['+a.toFixed(1)+', '+b.toFixed(1)+'], ['+c.toFixed(1)+', '+d.toFixed(1)+']]:  ad − bc = '+det.toFixed(2)+(det<0?'  (뒤집힘)':'')+'   ·   회색 = 단위정사각형, 보라 = 변환 결과', 14, g.bot+32); ctx.fillStyle=VIO; ctx.fillText('보라 평행사변형의 넓이(꼭짓점 좌표로 잼) = '+Math.abs(meas).toFixed(3)+'   ·   |ad − bc| = '+Math.abs(det).toFixed(3), 14, g.bot+48); })();
      E.big('넓이 배율 = |ad − bc| = '+Math.abs(det).toFixed(3)+'   ·   꼭짓점으로 잰 넓이 '+Math.abs(meas).toFixed(3),
        '행렬 [['+a.toFixed(1)+', '+b.toFixed(1)+'], ['+c.toFixed(1)+', '+d.toFixed(1)+']]: ad−bc = '+det.toFixed(2)+(det<0?' (뒤집힘)':'')+'. 회색 단위정사각형(넓이 1)이 보라 평행사변형으로 바뀌고, 그 배율이 |J| — 적분에서 dA 는 |J| du dv 로 바뀝니다. 극좌표는 점마다 배율이 달라 r 이 됩니다 (초록 줄)'); }
  },

  // ── ch15 보존장 판정 (branchOf calc15_03) ──  curl=0 ⇔ 퍼텐셜 존재
  { id:'calc15_03_conservative', branchOf:'calc15_03', ord:1,
    enter:function(E){ var s=this.s={t:0}; E.Plot.range(-3,3,-3,3).lab('x','y'); sld(E,ctrl('장 (0 보존 · 1 회전 · 2 구멍난 장)','cst',0,2,1,0),'cst',function(v){return ['보존장','회전장','구멍난 장'][v];},function(v){s.t=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s; var Pf,Qf,nm;
      if(s.t===1){ Pf=function(x,y){return -y;}; Qf=function(x,y){return x;}; nm='F = (−y, x)  (회전장)'; }
      else if(s.t===2){ Pf=function(x,y){return -y/(x*x+y*y);}; Qf=function(x,y){return x/(x*x+y*y);}; nm='F = (−y, x)/(x²+y²)'; }
      else { Pf=function(x,y){return 2*x;}; Qf=function(x,y){return 2*y;}; nm='F = (2x, 2y)  (보존장)'; }
      // 보존장이면 등위선(퍼텐셜 x²+y²)
      if(s.t===0){ ctx.strokeStyle='rgba(126,224,176,0.35)'; ctx.lineWidth=1; for(var R=0.6;R<=2.8;R+=0.6){ ctx.beginPath(); for(var aa=0;aa<=6.30;aa+=0.06){ var x=P.X(R*Math.cos(aa)),y=P.Y(R*Math.sin(aa)); if(aa===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.closePath(); ctx.stroke(); } }
      for(var gx=-2.5;gx<=2.5;gx+=0.7)for(var gy=-2.5;gy<=2.5;gy+=0.7){ var u=Pf(gx,gy),v=Qf(gx,gy),nn=Math.hypot(u,v)||1,Ln=Math.min(0.3,nn*0.1)/nn; arr(ctx,P.X(gx),P.Y(gy),P.X(gx+u*Ln),P.Y(gy+v*Ln),'rgba(185,156,255,0.7)',1.1); }
      P.axes();
      // curl = ∂Q/∂x − ∂P/∂y 를 격자 100점에서 모두 재어 가장 큰 값을 본다
      var e=1e-4, mx=0; for(var i=0;i<10;i++)for(var j=0;j<10;j++){ var xx=-2.35+0.5*i, yy=-2.35+0.5*j; var cl=(Qf(xx+e,yy)-Qf(xx-e,yy))/(2*e)-(Pf(xx,yy+e)-Pf(xx,yy-e))/(2*e); if(Math.abs(cl)>mx) mx=Math.abs(cl); }
      // 반지름 1.5 원을 한 바퀴 도는 선적분
      var loop=0, m=400, dth=2*Math.PI/m; for(var k=0;k<m;k++){ var th=(k+0.5)*dth, cx=1.5*Math.cos(th), cy=1.5*Math.sin(th); loop+=(Pf(cx,cy)*(-Math.sin(th))+Qf(cx,cy)*Math.cos(th))*1.5*dth; }
      ctx.strokeStyle='rgba(255,210,122,0.8)'; ctx.setLineDash([5,4]); ctx.lineWidth=1.6; ctx.beginPath(); for(var a2=0;a2<=6.30;a2+=0.06){ var qx=P.X(1.5*Math.cos(a2)),qy=P.Y(1.5*Math.sin(a2)); if(a2===0)ctx.moveTo(qx,qy); else ctx.lineTo(qx,qy); } ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText(nm, P.X(-2.85),P.Y(2.75));
      if(s.t===0){ ctx.fillStyle='rgba(126,224,176,0.8)'; ctx.font='13px sans-serif'; ctx.fillText('등위선 f=x²+y²', P.X(1.0),P.Y(2.45)); }
      ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.fillText('금색 점선 원(반지름 1.5)을 한 바퀴: ∮F·dr = '+(Math.abs(loop)<5e-6?0:loop).toFixed(3), 14, P.geom().bot+32);
      var zero=mx<0.01, closed=Math.abs(loop)<0.01;
      ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.font='12px sans-serif'; ctx.fillText(s.t===2?'curl 은 어디서나 0 인데 원을 돌면 '+loop.toFixed(3)+' — 가운데 구멍 때문에 보존장이 아닙니다':(zero?'회전 0 이고 구멍도 없으니 퍼텐셜 f 가 존재 (F=∇f)':'회전이 0 이 아니면 퍼텐셜이 없습니다'), 14, P.geom().bot+48);
      E.big('curl F = ∂Q/∂x − ∂P/∂y : 격자 100점 중 최댓값 '+mx.toFixed(3)+(zero?'  → 어디서나 0':'  ≠ 0 → 비보존'),
        s.t===2?'curl이 어디서나 0인데도 원을 한 바퀴 돌면 '+loop.toFixed(3)+'(≠0)입니다 — 가운데 구멍 때문에 "구멍 없는 영역"이 아니라서, curl=0 만으로는 보존장이라 할 수 없습니다':(zero?'회전이 어디서나 0이고 구멍도 없으니 퍼텐셜 f가 존재(F=∇f) — 폐곡선 일 '+(Math.abs(loop)<5e-6?0:loop).toFixed(3)+'':'회전이 0이 아니면 퍼텐셜이 없습니다 — 폐곡선 일 '+loop.toFixed(3)+'≠0')); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
