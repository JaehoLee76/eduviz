/* 제22장 일차변환 — 22.1 사상 · 22.2 평면의 일차변환 · 22.3 도형의 상
   동작(behavior)만. 텍스트는 content/ch22.json (range 1.5) */
(function(){
  var D2R=Math.PI/180;
  var TRI=[[0,0],[2,0],[0,1.3]];  // 비대칭 삼각형(변환이 잘 보이게)
  function ap(M,p){ return [M[0][0]*p[0]+M[0][1]*p[1], M[1][0]*p[0]+M[1][1]*p[1]]; }
  function fmt(v){ var r=+(+v).toFixed(2); return String(Math.abs(r)<1e-9?0:r); }
  // 가로·세로 눈금 길이를 같게: x범위(±hx)를 기준으로 y범위를 캔버스 비율에 맞춰 잡는다
  function eqRange(P,hx,cx,cy){ var g=P.geom(), hy=hx*g.h/g.w; P.xmin=cx-hx; P.xmax=cx+hx; P.ymin=cy-hy; P.ymax=cy+hy; }
  function area(pts){ var a=0; for(var i=0;i<pts.length;i++){ var q=pts[i], r=pts[(i+1)%pts.length]; a+=q[0]*r[1]-r[0]*q[1]; } return Math.abs(a)/2; }
  function mstr(M){ return '[['+fmt(M[0][0])+', '+fmt(M[0][1])+'], ['+fmt(M[1][0])+', '+fmt(M[1][1])+']]'; }
  function mul2(A,B){ var C=[[0,0],[0,0]]; for(var i=0;i<2;i++)for(var j=0;j<2;j++)C[i][j]=A[i][0]*B[0][j]+A[i][1]*B[1][j]; return C; }
  function arrow(P,ctx,x,y,col){ var ox=P.X(0), oy=P.Y(0), px=P.X(x), py=P.Y(y); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(px,py); ctx.stroke(); var a=Math.atan2(py-oy,px-ox);
    ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px-10*Math.cos(a-0.4),py-10*Math.sin(a-0.4)); ctx.lineTo(px-10*Math.cos(a+0.4),py-10*Math.sin(a+0.4)); ctx.fill(); }
  function shape(P,ctx,pts,col,fillA){ ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.fillStyle=fillA||'rgba(122,184,255,0.18)';
    ctx.beginPath(); ctx.moveTo(P.X(pts[0][0]),P.Y(pts[0][1])); for(var i=1;i<pts.length;i++)ctx.lineTo(P.X(pts[i][0]),P.Y(pts[i][1])); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle=col; ctx.beginPath(); ctx.arc(P.X(pts[0][0]),P.Y(pts[0][1]),4,0,7); ctx.fill(); }
  // 도형 무게중심에 이름표(dx,dy: 픽셀 오프셋 — 원래 도형과 상이 겹칠 때 분리용. 삼각형이 원점 근처라
  // 세로로만 떼면 축눈금 행/열에 걸리기 쉬워 가로로 뗀다)
  function tag(P,ctx,pts,col,txt,dx,dy){ var mx=0,my=0; for(var i=0;i<pts.length;i++){mx+=pts[i][0];my+=pts[i][1];} mx/=pts.length; my/=pts.length;
    ctx.fillStyle=col; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt, P.X(mx)+(dx||0), P.Y(my)+(dy||0)); ctx.textBaseline='alphabetic'; }

  var scenes=[

  // ══════════ 22.1 회전변환 ══════════
  { id:'ch22_01',
    enter:function(E){ this.s={deg:30}; E.Plot.range(-4.5,4.5,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>회전각 θ</label><input type="range" id="th" min="0" max="180" step="15" value="30"><output id="tho">30°</output></div>');
      var self=this; E.bind('#th','input',function(e){ self.s.deg=+e.target.value; document.getElementById('tho').textContent=e.target.value+'°'; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, t=this.s.deg*D2R, ctx=E.ctx; eqRange(P,4.5,0,0); P.axes();
      shape(P,ctx,TRI,'rgba(255,255,255,0.25)','rgba(255,255,255,0.05)');
      // θ=0(항등)이면 원래 도형과 상의 무게중심이 겹침 → 삼각형이 원점 근처라 세로로 떼면 축눈금과 겹치므로 가로로 떼어 분리
      var M=[[Math.cos(t),-Math.sin(t)],[Math.sin(t),Math.cos(t)]];
      var IMG=TRI.map(function(p){return ap(M,p);});
      shape(P,ctx,IMG,'#7ab8ff');
      // 이름표는 도형 곁이 아니라 그림 왼쪽 위 범례로(회전하는 상과 겹치지 않게)
      ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.fillText('흰색 = 원래 도형', P.X(P.xmin)+8, P.Y(P.ymax)+18);
      ctx.fillStyle='#7ab8ff'; ctx.fillText('파랑 = 상 (θ만큼 회전)', P.X(P.xmin)+8, P.Y(P.ymax)+36);
      // 기저 e₁=(1,0), e₂=(0,1) 이 가는 곳 = 행렬의 첫째·둘째 열
      arrow(P,ctx,M[0][0],M[1][0],'#ffd27a'); arrow(P,ctx,M[0][1],M[1][1],'#8fe3b5');
      var d=this.s.deg;
      ctx.textAlign='center'; ctx.fillStyle='#cfcdc6'; ctx.font='600 14px sans-serif';
      ctx.fillText('R('+d+'°) = [[cos'+d+'°, −sin'+d+'°], [sin'+d+'°, cos'+d+'°]] = '+mstr(M), E.W/2, P.geom().bot+22);
      ctx.font='13px sans-serif'; ctx.fillStyle='#ffd27a';
      ctx.fillText('첫째 열 ('+fmt(M[0][0])+', '+fmt(M[1][0])+') = e₁=(1,0)이 가는 곳(금색),  둘째 열 ('+fmt(M[0][1])+', '+fmt(M[1][1])+') = e₂=(0,1)이 가는 곳(초록)', E.W/2, P.geom().bot+42);
      E.big('회전변환 R('+d+'°)', '원점 둘레로 θ만큼 회전! 10장 복소수 곱(각의 합)과 같은 회전입니다'); }
  },

  // ══════════ 22.2 대칭(반사)변환 ══════════
  { id:'ch22_02',
    enter:function(E){ this.s={mode:0}; E.Plot.range(-4.5,4.5,-3,3).lab('x','y'); E.setOn([]); },
    tap:function(E){ this.s.mode=(this.s.mode+1)%3; E.blip(440+this.s.mode*50,0.15); },
    draw:function(E){ var P=E.Plot, m=this.s.mode, ctx=E.ctx; eqRange(P,4.5,0,0); P.axes();
      var Ms=[[[1,0],[0,-1]], [[-1,0],[0,1]], [[0,1],[1,0]]], labs=['x축 대칭','y축 대칭','y=x 대칭'];
      // 대칭축
      ctx.strokeStyle='rgba(244,160,192,0.6)'; ctx.lineWidth=1.5; ctx.setLineDash([6,4]);
      if(m===0){ ctx.beginPath(); ctx.moveTo(P.X(-4.5),P.Y(0)); ctx.lineTo(P.X(4.5),P.Y(0)); ctx.stroke(); }
      else if(m===1){ ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(P.ymin)); ctx.lineTo(P.X(0),P.Y(P.ymax)); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(P.X(-3),P.Y(-3)); ctx.lineTo(P.X(3),P.Y(3)); ctx.stroke(); } ctx.setLineDash([]);
      shape(P,ctx,TRI,'rgba(255,255,255,0.25)','rgba(255,255,255,0.05)');
      tag(P,ctx,TRI,'rgba(255,255,255,0.5)','원래 도형');
      var M=Ms[m], IMG=TRI.map(function(p){return ap(M,p);});
      shape(P,ctx,IMG,'#8fe3b5','rgba(143,227,181,0.2)');
      tag(P,ctx,IMG,'#8fe3b5','상');
      // 행렬식 실계산: det = ad − bc
      var det=M[0][0]*M[1][1]-M[0][1]*M[1][0];
      ctx.textAlign='center'; ctx.fillStyle='#8fe3b5'; ctx.font='600 14px sans-serif';
      ctx.fillText(labs[m]+' '+mstr(M)+',  det = '+fmt(M[0][0])+'·'+fmt(M[1][1])+' − '+fmt(M[0][1])+'·'+fmt(M[1][0])+' = '+det, E.W/2, P.geom().bot+22);
      E.tapHint(E.W/2, P.geom().bot+40, '▶ x축 / y축 / y=x 대칭', true);
      E.big('대칭변환 — '+labs[m], '거울에 비춘 상! 분홍 점선이 대칭축. 도형이 뒤집힙니다(det = −1)'); }
  },

  // ══════════ 22.2 확대·축소 ══════════
  { id:'ch22_03',
    enter:function(E){ this.s={s:1.5}; E.Plot.range(-4.5,4.5,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>배율 k</label><input type="range" id="sk" min="0.5" max="2" step="0.25" value="1.5"><output id="sko">1.5</output></div>');
      var self=this; E.bind('#sk','input',function(e){ self.s.s=+e.target.value; document.getElementById('sko').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, k=this.s.s, ctx=E.ctx; eqRange(P,4.5,0,0); P.axes();
      shape(P,ctx,TRI,'rgba(255,255,255,0.25)','rgba(255,255,255,0.05)');
      // k가 1에 가까우면 원래 도형과 상의 무게중심이 붙음 → 삼각형이 원점 근처라 세로로 떼면 축눈금과 겹치므로 가로로 떼어 분리
      tag(P,ctx,TRI,'rgba(255,255,255,0.5)','원래 도형',-38);
      var IMG=TRI.map(function(p){return [k*p[0],k*p[1]];});
      shape(P,ctx,IMG,'#ffb27a','rgba(255,178,122,0.2)');
      tag(P,ctx,IMG,'#ffb27a','상 (×'+k+')',38);
      // 두 삼각형의 넓이를 꼭짓점 좌표로 각각 재어 견준다(신발끈 공식) = 행렬식 k·k
      var a0=area(TRI), a1=area(IMG), detV=k*k;
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('원래 넓이 '+a0.toFixed(2)+' → 상의 넓이 '+a1.toFixed(2)+',  넓이비 = '+(a1/a0).toFixed(2)+'  =  det = k·k = '+detV.toFixed(2)+'배', E.W/2, P.geom().bot+22);
      E.big('확대변환 [[k,0],[0,k]],  k = '+k, '원점 기준 k배 확대(축소). 넓이는 k² 배 (행렬식 = k²)'); }
  },

  // ══════════ 22.3 합성변환 ══════════
  { id:'ch22_04',
    enter:function(E){ this.s={order:0}; E.Plot.range(-4.5,4.5,-3,3).lab('x','y'); E.setOn([]); },
    tap:function(E){ this.s.order=(this.s.order+1)%2; E.blip(this.s.order?520:420,0.15); },
    draw:function(E){ var P=E.Plot, o=this.s.order, ctx=E.ctx; eqRange(P,4.5,0,0); P.axes();
      var R=[[0,-1],[1,0]], F=[[1,0],[0,-1]]; // R=90° 회전, F=x축 대칭
      var FR=mul2(F,R), RF=mul2(R,F), M = o===0? FR : RF;  // 나중에 하는 변환을 왼쪽에
      shape(P,ctx,TRI,'rgba(255,255,255,0.25)','rgba(255,255,255,0.05)');
      tag(P,ctx,TRI,'rgba(255,255,255,0.5)','원래 도형');
      var IMG=TRI.map(function(p){return ap(M,p);}), col=o===0?'#7ab8ff':'#ffb27a';
      shape(P,ctx,IMG, col);
      tag(P,ctx,IMG, col, o===0?'상 (FR)':'상 (RF)');
      ctx.textAlign='center'; ctx.font='13px sans-serif'; ctx.fillStyle='#cfcdc6';
      ctx.fillText('R = 90° 회전 '+mstr(R)+',  F = x축 대칭 '+mstr(F), E.W/2, P.geom().bot+22);
      ctx.font='600 14px sans-serif'; ctx.fillStyle='#7ab8ff'; ctx.fillText('FR (R 먼저, 그다음 F) = '+mstr(FR), E.W/2, P.geom().bot+42);
      ctx.fillStyle='#ffb27a'; ctx.fillText('RF (F 먼저, 그다음 R) = '+mstr(RF), E.W/2, P.geom().bot+62);
      E.tapHint(E.W/2, P.geom().bot+40, '▶ 순서 바꾸기 (회전·대칭)', true);
      E.big(o===0?'FR : 회전 R 을 먼저, 대칭 F 를 나중에':'RF : 대칭 F 를 먼저, 회전 R 을 나중에', '합성변환 = 행렬 곱! 순서가 바뀌면 결과가 다릅니다 (AB ≠ BA, 21장)'); }
  },

  // ══════════ 22.3 고유벡터 ══════════
  { id:'ch22_05',
    enter:function(E){ this.s={deg:20,ty:0}; E.Plot.range(-4.5,4.5,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>벡터 방향</label><input type="range" id="vd" min="0" max="180" step="5" value="20"><output id="vdo">20°</output><label style="margin-left:14px">변환 고르기</label><input type="range" id="vt" min="0" max="2" step="1" value="0"><output id="vto">[[2,1],[1,2]]</output></div>');
      var self=this, names=['[[2,1],[1,2]]','90° 회전','2배 확대'];
      E.bind('#vd','input',function(e){ self.s.deg=+e.target.value; document.getElementById('vdo').textContent=e.target.value+'°'; E.blip(440,0.08); });
      E.bind('#vt','input',function(e){ self.s.ty=+e.target.value; document.getElementById('vto').textContent=names[self.s.ty]; E.blip(520,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, t=this.s.deg*D2R, ctx=E.ctx, Ms=[[[2,1],[1,2]],[[0,-1],[1,0]],[[2,0],[0,2]]], M=Ms[this.s.ty]; eqRange(P,4.5,0,0); P.axes();
      var v=[Math.cos(t),Math.sin(t)], Mv=ap(M,v);   // v는 단위벡터(축소 없이 Mv를 실제 배율로)
      function arr(p,col,lab){ ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(p[0]),P.Y(p[1])); ctx.stroke(); var a=Math.atan2(P.Y(p[1])-P.Y(0),P.X(p[0])-P.X(0)); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(P.X(p[0]),P.Y(p[1])); ctx.lineTo(P.X(p[0])-12*Math.cos(a-0.4),P.Y(p[1])-12*Math.sin(a-0.4)); ctx.lineTo(P.X(p[0])-12*Math.cos(a+0.4),P.Y(p[1])-12*Math.sin(a+0.4)); ctx.fill(); if(lab){ctx.font='600 13px sans-serif';ctx.textAlign='left';ctx.fillText(lab,P.X(p[0])+6,P.Y(p[1]));} }
      // 정렬 판정(v 와 Mv 가 한 직선 위인가) + 고유값 실계산
      var cross=v[0]*Mv[1]-v[1]*Mv[0], aligned=Math.abs(cross)<0.06;
      var dot=v[0]*Mv[0]+v[1]*Mv[1], lam=dot;   // |v|=1 이므로 Mv·v = v 방향으로 늘어난 정도
      // 방향이 맞은 순간에만 그 축(점선)을 드러낸다
      if(aligned){ ctx.strokeStyle='rgba(255,178,122,0.45)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(P.X(-3*v[0]),P.Y(-3*v[1])); ctx.lineTo(P.X(3*v[0]),P.Y(3*v[1])); ctx.stroke(); ctx.setLineDash([]); }
      arr(v,'#7ab8ff','v'); arr(Mv,'#8fe3b5', aligned? 'Mv (×'+lam.toFixed(1)+')' : 'Mv');
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('v=('+fmt(v[0])+', '+fmt(v[1])+'),  Mv=('+fmt(Mv[0])+', '+fmt(Mv[1])+'),  Mv·v = '+lam.toFixed(2)+(aligned?'  → 방향이 같으니 고유값 λ = '+lam.toFixed(2):'  → 방향이 틀어졌으니 고유값이 아님'), E.W/2, P.geom().bot+22);
      var tt=this.s.ty;
      E.big(aligned?'★ 고유벡터! Mv = λv,  λ = '+lam.toFixed(1):(tt===1?'Mv 가 v 에서 항상 90° 틀어집니다':'Mv가 v에서 방향이 틀어집니다'), aligned?'변환해도 방향이 안 변하는 특별한 축 = 고유벡터':(tt===1?'회전에는 방향이 안 변하는 벡터가 없습니다':'방향을 돌려 변하지 않는 축을 찾아보세요')); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
