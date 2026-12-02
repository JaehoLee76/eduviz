/* 미적분학 5장 — 미분의 응용 (Stewart Ch.4)
   5.1 극값과 임계점 · 5.2 평균값 정리 · 5.3 최적화 · 5.4 뉴턴 방법 · 5.5 관련 변화율
   동작만. 텍스트=content/calc5.json. 보라 테마. 골든룰=전부 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3';
  function ndf(f,x){ return (f(x+1e-4)-f(x-1e-4))/2e-4; }
  // 접선을 플롯 상자 안에서만 그리도록 양쪽 길이를 잘라 준다(half = 최대 반길이, x 단위)
  function tline(P,x,y,m,half){ function lim(sg){ var d=Math.min(half, sg>0?P.xmax-x:x-P.xmin), dy=m*sg;
      if(dy>1e-9) d=Math.min(d,(P.ymax-y)/dy); else if(dy<-1e-9) d=Math.min(d,(P.ymin-y)/dy); return Math.max(d,0); }
    var dl=lim(-1), dr=lim(1); return [P.X(x-dl),P.Y(y-m*dl),P.X(x+dr),P.Y(y+m*dr)]; }

  var scenes = [

  // 5.1 극값 — f′=0 인 곳  f(x)=x³−3x (극대 x=−1, 극소 x=1)
  { id:'calc5_01',
    enter:function(E){ this.s={a:-1.8}; E.Plot.range(-2.5,2.5,-5,5).lab('x','y');
      E.controls('<div class="ctrl"><label>점 a</label><input type="range" id="ea" min="-2.2" max="2.2" step="0.05" value="-1.8"><output id="eao">-1.80</output></div>');
      var self=this; E.bind('#ea','input',function(e){ self.s.a=+e.target.value; document.getElementById('eao').textContent=(+e.target.value).toFixed(2); E.blip(440,0.07); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, a=s.a;
      function f(x){return x*x*x-3*x;}
      P.axes(); P.curve(f, VIO);
      var fa=f(a), m=ndf(f,a), flat=Math.abs(m)<0.06;
      ctx.strokeStyle=flat?GRN:GLD; ctx.lineWidth=2; ctx.beginPath();
      var tl=tline(P,a,fa,m,1); ctx.moveTo(tl[0],tl[1]); ctx.lineTo(tl[2],tl[3]); ctx.stroke();
      ctx.fillStyle=flat?GRN:GLD; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText("f '(a) ≈ "+m.toFixed(2), P.X(a)+10, P.Y(fa)-10);
      P.dot(a,fa,flat?GRN:VIO);
      // 임계점 표시
      P.dot(-1,f(-1),'rgba(126,224,176,0.5)','극댓값 = '+f(-1).toFixed(2)); P.dot(1,f(1),'rgba(126,224,176,0.5)',null); ctx.fillStyle='rgba(126,224,176,0.85)'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText('극솟값 = '+f(1).toFixed(2), P.X(1), P.Y(f(1))+24);
      // 슬라이더가 도는 구간 [−2.2, 2.2] 의 최대·최소: 임계점과 끝점을 모두 견준다
      var LO=-2.2, HI=2.2, cand=[[LO,f(LO)],[-1,f(-1)],[1,f(1)],[HI,f(HI)]], mx=cand[0], mn=cand[0];
      for(var q=1;q<cand.length;q++){ if(cand[q][1]>mx[1]) mx=cand[q]; if(cand[q][1]<mn[1]) mn=cand[q]; }
      P.dot(LO,f(LO),'rgba(240,136,138,0.55)',null); P.dot(HI,f(HI),'rgba(240,136,138,0.55)',null);
      ctx.fillStyle='rgba(240,136,138,0.9)'; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('끝점 '+f(LO).toFixed(2), P.X(LO)+8, P.Y(f(LO))+18); ctx.textAlign='right'; ctx.fillText('끝점 '+f(HI).toFixed(2), P.X(HI)-8, P.Y(f(HI))-12);
      var g51=P.geom(); ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('구간 ['+LO+', '+HI+'] 최댓값 = '+mx[1].toFixed(3)+' (x='+mx[0]+') · 최솟값 = '+mn[1].toFixed(3)+' (x='+mn[0]+')', g51.left+8, g51.top+16);
      E.big("f '("+a.toFixed(2)+") = "+m.toFixed(2)+(flat?'  ← 극점!':''),
        flat?(a<0?'기울기 0 = 극대(언덕 꼭대기)':'기울기 0 = 극소(골짜기 바닥)'):'접선이 수평(기울기 0)이 되는 곳이 극대·극소'); }
  },

  // 5.2 평균값 정리 — 할선과 평행한 접선이 존재  f(x)=0.4x³−x on [−2,2]
  { id:'calc5_02',
    enter:function(E){ this.s={c:-1.5}; E.Plot.range(-2.5,2.5,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>점 c</label><input type="range" id="mc" min="-2" max="2" step="0.02" value="-1.5"><output id="mco">-1.50</output></div>');
      var self=this; E.bind('#mc','input',function(e){ self.s.c=+e.target.value; document.getElementById('mco').textContent=(+e.target.value).toFixed(2); E.blip(440,0.07); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, c=s.c, A=-2, B=2;
      function f(x){return 0.4*x*x*x-x;}
      P.axes(); P.curve(f, VIO);
      var sec=(f(B)-f(A))/(B-A);                          // 할선 기울기(평균변화율)
      ctx.strokeStyle=BLU; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(P.X(A),P.Y(f(A))); ctx.lineTo(P.X(B),P.Y(f(B))); ctx.stroke();
      ctx.fillStyle=BLU; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('할선 기울기 = '+sec.toFixed(2), P.X(0)+6, P.Y((f(A)+f(B))/2)-8);
      P.dot(A,f(A),BLU); P.dot(B,f(B),BLU);
      var mc=ndf(f,c), match=Math.abs(mc-sec)<0.05;
      ctx.strokeStyle=match?GRN:GLD; ctx.lineWidth=2; ctx.beginPath();
      ctx.moveTo(P.X(c-1),P.Y(f(c)+mc*(-1))); ctx.lineTo(P.X(c+1),P.Y(f(c)+mc*(1))); ctx.stroke();
      var g52=P.geom();
      ctx.fillStyle=match?GRN:GLD; ctx.textAlign='left'; ctx.fillText("접선 f '(c) = "+mc.toFixed(2), g52.left+8, g52.top+34);  // 축 눈금과 안 겹치게 플롯 좌상단 고정
      P.dot(c,f(c),match?GRN:VIO);
      var cnt=0, prv=ndf(f,A+0.001)-sec; for(var xx=A+0.002; xx<B-0.001; xx+=0.002){ var cur=ndf(f,xx)-sec; if(prv*cur<0) cnt++; prv=cur; }
      ctx.fillStyle=DIM; ctx.fillText('접선이 할선과 평행해지는 c 는 이 구간에 '+cnt+'개 있습니다 (정리는 ‘적어도 하나’를 보장)', g52.left+8, g52.top+54);
      E.big('할선 '+sec.toFixed(2)+' vs 접선 f′(c) '+mc.toFixed(2)+(match?'  ← 일치!':''),
        '구간 어딘가엔 평균변화율과 똑같은 순간변화율이 반드시 있습니다'); }
  },

  // 5.3 최적화 — 둘레 20인 직사각형 최대 넓이  넓이=w(10−w)
  { id:'calc5_03',
    enter:function(E){ this.s={w:2}; E.Plot.range(0,10,0,34).lab('w','A');
      E.controls('<div class="ctrl"><label>가로 w</label><input type="range" id="ow" min="0.5" max="9.5" step="0.1" value="2"><output id="owo">2.0</output></div>');
      var self=this; E.bind('#ow','input',function(e){ self.s.w=+e.target.value; document.getElementById('owo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.08); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, w=s.w, h=10-w, area=w*h;   // 둘레 2(w+h)=20 → h=10−w
      function A(x){return x*(10-x);}
      P.axes(); P.curve(A, VIO);   // 넓이 함수
      var dA=ndf(A,w), sq=Math.abs(w-5)<0.05, flat=Math.abs(dA)<0.15;
      var wopt=10/2, Amax=A(wopt);   // A′(w)=10−2w=0 → w=5
      P.dot(w, area, sq?GRN:GLD,'넓이 A = '+area.toFixed(1));
      P.dot(wopt,Amax,'rgba(126,224,176,0.45)',null); ctx.fillStyle='rgba(126,224,176,0.85)'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('최댓값 A = '+Amax.toFixed(0)+' (w='+wopt.toFixed(0)+')', P.X(wopt), P.Y(31));
      // A 곡선의 접선 — 기울기 A′(w) 가 꼭대기에서 0 이 됨
      ctx.strokeStyle=flat?GRN:GLD; ctx.lineWidth=2; ctx.beginPath(); var tl=tline(P,w,area,dA,1.6); ctx.moveTo(tl[0],tl[1]); ctx.lineTo(tl[2],tl[3]); ctx.stroke();
      var g53=P.geom(); ctx.fillStyle=flat?GRN:GLD; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('A′(w) = 10 − 2w = '+(10-2*w).toFixed(2)+'   (직접 잰 기울기 '+dA.toFixed(2)+')', g53.left+8, g53.top+34);
      // 실제 직사각형(가로·세로 같은 축척, 10×10 칸 안)
      var box=Math.max(40,Math.min(g53.left-70, g53.h*0.62)), sc=box/10, bx=Math.max(8,g53.left-46-box), by=g53.bot;
      ctx.strokeStyle='rgba(155,153,163,0.35)'; ctx.lineWidth=1; ctx.setLineDash([4,4]); ctx.strokeRect(bx,by-box,box,box); ctx.setLineDash([]);
      ctx.fillStyle=sq?'rgba(126,224,176,0.25)':'rgba(255,210,122,0.14)'; ctx.fillRect(bx,by-h*sc,w*sc,h*sc);
      ctx.strokeStyle=sq?GRN:GLD; ctx.lineWidth=2; ctx.strokeRect(bx,by-h*sc,w*sc,h*sc);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('가로 w = '+w.toFixed(1), bx+w*sc/2, by+16);
      ctx.textAlign='left'; ctx.fillText('세로 h = 10 − w = '+h.toFixed(1), bx, by-box-6);
      E.big('가로 '+w.toFixed(1)+' × 세로 '+h.toFixed(1)+' = 넓이 '+area.toFixed(2),
        (sq?'정사각형(5×5)일 때 넓이가 최대! ':'')+'넓이 함수의 꼭대기에서 접선이 수평 — A′(w)=0'); }
  },

  // 5.4 뉴턴 방법 — 접선으로 근 찾기  f(x)=x²−2 → √2 (x²=2 ⇔ x²−2=0), 출발점 x0, 반복 n
  { id:'calc5_04',
    enter:function(E){ this.s={n:0,x0:2}; E.Plot.range(0,3,-2.5,7).lab('x','y');
      E.controls('<div class="ctrl"><label>반복 n</label><input type="range" id="nn" min="0" max="6" step="1" value="0"><output id="nno">0</output></div>'
        +'<div class="ctrl"><label>출발 추측 x0</label><input type="range" id="nx" min="0.8" max="3" step="0.1" value="2"><output id="nxo">2.0</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(420+self.s.n*40,0.1); });
      E.bind('#nx','input',function(e){ self.s.x0=+e.target.value; document.getElementById('nxo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.08); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, n=s.n;
      function f(x){return x*x-2;} function fp(x){return 2*x;}
      P.axes(); P.curve(f, VIO);
      var x=s.x0;                                           // 출발 추측 x0
      for(var k=0;k<n;k++){ var xn=x - f(x)/fp(x);          // 뉴턴 반복(실계산)
        ctx.strokeStyle='rgba(255,210,122,0.8)'; ctx.lineWidth=1.6; ctx.beginPath();
        ctx.moveTo(P.X(x),P.Y(f(x))); ctx.lineTo(P.X(xn),P.Y(0)); ctx.stroke();   // 접선이 x축 만나는 점
        ctx.strokeStyle='rgba(155,153,163,0.4)'; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.moveTo(P.X(x),P.Y(f(x))); ctx.lineTo(P.X(x),P.Y(0)); ctx.stroke(); ctx.setLineDash([]);
        if(k<3){ ctx.fillStyle='rgba(155,153,163,0.9)'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('x'+k+'='+x.toFixed(3), P.X(x), P.Y(0)+30+14*k); }   // 처음 세 추측만 이름표(층층이 어긋나게)
        P.dot(x,f(x),'rgba(185,156,255,0.6)'); x=xn; }
      P.dot(x,0,GRN,'x'+n+' = '+x.toFixed(4));
      if(n>0){ var err=Math.abs(x-Math.sqrt(2));
        ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('x'+n+' = x'+(n-1)+' − f/f′ = '+x.toFixed(6), E.W*0.42, E.H*0.18);
        ctx.fillStyle=DIM; ctx.fillText('참값 √2 = '+Math.sqrt(2).toFixed(6)+' 와의 차이 = '+err.toExponential(1), E.W*0.42, E.H*0.18+20); }
      E.big('x'+n+' = '+x.toFixed(6), '√2 = '+Math.sqrt(2).toFixed(6)+'… 접선을 타고 내려가면 몇 번 만에 수렴'); }
  },

  // 5.5 관련 변화율 — 미끄러지는 사다리  길이5, 바닥 x, 벽 y=√(25−x²)
  { id:'calc5_05',
    enter:function(E){ this.s={x:1.5}; E.Plot.range(-0.5,5.5,-0.5,5.5).lab('x','y');
      E.controls('<div class="ctrl"><label>바닥거리 x</label><input type="range" id="lx" min="0.3" max="4.9" step="0.05" value="1.5"><output id="lxo">1.50</output></div>');
      var self=this; E.bind('#lx','input',function(e){ self.s.x=+e.target.value; document.getElementById('lxo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.07); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, x=s.x, L=5;
      var y=Math.sqrt(L*L-x*x);                             // 벽 높이
      // 벽·바닥
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(5.3)); ctx.lineTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(5.3),P.Y(0)); ctx.stroke();
      // 사다리
      ctx.strokeStyle=VIO; ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(P.X(x),P.Y(0)); ctx.lineTo(P.X(0),P.Y(y)); ctx.stroke();
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('사다리 L = '+L, P.X(x/2)+8, P.Y(y/2)-6);
      P.dot(x,0,GLD,'바닥 x = '+x.toFixed(2)); P.dot(0,y,GRN,'벽 y = '+y.toFixed(2));
      // dx/dt=1 가정 → dy/dt = −x/y
      var dydt = -x/y;
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('바닥 x = '+x.toFixed(2)+'  ·  벽 y = '+y.toFixed(2), E.W*0.55, E.H*0.26);
      ctx.fillStyle=GLD; ctx.fillText('바닥이 1m/s로 밀릴 때', E.W*0.55, E.H*0.26+22);
      ctx.fillStyle=GRN; ctx.fillText('꼭대기 낙하속도 dy/dt = '+dydt.toFixed(2)+' m/s', E.W*0.55, E.H*0.26+42);
      E.big('dy/dt = −(x/y)·dx/dt = '+dydt.toFixed(2),
        '바닥이 벽에서 멀어질수록 꼭대기는 점점 더 빨리 떨어집니다 (x²+y²=L² 미분)'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
