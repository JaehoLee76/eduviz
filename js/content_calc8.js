/* 미적분학 8장 — 적분기법 (Stewart Ch.7)
   8.1 치환적분 · 8.2 부분적분 · 8.3 부분분수 · 8.4 이상적분(수렴/발산) · 8.5 수치적분
   동작만. 텍스트=content/calc8.json. 보라 테마. 골든룰=넓이 전부 적분 실계산·공식 검산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  function integ(f,a,b){ var n=3000,h=(b-a)/n,s=0; for(var i=0;i<n;i++) s+=f(a+(i+0.5)*h)*h; return s; }

  var scenes = [

  // 8.1 치환적분 — 연쇄법칙의 역  ∫2x·cos(x²)dx = sin(x²)
  { id:'calc8_01',
    enter:function(E){ this.s={b:1.4}; E.Plot.range(-0.3,2.6,-4.2,5.4).lab('x','y');
      E.controls('<div class="ctrl"><label>윗끝 b</label><input type="range" id="sb" min="0.2" max="2.5" step="0.02" value="1.4"><output id="sbo">1.40</output></div>');
      var self=this; E.bind('#sb','input',function(e){ self.s.b=+e.target.value; document.getElementById('sbo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, b=s.b;
      function f(x){return 2*x*Math.cos(x*x);}
      var n=200,h=b/n; for(var k=0;k<n;k++){ var xm=h*(k+0.5), fm=f(xm); ctx.fillStyle=fm>=0?'rgba(126,224,176,0.22)':'rgba(240,136,138,0.22)'; ctx.fillRect(P.X(k*h),P.Y(Math.max(0,fm)),P.X((k+1)*h)-P.X(k*h),Math.abs(P.Y(fm)-P.Y(0))); }
      P.axes(); P.curve(f, VIO);
      var area=integ(f,0,b), formula=Math.sin(b*b);   // u=x² → ∫cos u du = sin(x²)
      var uarea=integ(Math.cos,0,b*b);                  // u 쪽에서 잰 넓이: u 가 0 → b²
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('y = 2x·cos(x²)', P.X(0.4), P.Y(4.9));
      ctx.fillStyle=DIM; ctx.fillText('x 쪽 부호넓이 ∫₀ᵇ f dx ≈ '+area.toFixed(3), P.X(0.15), P.Y(4.3));
      ctx.fillStyle=GLD; ctx.fillText('u 쪽 넓이 ∫₀^(b²) cos u du ≈ '+uarea.toFixed(3)+'   (b² = '+(b*b).toFixed(2)+')', P.X(0.15), P.Y(3.7));
      E.big('∫₀ᵇ 2x·cos(x²) dx = sin(b²) = '+formula.toFixed(3), 'u = x² 로 두면 x: 0→b 가 u: 0→b² 가 되어 ∫₀^(b²) cos u du = '+uarea.toFixed(3)+' — 두 넓이가 같은 값입니다'); }
  },

  // 8.2 부분적분  ∫x·eˣ dx = (x−1)eˣ
  { id:'calc8_02',
    enter:function(E){ this.s={b:1.5}; E.Plot.range(-0.3,2.3,-1,8).lab('x','y');
      E.controls('<div class="ctrl"><label>윗끝 b</label><input type="range" id="pb" min="0.2" max="2" step="0.02" value="1.5"><output id="pbo">1.50</output></div>');
      var self=this; E.bind('#pb','input',function(e){ self.s.b=+e.target.value; document.getElementById('pbo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, b=s.b;
      function f(x){return x*Math.exp(x);}
      var n=200,h=b/n; for(var k=0;k<n;k++){ var xm=h*(k+0.5); ctx.fillStyle='rgba(185,156,255,0.20)'; ctx.fillRect(P.X(k*h),P.Y(f(xm)),P.X((k+1)*h)-P.X(k*h),P.Y(0)-P.Y(f(xm))); }
      P.axes(); P.curve(f, VIO);
      var area=integ(f,0,b), formula=(b-1)*Math.exp(b)-(0-1)*Math.exp(0);   // [(x−1)eˣ]₀ᵇ
      var uv=b*Math.exp(b), vdu=Math.exp(b)-1;                               // uv|₀ᵇ , ∫₀ᵇ v du = ∫₀ᵇ eˣ dx
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('y = x·eˣ', P.X(b*0.55), P.Y(f(b*0.55))-8);
      ctx.fillStyle=DIM; ctx.fillText('넓이 ∫₀ᵇ f dx ≈ '+area.toFixed(3), P.X(0.15), P.Y(7.2));
      ctx.fillStyle=GLD; ctx.fillText('uv − ∫v du = '+uv.toFixed(3)+' − '+vdu.toFixed(3)+' = '+(uv-vdu).toFixed(3), P.X(0.15), P.Y(6.5));
      E.big('∫₀ᵇ x·eˣ dx = [(x−1)eˣ] = '+formula.toFixed(3), '넓이 '+area.toFixed(3)+' — u=x, dv=eˣdx 로 두면 uv − ∫v du = '+uv.toFixed(3)+' − '+vdu.toFixed(3)); }
  },

  // 8.3 부분분수  1/((x−3)(x+1)) = ¼/(x−3) − ¼/(x+1)
  { id:'calc8_03',
    enter:function(E){ this.s={show:1,x0:1}; E.Plot.range(-4,5,-1.5,1.5).lab('x','y');
      E.controls('<div class="ctrl"><label>조각 보기(0원본·1분해)</label><input type="range" id="sh" min="0" max="1" step="1" value="1"><output id="sho">1</output></div>'
        +'<div class="ctrl"><label>점검할 x</label><input type="range" id="sx" min="-3.5" max="4.5" step="0.1" value="1"><output id="sxo">1.0</output></div>');
      var self=this; E.bind('#sh','input',function(e){ self.s.show=+e.target.value; document.getElementById('sho').textContent=e.target.value; E.blip(420,0.08); });
      E.bind('#sx','input',function(e){ self.s.x0=+e.target.value; document.getElementById('sxo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, x0=s.x0;
      function f(x){ return 1/((x-3)*(x+1)); }
      function A(x){ return 0.25/(x-3); } function B(x){ return -0.25/(x+1); }
      P.axes();
      if(s.show===1){ P.curve(A, GLD); P.curve(B, BLU); }
      P.curve(f, VIO);
      var ok=Math.abs(x0-3)>0.05 && Math.abs(x0+1)>0.05;
      if(ok){ P.dot(x0,Math.max(-1.45,Math.min(1.45,f(x0))),VIO); }
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('y = 1/((x−3)(x+1))', P.X(-3.8), P.Y(1.2));
      if(s.show===1){ ctx.fillStyle=GLD; ctx.fillText('¼·1/(x−3)', P.X(-3.8), P.Y(0.9));
        ctx.fillStyle=BLU; ctx.fillText('−¼·1/(x+1)', P.X(-3.8), P.Y(0.6)); }
      var chk = ok ? ('x = '+x0.toFixed(1)+' :  ¼/(x−3) = '+A(x0).toFixed(4)+',  −¼/(x+1) = '+B(x0).toFixed(4)+',  합 = '+(A(x0)+B(x0)).toFixed(4)+',  원본 = '+f(x0).toFixed(4))
                    : ('x = '+x0.toFixed(1)+' 은 분모가 0 이 되는 자리라 값이 없습니다');
      E.big('1/((x−3)(x+1)) = ¼·1/(x−3) − ¼·1/(x+1)', chk); }
  },

  // 8.4 이상적분 — 수렴 vs 발산  ∫₁^∞ x^(−p) = lim_{b→∞} ∫₁^b x^(−p)
  { id:'calc8_04',
    enter:function(E){ this.s={p:2,ls:3}; E.Plot.range(0,9,-0.2,1.6).lab('x','y');
      E.controls('<div class="ctrl"><label>지수 p</label><input type="range" id="pp" min="0.5" max="2.5" step="0.1" value="2"><output id="ppo">2.0</output></div>'
        +'<div class="ctrl"><label>끝점 b = 10^s,  s</label><input type="range" id="pbb" min="0.3" max="4" step="0.1" value="3"><output id="pbbo">1000</output></div>');
      var self=this; E.bind('#pp','input',function(e){ self.s.p=+e.target.value; document.getElementById('ppo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.07); });
      E.bind('#pbb','input',function(e){ self.s.ls=+e.target.value; document.getElementById('pbbo').textContent=String(Math.round(Math.pow(10,+e.target.value))); E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, p=s.p, b=Math.pow(10,s.ls);
      function f(x){ return Math.pow(x,-p); }
      // 1..min(b,9) 넓이 색칠 (화면 끝 9 너머는 b 까지 이어진다고 보고 값만 표시)
      var a=1, bv=Math.min(b,9), n=200, h=(bv-a)/n; for(var k=0;k<n;k++){ var xm=a+(k+0.5)*h; ctx.fillStyle='rgba(185,156,255,0.18)'; ctx.fillRect(P.X(a+k*h),P.Y(f(xm)),P.X(a+(k+1)*h)-P.X(a+k*h),P.Y(0)-P.Y(f(xm))); }
      P.axes(); P.curve(f, VIO);
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('y = x^(−'+p.toFixed(1)+')', P.X(2.2), P.Y(f(2.2))+14);
      // ∫₁^b x^(−p) dx : 원시함수로 정확히, 그리고 u=ln x 로 바꿔 잘게 더한 값으로 한 번 더 확인
      var one=Math.abs(p-1)<1e-9;
      var exact = one ? Math.log(b) : (Math.pow(b,1-p)-1)/(1-p);
      var m=4000, L=Math.log(b), hu=L/m, num=0; for(var i=0;i<m;i++) num+=Math.exp((1-p)*(i+0.5)*hu)*hu;
      var conv = p>1, limit = conv? 1/(p-1) : Infinity;
      ctx.fillStyle=GLD; ctx.fillText('∫₁ᵇ x^(−p) dx  (b = '+Math.round(b)+') = '+exact.toFixed(4)+'   · 잘게 더한 값 '+num.toFixed(4), P.X(2.2), P.Y(1.4));
      if(conv){ ctx.fillStyle=GRN; ctx.fillText('b 너머에 남은 넓이 = '+(limit-exact).toFixed(4)+'  (극한 '+limit.toFixed(4)+' − 지금까지 '+exact.toFixed(4)+')', P.X(2.2), P.Y(1.15)); }
      E.big('∫₁^∞ x^(−'+p.toFixed(1)+') dx = '+(conv?limit.toFixed(3)+' (수렴)':'∞ (발산)'),
        conv?'p>1: b 를 키울수록 ∫₁ᵇ 가 '+limit.toFixed(2)+' 에 다가갑니다 (지금 b='+Math.round(b)+' 에서 '+exact.toFixed(3)+')':'p≤1: b 를 키우면 ∫₁ᵇ 가 끝없이 커집니다 (지금 b='+Math.round(b)+' 에서 '+exact.toFixed(3)+')'); }
  },

  // 8.5 수치적분 — 사다리꼴 vs 심슨  ∫₀^π sin x dx = 2
  { id:'calc8_05',
    enter:function(E){ this.s={n:4}; E.Plot.range(-0.3,3.5,-0.2,1.3).lab('x','y');
      E.controls('<div class="ctrl"><label>구간 수 n (짝수)</label><input type="range" id="nn" min="2" max="20" step="2" value="4"><output id="nno">4</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(380+self.s.n*10,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, n=s.n, a=0, b=Math.PI;
      function f(x){return Math.sin(x);}
      var h=(b-a)/n;
      // 사다리꼴 시각화 + 합
      ctx.strokeStyle=GLD; ctx.lineWidth=1.6; var trap=0;
      for(var k=0;k<n;k++){ var x0=a+k*h, x1=a+(k+1)*h; ctx.fillStyle='rgba(255,210,122,0.14)';
        ctx.beginPath(); ctx.moveTo(P.X(x0),P.Y(0)); ctx.lineTo(P.X(x0),P.Y(f(x0))); ctx.lineTo(P.X(x1),P.Y(f(x1))); ctx.lineTo(P.X(x1),P.Y(0)); ctx.closePath(); ctx.fill(); ctx.stroke();
        trap += (f(x0)+f(x1))/2*h; }
      P.axes(); P.curve(f, VIO);
      // 심슨: 이웃한 두 칸마다 세 점(x0,x1,x2)을 지나는 포물선을 실제로 그린다
      ctx.strokeStyle=GRN; ctx.lineWidth=2.2;
      for(var q=0;q<n;q+=2){ var xa=a+q*h, xb=xa+h, xc=xa+2*h, fa=f(xa), fb=f(xb), fc=f(xc);
        ctx.beginPath(); for(var j=0;j<=24;j++){ var xx=xa+2*h*j/24;
          var yy=fa*(xx-xb)*(xx-xc)/((xa-xb)*(xa-xc)) + fb*(xx-xa)*(xx-xc)/((xb-xa)*(xb-xc)) + fc*(xx-xa)*(xx-xb)/((xc-xa)*(xc-xb));
          if(j===0)ctx.moveTo(P.X(xx),P.Y(yy)); else ctx.lineTo(P.X(xx),P.Y(yy)); } ctx.stroke(); }
      // 심슨 합(실계산): 계수 1,4,2,4,…,2,4,1
      var simp=f(a)+f(b), co=['1']; for(var i=1;i<n;i++){ simp += (i%2?4:2)*f(a+i*h); co.push(i%2?'4':'2'); } co.push('1'); simp*=h/3;
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('y = sin x', P.X(b*0.5), P.Y(f(b*0.5))+14);
      ctx.fillStyle=GLD; ctx.fillText('사다리꼴 ≈ '+trap.toFixed(4), P.X(0.3), P.Y(1.2));
      ctx.fillStyle=GRN; ctx.fillText('심슨 ≈ '+simp.toFixed(4), P.X(0.3), P.Y(1.05));
      ctx.fillStyle=DIM; ctx.fillText('심슨 계수 × h/3 : '+(co.length<=11?co.join(' '):co.slice(0,6).join(' ')+' … '+co.slice(-2).join(' ')), P.X(1.75), P.Y(1.2));
      E.big('사다리꼴 '+trap.toFixed(4)+'  ·  심슨 '+simp.toFixed(4), '참값 2 — 초록 포물선이 두 칸마다 곡선을 따라가, 같은 n 에서 심슨법이 훨씬 정확합니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
