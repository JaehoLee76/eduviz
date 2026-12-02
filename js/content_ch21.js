/* 제21장 행렬 — 21.1 연산 · 21.2 행렬식 · 21.3 연립방정식 · 21.4 넓이
   동작(behavior)만. 텍스트는 content/ch21.json */
(function(){
  // 2x2 행렬 괄호 그리기
  function mat(ctx,x,y,v,col){ var cw=42, rh=34, w=cw*2, h=rh*2;
    ctx.strokeStyle=col||'#cfcdc6'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x+8,y); ctx.lineTo(x,y); ctx.lineTo(x,y+h); ctx.lineTo(x+8,y+h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+w-8,y); ctx.lineTo(x+w,y); ctx.lineTo(x+w,y+h); ctx.lineTo(x+w-8,y+h); ctx.stroke();
    ctx.fillStyle=col||'#f4f3ee'; ctx.font='600 18px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    for(var r=0;r<2;r++)for(var c=0;c<2;c++) ctx.fillText(v[r][c], x+cw/2+c*cw+8, y+rh/2+r*rh);
    ctx.textBaseline='alphabetic'; return w; }
  // 가로·세로 눈금 길이를 같게: x범위(±hx, 중심 cx)를 기준으로 y범위를 캔버스 비율에 맞춰 잡는다
  function eqRange(P,hx,cx,cy){ var g=P.geom(), hy=hx*g.h/g.w; P.xmin=cx-hx; P.xmax=cx+hx; P.ymin=cy-hy; P.ymax=cy+hy; }
  function fmt(v){ return String(+(+v).toFixed(2)); }
  // 격자 위 직선 a·x+b·y=c 를 그림 영역 안에서만 그린다
  function drawLine(P,ctx,a,b,c,col){ var g=P.geom(); ctx.save(); ctx.beginPath(); ctx.rect(g.left,g.top,g.w,g.h); ctx.clip();
    ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.beginPath();
    if(Math.abs(b)>1e-9){ ctx.moveTo(P.X(P.xmin),P.Y((c-a*P.xmin)/b)); ctx.lineTo(P.X(P.xmax),P.Y((c-a*P.xmax)/b)); }
    else { ctx.moveTo(P.X(c/a),P.Y(P.ymin)); ctx.lineTo(P.X(c/a),P.Y(P.ymax)); }
    ctx.stroke(); ctx.restore(); }

  var scenes=[

  // ══════════ 21.1 행렬과 연산 ══════════
  { id:'ch21_01',
    enter:function(E){ this.s={k:2}; E.setOn([]);
      E.controls('<div class="ctrl"><label>실수배 k</label><input type="range" id="kk" min="0" max="3" step="1" value="2"><output id="kko">2</output></div>');
      var self=this; E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=e.target.value; E.blip(440,0.1); }); },
    draw:function(E){ var ctx=E.ctx, k=this.s.k, A=[[1,2],[3,0]], B=[[2,0],[1,1]], cx=E.W/2, y=E.H*0.14, y2=y+118;
      // 첫 줄: k × A = kA  (A는 한 번만 그린다)
      var x0=cx-124;
      ctx.fillStyle='#cfcdc6'; ctx.font='600 22px sans-serif'; ctx.textAlign='center';
      ctx.fillText(k+' ×', x0+20, y+38);
      mat(ctx, x0+40, y, A, '#7ab8ff');
      ctx.fillStyle='#cfcdc6'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.fillText('=', x0+144, y+38);
      var KA=[[k*1,k*2],[k*3,k*0]]; mat(ctx, x0+164, y, KA, '#ffb27a');
      ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('A', x0+82, y-12);
      ctx.fillStyle='#ffb27a'; ctx.fillText(k+'A', x0+206, y-12);
      // 둘째 줄: A + B = 같은 자리끼리 더함
      var S=[[A[0][0]+B[0][0],A[0][1]+B[0][1]],[A[1][0]+B[1][0],A[1][1]+B[1][1]]], xs=cx-166;
      mat(ctx, xs, y2, A, '#7ab8ff');
      ctx.fillStyle='#cfcdc6'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.fillText('+', xs+104, y2+38);
      mat(ctx, xs+124, y2, B, '#8fe3b5'); ctx.fillStyle='#cfcdc6'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.fillText('=', xs+248, y2+38);
      mat(ctx, xs+248+40, y2, S, '#ffb27a');
      ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('A', xs+42, y2-12);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('B', xs+124+42, y2-12);
      ctx.fillStyle='#ffb27a'; ctx.fillText('A + B', xs+288+42, y2-12);
      E.big('행렬의 덧셈과 실수배', '행렬 = 수를 직사각형으로 배열한 것. 덧셈·실수배는 같은 자리끼리 (성분별)'); }
  },

  // ══════════ 21.2 행렬 곱셈 ══════════
  { id:'ch21_02',
    enter:function(E){ this.s={step:0}; E.setOn([]); },   // step 0..5 : 0=처음, 1~4=칸 (1,1)→(1,2)→(2,1)→(2,2), 5=순서를 바꾼 BA
    tap:function(E){ this.s.step=(this.s.step+1)%6; E.blip(440+this.s.step*40,0.12); },
    draw:function(E){ var ctx=E.ctx, A=[[1,2],[3,1]], B=[[2,0],[1,2]], y=E.H*0.22, cx=E.W/2, st=this.s.step;
      function mul(X,Y){ var C=[[0,0],[0,0]]; for(var i=0;i<2;i++)for(var j=0;j<2;j++)C[i][j]=X[i][0]*Y[0][j]+X[i][1]*Y[1][j]; return C; }
      // 결과행렬: 채워진 칸만(step 순서대로) 실계산, 나머지는 빈칸
      var cells=[[0,0],[0,1],[1,0],[1,1]];  // 순회 순서 (1,1)(1,2)(2,1)(2,2)
      var done=Math.min(st,4); // 채워진 칸 수
      var C=[['·','·'],['·','·']];
      for(var d=0;d<done;d++){ var ci=cells[d][0], cj=cells[d][1]; C[ci][cj]=A[ci][0]*B[0][cj]+A[ci][1]*B[1][cj]; }
      // 현재 활성 칸 (step 1~4 → cells[step-1])
      var act = (st>=1&&st<=4) ? cells[st-1] : null;
      var axA=cx-230, axB=cx-100, axC=cx+50, cw=42, rh=34;
      // 행렬 그리기(활성 행/열 하이라이트)
      mat(ctx, axA, y, A, '#7ab8ff'); ctx.fillStyle='#cfcdc6'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.fillText('×', cx-130, y+38);
      mat(ctx, axB, y, B, '#8fe3b5'); ctx.fillText('=', cx+5, y+38);
      mat(ctx, axC, y, C, '#ffb27a');
      ctx.font='13px sans-serif';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('A', axA+cw, y-12);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('B', axB+cw, y-12);
      ctx.fillStyle='#ffb27a'; ctx.fillText('C = AB', axC+cw, y-12);
      if(act){ var ri=act[0], cj2=act[1];
        // A의 활성 행
        ctx.fillStyle='rgba(255,178,122,0.18)'; ctx.fillRect(axA+8, y+ri*rh, cw*2, rh);
        // B의 활성 열
        ctx.fillStyle='rgba(255,178,122,0.18)'; ctx.fillRect(axB+8+cj2*cw, y, cw, rh*2);
        // C의 활성 칸
        ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2; ctx.strokeRect(axC+8+cj2*cw, y+ri*rh, cw, rh);
        // 행렬 텍스트가 하이라이트에 가리지 않게 다시
        mat(ctx, axA, y, A, '#7ab8ff'); mat(ctx, axB, y, B, '#8fe3b5'); mat(ctx, axC, y, C, '#ffb27a');
        // 내적 식 실시간 표시
        var p0=A[ri][0]*B[0][cj2], p1=A[ri][1]*B[1][cj2], val=p0+p1;
        ctx.fillStyle='#ffb27a'; ctx.font='600 16px sans-serif'; ctx.textAlign='center';
        ctx.fillText('C['+(ri+1)+','+(cj2+1)+'] = ('+(ri+1)+'행)·('+(cj2+1)+'열)', cx, y+120);
        ctx.fillText('= '+A[ri][0]+'·'+B[0][cj2]+' + '+A[ri][1]+'·'+B[1][cj2]+' = '+p0+' + '+p1+' = '+val, cx, y+146); }
      else if(st===5){
        // 같은 두 행렬의 순서를 바꿔 BA 를 직접 계산
        var AB=mul(A,B), BA=mul(B,A), y2=y+104;
        mat(ctx, axA, y2, B, '#8fe3b5'); ctx.fillStyle='#cfcdc6'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.fillText('×', cx-130, y2+38);
        mat(ctx, axB, y2, A, '#7ab8ff'); ctx.fillText('=', cx+5, y2+38);
        mat(ctx, axC, y2, BA, '#f4a0c0');
        ctx.font='13px sans-serif';
        ctx.fillStyle='#8fe3b5'; ctx.fillText('B', axA+cw, y2-12);
        ctx.fillStyle='#7ab8ff'; ctx.fillText('A', axB+cw, y2-12);
        ctx.fillStyle='#f4a0c0'; ctx.fillText('BA', axC+cw, y2-12);
        var same=(AB[0][0]===BA[0][0]&&AB[0][1]===BA[0][1]&&AB[1][0]===BA[1][0]&&AB[1][1]===BA[1][1]);
        ctx.fillStyle='#ffb27a'; ctx.font='600 16px sans-serif'; ctx.textAlign='center';
        ctx.fillText('AB = ['+AB[0]+'] ['+AB[1]+']   '+(same?'=':'≠')+'   BA = ['+BA[0]+'] ['+BA[1]+']', cx, y2+68+28); }
      else { ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center';
        ctx.fillText('행 × 열 의 내적으로 각 칸을 차례로 채웁니다 (9장 내적!)', cx, y+130); }
      E.tapHint(E.W/2, y+rh*2+120, st<4?('▶ 다음 칸 채우기 ('+st+'/4)'):st===4?'▶ 순서를 바꿔 BA 를 계산':'▶ 처음부터', true);   // 내적식(y+146) 아래로
      E.big('행렬 곱셈 = 행 · 열 (내적)', '왼쪽 행렬의 행과 오른쪽 행렬의 열을 내적해 각 칸을 차례로 채웁니다. 순서가 바뀌면 결과가 달라집니다(AB≠BA)'); }
  },

  // ══════════ 21.3 행렬 = 선형변환 ══════════
  { id:'ch21_03',
    enter:function(E){ this.s={k:0}; E.Plot.range(-4.5,4.5,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>전단 k</label><input type="range" id="kk" min="-1.5" max="1.5" step="0.25" value="0"><output id="kko">0</output></div>');
      var self=this; E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, k=this.s.k, ctx=E.ctx; eqRange(P,4.5,0,0); P.axes();
      // 변환 행렬 [[1,k],[0,1]] 적용한 격자선
      function M(x,y){ return [x+k*y, y]; }
      var gy0=Math.floor(P.ymin), gy1=Math.ceil(P.ymax);
      ctx.strokeStyle='rgba(122,184,255,0.25)'; ctx.lineWidth=1;
      for(var gy=gy0;gy<=gy1;gy++){ ctx.beginPath(); for(var gx=-4;gx<=4;gx+=0.5){ var p=M(gx,gy); if(gx===-4)ctx.moveTo(P.X(p[0]),P.Y(p[1])); else ctx.lineTo(P.X(p[0]),P.Y(p[1])); } ctx.stroke(); }
      for(var gx2=-4;gx2<=4;gx2++){ ctx.beginPath(); for(var gy2=gy0;gy2<=gy1;gy2+=0.5){ var p2=M(gx2,gy2); if(gy2===gy0)ctx.moveTo(P.X(p2[0]),P.Y(p2[1])); else ctx.lineTo(P.X(p2[0]),P.Y(p2[1])); } ctx.stroke(); }
      // 변환된 단위정사각형
      var sq=[[0,0],[1,0],[1,1],[0,1]].map(function(p){return M(p[0],p[1]);});
      ctx.fillStyle='rgba(255,178,122,0.3)'; ctx.beginPath(); ctx.moveTo(P.X(sq[0][0]),P.Y(sq[0][1])); for(var i=1;i<4;i++)ctx.lineTo(P.X(sq[i][0]),P.Y(sq[i][1])); ctx.closePath(); ctx.fill();
      // 기저벡터 e₁=(1,0), e₂=(0,1) 의 행선지
      function vec(x,y,col){ ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(x),P.Y(y)); ctx.stroke(); }
      var e1=M(1,0), e2=M(0,1); vec(e1[0],e1[1],'#7ab8ff'); vec(e2[0],e2[1],'#8fe3b5');
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      // e₁은 항상 x축 위(y=0)라 아래쪽 오프셋이 x축 눈금 행과 겹침 → 위쪽으로
      ctx.fillStyle='#7ab8ff'; ctx.fillText('e₁→('+e1[0]+', '+e1[1]+')', P.X(e1[0])+6, P.Y(e1[1])-10);
      ctx.fillStyle='#8fe3b5'; ctx.textAlign='right'; ctx.fillText('e₂→('+e2[0]+', '+e2[1]+')', P.X(e2[0])-10, P.Y(e2[1])-6); ctx.textAlign='left';
      // 시험용 벡터 v=(2,1): 행렬×벡터 = (각 행)·v
      var v=[2,1], Mv=[1*v[0]+k*v[1], 0*v[0]+1*v[1]];
      ctx.strokeStyle='rgba(244,160,192,0.5)'; ctx.lineWidth=1.5; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(P.X(v[0]),P.Y(v[1])); ctx.lineTo(P.X(Mv[0]),P.Y(Mv[1])); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(P.X(v[0]),P.Y(v[1]),5,0,7); ctx.fill();
      P.dot(Mv[0],Mv[1],'#f4a0c0','Mv=('+fmt(Mv[0])+', '+fmt(Mv[1])+')');
      // 계산 과정(같은 결과를 두 방법으로)
      var c1=[1,0], c2=[k,1];
      ctx.fillStyle='#f4a0c0'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('[[1,'+k+'],[0,1]]·(2,1) = (1·2+'+k+'·1, 0·2+1·1) = ('+fmt(Mv[0])+', '+fmt(Mv[1])+')', E.W/2, P.geom().bot+22);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.fillText('= 2·(첫째 열)+1·(둘째 열) = 2·(1, 0)+1·('+k+', 1) = ('+fmt(2*c1[0]+c2[0])+', '+fmt(2*c1[1]+c2[1])+')', E.W/2, P.geom().bot+42);
      E.big('행렬 [[1, '+k+'], [0, 1]] = 전단변환', '행렬은 공간을 바꾸는 변환! 격자가 기웁니다. 기저 e₁→파랑, e₂→초록 (22장 일차변환 예고)'); }
  },

  // ══════════ 21.4 행렬식 = 넓이 배율 ══════════
  { id:'ch21_04',
    enter:function(E){ this.s={a:2,b:0,c:0,d:1.5}; E.Plot.range(-4.5,4.5,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>a</label><input type="range" id="aa" min="-1" max="3" step="0.5" value="2"><output id="aao">2</output><label style="margin-left:14px">b</label><input type="range" id="bb" min="-1.5" max="1.5" step="0.5" value="0"><output id="bbo">0</output><label style="margin-left:14px">c</label><input type="range" id="cc" min="-1" max="1" step="0.5" value="0"><output id="cco">0</output><label style="margin-left:14px">d</label><input type="range" id="dd" min="-1" max="2" step="0.5" value="1.5"><output id="ddo">1.5</output></div>');
      var self=this;
      E.bind('#aa','input',function(e){ self.s.a=+e.target.value; document.getElementById('aao').textContent=(+e.target.value); E.blip(440,0.1); });
      E.bind('#bb','input',function(e){ self.s.b=+e.target.value; document.getElementById('bbo').textContent=(+e.target.value); E.blip(400,0.1); });
      E.bind('#cc','input',function(e){ self.s.c=+e.target.value; document.getElementById('cco').textContent=(+e.target.value); E.blip(380,0.1); });
      E.bind('#dd','input',function(e){ self.s.d=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value); E.blip(420,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, a=this.s.a, b=this.s.b, c=this.s.c, d=this.s.d, ctx=E.ctx, det=a*d-b*c; eqRange(P,4.5,0,0.4); P.axes();
      // 원래 단위정사각형(옅게)
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1.5; ctx.strokeRect(P.X(0), P.Y(1), P.X(1)-P.X(0), P.Y(0)-P.Y(1));
      // [[a,b],[c,d]] 가 보내는 단위정사각형: e₁→(a,c), e₂→(b,d) 가 두 변인 평행사변형
      var sq=[[0,0],[a,c],[a+b,c+d],[b,d]];
      // 넓이를 꼭짓점 좌표로 직접 잰다(신발끈 공식): 부호 있는 넓이
      var meas=0; for(var m=0;m<4;m++){ var q=sq[m], r=sq[(m+1)%4]; meas+=q[0]*r[1]-r[0]*q[1]; } meas/=2;
      ctx.fillStyle=det<0?'rgba(226,75,74,0.28)':'rgba(143,227,181,0.3)'; ctx.strokeStyle=det<0?'#e24b4a':'#8fe3b5'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(P.X(sq[0][0]),P.Y(sq[0][1])); for(var i=1;i<4;i++)ctx.lineTo(P.X(sq[i][0]),P.Y(sq[i][1])); ctx.closePath(); ctx.fill(); ctx.stroke();
      // e₁, e₂ 의 행선지를 두 변으로 표시
      ctx.lineWidth=3; ctx.strokeStyle='#7ab8ff'; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(a),P.Y(c)); ctx.stroke();
      ctx.strokeStyle='#ffd27a'; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(b),P.Y(d)); ctx.stroke();
      var note = Math.abs(det)<0.01?'det=0 → 납작하게 붕괴! (되돌릴 수 없음)':det<0?'det<0 → 뒤집힘(거울상) + 넓이 '+Math.abs(det).toFixed(2)+'배':'넓이가 '+det.toFixed(2)+'배';
      ctx.fillStyle=det<0?'#e24b4a':'#8fe3b5'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('ad − bc = '+fmt(a)+'·'+fmt(d)+' − '+fmt(b)+'·'+fmt(c)+' = '+det.toFixed(2)+'   (꼭짓점 좌표로 잰 부호 있는 넓이 = '+meas.toFixed(2)+')', E.W/2, P.geom().bot+22);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.fillText('흰 테두리 = 단위정사각형(넓이 1).  '+note, E.W/2, P.geom().bot+42);
      E.big('det [[a,b],[c,d]] = ad − bc = '+det.toFixed(2), '행렬식 = 변환의 넓이 배율! 단위정사각형(흰)이 '+Math.abs(det).toFixed(2)+'배 넓이로. '+note); }
  },

  // ══════════ 21.3 연립방정식과 역행렬 ══════════
  { id:'ch21_05',
    enter:function(E){ this.s={t:-1,b1:4,b2:0}; E.Plot.range(-6,6,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>둘째 식의 y 계수 t</label><input type="range" id="tt" min="-2" max="3" step="0.5" value="-1"><output id="tto">-1</output><label style="margin-left:14px">우변 b₁</label><input type="range" id="b1" min="0" max="6" step="0.5" value="4"><output id="b1o">4</output><label style="margin-left:14px">우변 b₂</label><input type="range" id="b2" min="-2" max="6" step="0.5" value="0"><output id="b2o">0</output></div>');
      var self=this;
      E.bind('#tt','input',function(e){ self.s.t=+e.target.value; document.getElementById('tto').textContent=(+e.target.value); E.blip(440,0.1); });
      E.bind('#b1','input',function(e){ self.s.b1=+e.target.value; document.getElementById('b1o').textContent=(+e.target.value); E.blip(420,0.1); });
      E.bind('#b2','input',function(e){ self.s.b2=+e.target.value; document.getElementById('b2o').textContent=(+e.target.value); E.blip(400,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, t=this.s.t, b1=this.s.b1, b2=this.s.b2; eqRange(P,7,1,1); P.axes();
      // A = [[1,1],[1,t]],  b = (b₁,b₂):   x + y = b₁,  x + t·y = b₂   (3장 #28 의 두 직선)
      var det=1*t-1*1;
      drawLine(P,ctx,1,1,b1,'#7ab8ff'); drawLine(P,ctx,1,t,b2,'#8fe3b5');
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('x + y = '+b1, P.X(P.xmin)+8, P.Y(P.ymax)+18);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('x '+(t<0?'− '+fmt(-t):'+ '+fmt(t))+'·y = '+b2, P.X(P.xmin)+8, P.Y(P.ymax)+36);
      ctx.fillStyle='#cfcdc6'; ctx.fillText('A = [[1, 1], [1, '+fmt(t)+']],  b = ('+fmt(b1)+', '+fmt(b2)+')', P.X(P.xmin)+8, P.Y(P.ymax)+54);
      var g=P.geom(), cx=E.W/2, msg, msg2='', head;
      if(Math.abs(det)>1e-9){
        // 역행렬(2×2): A⁻¹ = (1/det)·[[d,−b],[−c,a]] = (1/det)·[[t,−1],[−1,1]]
        var inv=[[t/det,-1/det],[-1/det,1/det]];
        var x=inv[0][0]*b1+inv[0][1]*b2, y=inv[1][0]*b1+inv[1][1]*b2;
        var cx_=(b1*t-1*b2)/det, cy_=(1*b2-1*b1)/det;   // 크라메르 공식(행렬식의 비)
        var in_=(x>=P.xmin&&x<=P.xmax&&y>=P.ymin&&y<=P.ymax);
        if(in_){ ctx.globalAlpha=E.blink(); P.dot(x,y,'#ffb27a'); ctx.globalAlpha=1; ctx.fillStyle='#ffb27a'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('('+fmt(x)+', '+fmt(y)+')', P.X(x)+10, P.Y(y)-10); }
        head='det A = 1·('+fmt(t)+') − 1·1 = '+fmt(det)+' ≠ 0 → 역행렬 A⁻¹ 이 있고 해는 하나';
        msg='A⁻¹ = (1/'+fmt(det)+')·[[s, −q], [−r, p]] = [['+fmt(inv[0][0])+', '+fmt(inv[0][1])+'], ['+fmt(inv[1][0])+', '+fmt(inv[1][1])+']]';
        msg2='x = A⁻¹b = ('+fmt(inv[0][0])+'·'+fmt(b1)+' + '+fmt(inv[0][1])+'·'+fmt(b2)+', '+fmt(inv[1][0])+'·'+fmt(b1)+' + '+fmt(inv[1][1])+'·'+fmt(b2)+') = ('+fmt(x)+', '+fmt(y)+')'+(in_?'':'  (교점이 화면 밖)')+'   ·   크라메르: ('+fmt(cx_)+', '+fmt(cy_)+')';
      } else {
        head='det A = 1·('+fmt(t)+') − 1·1 = 0 → 역행렬 없음';
        msg=(b1===b2)?'두 식이 같은 직선 → 해가 무수히 많음':'두 직선이 평행 → 해가 없음';
      }
      ctx.textAlign='center'; ctx.fillStyle='#ffd27a'; ctx.font='600 14px sans-serif'; ctx.fillText(head, E.W/2, g.bot+22);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.fillText(msg, E.W/2, g.bot+42);
      if(msg2) ctx.fillText(msg2, E.W/2, g.bot+62);
      E.big('Ax = b  →  x = A⁻¹b', '연립방정식을 행렬로! 역행렬 A⁻¹로 한 번에 풉니다. det≠0이면 유일한 해(교점)'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
