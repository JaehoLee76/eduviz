/* 미적분학 15장 — 벡터미적분 (Stewart Ch.16)
   15.1 벡터장 · 15.2 선적분 · 15.3 보존장 · 15.4 발산과 회전 · 15.5 그린 정리
   동작만. 텍스트=content/calc15.json. 보라 테마. 골든룰=선적분·발산·회전 전부 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  function arr(ctx,x1,y1,x2,y2,col,w){ ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=w||1.4; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1), L=7; ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-L*Math.cos(a-0.5),y2-L*Math.sin(a-0.5)); ctx.lineTo(x2-L*Math.cos(a+0.5),y2-L*Math.sin(a+0.5)); ctx.fill(); }
  function field(E,P,Pf,Qf,col,scale){ var ctx=E.ctx;
    for(var gx=-2.5;gx<=2.5;gx+=0.7){ for(var gy=-2.5;gy<=2.5;gy+=0.7){ var u=Pf(gx,gy), v=Qf(gx,gy), n=Math.hypot(u,v)||1, L=Math.min(0.32, n*0.12)/n*scale;
      arr(ctx, P.X(gx),P.Y(gy), P.X(gx+u*L),P.Y(gy+v*L), col||'rgba(185,156,255,0.7)', 1.3); } } }

  // 화면 아래쪽 해설 줄(그래프 아래 공간에 왼쪽부터). 긴 문장은 엔진이 알아서 모서리 안내창으로 옮긴다.
  function notes(E,arr){ var ctx=E.ctx, g=E.Plot.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; var y=g.bot+32;
    arr.forEach(function(it){ ctx.fillStyle=it[1]||'rgba(222,228,242,0.92)'; ctx.fillText(it[0], 14, y); y+=16; }); }
  var FIELDS=[
    {name:'회전장 F=(−y, x)', P:function(x,y){return -y;}, Q:function(x,y){return x;}},
    {name:'발산원 F=(x, y)',   P:function(x,y){return x;},  Q:function(x,y){return y;}},
    {name:'수렴장 F=(−x, −y)', P:function(x,y){return -x;}, Q:function(x,y){return -y;}},
    {name:'층밀림 F=(y, 0)',   P:function(x,y){return y;},  Q:function(x,y){return 0;}},
    {name:'F=(x²−y², 2xy)', P:function(x,y){return x*x-y*y;}, Q:function(x,y){return 2*x*y;}}
  ];
  // 그린 정리 장면용 장(세 가지)
  var GFIELDS=[
    {name:'회전장 F=(−y, x)  curl=2', P:function(x,y){return -y;}, Q:function(x,y){return x;}},
    {name:'층밀림 F=(y, 0)  curl=−1', P:function(x,y){return y;}, Q:function(x,y){return 0;}},
    {name:'F=(−y, x+x²)  curl=2+2x', P:function(x,y){return -y;}, Q:function(x,y){return x+x*x;}}
  ];

  var scenes = [

  // 15.1 벡터장 — 평면의 각 점에 화살표
  { id:'calc15_01',
    enter:function(E){ this.s={t:0}; E.Plot.range(-3,3,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>장 종류</label><input type="range" id="ft" min="0" max="4" step="1" value="0"><output id="fto">0</output></div>');
      var self=this; E.bind('#ft','input',function(e){ self.s.t=+e.target.value; document.getElementById('fto').textContent=e.target.value; E.blip(380+self.s.t*60,0.08); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, F=FIELDS[s.t]; P.axes();
      field(E,P,F.P,F.Q,'rgba(185,156,255,0.8)',1);
      ctx.fillStyle=VIO; ctx.font='13px sans-serif'; ctx.fillText(F.name, P.X(-2.9), P.Y(2.8));
      E.big(F.name, '벡터장: 공간의 모든 점에 벡터(화살표) 하나 — 바람·물살·전기력·중력장이 모두 벡터장입니다'); }
  },

  // 15.2 선적분 — 경로를 따라 장이 한 일  ∮F·dr  (회전장, 원)
  { id:'calc15_02',
    enter:function(E){ this.s={t:1.5}; E.Plot.range(-3,3,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>경로 진행</label><input type="range" id="lt" min="0" max="6.28" step="0.04" value="1.5"><output id="lto">1.50</output></div>');
      var self=this; E.bind('#lt','input',function(e){ self.s.t=+e.target.value; document.getElementById('lto').textContent=(+e.target.value).toFixed(2); E.blip(420,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, t=s.t, R=2, F=FIELDS[0];
      field(E,P,F.P,F.Q,'rgba(185,156,255,0.35)',1);
      // 원 경로
      ctx.strokeStyle='rgba(122,184,255,0.5)'; ctx.lineWidth=1.4; ctx.beginPath(); for(var a=0;a<=6.30;a+=0.05){ var x=P.X(R*Math.cos(a)),y=P.Y(R*Math.sin(a)); if(a===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.closePath(); ctx.stroke();
      // 지나온 경로(금색) + 선적분 누적: 경로를 짧은 조각 dr 로 나눠 조각마다 F·dr 을 더한다
      var W=0, m=200, h=t/m; ctx.strokeStyle=GLD; ctx.lineWidth=3; ctx.beginPath();
      for(var k=0;k<=m;k++){ var th=k*h, x=R*Math.cos(th), y=R*Math.sin(th); var sx=P.X(x),sy=P.Y(y); if(k===0)ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
        if(k>0){ var dx=-R*Math.sin(th)*h, dy=R*Math.cos(th)*h; W+=F.P(x,y)*dx+F.Q(x,y)*dy; } } ctx.stroke();
      var px=R*Math.cos(t), py=R*Math.sin(t); P.dot(px,py,GRN);
      arr(ctx,P.X(px),P.Y(py),P.X(px+F.P(px,py)*0.18),P.Y(py+F.Q(px,py)*0.18),GLD,2);
      // 예시 조각 하나: 길이를 눈에 보이게 키운 조각(Δθ=0.4)에서 dr 과 F·dr
      var ta=Math.max(0,t-0.4), xa=R*Math.cos(ta), ya=R*Math.sin(ta), drx=px-xa, dry=py-ya, tm=(ta+t)/2, xm=R*Math.cos(tm), ym=R*Math.sin(tm);
      var Fm=[F.P(xm,ym),F.Q(xm,ym)], dW=Fm[0]*drx+Fm[1]*dry;
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(P.X(xa),P.Y(ya)); ctx.lineTo(P.X(px),P.Y(py)); ctx.stroke();
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=GLD; ctx.fillText('지나온 일 ∫F·dr='+W.toFixed(2), P.X(-2.9), P.Y(2.8));
      ctx.fillStyle='#ffffff'; ctx.fillText('조각 dr=('+drx.toFixed(2)+', '+dry.toFixed(2)+')  F=('+Fm[0].toFixed(2)+', '+Fm[1].toFixed(2)+')  F·dr='+dW.toFixed(2), P.X(-2.9), P.Y(-2.8));
      ctx.fillStyle=GLD; ctx.fillText('F', P.X(px+F.P(px,py)*0.18)+4, P.Y(py+F.Q(px,py)*0.18));
      ctx.fillStyle='rgba(122,184,255,0.9)'; ctx.fillText('경로 C', P.X(R*0.7)+4, P.Y(-R*0.7));
      E.big('∫F·dr = '+W.toFixed(3)+'   (한 바퀴면 '+(2*Math.PI*R*R).toFixed(2)+')', '경로를 짧은 조각 dr 로 나눠 조각마다 F·dr(그 조각에서 장이 이동 방향으로 밀어 준 정도)을 더합니다 — 흰 조각이 한 예입니다'); }
  },

  // 15.3 보존장 — 경로 무관(퍼텐셜)  F=∇f, f=x²+y²
  { id:'calc15_03',
    enter:function(E){ this.s={bend:0.5}; E.Plot.range(-2,5,-2,5).lab('x','y');
      E.controls('<div class="ctrl"><label>경로 휘기</label><input type="range" id="bd" min="-1.5" max="1.5" step="0.05" value="0.5"><output id="bdo">0.50</output></div>');
      var self=this; E.bind('#bd','input',function(e){ self.s.bend=+e.target.value; document.getElementById('bdo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, bend=s.bend;
      function Pf(x,y){return 2*x;} function Qf(x,y){return 2*y;}   // F=∇f, f=x²+y²
      function pos(u,b){ return [3*u + b*Math.sin(Math.PI*u)*2, 3*u - b*Math.sin(Math.PI*u)*2]; }
      // 휜 길을 따라 선적분: 짧은 직선 조각의 한가운데에서 F 를 읽어 F·Δr 을 더한다(중점 규칙)
      function lineInt(b){ var m=400, W=0, p0=pos(0,b); for(var k=1;k<=m;k++){ var p1=pos(k/m,b), mx=(p0[0]+p1[0])/2, my=(p0[1]+p1[1])/2; W+=Pf(mx,my)*(p1[0]-p0[0])+Qf(mx,my)*(p1[1]-p0[1]); p0=p1; } return W; }
      for(var gx=-1.5;gx<=4.6;gx+=0.7){ for(var gy=-1.5;gy<=4.6;gy+=0.7){ var u=Pf(gx,gy), v=Qf(gx,gy), nn=Math.hypot(u,v)||1, L=0.3/nn;
        arr(ctx,P.X(gx),P.Y(gy),P.X(gx+u*L),P.Y(gy+v*L),'rgba(185,156,255,0.30)',1.1); } }
      P.axes();
      // 곧은 길(기준, 점선)과 휜 길(금색)
      ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.setLineDash([5,4]); ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(3),P.Y(3)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=GLD; ctx.lineWidth=3; ctx.beginPath();
      for(var k=0;k<=200;k++){ var q=pos(k/200,bend); if(k===0)ctx.moveTo(P.X(q[0]),P.Y(q[1])); else ctx.lineTo(P.X(q[0]),P.Y(q[1])); } ctx.stroke();
      P.dot(0,0,GRN,'A'); P.dot(3,3,GLD,'B');
      var W=lineInt(bend), W0=lineInt(0), fB=3*3+3*3, fA=0;
      notes(E,[['이 길(금색) ∫F·dr = '+W.toFixed(3)+'   ·   곧은 길(흰 점선) ∫F·dr = '+W0.toFixed(3)],['퍼텐셜 f = x² + y²  →  f(B) − f(A) = '+fB.toFixed(0)+' − '+fA.toFixed(0)+' = '+(fB-fA).toFixed(3)+' : 경로와 무관',GRN]]);
      E.big('∫F·dr = '+W.toFixed(3)+'  =  f(B) − f(A) = '+(fB-fA).toFixed(3),
        '길을 휘어도 값이 같습니다 — 곧은 길(흰 점선) '+W0.toFixed(3)+', 이 길(금색) '+W.toFixed(3)+'. 퍼텐셜 f = x²+y²: f(B) − f(A) = '+fB.toFixed(0)+' − '+fA.toFixed(0)+'. 일은 시작·끝점의 퍼텐셜 차이에만 달려 있습니다'); }
  },

  // 15.4 발산과 회전 — 한 점에서의 값(편도함수)과 그 점을 둘러싼 작은 원의 순환·선속
  { id:'calc15_04',
    enter:function(E){ this.s={t:0,x:0,y:0}; E.Plot.range(-3,3,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>장 종류</label><input type="range" id="dt" min="0" max="4" step="1" value="0"><output id="dto">0</output></div>'
        +'<div class="ctrl"><label>점 x</label><input type="range" id="dpx" min="-2" max="2" step="0.1" value="0"><output id="dpxo">0.0</output><label style="margin-left:12px">점 y</label><input type="range" id="dpy" min="-2" max="2" step="0.1" value="0"><output id="dpyo">0.0</output></div>');
      var self=this; E.bind('#dt','input',function(e){ self.s.t=+e.target.value; document.getElementById('dto').textContent=e.target.value; E.blip(380+self.s.t*60,0.08); });
      E.bind('#dpx','input',function(e){ self.s.x=+e.target.value; document.getElementById('dpxo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); });
      E.bind('#dpy','input',function(e){ self.s.y=+e.target.value; document.getElementById('dpyo').textContent=(+e.target.value).toFixed(1); E.blip(400,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, F=FIELDS[s.t]; P.axes();
      field(E,P,F.P,F.Q,'rgba(185,156,255,0.6)',1);
      var e=1e-3, x=s.x, y=s.y;
      var div=(F.P(x+e,y)-F.P(x-e,y))/(2*e) + (F.Q(x,y+e)-F.Q(x,y-e))/(2*e);
      var curl=(F.Q(x+e,y)-F.Q(x-e,y))/(2*e) - (F.P(x,y+e)-F.P(x,y-e))/(2*e);
      // 그 점을 둘러싼 작은 원(반지름 0.4)을 돌며: 순환 ∮F·dr 과 바깥 선속 ∮F·n ds 를 넓이로 나눔
      var rho=0.4, m=240, circ=0, flux=0, dth=2*Math.PI/m;
      for(var k=0;k<m;k++){ var th=(k+0.5)*dth, cx=x+rho*Math.cos(th), cy=y+rho*Math.sin(th), fu=F.P(cx,cy), fv=F.Q(cx,cy);
        circ+=(fu*(-Math.sin(th))+fv*Math.cos(th))*rho*dth; flux+=(fu*Math.cos(th)+fv*Math.sin(th))*rho*dth; }
      var area=Math.PI*rho*rho;
      ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath(); for(var a=0;a<=6.30;a+=0.1){ var qx=P.X(x+rho*Math.cos(a)), qy=P.Y(y+rho*Math.sin(a)); if(a===0)ctx.moveTo(qx,qy); else ctx.lineTo(qx,qy); } ctx.closePath(); ctx.stroke();
      for(var j=0;j<8;j++){ var tj=j*Math.PI/4, bx=x+rho*Math.cos(tj), by=y+rho*Math.sin(tj), fu2=F.P(bx,by), fv2=F.Q(bx,by), nn=Math.hypot(fu2,fv2)||1, Ls=0.45;
        arr(ctx,P.X(bx),P.Y(by),P.X(bx+fu2/nn*Ls),P.Y(by+fv2/nn*Ls),GLD,1.8); }
      P.dot(x,y,'#ffffff');
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText(F.name, P.X(-2.9), P.Y(2.85));
      notes(E,[['금색 작은 원(반지름 0.4)을 한 바퀴 돌아:  선속 ÷ 넓이 = '+(flux/area).toFixed(2)+'  (≈ div F),  순환 ÷ 넓이 = '+(circ/area).toFixed(2)+'  (≈ curl F)']]);
      E.big('div F = '+div.toFixed(2)+'   ·   curl F = '+curl.toFixed(2)+'   ('+x.toFixed(1)+', '+y.toFixed(1)+')에서',
        '금색 작은 원(반지름 0.4)을 한 바퀴 돈 선속÷넓이 = '+(flux/area).toFixed(2)+' (≈ div), 순환÷넓이 = '+(circ/area).toFixed(2)+' (≈ curl) — 편도함수로 구한 값과 같습니다'); }
  },

  // 15.5 그린 정리  ∮F·dr = ∬(Qx − Py) dA  — 영역 모양과 장을 바꿔 가며 양변을 각각 계산
  { id:'calc15_05',
    enter:function(E){ this.s={R:1.4,shape:0,fi:0}; E.Plot.range(-3,3,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>장 (0 회전 · 1 층밀림 · 2 curl 변화)</label><input type="range" id="gf" min="0" max="2" step="1" value="0"><output id="gfo">0</output><label style="margin-left:12px">영역 모양(0 원 · 1 정사각형)</label><input type="range" id="gs" min="0" max="1" step="1" value="0"><output id="gso">0</output></div>'
        +'<div class="ctrl"><label>크기 R</label><input type="range" id="gr" min="0.6" max="2" step="0.05" value="1.4"><output id="gro">1.40</output></div>');
      var self=this; E.bind('#gf','input',function(e){ self.s.fi=+e.target.value; document.getElementById('gfo').textContent=e.target.value; E.blip(380+self.s.fi*60,0.08); });
      E.bind('#gs','input',function(e){ self.s.shape=+e.target.value; document.getElementById('gso').textContent=e.target.value; E.blip(440,0.06); });
      E.bind('#gr','input',function(e){ self.s.R=+e.target.value; document.getElementById('gro').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, R=s.R, F=GFIELDS[s.fi], C=[0.5,0.3];
      // 영역 경계(반시계) 점열
      var m=480, B=[], k, th;
      if(s.shape===0){ for(k=0;k<=m;k++){ th=2*Math.PI*k/m; B.push([C[0]+R*Math.cos(th), C[1]+R*Math.sin(th)]); } }
      else { var cor=[[C[0]+R,C[1]-R],[C[0]+R,C[1]+R],[C[0]-R,C[1]+R],[C[0]-R,C[1]-R],[C[0]+R,C[1]-R]];
        for(var sd=0;sd<4;sd++){ for(k=0;k<m/4;k++){ var u=k/(m/4); B.push([cor[sd][0]+(cor[sd+1][0]-cor[sd][0])*u, cor[sd][1]+(cor[sd+1][1]-cor[sd][1])*u]); } } B.push(cor[4]); }
      function inside(x,y){ return s.shape===0 ? ((x-C[0])*(x-C[0])+(y-C[1])*(y-C[1])<=R*R) : (Math.abs(x-C[0])<=R && Math.abs(y-C[1])<=R); }
      ctx.fillStyle='rgba(185,156,255,0.16)'; ctx.beginPath(); B.forEach(function(p,i){ if(i===0)ctx.moveTo(P.X(p[0]),P.Y(p[1])); else ctx.lineTo(P.X(p[0]),P.Y(p[1])); }); ctx.closePath(); ctx.fill();
      field(E,P,F.P,F.Q,'rgba(185,156,255,0.5)',0.9);
      ctx.strokeStyle=GLD; ctx.lineWidth=2.4; ctx.beginPath(); B.forEach(function(p,i){ if(i===0)ctx.moveTo(P.X(p[0]),P.Y(p[1])); else ctx.lineTo(P.X(p[0]),P.Y(p[1])); }); ctx.stroke();
      // 좌변: 경계를 한 바퀴 도는 순환(조각 한가운데에서 F 읽기)
      var circ=0; for(k=0;k<B.length-1;k++){ var a=B[k], b=B[k+1], mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2; circ+=F.P(mx,my)*(b[0]-a[0])+F.Q(mx,my)*(b[1]-a[1]); }
      // 우변: 영역 안 작은 칸마다 curl = ∂Q/∂x − ∂P/∂y (편도함수를 차분으로) 를 넓이 가중해 더함
      var N=240, e=1e-4, x0=C[0]-R, y0=C[1]-R, dx=2*R/N, dbl=0, area=0;
      for(var i=0;i<N;i++){ var x=x0+(i+0.5)*dx; for(var j=0;j<N;j++){ var y=y0+(j+0.5)*dx; if(!inside(x,y)) continue;
        var cl=(F.Q(x+e,y)-F.Q(x-e,y))/(2*e)-(F.P(x,y+e)-F.P(x,y-e))/(2*e); dbl+=cl*dx*dx; area+=dx*dx; } }
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      notes(E,[[F.name+'  ·  '+(s.shape===0?'원':'정사각형')+' 영역',VIO],['경계 ∮F·dr = '+circ.toFixed(3)+'  ≈  내부 ∬curl dA = '+dbl.toFixed(3)+'   (차이 '+Math.abs(circ-dbl).toFixed(3)+' = 칸 합 오차, 넓이 '+area.toFixed(2)+')'],['좌변: 경계를 따라 조각마다 F·dr 더하기 · 우변: 칸마다 curl × 넓이 더하기']]);
      E.big('∮F·dr = '+circ.toFixed(2)+'  ≈  ∬curl dA = '+dbl.toFixed(2),
        F.name+' · '+(s.shape===0?'원':'정사각형')+' 영역(넓이 '+area.toFixed(2)+') — 경계를 도는 총 순환과 내부 회전(curl)의 총합이 같습니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
