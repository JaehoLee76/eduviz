/* 제18장 미분의 응용 — 평균값정리·요철·개형·최적화·테일러
   동작(behavior)만. 텍스트는 content/ch18.json */
(function(){
  function fact(n){ var f=1; for(var i=2;i<=n;i++) f*=i; return f; }
  // 두 점을 ±0.0001 로 가깝게 잡아 기울기를 측정(중심차분)
  function ndf(f,x){ var d=1e-4; return (f(x+d)-f(x-d))/(2*d); }
  function tline(P,ctx,a,fa,slope,col,dash){ ctx.strokeStyle=col; ctx.lineWidth=2; if(dash)ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(P.X(P.xmin),P.Y(fa+slope*(P.xmin-a))); ctx.lineTo(P.X(P.xmax),P.Y(fa+slope*(P.xmax-a))); ctx.stroke(); if(dash)ctx.setLineDash([]); }

  var scenes=[

  // ══════════ 18.1 평균값 정리 ══════════
  { id:'ch18_01',
    enter:function(E){ this.s={b:3}; E.Plot.range(-0.5,4,-1,9).lab('x','y');
      E.controls('<div class="ctrl"><label>끝점 b</label><input type="range" id="bb" min="1.5" max="3.5" step="0.5" value="3"><output id="bbo">3</output></div>');
      var self=this; E.bind('#bb','input',function(e){ self.s.b=+e.target.value; document.getElementById('bbo').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, b=this.s.b, ctx=E.ctx, a=0; function f(x){return x*x;} var fa=f(a), fb=f(b), sl=(fb-fa)/(b-a); P.axes();
      // 접선 기울기가 할선 기울기와 같아지는 점 c 를 구간 안에서 이분법으로 탐색
      var lo=a, hi=b; for(var k=0;k<50;k++){ var md=(lo+hi)/2; if(ndf(f,md)<sl) lo=md; else hi=md; } var c=(lo+hi)/2;
      P.curve(f, '#7ab8ff');
      // 할선(평균기울기)
      ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(P.X(a),P.Y(fa)); ctx.lineTo(P.X(b),P.Y(fb)); ctx.stroke();
      P.dot(a,fa,'#ffb27a'); P.dot(b,fb,'#ffb27a');
      ctx.fillStyle='#ffb27a'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.textAlign='right'; ctx.fillText('할선 기울기 = '+sl.toFixed(2), P.X((a+b)/2)-8, P.Y((fa+fb)/2)-8); ctx.textAlign='left';
      // c에서 접선(할선과 평행)
      tline(P,ctx,c,f(c),ndf(f,c),'#8fe3b5');
      ctx.fillStyle='#8fe3b5'; ctx.fillText("접선 f'(c) = "+ndf(f,c).toFixed(2), P.X(c)+8, P.Y(f(c))+24);
      ctx.globalAlpha=E.blink(); P.dot(c,f(c),'#8fe3b5','c='+c.toFixed(2)); ctx.globalAlpha=1;
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.textAlign='left'; ctx.fillText('기울기 '+sl.toFixed(2)+' 이 되는 점을 찾아 좁히면 c = '+c.toFixed(2)+'  (2c = b → c = b/2)', E.W*0.03, E.H*0.93);
      E.big('평균기울기 = '+sl.toFixed(2)+' = f\'(c),  c = '+c.toFixed(2), '평균값 정리 — 평균기울기(주황)와 똑같은 접선(초록)을 갖는 점 c가 반드시 존재'); }
  },

  // ══════════ 18.2 요철·변곡점 (2계도함수) ══════════
  { id:'ch18_02',
    enter:function(E){ this.s={x:-1}; E.Plot.range(-2.5,2.5,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>점 x</label><input type="range" id="xx" min="-2" max="2" step="0.25" value="-1"><output id="xxo">-1</output></div>');
      var self=this; E.bind('#xx','input',function(e){ self.s.x=+e.target.value; document.getElementById('xxo').textContent=(+e.target.value); E.blip(440,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, x=this.s.x, ctx=E.ctx; P.axes();
      function f(t){return t*t*t;}
      var s1=ndf(f,x), x2=x+0.5, s2=ndf(f,x2);
      var f2=(ndf(f,x+0.05)-ndf(f,x-0.05))/0.1;       // 기울기의 변화율(측정) = 2계도함수
      P.curve(f, '#7ab8ff');
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x)=x³', P.X(1.7), P.Y(3.6));
      P.dot(0,0,'rgba(255,178,122,0.7)','변곡점');
      tline(P,ctx,x2,f(x2),s2,'rgba(255,178,122,0.55)',[5,4]);   // 오른쪽 0.5 옆의 접선(옅게)
      tline(P,ctx,x,f(x),s1,'#8fe3b5');
      ctx.fillStyle='#8fe3b5'; ctx.fillText("접선 f'("+x+")="+s1.toFixed(2), P.X(x)+12, P.Y(f(x))+20);
      P.dot(x,f(x),'#fff');
      var st = Math.abs(f2)<0.01?"f''=0 → 변곡점(휨 방향 바뀜)" : f2>0?"f''>0 → 아래로 볼록 (∪)" : "f''<0 → 위로 볼록 (∩)";
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.textAlign='left'; ctx.fillText('x='+x+' 에서 기울기 '+s1.toFixed(2)+',  x='+x2+'(점선)에서 '+s2.toFixed(2), E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText('기울기의 변화율 f\'\'(x) = '+f2.toFixed(2)+'  (6x = '+(6*x).toFixed(2)+')', E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big("f(x)=x³,  f''("+x+") = "+f2.toFixed(1), st+' · 2계도함수 부호 = 곡선의 휨(요철)'); }
  },

  // ══════════ 18.3 곡선의 개형 ══════════
  { id:'ch18_03',
    enter:function(E){ this.s={b:-3}; E.Plot.range(-2.5,2.5,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>계수 b  (y = x³ + b·x)</label><input type="range" id="bc" min="-4" max="2" step="0.5" value="-3"><output id="bco">-3</output></div>');
      var self=this; E.bind('#bc','input',function(e){ self.s.b=+e.target.value; document.getElementById('bco').textContent=(+e.target.value); E.blip(440,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, b=this.s.b, ctx=E.ctx; P.axes();
      function f(t){return t*t*t + b*t;}
      P.curve(f, '#7ab8ff');
      // 곡선 라벨을 곡선보다 확실히 위로 띄워 증감화살표(↗↘)와 안 겹치게
      function cl(v){ return Math.max(-3.6,Math.min(3.6,v)); }
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = f(x)', P.X(-2.4), P.Y(3.5));
      // 극값은 f'=0 인 점(측정한 기울기 부호가 바뀌는 곳), 변곡점은 기울기 변화율 f''=0 인 점을 이분법으로 직접 찾는다
      function root(g,lo,hi){ var a=lo,c=hi; for(var k=0;k<50;k++){ var m=(a+c)/2; if(g(a)*g(m)<=0) c=m; else a=m; } return (a+c)/2; }
      function fd(t){ return ndf(f,t); }
      function fdd(t){ return (ndf(f,t+0.01)-ndf(f,t-0.01))/0.02; }
      var xi=root(fdd,-2.5,2.5), yi=f(xi), capExtra;
      var dispI=(Math.abs(xi)<1e-6?0:xi);
      ctx.font='12px sans-serif';
      // 변곡 라벨은 점의 왼쪽 아래, 극대는 위쪽 왼쪽, 극소는 아래쪽 오른쪽에 두어 서로 겹치지 않게
      P.dot(dispI, yi, 'rgba(244,160,192,0.9)');
      ctx.fillStyle='rgba(244,160,192,0.95)'; ctx.textAlign='left'; ctx.fillText('변곡('+dispI.toFixed(2)+', '+yi.toFixed(2)+')', P.X(dispI)+10, P.Y(yi)-12);
      if(-b/3 > 1e-9){
        var xc=Math.sqrt(-b/3);
        var x1=root(fd,-2.5,0), x2=root(fd,0,2.5), y1=f(x1), y2=f(x2);   // 극대(왼쪽), 극소(오른쪽)
        P.dot(x1, y1, '#ffb27a'); P.dot(x2, y2, '#8fe3b5');
        ctx.fillStyle='#ffb27a'; ctx.textAlign='right'; ctx.fillText('극대('+x1.toFixed(2)+', '+y1.toFixed(2)+')', P.X(x1)-8, P.Y(y1)-10);
        ctx.fillStyle='#8fe3b5'; ctx.textAlign='left'; ctx.fillText('극소('+x2.toFixed(2)+', '+y2.toFixed(2)+')', P.X(x2)+8, P.Y(y2)+18);
        // 증감 화살표 (극대 왼쪽 ↗, 사이 ↘, 극소 오른쪽 ↗)
        ctx.font='18px sans-serif'; ctx.textAlign='center'; ctx.fillStyle='#9b99a3';
        ctx.fillText('↗', P.X(x1-0.7), P.Y(cl(f(x1-0.7)+0.4)));
        ctx.fillText('↘', P.X(0), P.Y(cl(f(0)+0.6)));
        ctx.fillText('↗', P.X(x2+0.7), P.Y(cl(f(x2+0.7)-0.4)));
        capExtra = '극값: x=±'+xc.toFixed(3)+' (f\'=3x²+b=0)';
      } else {
        // f'=3x²+b≥0 항상 → 단조증가 (극값 없음)
        ctx.font='18px sans-serif'; ctx.textAlign='center'; ctx.fillStyle='#9b99a3';
        ctx.fillText('↗', P.X(-1.5), P.Y(cl(f(-1.5)+0.4))); ctx.fillText('↗', P.X(1.5), P.Y(cl(f(1.5)-0.4)));
        capExtra = '극값 없음 — f\'=3x²+b≥0 이라 단조증가';
      }
      // 계수 b 표기: 0→항 생략, 1→+ x, −1→− x, 그 외 + b·x / − |b|·x
      var bt=(b===0?'':b===1?' + x':b===-1?' − x':b>0?' + '+b+'·x':' − '+(-b)+'·x');
      E.big('f(x) = x³'+bt+' 의 개형', '미분 종합 — f\'으로 증감(극대·극소), f\'\'으로 요철(변곡)을 알면 그래프 완성! '+capExtra); }
  },

  // ══════════ 18.4 최적화 ══════════
  { id:'ch18_04',
    enter:function(E){ this.s={w:3}; E.setOn([]);
      E.controls('<div class="ctrl"><label>가로 w (둘레 20 고정)</label><input type="range" id="ww" min="1" max="9" step="1" value="3"><output id="wwo">3</output></div>');
      var self=this; E.bind('#ww','input',function(e){ self.s.w=+e.target.value; document.getElementById('wwo').textContent=e.target.value; E.blip(440,0.1); }); },
    draw:function(E){ var ctx=E.ctx, w=this.s.w, h=10-w, area=w*h, scale=18, cx=E.W*0.30, cy=E.H*0.46;
      // 직사각형
      var pw=w*scale, ph=h*scale;
      ctx.fillStyle='rgba(122,184,255,0.2)'; ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2;
      ctx.fillRect(cx-pw/2,cy-ph/2,pw,ph); ctx.strokeRect(cx-pw/2,cy-ph/2,pw,ph);
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('w='+w, cx, cy+ph/2+18); ctx.save(); ctx.translate(cx-pw/2-14,cy); ctx.rotate(-Math.PI/2); ctx.fillText('h='+h,0,0); ctx.restore();
      // 넓이-w 그래프(작게)
      var gx=E.W*0.62, gy0=E.H*0.62, gw=E.W*0.28, gh=E.H*0.32;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx,gy0); ctx.lineTo(gx+gw,gy0); ctx.moveTo(gx,gy0); ctx.lineTo(gx,gy0-gh); ctx.stroke();
      ctx.strokeStyle='#8fe3b5'; ctx.lineWidth=2; ctx.beginPath();
      for(var ww=0;ww<=10;ww+=0.2){ var ar=ww*(10-ww), px=gx+(ww/10)*gw, py=gy0-(ar/25)*gh; if(ww===0)ctx.moveTo(px,py); else ctx.lineTo(px,py); } ctx.stroke();
      var px=gx+(w/10)*gw, py=gy0-(area/25)*gh; ctx.fillStyle=(w===5)?'#ffb27a':'#fff'; ctx.beginPath(); ctx.arc(px,py,5,0,7); ctx.fill();
      ctx.fillStyle=(w===5)?'#ffb27a':'#fff'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('A='+area, px, py-9);
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('넓이 A vs w', gx+gw/2, gy0+18);
      // 기울기 A′(w) 를 측정해 부호로 최대인지 확인 (17장 극대·극소와 같은 판정)
      function A(t){ return t*(10-t); }
      var d0=ndf(A,w), dm=ndf(A,w-1), dp=ndf(A,w+1);
      function sg(v){ return (Math.abs(v)<1e-6?'0':v>0?'+':'−'); }
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.textAlign='left'; ctx.fillText('A′ = 10 − 2w:  w='+(w-1)+' 에서 '+dm.toFixed(2)+', w='+w+' 에서 '+d0.toFixed(2)+', w='+(w+1)+' 에서 '+dp.toFixed(2), E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText((w===5?'+ 에서 − 로 바뀜 → w=5 가 최댓값':(d0>0?'아직 넓이가 늘어나는 중':'넓이가 줄어드는 중')), E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('넓이 = w(10−w) = '+area+(w===5?'  ← 최대!':''), '최적화 — 둘레 고정시 넓이 최대는 정사각형(w=5). f\'=10−2w=0 → w=5'); }
  },

  // ══════════ 18.5 테일러 근사 ══════════
  { id:'ch18_05',
    enter:function(E){ this.s={N:1}; E.Plot.range(-4,4,-2.5,2.5).lab('x','y');
      E.controls('<div class="ctrl"><label>항 개수 N</label><input type="range" id="tn" min="1" max="5" step="1" value="1"><output id="tno">1</output></div>');
      var self=this; E.bind('#tn','input',function(e){ self.s.N=+e.target.value; document.getElementById('tno').textContent=e.target.value; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, N=this.s.N, ctx=E.ctx; P.axes();
      // k번 미분한 값: (sin x)'=cos x=sin(x+π/2) 이므로 f⁽ᵏ⁾(x)=sin(x+kπ/2) → x=0 에서 sin(kπ/2) = 0, 1, 0, −1 의 순환
      function dk(k){ return Math.round(Math.sin(k*Math.PI/2)); }
      function poly(x){ var s=0; for(var k=1;k<=2*N-1;k+=2){ s+=dk(k)*Math.pow(x,k)/fact(k); } return s; }   // 계수 = f⁽ᵏ⁾(0)/k!
      // 진짜 sin
      P.curve(Math.sin, 'rgba(255,255,255,0.4)');
      P.curve(poly, '#7ab8ff');
      var degs=[1,3,5,7,9], sup={1:'',3:'³',5:'⁵',7:'⁷',9:'⁹'}, terms=[];
      for(var k=1;k<=2*N-1;k+=2){ var c=dk(k); terms.push((terms.length?(c>0?' + ':' − '):(c>0?'':'−'))+'x'+sup[k]+(k>1?'/'+k+'!':'')); }
      ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('진짜 sin x', P.X(2.2), P.Y(1.3));
      ctx.fillStyle='#7ab8ff'; ctx.fillText('테일러 '+N+'항 (최고차 '+degs[N-1]+'차)', P.X(-3.9), P.Y(-1.7));
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.textAlign='left'; ctx.fillText('f⁽ᵏ⁾(0) = sin(kπ/2):  k=1,3,5,7,9 에서 '+[1,3,5,7,9].map(dk).join(', ')+'  → 계수 f⁽ᵏ⁾(0)/k!', E.W*0.03, E.H*0.86);
      ctx.fillStyle='#8fe3b5';
      ctx.textAlign='left'; ctx.fillText('T(x) = '+terms.join(''), E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText('(x 는 라디안)  오차  x=1: '+Math.abs(Math.sin(1)-poly(1)).toFixed(4)+',  x=2: '+Math.abs(Math.sin(2)-poly(2)).toFixed(4)+',  x=3: '+Math.abs(Math.sin(3)-poly(3)).toFixed(4), E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('sin x ≈ '+N+'항 (최고차 '+degs[N-1]+'차)', '테일러 근사 — 다항식으로 곡선 흉내! 항을 더할수록 더 넓게 sin과 겹칩니다 (17장 접선근사의 확장)'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
