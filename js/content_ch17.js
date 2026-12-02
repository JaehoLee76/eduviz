/* 제17장 미분 — 17.1 극한 · 17.2 연속 · 17.3 도함수 · 17.4 미분법 · 17.5 여러 함수
   동작(behavior)만. 텍스트는 content/ch17.json */
(function(){
  function tangentLine(P,ctx,a,fa,slope,col){ ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath();
    var x1=P.xmin, x2=P.xmax, y1=fa+slope*(x1-a), y2=fa+slope*(x2-a);
    ctx.moveTo(P.X(x1),P.Y(y1)); ctx.lineTo(P.X(x2),P.Y(y2)); ctx.stroke(); }

  // 두 점을 ±0.0001 로 가깝게 잡아 기울기를 측정(중심차분)
  function ndf(f,x){ var d=1e-4; return (f(x+d)-f(x-d))/(2*d); }

  var scenes=[

  // ══════════ 17.1 평균변화율 → 순간변화율 ══════════
  { id:'ch17_01',
    enter:function(E){ this.s={h:2}; E.Plot.range(-1,4,-1,13).lab('x','y');
      E.controls('<div class="ctrl"><label>간격 h (→ 0)</label><input type="range" id="hh" min="0.1" max="2.5" step="0.1" value="2"><output id="hho">2.0</output></div>');
      var self=this; E.bind('#hh','input',function(e){ self.s.h=+e.target.value; document.getElementById('hho').textContent=(+e.target.value).toFixed(1); E.blip(700-self.s.h*120,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, h=this.s.h, ctx=E.ctx, a=1, fa=a*a, b=a+h, fb=b*b, slope=(fb-fa)/h; P.axes();
      P.curve(function(x){return x*x;}, '#7ab8ff');
      // 접선(극한, 옅게): 기울기는 h를 줄여 가며 얻은 값의 도착점. 매우 작은 h(1e-6)로 실측
      var hs=1e-6, tslope=((a+hs)*(a+hs)-fa)/hs;
      tangentLine(P,ctx,a,fa,tslope,'rgba(143,227,181,0.45)');
      // 할선
      var sl=(fb-fa)/(b-a); ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.moveTo(P.X(a-0.5),P.Y(fa-sl*0.5)); ctx.lineTo(P.X(b+0.3),P.Y(fb+sl*0.3)); ctx.stroke();
      ctx.fillStyle='#ffb27a'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('할선 (기울기 '+slope.toFixed(2)+')', P.X(b+0.3)+4, P.Y(fb+sl*0.3));
      var tanX=P.X(2.4), tanY=P.Y(fa+tslope*(2.4-a));
      ctx.fillStyle='#8fe3b5'; ctx.fillText('접선 (기울기 '+tslope.toFixed(2)+')', tanX, tanY);
      // Δx, Δy
      ctx.strokeStyle='rgba(244,160,192,0.6)'; ctx.lineWidth=1.5; ctx.setLineDash([4,3]);
      ctx.beginPath(); ctx.moveTo(P.X(a),P.Y(fa)); ctx.lineTo(P.X(b),P.Y(fa)); ctx.lineTo(P.X(b),P.Y(fb)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#f4a0c0'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('Δx = '+h.toFixed(1), P.X((a+b)/2), P.Y(fa)+16);
      ctx.textAlign='left';
      var dyX=P.X(b)+6, dyY=P.Y((fa+fb)/2);
      // h값에 따라 Δy 라벨이 고정된 '접선' 라벨 자리와 가까워질 수 있어, 겹칠 때만 아래로 밀어냄
      if(Math.abs(dyX-tanX)<70 && Math.abs(dyY-tanY)<24) dyY=tanY+26;
      ctx.fillText('Δy = '+(fb-fa).toFixed(2), dyX, dyY);
      P.dot(a,fa,'#7ab8ff','A'); P.dot(b,fb,'#ffb27a','B');
      // 극한 계산: ((1+h)²−1)/h = (2h+h²)/h = 2+h
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.textAlign='left'; ctx.fillText('((1+h)² − 1)/h = (2h + h²)/h = 2 + h = '+(2+h).toFixed(2)+'   (h→0 이면 2)', E.W*0.03, E.H*0.93);
      E.big('평균변화율 = Δy/Δx = '+slope.toFixed(2)+'  → (h→0) → '+tslope.toFixed(2), 'h = 두 점 A·B 사이의 가로 간격(Δx = b−a). h를 0으로 줄이면 할선(주황)이 접선(초록)이 됩니다 = 순간변화율'); }
  },

  // ══════════ 17.2 연속성 ══════════
  { id:'ch17_02',
    enter:function(E){ this.s={mode:0}; E.Plot.range(-1,5,-1,5).lab('x','y'); E.setOn([]); },
    tap:function(E){ this.s.mode=(this.s.mode+1)%4; E.blip(440+this.s.mode*60,0.15); },
    draw:function(E){ var P=E.Plot, m=this.s.mode, ctx=E.ctx; P.axes();
      function lin(x){ return 0.6*x+1; }
      function fL(x){ return 0.4+0.4*(x+1); } function fR(x){ return 3.2+0.4*(x-2); }
      function corner(x){ return 0.8*Math.abs(x-2)+1.2; }
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      if(m===0){ P.curve(lin, '#7ab8ff');
        ctx.fillStyle='#cfcdc6'; ctx.textAlign='left'; ctx.fillText('x→2 일 때 값 '+lin(2).toFixed(2)+',  x=2 의 값도 '+lin(2).toFixed(2)+' (같음)', E.W*0.03, E.H*0.93);
        E.big('연속 — 끊김 없음', '한 붓으로 그릴 수 있습니다. 극한값 = 함숫값.'); }
      else if(m===1){ // 점프
        ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2.5;
        ctx.beginPath(); ctx.moveTo(P.X(-1),P.Y(fL(-1))); ctx.lineTo(P.X(2),P.Y(fL(2))); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(P.X(2),P.Y(fR(2))); ctx.lineTo(P.X(5),P.Y(fR(5))); ctx.stroke();
        P.dot(2,fL(2),'#7ab8ff'); ctx.fillStyle='#0b0b10'; ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(P.X(2),P.Y(fR(2)),6,0,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle='#f4a0c0'; ctx.fillText('x = 2 에서 도약', P.X(2)+10, P.Y((fL(2)+fR(2))/2));
        ctx.fillStyle='#cfcdc6'; ctx.textAlign='left'; ctx.fillText('좌극한(왼쪽에서 x→2) = '+fL(2).toFixed(2), E.W*0.03, E.H*0.93);
        ctx.textAlign='right'; ctx.fillText('우극한(오른쪽에서 x→2) = '+fR(2).toFixed(2)+'  → 서로 다름', E.W*0.97, E.H*0.93); ctx.textAlign='left';
        E.big('불연속 — 점프(도약)', '좌극한 ≠ 우극한. x=2에서 뚝 끊깁니다.'); }
      else if(m===2){ P.curve(lin, '#7ab8ff');
        ctx.fillStyle='#0b0b10'; ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(P.X(2),P.Y(lin(2)),6,0,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle='#f4a0c0'; ctx.fillText('x = 2 에서 구멍', P.X(2)+10, P.Y(lin(2))+2);
        ctx.fillStyle='#cfcdc6'; ctx.textAlign='left'; ctx.fillText('x→2 일 때 값은 '+lin(2).toFixed(2)+' 에 다가가는데 x=2 자리에는 점이 없음', E.W*0.03, E.H*0.93);
        E.big('불연속 — 구멍(제거 가능)', '극한은 있지만 그 점의 값이 없습니다/다릅니다 (14장 #84).'); }
      else { P.curve(corner, '#7ab8ff'); P.dot(2,corner(2),'#ffb27a','뾰족점');
        var hh=1e-3, sl=(corner(2)-corner(2-hh))/hh, sr=(corner(2+hh)-corner(2))/hh;   // 왼쪽·오른쪽에서 잰 기울기
        ctx.fillStyle='#cfcdc6'; ctx.textAlign='left'; ctx.fillText('f(x) = 0.8|x−2| + 1.2 :  왼쪽으로 잰 기울기 '+sl.toFixed(2)+',  오른쪽으로 잰 기울기 '+sr.toFixed(2), E.W*0.03, E.H*0.93);
        ctx.textAlign='right'; ctx.fillText('→ 접선 기울기가 하나로 정해지지 않음', E.W*0.97, E.H*0.93); ctx.textAlign='left';
        E.big('연속이지만 미분 불가 — 뾰족점', '끊기지는 않았지만 꺾여서 순간의 기울기가 정해지지 않습니다.'); }
      E.tapHint(E.W/2, P.geom().bot+40, '▶ 연속 / 점프 / 구멍 / 뾰족점', true); }
  },

  // ══════════ 17.3 도함수 = 기울기 함수 ══════════
  { id:'ch17_03',
    enter:function(E){ this.s={a:1}; E.Plot.range(-3,3,-3,6).lab('x','y');
      E.controls('<div class="ctrl"><label>접점 위치 a</label><input type="range" id="aa" min="-2.5" max="2.5" step="0.5" value="1"><output id="aao">1</output></div>');
      var self=this; E.bind('#aa','input',function(e){ self.s.a=+e.target.value; document.getElementById('aao').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, a=this.s.a, ctx=E.ctx; function sq(x){return x*x;}
      var fa=sq(a), slope=ndf(sq,a); P.axes();           // 접선 기울기는 두 점을 아주 가깝게(±0.0001) 잡아 측정
      P.curve(sq, '#7ab8ff');                             // f
      P.curve(function(x){return ndf(sq,x);}, '#8fe3b5'); // 모든 x 에서 측정한 기울기를 이은 곡선 = 도함수
      tangentLine(P,ctx,a,fa,slope,'rgba(255,178,122,0.9)');
      P.dot(a,fa,'#7ab8ff','접점');
      ctx.globalAlpha=E.blink(); P.dot(a,slope,'#8fe3b5',"기울기 "+slope.toFixed(2)); ctx.globalAlpha=1;
      // 기울기→f' 높이 연결
      ctx.strokeStyle='rgba(143,227,181,0.5)'; ctx.lineWidth=1; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(P.X(a),P.Y(fa)); ctx.lineTo(P.X(a),P.Y(slope)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x)=x²', P.X(-1.2), P.Y(5.3));
      ctx.fillStyle='#8fe3b5'; ctx.fillText("f '(x)", P.X(1.6), P.Y(2.0));
      // 모든 a 에서 성립하는 계산: ((a+h)²−a²)/h = 2a + h
      var hh=0.1, q=(sq(a+hh)-sq(a))/hh;
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.textAlign='right'; ctx.fillText('초록 곡선 = 모든 점의 접선 기울기를 측정해 이은 것', E.W*0.97, E.H*0.93); ctx.textAlign='left'; ctx.fillText('h=0.1: ((a+h)² − a²)/h = 2a + h = '+q.toFixed(2)+'.  h→0 이면 2a = '+(2*a).toFixed(2)+' (측정 '+slope.toFixed(2)+')', E.W*0.03, E.H*0.93);
      E.big("f(x)=x²  →  f '(x) = 2x", '각 점의 접선 기울기(2a)를 모으면 새 함수 = 도함수! (초록점 = 기울기 높이)'); }
  },

  // ══════════ 17.4 멱법칙 ══════════
  { id:'ch17_04',
    enter:function(E){ this.s={n:2}; E.Plot.range(-2,2,-4,6).lab('x','y');
      E.controls('<div class="ctrl"><label>지수 n</label><input type="range" id="nn" min="1" max="4" step="1" value="2"><output id="nno">2</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, n=this.s.n, ctx=E.ctx; P.axes();
      function f(x){ return Math.pow(x,n); }
      P.curve(f, '#7ab8ff');
      P.curve(function(x){return ndf(f,x);}, '#8fe3b5');      // 기울기를 측정해 이은 곡선
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f = xⁿ', P.X(1.3), P.Y(4.3));
      ctx.fillStyle='#8fe3b5'; ctx.fillText("측정한 기울기", P.X(-1.9), P.Y(4.3));
      // 예시 표기: n=1이면 (x)'=1, 그 외 (xⁿ)'=n·x^(n−1) (지수 1은 생략)
      var sup={1:'',2:'²',3:'³',4:'⁴'}, ex;
      if(n===1){ ex="(x)' = 1"; }
      else { ex="(x"+(sup[n]||'^'+n)+")' = "+n+"x"+(n-1===1?'':(sup[n-1]||'^'+(n-1))); }
      // 한 점(x=1.5)에서 측정한 기울기와 공식 n·x^(n−1) 비교
      var x0=1.5, meas=ndf(f,x0), form=n*Math.pow(x0,n-1);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.textAlign='left'; ctx.fillText('x=1.5 에서 측정한 기울기 = '+meas.toFixed(3)+',  공식 n·xⁿ⁻¹ = '+n+'×1.5^'+(n-1)+' = '+form.toFixed(3), E.W*0.05, E.H*0.92);
      E.big("(xⁿ)' = n·xⁿ⁻¹   (n="+n+")", '멱법칙 — 지수를 앞으로 내리고 지수는 1 줄입니다. 예: '+ex); }
  },

  // ══════════ 17.5 극대·극소 ══════════
  { id:'ch17_05',
    enter:function(E){ this.s={x:0,fn:0}; E.Plot.range(-2.5,2.5,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>점 x 위치</label><input type="range" id="xx" min="-2" max="2" step="0.25" value="0"><output id="xxo">0</output></div>');
      var self=this; E.bind('#xx','input',function(e){ self.s.x=+e.target.value; document.getElementById('xxo').textContent=(+e.target.value); E.blip(440,0.08); }); E.setOn([]); },
    tap:function(E){ this.s.fn=1-this.s.fn; E.blip(480,0.1); },
    draw:function(E){ var P=E.Plot, x=this.s.x, ctx=E.ctx, fnI=this.s.fn; P.axes();
      var fs=[function(t){ return t*t*t-3*t; }, function(t){ return t*t*t; }], f=fs[fnI], names=['x³−3x','x³'];
      var slope=ndf(f,x), fx=f(x);
      P.curve(f, '#7ab8ff');
      // f'=0 인 점을 측정한 기울기의 부호 바뀜으로 직접 찾음 (이분법)
      var pts=[], g=-2.5, st=0.01, prev=ndf(f,g);
      for(var i=1;i<=500;i++){ var xn=-2.5+i*st, d=ndf(f,xn);
        if(prev*d<0){ var lo=xn-st, hi=xn; for(var k=0;k<40;k++){ var mdp=(lo+hi)/2; if(ndf(f,lo)*ndf(f,mdp)<=0) hi=mdp; else lo=mdp; } pts.push({x:(lo+hi)/2, kind:prev>0?'극대':'극소'}); }
        prev=d; }
      if(!pts.length){ // 부호가 안 바뀌는 평평한 점: 기울기가 거의 0인 곳
        var best=null; for(var j=0;j<=500;j++){ var xj=-2.5+j*st, dj=Math.abs(ndf(f,xj)); if(dj<1e-3 && (!best||dj<best.d)) best={x:xj,d:dj}; }
        if(best) pts.push({x:best.x, kind:'극값 아님'}); }
      pts.forEach(function(p){ var y=f(p.x); P.dot(p.x,y,p.kind==='극대'?'rgba(255,178,122,0.8)':p.kind==='극소'?'rgba(143,227,181,0.8)':'rgba(244,160,192,0.8)', p.kind+' ('+(Math.round(p.x*100)/100)+', '+(Math.round(y*100)/100)+')'); });
      tangentLine(P,ctx,x,fx,slope,'#ffb27a');
      P.dot(x,fx,'#fff');
      ctx.fillStyle='#ffb27a'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText("f '("+x+") = "+slope.toFixed(2), P.X(-2.4), P.Y(3.5));
      var st2 = Math.abs(slope)<0.01?"f '=0 → 수평접선" : slope>0?"f '>0 → 증가 ↗" : "f '<0 → 감소 ↘";
      var fsl = fnI===0? 3*x*x-3 : 3*x*x;
      ctx.fillStyle='#cfcdc6';
      ctx.textAlign='left'; ctx.fillText('f = '+names[fnI]+':  항마다 멱법칙 → f\' = '+(fnI===0?'3x² − 3':'3x²')+' = '+fsl.toFixed(2)+' (측정 '+slope.toFixed(2)+')', E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText((fnI===1?'f\'(0)=0 이어도 양쪽이 모두 증가라 극값이 아닙니다':'기울기가 + → − 인 곳 극대, − → + 인 곳 극소'), E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.tapHint(E.W/2, P.geom().bot+40, '탭 = 함수 바꾸기 (x³−3x ↔ x³)', false);
      E.big("f(x)="+names[fnI]+",  f '("+x+") = "+slope.toFixed(2), st2+'  · 기울기 부호가 곧 증가·감소!'); }
  },

  // ══════════ 17 접선의 방정식 ══════════
  { id:'ch17_06',
    enter:function(E){ this.s={a:1}; E.Plot.range(-3,3,-2,8).lab('x','y');
      E.controls('<div class="ctrl"><label>접점 a</label><input type="range" id="ta" min="-2.5" max="2.5" step="0.5" value="1"><output id="tao">1</output></div>');
      var self=this; E.bind('#ta','input',function(e){ self.s.a=+e.target.value; document.getElementById('tao').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, a=this.s.a, ctx=E.ctx, fa=a*a, slope=Math.round(ndf(function(x){return x*x;},a)*1e6)/1e6; P.axes();
      P.curve(function(x){return x*x;}, '#7ab8ff');
      tangentLine(P,ctx,a,fa,slope,'#ffb27a');
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x)=x²', P.X(2.2), P.Y(5.5));
      // 접점이 x축 가까이(fa 작음)면 기본 오프셋이 축눈금 행과 겹치므로 더 아래로
      ctx.fillStyle='#ffb27a'; ctx.fillText("기울기 f '(a) = "+slope, P.X(a)+10, P.Y(fa)+(fa<1?38:22));
      ctx.globalAlpha=E.blink(); P.dot(a,fa,'#ffb27a','('+a+', '+fa+')'); ctx.globalAlpha=1;
      var b=-a*a;
      // 계수 1/−1/0·상수항 0 표기 정리: 1x→x, −1x→−x, 0x→항 생략, + 0→생략, + (음수)→− 양수
      var xt=(slope===0?'':slope===1?'x':slope===-1?'−x':(slope<0?'−'+(-slope):''+slope)+'x');
      var ct=(b===0?'':(xt===''?(b<0?'−'+(-b):''+b):(b>0?' + '+b:' − '+(-b))));
      var rhs=(xt+ct)||'0';
      // 점-기울기 꼴에 접점·기울기를 넣는 과정
      var xa=(a<0?'x + '+(-a):a===0?'x':'x − '+a), sl=(slope<0?'('+slope+')':''+slope);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.textAlign='left'; ctx.fillText('y − f(a) = f\'(a)(x − a)  →  y − '+fa+' = '+sl+'('+xa+')  →  y = '+rhs, E.W*0.05, E.H*0.92);
      E.big('접선: y = '+rhs, '접점 ('+a+', '+fa+')에서 기울기 f\'(a)='+slope+' → y−'+fa+' = '+slope+'(x−'+a+')'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
