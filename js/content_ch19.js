/* 제19장 적분 — 19.1 정적분의 정의 · 19.2 부정적분 · 19.3 정적분의 계산
   동작(behavior)만. 텍스트는 content/ch19.json */
(function(){

  // 두 점을 ±0.0001 로 가깝게 잡아 기울기를 측정(중심차분)
  function ndf(f,x){ var d=1e-4; return (f(x+d)-f(x-d))/(2*d); }

  var scenes=[

  // ══════════ 19.1 정적분 = 넓이 (리만 합) ══════════
  { id:'ch19_01',
    enter:function(E){ this.s={n:4}; E.Plot.range(-0.3,3.3,-0.5,10).lab('x','y');
      E.controls('<div class="ctrl"><label>직사각형 개수 n</label><input type="range" id="nn" min="1" max="40" step="1" value="4"><output id="nno">4</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(420+self.s.n*6,0.06); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, n=this.s.n, ctx=E.ctx, a=0, b=3, dx=(b-a)/n; P.axes();
      function f(x){return x*x;} var sum=0, y0=P.Y(0);
      for(var i=0;i<n;i++){ var xm=a+(i+0.5)*dx, h=f(xm); sum+=h*dx;
        var px=P.X(a+i*dx), pw=P.X(a+dx)-P.X(a), ph=y0-P.Y(h);
        ctx.fillStyle='rgba(143,227,181,0.28)'; ctx.fillRect(px, P.Y(h), pw, ph);
        ctx.strokeStyle='rgba(143,227,181,0.7)'; ctx.lineWidth=1; ctx.strokeRect(px, P.Y(h), pw, ph);
        if(n<=12) P.dot(xm,h,'#ffb27a'); }   // 높이를 재는 자리 = 각 구간의 한가운데 xᵢ
      P.curve(f, '#7ab8ff');
      // 기준: 직사각형을 매우 많이(2000개) 써서 얻은 값
      var ref=0, NR=2000, dr=(b-a)/NR; for(var j=0;j<NR;j++){ ref+=f(a+(j+0.5)*dr)*dr; }
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x)=x²', P.X(2.5), P.Y(8.4));
      ctx.fillStyle='#8fe3b5'; ctx.fillText('Σ f(xᵢ)Δx ≈ '+sum.toFixed(3)+'  (n='+n+')', P.X(0.3), P.Y(9.3));
      ctx.fillStyle='#cfcdc6';
      ctx.textAlign='left'; ctx.fillText('Δx = 3/n = '+dx.toFixed(3)+',  높이는 구간 한가운데 xᵢ 의 f 값.  n=2000 이면 합 = '+ref.toFixed(4), E.W*0.03, E.H*0.93);
      E.big('직사각형 합 = '+sum.toFixed(3)+'  → (n 이 커지면) → '+ref.toFixed(3), '정적분 = 잘게 쪼갠 직사각형 넓이의 합의 극한 = 곡선 아래 넓이'); }
  },

  // ══════════ 19.2 부정적분 = 미분의 역 ══════════
  { id:'ch19_02',
    enter:function(E){ this.s={c:0}; E.Plot.range(-3,3,-3,7).lab('x','y');
      E.controls('<div class="ctrl"><label>적분상수 C</label><input type="range" id="cc" min="-2" max="3" step="1" value="0"><output id="cco">0</output></div>');
      var self=this; E.bind('#cc','input',function(e){ self.s.c=+e.target.value; document.getElementById('cco').textContent=e.target.value; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, c=this.s.c, ctx=E.ctx; P.axes();
      // 여러 C의 곡선 옅게 (같은 기울기 = 같은 도함수)
      for(var cc=-2;cc<=3;cc++){ if(cc===c) continue; P.curve(function(x){return x*x+cc;}, 'rgba(122,184,255,0.18)'); }
      function F(x){ return x*x+c; }
      P.curve(F, '#7ab8ff');
      // x=1 에서 접선을 그려 기울기를 측정 — C 가 달라도 같다
      var m=ndf(F,1); ctx.strokeStyle='rgba(255,178,122,0.9)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(P.X(0.4),P.Y(F(1)+m*(0.4-1))); ctx.lineTo(P.X(1.6),P.Y(F(1)+m*(1.6-1))); ctx.stroke();
      P.dot(1,F(1),'#ffb27a');
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = x² + C  (C='+c+')', P.X(0.25), P.Y(c+2.6));
      ctx.fillStyle='#cfcdc6'; ctx.textAlign='left';
      ctx.textAlign='left'; ctx.fillText('x=1 에서 접선 기울기(측정) = '+m.toFixed(2)+' — C 를 바꿔도 그대로', E.W*0.03, E.H*0.93);
      E.big('∫ 2x dx = x² + C   (C = '+c+')', '부정적분 = 미분의 역연산. 도함수가 2x인 함수는 x²+C (상수 C는 미분하면 0이라 못 구별)'); }
  },

  // ══════════ 19.3 미적분의 기본정리 ══════════
  { id:'ch19_03',
    enter:function(E){ this.s={x:2,fn:0}; E.Plot.range(-0.3,4,-0.5,4.5).lab('x','y');
      E.controls('<div class="ctrl"><label>윗끝 x</label><input type="range" id="xx" min="0.5" max="3.5" step="0.25" value="2"><output id="xxo">2</output></div>'+
                 '<div class="ctrl"><label>함수 f 고르기</label><input type="range" id="fnn" min="1" max="3" step="1" value="1"><output id="fno">f(t)=t</output></div>');
      var self=this, nm=['f(t)=t','f(t)=0.5+0.25t²','f(t)=2+sin t'];
      E.bind('#xx','input',function(e){ self.s.x=+e.target.value; document.getElementById('xxo').textContent=(+e.target.value); E.blip(440,0.1); });
      E.bind('#fnn','input',function(e){ self.s.fn=+e.target.value-1; document.getElementById('fno').textContent=nm[self.s.fn]; E.blip(520,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, x=this.s.x, ctx=E.ctx, fnI=this.s.fn; P.axes();
      var fs=[function(t){return t;}, function(t){return 0.5+0.25*t*t;}, function(t){return 2+Math.sin(t);}], nm=['f(t)=t','f(t)=0.5+0.25t²','f(t)=2+sin t'], f=fs[fnI];
      function area(a,b){ var N=Math.max(2,Math.round((b-a)*400)), d=(b-a)/N, s=0; for(var i=0;i<N;i++) s+=f(a+(i+0.5)*d)*d; return s; }   // 직사각형 합
      var A=area(0,x), dl=0.1, dA=area(x,x+dl), y0=P.Y(0);
      // 0~x 누적 넓이
      ctx.fillStyle='rgba(255,178,122,0.25)'; ctx.beginPath(); ctx.moveTo(P.X(0),y0); for(var i=0;i<=60;i++){ var t=x*i/60; ctx.lineTo(P.X(t),P.Y(f(t))); } ctx.lineTo(P.X(x),y0); ctx.closePath(); ctx.fill();
      // x 에서 0.1 만큼 늘렸을 때 새로 생기는 얇은 띠
      ctx.fillStyle='rgba(244,160,192,0.7)'; ctx.beginPath(); ctx.moveTo(P.X(x),y0); for(var j=0;j<=10;j++){ var t2=x+dl*j/10; ctx.lineTo(P.X(t2),P.Y(f(t2))); } ctx.lineTo(P.X(x+dl),y0); ctx.closePath(); ctx.fill();
      P.curve(f, '#7ab8ff');
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.lineWidth=1.5; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(P.X(x),y0); ctx.lineTo(P.X(x),P.Y(f(x))); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText(nm[fnI], P.X(0.3), P.Y(4.1));
      ctx.fillStyle='#ffb27a'; ctx.fillText("높이 f(x)="+f(x).toFixed(2), P.X(x)+6, P.Y(f(x))-6);
      ctx.textAlign='center'; ctx.fillText('A(x) ≈ '+A.toFixed(2), P.X(x*0.5), P.Y(f(x)*0.25)+4);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.textAlign='left'; ctx.fillText('x 에서 0.1 늘리면 분홍 띠만큼(ΔA = '+dA.toFixed(4)+') 넓이가 늘어납니다', E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText('띠 폭 0.1: '+(dA/dl).toFixed(3)+', 0.01: '+(area(x,x+0.01)/0.01).toFixed(3)+', 0.001: '+(area(x,x+0.001)/0.001).toFixed(4)+'  → 높이 f(x) = '+f(x).toFixed(3), E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('A(x) = ∫₀ˣ f(t) dt ≈ '+A.toFixed(3)+',  A\'(x) ≈ '+(dA/dl).toFixed(3)+' ≈ f(x)', '★미적분 기본정리 — 넓이의 변화율 = 원래 함수! 적분과 미분은 역연산'); }
  },

  // ══════════ 19.3 정적분 계산 (F(b)−F(a)) ══════════
  { id:'ch19_04',
    enter:function(E){ this.s={a:1,b:2}; E.Plot.range(-0.3,3.3,-0.5,10).lab('x','y');
      E.controls('<div class="ctrl"><label>아랫끝 a</label><input type="range" id="aa" min="0" max="2.5" step="0.5" value="1"><output id="aao">1</output></div>'+
                 '<div class="ctrl"><label>윗끝 b</label><input type="range" id="bb" min="1" max="3" step="0.5" value="2"><output id="bbo">2</output></div>');
      var self=this;
      E.bind('#aa','input',function(e){ self.s.a=+e.target.value; if(self.s.b<=self.s.a){ self.s.b=self.s.a+0.5; document.getElementById('bb').value=self.s.b; document.getElementById('bbo').textContent=self.s.b; }
        document.getElementById('aao').textContent=self.s.a; E.blip(440,0.1); });
      E.bind('#bb','input',function(e){ self.s.b=+e.target.value; if(self.s.b<=self.s.a){ self.s.a=self.s.b-0.5; document.getElementById('aa').value=self.s.a; document.getElementById('aao').textContent=self.s.a; }
        document.getElementById('bbo').textContent=self.s.b; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, a=this.s.a, b=this.s.b, ctx=E.ctx; P.axes();
      function f(x){return x*x;} function F(x){return x*x*x/3;} var y0=P.Y(0);
      // 리만 합: 구간 [a,b] 를 1000등분한 직사각형의 합
      var N=1000, dx=(b-a)/N, rs=0; for(var i=0;i<N;i++) rs+=f(a+(i+0.5)*dx)*dx;
      var val=F(b)-F(a);
      // a~b 넓이
      ctx.fillStyle='rgba(143,227,181,0.28)'; ctx.beginPath(); ctx.moveTo(P.X(a),y0);
      for(var k=0;k<=60;k++){ var t=a+(b-a)*k/60; ctx.lineTo(P.X(t),P.Y(f(t))); } ctx.lineTo(P.X(b),y0); ctx.closePath(); ctx.fill();
      P.curve(f, '#7ab8ff');
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x)=x²', P.X(2.6), P.Y(8.4));
      ctx.fillStyle='#8fe3b5'; ctx.textAlign='center'; ctx.fillText('넓이 = '+rs.toFixed(3), P.X((a+b)/2), P.Y(f((a+b)/2)*0.4)+4);
      ctx.font='12px sans-serif'; ctx.fillText('a='+a, P.X(a), y0+32); ctx.fillText('b='+b, P.X(b), y0+32);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.textAlign='left'; ctx.fillText('1) 직사각형 1000개의 합 = '+rs.toFixed(4)+'   2) F(b) − F(a) = '+F(b).toFixed(4)+' − '+F(a).toFixed(4)+' = '+val.toFixed(4), E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText(((a===0&&b===3)?'a=0, b=3 이면 27/3 − 0 = 9 — 19장 처음(#108)에서 다가가던 값':'F 대신 F+C 를 써도 C 가 지워져 같은 값'), E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('x² 을 '+a+' 에서 '+b+' 까지 적분 = F('+b+') − F('+a+') = '+val.toFixed(3), '정적분 계산 = 부정적분 F의 양끝 차이 F(b)−F(a) (기본정리의 선물!)'); }
  },

  // ══════════ 19.3 부호 있는 넓이 ══════════
  { id:'ch19_05',
    enter:function(E){ this.s={a:2,L:2}; E.Plot.range(-2.4,2.4,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>오른쪽 끝 a</label><input type="range" id="aa" min="0.5" max="2" step="0.25" value="2"><output id="aao">2</output></div>'+
                 '<div class="ctrl"><label>왼쪽 끝 −L 의 L</label><input type="range" id="ll" min="0.5" max="2" step="0.25" value="2"><output id="llo">2</output></div>');
      var self=this; E.bind('#aa','input',function(e){ self.s.a=+e.target.value; document.getElementById('aao').textContent=(+e.target.value); E.blip(440,0.08); });
      E.bind('#ll','input',function(e){ self.s.L=+e.target.value; document.getElementById('llo').textContent=(+e.target.value); E.blip(500,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, a=this.s.a, L=this.s.L, ctx=E.ctx; P.axes();
      function f(x){return x*x*x*0.6;} var y0=P.Y(0);
      // [−L,a] 를 N개 슬라이스로: 색칠 + 리만합으로 정적분 계산
      var N=160, dx=(a+L)/N, integ=0, posA=0, negA=0;
      for(var i=0;i<N;i++){ var t=-L+dx*i, t2=t+dx, xm=t+dx/2, vm=f(xm);
        integ += vm*dx;                        // 중점 리만합 (부호 포함)
        if(vm>=0) posA += vm*dx; else negA += vm*dx;
        ctx.fillStyle = vm>=0?'rgba(143,227,181,0.3)':'rgba(226,75,74,0.3)';
        ctx.beginPath(); ctx.moveTo(P.X(t),y0); ctx.lineTo(P.X(t),P.Y(f(t))); ctx.lineTo(P.X(t2),P.Y(f(t2))); ctx.lineTo(P.X(t2),y0); ctx.closePath(); ctx.fill(); }
      P.curve(f, '#7ab8ff');
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x)=0.6x³', P.X(1.2), P.Y(2.4));
      // 구간 끝 표시선
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.setLineDash([4,3]);
      ctx.beginPath(); ctx.moveTo(P.X(-L),P.Y(-3)); ctx.lineTo(P.X(-L),P.Y(3)); ctx.moveTo(P.X(a),P.Y(-3)); ctx.lineTo(P.X(a),P.Y(3)); ctx.stroke(); ctx.setLineDash([]);
      var lax=Math.max(L*0.65,0.85), rax=Math.max(a*0.65,0.85);
      ctx.fillStyle='#e24b4a'; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText('− 넓이 '+negA.toFixed(3), P.X(-lax), P.Y(-1.6));
      ctx.textAlign='left'; ctx.fillStyle='#8fe3b5'; ctx.fillText('+ 넓이 '+posA.toFixed(3), P.X(rax), P.Y(1.6));
      var iv = Math.abs(integ)<1e-6?0:integ;   // 부동소수 잡음 정리
      var sym = Math.abs(L-a)<1e-9;
      ctx.fillStyle='#cfcdc6'; ctx.textAlign='left';
      ctx.textAlign='left'; ctx.fillText('홀함수: f(−x) = −f(x) (x, x³, sin x).  대칭 구간이면 +넓이와 −넓이가 상쇄', E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText((sym?'지금은 L=a 라 대칭 → 합 0':'L≠a 라 한쪽이 남아 합 '+iv.toFixed(3)), E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('x가 −'+L+' 에서 '+a+' 까지, ∫ 0.6x³ dx ≈ '+iv.toFixed(3)+'  (리만합 N=160)', '정적분은 부호 있는 넓이 — 축 아래는 음수. 홀함수라 대칭 구간에서는 +넓이('+posA.toFixed(3)+')와 −넓이('+negA.toFixed(3)+')가 상쇄돼 0!'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
