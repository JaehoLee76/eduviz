/* 미적분학 11장 — 수열과 급수 (Stewart Ch.11)
   11.1 수열의 극한 · 11.2 기하급수 · 11.3 수렴 판정(p-급수) · 11.4 테일러급수 eˣ · 11.5 테일러 sin
   동작만. 텍스트=content/calc11.json. 보라 테마. 골든룰=부분합·근사 전부 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  function fact(n){ var f=1; for(var i=2;i<=n;i++) f*=i; return f; }

  var scenes = [

  // 11.1 수열의 극한  aₙ=(1+1/n)ⁿ → e
  { id:'calc11_01',
    enter:function(E){ this.s={n:5}; E.Plot.range(0,100,1.5,3).lab('n','aₙ');
      E.controls('<div class="ctrl"><label>항 번호 n</label><input type="range" id="sn" min="1" max="100" step="1" value="5"><output id="sno">5</output></div>');
      var self=this; E.bind('#sn','input',function(e){ self.s.n=+e.target.value; document.getElementById('sno').textContent=e.target.value; E.blip(380+self.s.n*3,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, N=s.n;
      P.axes();
      (function(){ var g=P.geom(); ctx.fillStyle=E.COL.txt; ctx.font='11px sans-serif'; ctx.textAlign='center'; for(var t=10;t<=100;t+=10) ctx.fillText(''+t,P.X(t),g.bot+14); })();   // y 범위가 0 위라 기본 눈금이 화면 밖이므로 그래프 아래에 직접 적는다
      // 극한선 e
      ctx.strokeStyle='rgba(126,224,176,0.55)'; ctx.lineWidth=1.4; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(Math.E)); ctx.lineTo(P.X(100),P.Y(Math.E)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('극한 e ≈ 2.718', P.X(70), P.Y(Math.E)-6);
      var aN=1;
      for(var n=1;n<=100;n++){ var a=Math.pow(1+1/n,n); ctx.fillStyle=(n<=N)?VIO:'rgba(185,156,255,0.25)'; ctx.beginPath(); ctx.arc(P.X(n),P.Y(a),(n===N?5:2.5),0,7); ctx.fill(); if(n===N)aN=a; }
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('항 aₙ = (1+1/n)ⁿ', P.X(4), P.Y(1.72));
      ctx.fillStyle=GLD; ctx.textAlign=N>60?'right':'left'; ctx.fillText('n = '+N+' :  aₙ = '+aN.toFixed(4), P.X(N)+(N>60?-10:10), P.Y(aN)+(N>60?20:-8)); ctx.textAlign='left';
      E.big('a₍'+N+'₎ = (1 + 1/'+N+')^'+N+' = '+aN.toFixed(4), 'n이 커질수록 점들이 극한 e에 다가갑니다 — e 와의 차 '+(Math.E-aN).toFixed(4)+' (수열의 극한)'); }
  },

  // 11.2 기하급수  a + ar + ar² + … = a/(1−r)  (|r|<1)
  { id:'calc11_02',
    enter:function(E){ this.s={r:0.6,n:12,a:1}; E.Plot.range(-0.5,13,-0.2,3.2).lab('k','Sₙ');
      E.controls('<div class="ctrl"><label>공비 r</label><input type="range" id="gr" min="-1.2" max="1.2" step="0.05" value="0.6"><output id="gro">0.60</output></div>'
        +'<div class="ctrl"><label>더하는 항 수 n</label><input type="range" id="gn" min="5" max="60" step="1" value="12"><output id="gno">12</output></div>'
        +'<div class="ctrl"><label>첫 항 a</label><input type="range" id="ga" min="0.2" max="2" step="0.1" value="1"><output id="gao">1.0</output></div>');
      var self=this; E.bind('#gr','input',function(e){ self.s.r=+e.target.value; document.getElementById('gro').textContent=(+e.target.value).toFixed(2); E.blip(420,0.07); });
      E.bind('#gn','input',function(e){ self.s.n=+e.target.value; document.getElementById('gno').textContent=e.target.value; E.blip(380,0.05); });
      E.bind('#ga','input',function(e){ self.s.a=+e.target.value; document.getElementById('gao').textContent=(+e.target.value).toFixed(1); E.blip(400,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, r=s.r, n=s.n, a=s.a;
      var conv=Math.abs(r)<0.9999, lim=a/(1-r);
      // 부분합 S_k = a + ar + … + ar^k (k=0..n)
      var S=[], sum=0, mx=0, mn=0; for(var k=0;k<=n;k++){ sum+=a*Math.pow(r,k); S.push(sum); if(sum>mx)mx=sum; if(sum<mn)mn=sum; }
      if(conv){ if(lim>mx)mx=lim; if(lim<mn)mn=lim; }
      var top=Math.min(45,Math.max(1,mx*1.15)), bot=Math.min(0,mn*1.15)-0.05*top;
      P.range(-0.5,n+1.5,bot,top).lab('k','Sₙ');
      P.axes();
      var out=-1; ctx.strokeStyle=VIO; ctx.lineWidth=2; ctx.beginPath(); var pen=false;
      for(var j=0;j<=n;j++){ var yy=S[j]; if(yy>top||yy<bot){ if(out<0)out=j; pen=false; continue; }
        if(!pen){ ctx.moveTo(P.X(j),P.Y(yy)); pen=true; } else { ctx.lineTo(P.X(j),P.Y(yy)); }
        if(n<=30) P.dot(j,yy,'rgba(185,156,255,0.7)'); } ctx.stroke();
      if(conv){ ctx.strokeStyle='rgba(126,224,176,0.55)'; ctx.lineWidth=1.4; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(-0.5),P.Y(lim)); ctx.lineTo(P.X(n+1.5),P.Y(lim)); ctx.stroke(); ctx.setLineDash([]); }
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('첫 '+(n+1)+'개 항의 합 = '+S[n].toFixed(3), P.X(n*0.3), P.Y(Math.min(top*0.9,Math.max(top*0.08,S[n])))-8);
      if(conv){ ctx.fillStyle=GRN; ctx.fillText('극한 a/(1−r) = '+lim.toFixed(3), P.X(0), P.Y(lim)+(lim<top*0.9?-6:14)); }
      else if(out>=0){ ctx.fillStyle=RED; ctx.fillText('k = '+out+' 부터 그래프 위로 벗어남', P.X(n*0.3), P.Y(top*0.9)); }
      E.big(conv?(a.toFixed(1)+' + '+a.toFixed(1)+'·r + '+a.toFixed(1)+'·r² + … = a/(1−r) = '+lim.toFixed(3)):'|r| ≥ 1  →  발산', conv?'|r|<1 이면 항을 늘릴수록 합이 a/(1−r) 로 다가갑니다 (지금 '+(n+1)+'개 항에서 차 '+Math.abs(lim-S[n]).toFixed(4)+')':'|r| ≥ 1 이면 항이 줄지 않아 합이 한 값으로 모이지 않습니다 (r=1 이면 한없이 커지고, r=−1 이면 a, 0 을 오갑니다)'); }
  },

  // 11.3 수렴 판정 — p급수  Σ1/nᵖ, p>1 수렴·p≤1 발산
  { id:'calc11_03',
    enter:function(E){ this.s={p:2,N:60}; E.Plot.range(0,60,0,6).lab('n','Sₙ');
      E.controls('<div class="ctrl"><label>지수 p</label><input type="range" id="pp" min="0.5" max="2.5" step="0.1" value="2"><output id="ppo">2.0</output></div>'
        +'<div class="ctrl"><label>더하는 항 수 N</label><input type="range" id="pN" min="5" max="1000" step="5" value="60"><output id="pNo">60</output></div>');
      var self=this; E.bind('#pp','input',function(e){ self.s.p=+e.target.value; document.getElementById('ppo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.07); });
      E.bind('#pN','input',function(e){ self.s.N=+e.target.value; document.getElementById('pNo').textContent=e.target.value; E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, p=s.p, N=s.N, one=Math.abs(p-1)<1e-9;
      var conv=p>1;
      // ∫₁^{x} t^(−p) dt  (적분 판정: 부분합은 항상 ∫₁^{N+1} 보다 큼)
      function I(x){ return one?Math.log(x):(Math.pow(x,1-p)-1)/(1-p); }
      var S=[0], sum=0; for(var n=1;n<=N;n++){ sum+=1/Math.pow(n,p); S.push(sum); }
      var lowT = conv? sum+Math.pow(N+1,1-p)/(p-1) : 0, upT = conv? sum+Math.pow(N,1-p)/(p-1) : 0;   // 꼬리 ∫_{N+1}^∞ ≤ 꼬리 ≤ ∫_N^∞
      var top=Math.max(1, 1.15*Math.max(sum, conv?upT:I(N+1)));
      P.range(0,N,0,top).lab('n','Sₙ');
      P.axes();
      if(!conv){ ctx.strokeStyle='rgba(240,136,138,0.8)'; ctx.lineWidth=1.6; ctx.setLineDash([5,4]); ctx.beginPath(); for(var m=1;m<=N;m++){ if(m===1)ctx.moveTo(P.X(m),P.Y(I(m+1))); else ctx.lineTo(P.X(m),P.Y(I(m+1))); } ctx.stroke(); ctx.setLineDash([]); }
      ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath();
      for(var k=1;k<=N;k++){ if(k===1)ctx.moveTo(P.X(k),P.Y(S[k])); else ctx.lineTo(P.X(k),P.Y(S[k])); } ctx.stroke();
      if(conv){ ctx.strokeStyle='rgba(126,224,176,0.7)'; ctx.lineWidth=1.3; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(lowT)); ctx.lineTo(P.X(N),P.Y(lowT)); ctx.moveTo(P.X(0),P.Y(upT)); ctx.lineTo(P.X(N),P.Y(upT)); ctx.stroke(); ctx.setLineDash([]); }
      ctx.font='12px sans-serif'; ctx.textAlign='right';
      ctx.fillStyle=VIO; ctx.fillText('부분합 S('+N+') = '+sum.toFixed(3), P.X(N)-6, P.Y(sum)+(conv?18:-8));
      if(conv){ ctx.fillStyle=GRN; ctx.fillText('합 Σ 의 범위: '+lowT.toFixed(3)+' ~ '+upT.toFixed(3), P.X(N)-6, P.Y(upT)-8); }
      else { ctx.fillStyle=RED; ctx.fillText('S(N) ≥ ∫₁^(N+1) x^(−p) dx = '+I(N+1).toFixed(3)+' (붉은 점선)', P.X(N)-6, P.Y(I(N+1))+16); }
      ctx.textAlign='left';
      E.big('Σ 1/nᵖ  (p='+p.toFixed(1)+')  →  '+(conv?'수렴':'발산 ∞'),
        conv?'p>1: 부분합 S('+N+') = '+sum.toFixed(3)+' 에 남은 꼬리(8.4의 적분으로 위·아래를 잰 값)까지 더하면 합은 '+lowT.toFixed(3)+' ~ '+upT.toFixed(3)+' 사이에 있습니다':'p≤1: 부분합이 붉은 점선 이상으로 끝없이 커집니다 (N='+N+' 에서 '+sum.toFixed(3)+', N을 키우면 계속 오름)'); }
  },

  // 11.4 테일러 급수  eˣ ≈ Σ xᵏ/k!
  { id:'calc11_04',
    enter:function(E){ this.s={d:1,x0:1}; E.Plot.range(-3.5,3,-1,8).lab('x','y');
      E.controls('<div class="ctrl"><label>차수 d</label><input type="range" id="td" min="0" max="8" step="1" value="1"><output id="tdo">1</output></div>'
        +'<div class="ctrl"><label>오차를 볼 x</label><input type="range" id="tx" min="-3" max="3" step="0.1" value="1"><output id="txo">1.0</output></div>');
      var self=this; E.bind('#td','input',function(e){ self.s.d=+e.target.value; document.getElementById('tdo').textContent=e.target.value; E.blip(380+self.s.d*30,0.07); });
      E.bind('#tx','input',function(e){ self.s.x0=+e.target.value; document.getElementById('txo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, d=s.d, x0=s.x0;
      P.axes(); P.curve(function(x){return Math.exp(x);}, VIO);
      function Td(x){ var sum=0; for(var k=0;k<=d;k++) sum+=Math.pow(x,k)/fact(k); return sum; }
      P.curve(Td, GLD);  // 테일러 다항식
      var tv=Td(x0), ev=Math.exp(x0);
      P.dot(x0,ev,VIO); P.dot(x0,Math.max(-0.9,Math.min(7.9,tv)),GLD);
      var terms='1'; for(var k=1;k<=d;k++) terms+=' + x'+(k===1?'':'^'+k)+(k>1?'/'+k+'!':'');
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('eˣ (참값)', P.X(1.7), P.Y(Math.min(7.4,Math.exp(1.7)))-6);
      ctx.fillStyle=GLD; ctx.fillText(d+'차 테일러 Tₙ(x)', P.X(-3.4), P.Y(7.4));
      E.big('eˣ ≈ '+terms, 'x = '+x0.toFixed(1)+' 에서 eˣ = '+ev.toFixed(5)+', '+d+'차 다항식 = '+tv.toFixed(5)+', 오차 '+Math.abs(ev-tv).toExponential(2)+' — 차수를 올릴수록 금색이 보라를 더 넓게 끌어안습니다'); }
  },

  // 11.5 테일러 급수  sin x ≈ x − x³/3! + x⁵/5! − …
  { id:'calc11_05',
    enter:function(E){ this.s={m:1,x0:2}; E.Plot.range(-7,7,-2.2,2.2).lab('x','y');
      E.controls('<div class="ctrl"><label>항 수 m</label><input type="range" id="tm" min="1" max="7" step="1" value="1"><output id="tmo">1</output></div>'
        +'<div class="ctrl"><label>오차를 볼 x</label><input type="range" id="tx5" min="-7" max="7" step="0.1" value="2"><output id="tx5o">2.0</output></div>');
      var self=this; E.bind('#tm','input',function(e){ self.s.m=+e.target.value; document.getElementById('tmo').textContent=e.target.value; E.blip(380+self.s.m*30,0.07); });
      E.bind('#tx5','input',function(e){ self.s.x0=+e.target.value; document.getElementById('tx5o').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, m=s.m, x0=s.x0;
      P.axes(); P.curve(function(x){return Math.sin(x);}, VIO);
      function Tm(x){ var sum=0; for(var j=0;j<m;j++){ var k=2*j+1; sum += (j%2?-1:1)*Math.pow(x,k)/fact(k); } return sum; }
      P.curve(Tm, GLD);
      var deg=2*m-1, tv=Tm(x0), sv=Math.sin(x0);
      P.dot(x0,sv,VIO); P.dot(x0,Math.max(-2.1,Math.min(2.1,tv)),GLD);
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('sin x (참값)', P.X(0.4), P.Y(Math.sin(2.0))+18);
      ctx.fillStyle=GLD; ctx.fillText(deg+'차 테일러 Tₘ(x)', P.X(-6.6), P.Y(Math.max(-2.0,Math.min(2.0,Tm(-6.6))))+(Tm(-6.6)>0?-8:18));
      E.big('sin x ≈ '+deg+'차 테일러 다항식  ('+m+'항)', 'x = '+x0.toFixed(1)+' 에서 sin x = '+sv.toFixed(5)+', '+deg+'차 다항식 = '+tv.toFixed(5)+', 오차 '+Math.abs(sv-tv).toExponential(2)+' — 원점에서 멀수록 같은 항 수로도 오차가 커집니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
