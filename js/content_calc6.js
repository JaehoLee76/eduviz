/* 미적분학 6장 — 적분 (Stewart Ch.5)
   6.1 리만합과 넓이 · 6.2 정적분(부호넓이) · 6.3 미적분의 기본정리 · 6.4 속도의 적분(변위·거리) · 6.5 부정적분
   동작만. 텍스트=content/calc6.json. 보라 테마. 골든룰=넓이는 전부 리만합 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  function ndf(f,x){ return (f(x+1e-4)-f(x-1e-4))/2e-4; }
  // 접선을 플롯 상자 안에서만 그리도록 양쪽 길이를 잘라 준다(half = 최대 반길이, x 단위)
  function tline(P,x,y,m,half){ function lim(sg){ var d=Math.min(half, sg>0?P.xmax-x:x-P.xmin), dy=m*sg;
      if(dy>1e-9) d=Math.min(d,(P.ymax-y)/dy); else if(dy<-1e-9) d=Math.min(d,(P.ymin-y)/dy); return Math.max(d,0); }
    var dl=lim(-1), dr=lim(1); return [P.X(x-dl),P.Y(y-m*dl),P.X(x+dr),P.Y(y+m*dr)]; }
  function area(f,a,b){ var n=2000,h=(b-a)/n,s=0; for(var i=0;i<n;i++){ s+=f(a+(i+0.5)*h)*h; } return s; }  // 정밀 적분(중점합)

  var scenes = [

  // 6.1 리만합 — 직사각형으로 넓이 근사  f(x)=0.5x²+0.5 on [0,3]; 높이를 재는 자리(왼끝·중점·오른끝) 선택
  { id:'calc6_01',
    enter:function(E){ this.s={n:4,p:0.5}; E.Plot.range(-0.3,3.3,-0.5,6).lab('x','y');
      E.controls('<div class="ctrl"><label>칸 수 n</label><input type="range" id="rn" min="1" max="50" step="1" value="4"><output id="rno">4</output></div>'
        +'<div class="ctrl"><label>높이 재는 자리</label><input type="range" id="rp" min="0" max="1" step="0.5" value="0.5"><output id="rpo">중점</output></div>');
      var self=this; E.bind('#rn','input',function(e){ self.s.n=+e.target.value; document.getElementById('rno').textContent=e.target.value; E.blip(360+self.s.n*8,0.05); });
      E.bind('#rp','input',function(e){ self.s.p=+e.target.value; document.getElementById('rpo').textContent=['왼끝','중점','오른끝'][Math.round(self.s.p*2)]; E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, n=s.n, p=s.p, a=0, b=3;
      function f(x){return 0.5*x*x+0.5;}
      function rsum(m){ var hh=(b-a)/m, t=0; for(var k=0;k<m;k++) t+=f(a+(k+p)*hh)*hh; return t; }   // 같은 자리에서 높이를 잰 합
      var h=(b-a)/n, sum=0;
      for(var k=0;k<n;k++){ var xm=a+(k+p)*h, fm=f(xm); sum+=fm*h;     // 리만합(실계산)
        var rx=P.X(a+k*h), rw=P.X(a+(k+1)*h)-rx, ry=P.Y(fm), rh=P.Y(0)-ry;
        ctx.fillStyle='rgba(185,156,255,0.18)'; ctx.fillRect(rx,ry,rw,rh);
        ctx.strokeStyle='rgba(185,156,255,0.55)'; ctx.lineWidth=0.8; ctx.strokeRect(rx,ry,rw,rh); }
      P.axes(); P.curve(f, VIO);
      var fine=rsum(2000), pn=['왼끝','중점','오른끝'][Math.round(p*2)];
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('y = f(x)', P.X(2.3), P.Y(f(2.3))-8);
      ctx.fillStyle=DIM; ctx.fillText('Σ (칸 '+pn+'의 높이)×Δx = '+sum.toFixed(3)+'   (Δx = '+h.toFixed(3)+')', E.W*0.50, E.H*0.18);
      ctx.fillText('아주 잘게(2000칸) 쪼갠 합 = '+fine.toFixed(3)+'  ·  지금 합과의 차이 '+Math.abs(sum-fine).toFixed(3), E.W*0.50, E.H*0.18+20);
      E.big('리만합 = '+sum.toFixed(3)+'  ('+n+'칸, '+pn+')', '칸을 잘게 쪼갤수록 합이 한 값으로 모입니다 — 2000칸이면 '+fine.toFixed(3)+' (어느 자리에서 높이를 재든 같은 값으로)'); }
  },

  // 6.2 정적분 = 부호 있는 넓이  f(x)=sin x on [0,b]
  { id:'calc6_02',
    enter:function(E){ this.s={b:2.0}; E.Plot.range(-0.4,6.6,-1.4,1.4).lab('x','y');
      E.controls('<div class="ctrl"><label>윗끝 b</label><input type="range" id="ub" min="0.2" max="6.28" step="0.04" value="2.0"><output id="ubo">2.00</output></div>');
      var self=this; E.bind('#ub','input',function(e){ self.s.b=+e.target.value; document.getElementById('ubo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, b=s.b;
      function f(x){return Math.sin(x);}
      // 부호 넓이 색칠
      var n=240, h=b/n;
      for(var k=0;k<n;k++){ var x0=k*h, fm=f(x0+h/2); var rx=P.X(x0), rw=P.X(x0+h)-rx, ry=P.Y(Math.max(0,fm)), rh=Math.abs(P.Y(fm)-P.Y(0));
        ctx.fillStyle=fm>=0?'rgba(126,224,176,0.30)':'rgba(240,136,138,0.30)'; ctx.fillRect(rx, fm>=0?P.Y(fm):P.Y(0), rw, rh); }
      P.axes(); P.curve(f, VIO);
      var val=area(f,0,b);   // 가는 막대의 부호 합
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('y = sin x', P.X(1.57)+8, P.Y(1)-8);
      ctx.fillStyle=DIM; ctx.fillText('부호넓이 ∫₀ᵇ sin x dx = '+val.toFixed(3), E.W*0.50, E.H*0.16);
      E.big('b = '+b.toFixed(2)+' 까지의 부호넓이 = '+val.toFixed(3), 'x축 위는 +(초록), 아래는 −(분홍). 정적분은 그 합(부호넓이)입니다'); }
  },

  // 6.3 미적분의 기본정리 — 넓이누적함수 A(x)의 기울기 = f(x),  가는 띠 ΔA ≈ f(x)·h
  { id:'calc6_03',
    enter:function(E){ this.s={x:1.2,h:0.4}; E.Plot.range(-0.3,5,-1.5,5).lab('x','y');
      E.controls('<div class="ctrl"><label>윗끝 x</label><input type="range" id="fx" min="0.1" max="4" step="0.05" value="1.2"><output id="fxo">1.20</output></div>'
        +'<div class="ctrl"><label>띠 폭 h</label><input type="range" id="fh" min="0.05" max="0.8" step="0.05" value="0.4"><output id="fho">0.40</output></div>');
      var self=this; E.bind('#fx','input',function(e){ self.s.x=+e.target.value; document.getElementById('fxo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); });
      E.bind('#fh','input',function(e){ self.s.h=+e.target.value; document.getElementById('fho').textContent=(+e.target.value).toFixed(2); E.blip(380,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, x=s.x, hh=s.h;
      function f(t){return 0.6+0.9*Math.sin(0.9*t);}      // 피적분함수
      function A(t){return area(f,0,t);}                  // 넓이누적함수(실적분)
      // f 아래 넓이 색칠 [0,x]
      var n=200,h=x/n; for(var k=0;k<n;k++){ var x0=k*h, fm=f(x0+h/2); ctx.fillStyle='rgba(255,210,122,0.22)'; ctx.fillRect(P.X(x0),P.Y(fm),P.X(x0+h)-P.X(x0),P.Y(0)-P.Y(fm)); }
      // 새로 쌓이는 가는 띠 [x, x+h]
      var n2=60,h2=hh/n2; for(var k2=0;k2<n2;k2++){ var y0=x+k2*h2, fm2=f(y0+h2/2); ctx.fillStyle='rgba(244,160,192,0.40)'; ctx.fillRect(P.X(y0),P.Y(fm2),P.X(y0+h2)-P.X(y0)+0.6,P.Y(0)-P.Y(fm2)); }
      P.axes();
      P.curve(f, GLD);                                    // f (금색)
      P.curve(A, VIO);                                    // A (보라, 누적넓이)
      var Ax=A(x), slope=ndf(A,x), fx=f(x), dA=A(x+hh)-Ax;
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=GLD; ctx.fillText('f(x)', P.X(3.1), P.Y(f(3.1))+18);
      ctx.fillStyle=VIO; ctx.textAlign='right'; ctx.fillText('A(x) = ∫₀ˣ f', P.X(2.3)-8, P.Y(A(2.3))-10); ctx.textAlign='left';
      P.dot(x,Ax,VIO);
      // A의 접선(기울기=f(x)임을 보임)
      ctx.strokeStyle='rgba(185,156,255,0.8)'; ctx.lineWidth=1.6; ctx.beginPath(); var tl=tline(P,x,Ax,slope,0.9); ctx.moveTo(tl[0],tl[1]); ctx.lineTo(tl[2],tl[3]); ctx.stroke();
      P.dot(x,fx,GLD);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText("A의 기울기 A′(x) = "+slope.toFixed(3)+"   =   f의 높이 f(x) = "+fx.toFixed(3), E.W*0.50, E.H*0.18);
      ctx.fillStyle='#f4a0c0'; ctx.fillText('분홍 띠 넓이 ΔA = A(x+h)−A(x) = '+dA.toFixed(4)+'  ≈  f(x)·h = '+(fx*hh).toFixed(4), E.W*0.50, E.H*0.18+20);
      ctx.fillStyle=DIM; ctx.fillText('ΔA ÷ h = '+(dA/hh).toFixed(4)+'  (h를 줄이면 f(x) = '+fx.toFixed(4)+' 에 다가갑니다)', E.W*0.50, E.H*0.18+40);
      E.big("d/dx ∫₀ˣ f = f(x)", '넓이를 쌓는 함수 A를 미분하면 원래 함수 f — 미분과 적분은 역!'); }
  },

  // 6.4 속도의 적분 — 변위(∫v)와 달린 거리(∫|v|)  v(t)=0.6+1.5·sin(0.8t) (중간에 되돌아옴)
  { id:'calc6_04',
    enter:function(E){ this.s={t:2}; E.Plot.range(-0.3,8.3,-1.5,2.6).lab('t','v');
      E.controls('<div class="ctrl"><label>시간 t</label><input type="range" id="vt" min="0.1" max="8" step="0.05" value="2"><output id="vto">2.00</output></div>');
      var self=this; E.bind('#vt','input',function(e){ self.s.t=+e.target.value; document.getElementById('vto').textContent=(+e.target.value).toFixed(2); E.blip(380,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, t=s.t;
      function v(x){return 0.6+1.5*Math.sin(0.8*x);}
      var n=240,h=t/n; for(var k=0;k<n;k++){ var x0=k*h, vm=v(x0+h/2); ctx.fillStyle=vm>=0?'rgba(126,224,176,0.25)':'rgba(240,136,138,0.30)'; ctx.fillRect(P.X(x0),vm>=0?P.Y(vm):P.Y(0),P.X(x0+h)-P.X(x0)+0.6,Math.abs(P.Y(vm)-P.Y(0))); }
      P.axes(); P.curve(v, VIO);
      var disp=area(v,0,t), dist=area(function(x){return Math.abs(v(x));},0,t);
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('v(t)', P.X(0.3), P.Y(v(0.3))-8);
      ctx.fillStyle=GRN; ctx.fillText('초록 = 앞으로(+), 분홍 = 뒤로(−)', P.X(5.2), P.Y(-1.15));
      // 위치 트랙(위치 = ∫₀ᵗ v) — 가장 멀리 간 위치로 눈금 정규화
      var smax=0; for(var q=0;q<=160;q++){ var sq=area(v,0,8*q/160); if(sq>smax) smax=sq; }
      var trackY=E.H*0.12, x0=E.W*0.12, x1=E.W*0.55;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x0,trackY); ctx.lineTo(x1,trackY); ctx.stroke();
      var px=x0+(disp/smax)*(x1-x0);
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(px,trackY,8,0,7); ctx.fill();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText('위치 s = '+disp.toFixed(2), px-10, trackY-12);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.fillText('변위(위치의 변화) ∫v dt = '+disp.toFixed(3), E.W*0.58, E.H*0.18);
      ctx.fillStyle=GLD; ctx.fillText('달린 거리 ∫|v| dt = '+dist.toFixed(3)+(dist-disp>1e-3?'  (되돌아온 만큼 더 큽니다)':''), E.W*0.58, E.H*0.18+20);
      E.big('변위 ∫₀^'+t.toFixed(2)+' v dt = '+disp.toFixed(2)+'  ·  거리 ∫|v| dt = '+dist.toFixed(2), '속도곡선 아래 부호넓이가 위치의 변화(변위), 뒤로 간 넓이도 더하면 달린 거리입니다'); }
  },

  // 6.5 부정적분 — 같은 도함수를 갖는 함수 가족  F(x)=x²+C
  { id:'calc6_05',
    enter:function(E){ this.s={C:0}; E.Plot.range(-3,3,-3,6).lab('x','y');
      E.controls('<div class="ctrl"><label>적분상수 C</label><input type="range" id="ic" min="-2" max="3" step="0.5" value="0"><output id="ico">0.0</output></div>');
      var self=this; E.bind('#ic','input',function(e){ self.s.C=+e.target.value; document.getElementById('ico').textContent=(+e.target.value).toFixed(1); E.blip(420,0.08); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, C=s.C;
      P.axes();
      P.curve(function(x){return 2*x;}, GLD);            // f = 2x
      // 가족(흐림)
      for(var c=-2;c<=3;c+=0.5){ if(Math.abs(c-C)<0.01)continue; P.curve(function(x){return x*x+c;}, 'rgba(185,156,255,0.22)'); }
      P.curve(function(x){return x*x+C;}, VIO);          // 선택된 F=x²+C
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=GLD; ctx.fillText('f = 2x', P.X(1.4), P.Y(2*1.4)-6);
      ctx.fillStyle=VIO; ctx.textAlign='right'; ctx.fillText('F = x² + C', P.X(-1.3), P.Y(1.3*1.3+C)-8); ctx.textAlign='left';
      // 같은 x에서 기울기 = f 확인
      var xc=1, m=ndf(function(x){return x*x+C;},xc);
      P.dot(xc, xc*xc+C, VIO);
      var g65=P.geom();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('x=1 에서 기울기 = '+m.toFixed(2)+' = f 의 값 '+(2*xc).toFixed(0)+' (C와 무관)', g65.left+8, g65.top+16);  // 축 눈금(y)·F라벨과 안 겹치게 플롯 좌상단 고정
      E.big('∫ 2x dx = x² + C', '미분하면 사라지는 상수 C 때문에, 부정적분은 평행이동한 곡선 가족입니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
