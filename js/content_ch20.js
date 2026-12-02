/* 제20장 적분의 응용 — 넓이·부피·길이·미분방정식
   동작(behavior)만. 텍스트는 content/ch20.json */
(function(){
  var TAU=Math.PI*2;
  // 두 점을 ±0.0001 로 가깝게 잡아 기울기를 측정(중심차분)
  function ndf(f,x){ var d=1e-4; return (f(x+d)-f(x-d))/(2*d); }

  var scenes=[

  // ══════════ 20.1 두 곡선 사이 넓이 ══════════
  { id:'ch20_01',
    // mode 0: y=2x (위) 와 y=x² (아래) / mode 1: 위·아래가 바뀌는 y=x 와 y=x³ — 탭으로 전환
    enter:function(E){ this.s={mode:0}; E.Plot.range(-0.5,3,-0.5,5).lab('x','y'); E.setOn([]); },
    tap:function(E){ var s=this.s; s.mode=1-s.mode; if(s.mode===0) E.Plot.range(-0.5,3,-0.5,5).lab('x','y'); else E.Plot.range(-1.4,1.4,-1.6,1.6).lab('x','y'); E.blip(480,0.1); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, mode=this.s.mode; P.axes();
      var p,q,pn,qn,x0,x1;
      if(mode===0){ p=function(x){return 2*x;}; q=function(x){return x*x;}; pn='y=2x'; qn='y=x²'; x0=-0.5; x1=3; }
      else { p=function(x){return x;}; q=function(x){return x*x*x;}; pn='y=x'; qn='y=x³'; x0=-1.4; x1=1.4; }
      function d(x){ return p(x)-q(x); }
      // 교점: p(x)=q(x) — 차이의 부호가 바뀌는 곳을 훑어 이분법으로 찾음
      var roots=[], st=0.005, prev=d(x0);
      for(var i=1;i<=Math.round((x1-x0)/st);i++){ var xn=x0+i*st, dn=d(xn);
        if(dn===0){ roots.push(Math.round(xn*1e6)/1e6); }
        else if(prev!==0 && prev*dn<0){ var lo=xn-st, hi=xn; for(var k=0;k<40;k++){ var md=(lo+hi)/2; if(d(lo)*d(md)<=0) hi=md; else lo=md; } roots.push(Math.round((lo+hi)/2*1e6)/1e6); }
        prev=dn; }
      var rr=roots.filter(function(v,ix){ return ix===0 || Math.abs(v-roots[ix-1])>0.01; });
      var total=0, signed=0, NS=2000;
      for(var j=0;j+1<rr.length;j++){ var A=rr[j], B=rr[j+1], mid=(A+B)/2, pTop=d(mid)>0;
        var top=pTop?p:q, bot=pTop?q:p;
        ctx.fillStyle=pTop?'rgba(255,178,122,0.28)':'rgba(143,227,181,0.28)'; ctx.beginPath();
        for(var u=0;u<=60;u++){ var t=A+(B-A)*u/60; var pxp=P.X(t), pyp=P.Y(top(t)); if(u===0)ctx.moveTo(pxp,pyp); else ctx.lineTo(pxp,pyp); }
        for(var w=60;w>=0;w--){ var t2=A+(B-A)*w/60; ctx.lineTo(P.X(t2),P.Y(bot(t2))); } ctx.closePath(); ctx.fill();
        var seg=0, segS=0; for(var s2=0;s2<NS;s2++){ var tt=A+(B-A)*(s2+0.5)/NS; seg+=Math.abs(d(tt))*((B-A)/NS); segS+=d(tt)*((B-A)/NS); }
        total+=seg; signed+=segS; }
      P.curve(p,'#8fe3b5'); P.curve(q,'#7ab8ff');
      rr.forEach(function(r){ P.dot(r,p(r),'#ffb27a'); });
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle='#8fe3b5'; ctx.fillText(pn+(mode===0?' (위)':''), P.X(mode===0?2.1:0.75), P.Y(p(mode===0?2.1:0.75))-8);
      ctx.fillStyle='#7ab8ff'; ctx.fillText(qn+(mode===0?' (아래)':''), P.X(mode===0?2.1:-1.3), P.Y(q(mode===0?2.1:-1.3))+(mode===0?18:-8));
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      if(mode===0){
        var ap=0, aq=0; for(var m=0;m<NS;m++){ var tx=rr[0]+(rr[1]-rr[0])*(m+0.5)/NS; ap+=p(tx)*((rr[1]-rr[0])/NS); aq+=q(tx)*((rr[1]-rr[0])/NS); }
        ctx.textAlign='left'; ctx.fillText('교점: 2x = x² → x(2 − x) = 0 → x = '+rr.join(', '), E.W*0.03, E.H*0.93);
        ctx.textAlign='right'; ctx.fillText('위 곡선 아래 '+ap.toFixed(3)+' − 아래 곡선 아래 '+aq.toFixed(3)+' = '+(ap-aq).toFixed(3), E.W*0.97, E.H*0.93); ctx.textAlign='left';
        E.big('∫₀² (2x − x²) dx ≈ '+total.toFixed(3)+'  (= 4/3)', '두 곡선 사이 넓이 = ∫(위 − 아래). 교점 사이를 적분합니다'); }
      else {
        ctx.textAlign='left'; ctx.fillText('교점 x = '+rr.join(', ')+' — 가운데에서 위·아래가 바뀝니다', E.W*0.03, E.H*0.93);
        ctx.textAlign='right'; ctx.fillText('한 번에 (x − x³) 적분 '+(Math.abs(signed)<1e-6?0:signed).toFixed(3)+' (상쇄), 구간별 (위−아래) 합 = '+total.toFixed(3), E.W*0.97, E.H*0.93); ctx.textAlign='left';
        E.big('위·아래가 바뀌면 구간을 나눠 더한 넓이 = '+total.toFixed(3), '교점마다 구간을 나누고 각 구간에서 (위 − 아래)를 적분합니다'); }
      E.tapHint(E.W/2, P.geom().bot+40, '▶ 위·아래가 바뀌는 경우 보기', false); }
  },

  // ══════════ 20.2 회전체의 부피 (원판법) ══════════
  { id:'ch20_02',
    enter:function(E){ this.s={n:6}; E.Plot.range(-0.3,3.3,-2.5,2.5).lab('x','y');
      E.controls('<div class="ctrl"><label>원판 개수 n</label><input type="range" id="dn" min="1" max="30" step="1" value="6"><output id="dno">6</output></div>');
      var self=this; E.bind('#dn','input',function(e){ self.s.n=+e.target.value; document.getElementById('dno').textContent=e.target.value; E.blip(420+self.s.n*6,0.06); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, n=this.s.n; P.axes();
      function f(x){return 0.7*Math.sqrt(x+0.05)+0.3;}
      // 위·아래 윤곽
      P.curve(f,'#7ab8ff'); P.curve(function(x){return -f(x);},'#7ab8ff');
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('반지름 r=f(x)', P.X(2.2), P.Y(f(2.2))-6);
      // 두께 Δx=3/n 인 원판 n개 (각 구간 한가운데에서 반지름을 잼)
      var bb=3, dx=bb/n, Vn=0;
      for(var k=0;k<n;k++){ var x=(k+0.5)*dx, r=f(x); Vn+=Math.PI*r*r*dx;
        ctx.strokeStyle='rgba(143,227,181,0.7)'; ctx.lineWidth=1.5; ctx.beginPath();
        ctx.ellipse(P.X(x),P.Y(0), Math.max(2,(P.X(x+dx/2)-P.X(x))), Math.abs(P.Y(r)-P.Y(0)),0,0,TAU); ctx.stroke();
        ctx.fillStyle='rgba(143,227,181,0.10)'; ctx.fill(); }
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('← x축 둘레로 회전 →', E.W/2, P.Y(-2.1));
      var V=0,NV=2000; for(var s=0;s<NV;s++){ var xv=bb*(s+0.5)/NV; V+=Math.PI*f(xv)*f(xv)*(bb/NV); }   // V=π∫f² 를 2000개 원판으로
      ctx.fillStyle='#8fe3b5'; ctx.textAlign='left';
      ctx.textAlign='left'; ctx.fillText('f(x) = 0.7√(x+0.05) + 0.3,  원판 하나 = πr²·Δx (Δx = 3/n = '+dx.toFixed(3)+')', E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText('원판 '+n+'개의 합 = '+Vn.toFixed(3)+'  (n=2000 이면 '+V.toFixed(3)+')', E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('V = π ∫₀³ [f(x)]² dx ≈ '+Vn.toFixed(2)+'  (원판 '+n+'개)', '회전체 부피 = 얇은 원판(반지름 f(x))을 쌓기. 각 원판 넓이 πf² 를 적분'); }
  },

  // ══════════ 20.3 곡선의 길이 ══════════
  { id:'ch20_03',
    enter:function(E){ this.s={n:4}; E.Plot.range(-0.3,3.3,-0.5,5).lab('x','y');
      E.controls('<div class="ctrl"><label>선분 개수 n</label><input type="range" id="nn" min="1" max="20" step="1" value="4"><output id="nno">4</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(440,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, n=this.s.n, ctx=E.ctx, a=0, b=3, dx=(b-a)/n; P.axes();
      function f(x){return 0.5*x*x;}
      P.curve(f,'rgba(122,184,255,0.4)');
      ctx.fillStyle='rgba(122,184,255,0.8)'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x)=0.5x²', P.X(2.5), P.Y(3.6));
      // 꺾은선 근사
      var len=0; ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2.5; ctx.beginPath();
      for(var i=0;i<=n;i++){ var x=a+i*dx, y=f(x); if(i===0)ctx.moveTo(P.X(x),P.Y(y)); else { ctx.lineTo(P.X(x),P.Y(y)); var px=a+(i-1)*dx; len+=Math.sqrt(dx*dx+(f(x)-f(px))*(f(x)-f(px))); } }
      ctx.stroke();
      for(var k=0;k<=n;k++){ var xx=a+k*dx; P.dot(xx,f(xx),'#ffb27a'); }
      // 비교: 식 ∫√(1+f'(x)²)dx 를 아주 가는 조각(4000개)으로 계산한 값
      var NS=4000, L=0, ds=(b-a)/NS; for(var m=0;m<NS;m++){ var xm=a+(m+0.5)*ds, fp=ndf(f,xm); L+=Math.sqrt(1+fp*fp)*ds; }
      ctx.fillStyle='#ffb27a'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('꺾은선 길이 Σ√(Δx²+Δy²) ≈ '+len.toFixed(3), P.X(0.3), P.Y(4.7));
      ctx.fillStyle='#cfcdc6';
      ctx.textAlign='left'; ctx.fillText('√(Δx²+Δy²) = √(1+(Δy/Δx)²)·Δx,  Δy/Δx → f\'(x)', E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText('식 ∫₀³ √(1+f\'²) dx = '+L.toFixed(4)+' 에 다가갑니다', E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('길이 ≈ '+len.toFixed(3)+'  (선분 '+n+'개, 식으로 구한 값 '+L.toFixed(3)+')', '곡선 길이 = 미소 빗변 √(Δx²+Δy²)의 합 → ∫√(1+(f\')²)dx (피타고라스!)'); }
  },

  // ══════════ 20.4 미분방정식 ══════════
  { id:'ch20_04',
    enter:function(E){ this.s={k:0.5,y0:1}; E.Plot.range(-3,3,-0.5,7).lab('x','y');
      E.controls('<div class="ctrl"><label>비율 k</label><input type="range" id="kk" min="-1" max="1" step="0.25" value="0.5"><output id="kko">0.5</output></div>'+
                 '<div class="ctrl"><label>시작값 y(0)</label><input type="range" id="yy" min="0.5" max="2" step="0.5" value="1"><output id="yyo">1</output></div>');
      var self=this; E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=(+e.target.value); E.blip(440,0.1); });
      E.bind('#yy','input',function(e){ self.s.y0=+e.target.value; document.getElementById('yyo').textContent=(+e.target.value); E.blip(500,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, k=this.s.k, y0=this.s.y0, ctx=E.ctx; P.axes();
      function y(x){ return y0*Math.exp(k*x); }
      P.curve(y, '#7ab8ff');
      P.dot(0,y0,'#ffb27a','(0, '+y0+')');
      var note = k>0?'k>0 → 지수 성장 (인구·복리·전염)' : k<0?'k<0 → 지수 감쇠 (방사성붕괴·냉각)' : 'k=0 → 변화 없음 (상수)';
      // 계수 k 표기: 1→y/x, −1→−y/−x, 0→상수해(y'=0), 그 외 ky/e^(kx)
      var kS=(k<0?'−'+(-k):''+k);   // 음수는 − 글리프
      var ky=(k===1?'y':k===-1?'−y':k===0?'0':kS+'y');
      var ex=(k===1?'eˣ':k===-1?'e⁻ˣ':k===0?'1':'e^('+kS+'x)'), exy=(y0===1?ex:y0+'·'+ex);
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = '+exy, P.X(k>=0?-2.8:1.2), P.Y(Math.min(6, Math.max(0.6, y(k>=0?-2.8:1.2)+0.6))));
      // 곡선 위 한 점(x=1)에서 측정한 기울기가 정말 k·y 인지
      var xm=1, ym=y(xm), sl=ndf(y,xm);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.textAlign='left'; ctx.fillText('x=1 에서 y = '+ym.toFixed(3)+',  측정한 y\' = '+sl.toFixed(3)+',  k·y = '+(k*ym).toFixed(3), E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText('y\' = ky 성립 (e^(kx) 의 미분은 연쇄법칙, #100.1)', E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big("y' = "+ky+"  →  y = "+exy, '미분방정식 — 변화율이 자기 크기에 비례! 해는 지수함수. '+note); }
  },

  // ══════════ 20 물리 응용: 속도 → 거리 ══════════
  { id:'ch20_05',
    enter:function(E){ this.s={t:3,s:0}; E.Plot.range(0,5,-3.2,5.2).lab('t','v');
      E.controls('<div class="ctrl"><label>시간 t</label><input type="range" id="tt" min="1" max="5" step="0.5" value="3"><output id="tto">3</output></div>'+
                 '<div class="ctrl"><label>속도 v(t) = t − s 의 s</label><input type="range" id="ss" min="0" max="3" step="0.5" value="0"><output id="sso">0</output></div>');
      var self=this; E.bind('#tt','input',function(e){ self.s.t=+e.target.value; document.getElementById('tto').textContent=(+e.target.value); E.blip(440,0.1); });
      E.bind('#ss','input',function(e){ self.s.s=+e.target.value; document.getElementById('sso').textContent=(+e.target.value); E.blip(500,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, t=this.s.t, sh=this.s.s, ctx=E.ctx; P.axes();
      function v(x){return x-sh;}  // v(t)=t−s
      var y0=P.Y(0), NS=1200, dt=t/NS, disp=0, dist=0, N=60;
      for(var q=0;q<NS;q++){ var tm=(q+0.5)*dt; disp+=v(tm)*dt; dist+=Math.abs(v(tm))*dt; }
      // 부호 있는 넓이 색칠 (위 +, 아래 −)
      for(var i=0;i<N;i++){ var a0=t*i/N, a1=t*(i+1)/N, vm=v((a0+a1)/2);
        ctx.fillStyle = vm>=0?'rgba(143,227,181,0.28)':'rgba(226,75,74,0.30)';
        ctx.beginPath(); ctx.moveTo(P.X(a0),y0); ctx.lineTo(P.X(a0),P.Y(v(a0))); ctx.lineTo(P.X(a1),P.Y(v(a1))); ctx.lineTo(P.X(a1),y0); ctx.closePath(); ctx.fill(); }
      P.curve(v,'#7ab8ff');
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('속도 v(t)='+(sh===0?'t':'t − '+sh), P.X(3.4), P.Y(v(3.4))-8);
      ctx.fillStyle='#cfcdc6';
      ctx.textAlign='left'; ctx.fillText('부호 있는 넓이 = 위치의 변화(변위) '+disp.toFixed(2)+'  (처음 위치 0)', E.W*0.03, E.H*0.93);
      ctx.textAlign='right'; ctx.fillText('넓이를 모두 양수로 더한 실제 거리 '+dist.toFixed(2)+(sh>0?'  (v<0 인 동안은 되돌아감)':''), E.W*0.97, E.H*0.93); ctx.textAlign='left';
      E.big('변위 = ∫₀^'+t+' v dt = '+disp.toFixed(2)+(sh>0?'   (움직인 거리 '+dist.toFixed(2)+')':''), '속도 그래프 아래 넓이 = 이동 거리! (거리→미분→속도→적분→거리, 17·19장 한 바퀴)'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
