/* 제9장 평면벡터 — 9.1 벡터와 계산 · 9.2 벡터의 응용
   동작(behavior)만. 텍스트는 content/ch9.json */
(function(){
  // Plot 좌표 위에 화살표(벡터) 그리기
  function vec(P,ctx,ox,oy,x,y,col,lab){
    var X0=P.X(ox),Y0=P.Y(oy),X1=P.X(x),Y1=P.Y(y);
    ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(X0,Y0); ctx.lineTo(X1,Y1); ctx.stroke();
    var ang=Math.atan2(Y1-Y0,X1-X0);
    ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(X1,Y1);
    ctx.lineTo(X1-13*Math.cos(ang-0.4),Y1-13*Math.sin(ang-0.4));
    ctx.lineTo(X1-13*Math.cos(ang+0.4),Y1-13*Math.sin(ang+0.4)); ctx.fill();
    if(lab){ var left=(X1<X0-1); ctx.fillStyle=col; ctx.font='600 16px sans-serif'; ctx.textAlign=left?'right':'left'; ctx.fillText(lab, X1+(left?-8:8), Y1-8); }
  }

  var scenes=[

  // ══════════ 9.1 벡터와 계산 ══════════
  // 9.1a 벡터란 — 크기와 방향 (같은 성분이면 어디에 놓아도 같은 벡터)
  { id:'ch9_01',
    enter:function(E){ this.s={x:3,y:4,sx:1}; E.Plot.range(-2,6,-2,6).lab('x','y');
      E.controls('<div class="ctrl"><label>x 성분</label><input type="range" id="vx" min="-1" max="5" step="1" value="3"><output id="vxo">3</output><label style="margin-left:14px">y 성분</label><input type="range" id="vy" min="-1" max="5" step="1" value="4"><output id="vyo">4</output><label style="margin-left:14px">옮겨 놓기</label><input type="range" id="vs" min="-1" max="1" step="1" value="1"><output id="vso">1</output></div>');
      var self=this;
      E.bind('#vx','input',function(e){ self.s.x=+e.target.value; document.getElementById('vxo').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#vy','input',function(e){ self.s.y=+e.target.value; document.getElementById('vyo').textContent=e.target.value; E.blip(420,0.1); });
      E.bind('#vs','input',function(e){ self.s.sx=+e.target.value; document.getElementById('vso').textContent=e.target.value; E.blip(400,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, ctx=E.ctx, x=s.x, y=s.y, mag=Math.sqrt(x*x+y*y); P.axes();
      // 성분 점선
      ctx.strokeStyle='rgba(244,160,192,0.6)'; ctx.lineWidth=1.5; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(x),P.Y(0)); ctx.lineTo(P.X(x),P.Y(y)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#f4a0c0'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('x='+x, (P.X(0)+P.X(x))/2, P.Y(0)-10);
      ctx.textAlign=(x>=0?'left':'right'); ctx.fillText('y='+y, P.X(x)+(x>=0?6:-6), y>=0 ? (P.Y(0)+P.Y(y))/2 : P.Y(0)+10);
      // 같은 성분의 복사본: 시작점 (sx, −1) 에서 성분 (x, y) 만큼 — 옮겨도 같은 벡터
      var gx=s.sx, gy=-1; ctx.globalAlpha=0.55; vec(P,ctx,gx,gy,gx+x,gy+y,'#8fe3b5','v′'); ctx.globalAlpha=1;
      vec(P,ctx,0,0,x,y,'#7ab8ff','v');
      // 점(위치)과 벡터(이동량)의 구분: 흰 점 = 원점에서 출발한 v 의 끝점
      P.dot(x,y,'#fff',null);
      var gl=Math.sqrt(x*x+y*y);
      ctx.fillStyle='#8fe3b5'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('초록 v′ 은 v 를 옮겨 놓은 화살표입니다. 둘 다 오른쪽으로 '+x+', 위로 '+y+' 만큼 가므로 길이 '+(gl%1===0?gl:gl.toFixed(2))+' 로 같은 벡터이고, 흰 점은 원점에서 출발한 v 의 끝점 자리입니다', P.X(-1.9), P.Y(5.7));
      E.big('v = ('+x+', '+y+'),  |v| = √('+(x*x)+'+'+(y*y)+') = '+(mag%1===0?mag:mag.toFixed(2)), '벡터 = 크기 + 방향 (성분으로 표현, 크기는 거리공식)'); }
  },

  // 9.1b 벡터의 덧셈 — 삼각형/평행사변형 법칙
  { id:'ch9_02',
    enter:function(E){ this.s={bx:1,by:3}; E.Plot.range(-1,7,-1,6).lab('x','y');
      E.controls('<div class="ctrl"><label>b의 x</label><input type="range" id="bx" min="-1" max="4" step="1" value="1"><output id="bxo">1</output><label style="margin-left:14px">b의 y</label><input type="range" id="by" min="-1" max="4" step="1" value="3"><output id="byo">3</output></div>');
      var self=this;
      E.bind('#bx','input',function(e){ self.s.bx=+e.target.value; document.getElementById('bxo').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#by','input',function(e){ self.s.by=+e.target.value; document.getElementById('byo').textContent=e.target.value; E.blip(420,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, ctx=E.ctx, ax=3,ay=1, bx=s.bx,by=s.by, sx2=ax+bx, sy2=ay+by; P.axes();
      // 평행사변형 점선
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(P.X(ax),P.Y(ay)); ctx.lineTo(P.X(sx2),P.Y(sy2)); ctx.moveTo(P.X(bx),P.Y(by)); ctx.lineTo(P.X(sx2),P.Y(sy2)); ctx.stroke(); ctx.setLineDash([]);
      vec(P,ctx,0,0,ax,ay,'#7ab8ff','a');
      vec(P,ctx,ax,ay,sx2,sy2,'#8fe3b5',null);   // b를 a 끝에 (삼각형법칙) — 라벨은 화살표 중간(끝점은 a+b 라벨 자리)
      ctx.fillStyle='#8fe3b5'; ctx.font='600 16px sans-serif'; ctx.textAlign='left'; ctx.fillText('b', P.X(ax+bx/2)+8, P.Y(ay+by/2)+14);
      vec(P,ctx,0,0,sx2,sy2,'#ffb27a','a+b');
      E.big('a + b = ('+ax+'+'+bx+', '+ay+'+'+by+') = ('+sx2+', '+sy2+')', '성분끼리 더하기 = 화살표 이어붙이기(삼각형 법칙)'); }
  },

  // 9.1c 실수배 — 스칼라 곱
  { id:'ch9_03',
    enter:function(E){ this.s={k:2}; E.Plot.range(-5,5,-4,5).lab('x','y');
      E.controls('<div class="ctrl"><label>실수배 k</label><input type="range" id="kk" min="-2" max="2" step="0.5" value="2"><output id="kko">2</output></div>');
      var self=this; E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=(+e.target.value); E.blip(420+self.s.k*60,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, k=this.s.k, ctx=E.ctx, ax=2,ay=1.5; P.axes();
      // 원본 옅게
      ctx.globalAlpha=0.4; vec(P,ctx,0,0,ax,ay,'#7ab8ff','a'); ctx.globalAlpha=1;
      if(k!==0) vec(P,ctx,0,0,k*ax,k*ay,'#ffb27a','('+k+')a');
      var note = k<0?'음수 → 방향 반대 + 크기 '+Math.abs(k)+'배' : k===0?'0배 → 영벡터(점)' : k<1?'0~1 → 같은 방향, 짧아짐' : '1보다 큼 → 같은 방향, 길어짐';
      E.big(k+' · a = ('+(k*ax)+', '+(k*ay)+')', note+'  (방향은 그대로/반대, 크기만 '+Math.abs(k)+'배)'); }
  },

  // ══════════ 9.2 벡터의 응용 ══════════
  // 9.2a 내적 — a·b = |a||b|cosθ (성분식 = 각도식을 숫자로 확인)
  { id:'ch9_04',
    enter:function(E){ this.s={deg:60}; E.Plot.range(-4,5,-3,5).lab('x','y');
      E.controls('<div class="ctrl"><label>b의 방향 θ (도)</label><input type="range" id="bt" min="0" max="180" step="15" value="60"><output id="bto">60°</output></div>');
      var self=this; E.bind('#bt','input',function(e){ self.s.deg=+e.target.value; document.getElementById('bto').textContent=e.target.value+'°'; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, ax=4,ay=0, R=3, t=this.s.deg*Math.PI/180, bx=R*Math.cos(t), by=R*Math.sin(t); P.axes();
      var dot=ax*bx+ay*by, ma=Math.sqrt(ax*ax+ay*ay), mb=R, perp=Math.abs(dot)<0.001;
      if(Math.abs(dot)<1e-9) dot=0;
      var dotAng=ma*mb*Math.cos(t); if(Math.abs(dotAng)<1e-9) dotAng=0;
      var bxs=(Math.abs(bx)<1e-9?0:bx).toFixed(3), bys=(Math.abs(by)<1e-9?0:by).toFixed(3);
      // b 의 그림자(a 방향 정사영): x축 위 (0,0)~(bx,0), 수선은 점선
      ctx.strokeStyle='rgba(143,227,181,0.35)'; ctx.lineWidth=1.5; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(P.X(bx),P.Y(by)); ctx.lineTo(P.X(bx),P.Y(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle='rgba(143,227,181,0.9)'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(bx),P.Y(0)); ctx.stroke();
      // 사이각 θ 호
      ctx.strokeStyle='rgba(255,178,122,0.85)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(P.X(0),P.Y(0),24,0,-t,true); ctx.stroke();
      var mt=t/2; ctx.fillStyle='#ffb27a'; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText('θ='+this.s.deg+'°', P.X(0)+34*Math.cos(mt), P.Y(0)-34*Math.sin(mt)); ctx.textBaseline='alphabetic';
      vec(P,ctx,0,0,ax,ay,'#7ab8ff',null);
      // a가 x축 위(y=0)에 놓여 있어: 위로 두면 θ 호 라벨과, 축 바로 아래 두면 x축 눈금 행과 겹침
      // → 벡터 중간 아래 먼 자리(둘 다에서 떨어진 곳)에 중앙정렬로 배치
      ctx.fillStyle='#7ab8ff'; ctx.font='600 16px sans-serif'; ctx.textAlign='center';
      ctx.fillText('a  |a|='+ma.toFixed(0), P.X(ax/2), P.Y(ay)+34);
      vec(P,ctx,0,0,bx,by,'#8fe3b5','b  |b|='+mb.toFixed(0));
      if(perp){ ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2; ctx.strokeRect(P.X(0),P.Y(0)-16,16,16); }
      // 같은 값을 두 길로 계산: 성분식과 각도식
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('성분으로: a·b = 4·('+bxs+') + 0·('+bys+') = '+dot.toFixed(2), P.X(-3.9), P.Y(4.7));
      ctx.fillText('각도로: a·b = |a||b|cos'+this.s.deg+'° = 4×3×'+Math.cos(t).toFixed(3)+' = '+dotAng.toFixed(2), P.X(-3.9), P.Y(4.2));
      ctx.fillStyle='#8fe3b5'; ctx.fillText('초록 그림자 = b 를 a 방향에 비춘 길이 |b|cosθ = '+bxs+' → a·b = |a| × 그림자', P.X(-3.9), P.Y(3.7));
      E.big('a · b = '+dot.toFixed(2)+'  ( = |a||b|cos'+this.s.deg+'° )', perp?'θ=90° → 내적 = 0 → 수직! (6장 #44에서 다룸)':'내적 = 성분곱의 합 = |a||b|cosθ'); }
  },

  // 9.2b 응용 — 내적으로 수직 판정 (a=(2,1), 슬라이더 = 두 벡터 사이각 → 90° 에서 정확히 b=(−1, 2))
  { id:'ch9_05',
    enter:function(E){ this.s={deg:70}; E.Plot.range(-4,4,-3,4).lab('x','y');
      E.controls('<div class="ctrl"><label>a와 b의 사이각 (도)</label><input type="range" id="bt" min="30" max="180" step="10" value="70"><output id="bto">70°</output></div>');
      var self=this; E.bind('#bt','input',function(e){ self.s.deg=+e.target.value; document.getElementById('bto').textContent=e.target.value+'°'; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx; P.axes();
      var ax=2, ay=1, mb=Math.sqrt(5), phi=this.s.deg*Math.PI/180;
      var aA=Math.atan2(ay,ax), bA=aA+phi;                // b 는 a 에서 φ 만큼 반시계로 돌린 방향, |b| = |a| = √5
      var bx=mb*Math.cos(bA), by=mb*Math.sin(bA);
      var dot=ax*bx+ay*by; if(Math.abs(dot)<1e-9) dot=0;   // 실계산 내적 (수직이면 정확히 0)
      var perp=(dot===0);
      var bxs=(Math.abs(bx)<1e-9?0:bx).toFixed(3), bys=(Math.abs(by)<1e-9?0:by).toFixed(3);
      vec(P,ctx,0,0,ax,ay,'#7ab8ff',null);
      vec(P,ctx,0,0,bx,by,'#8fe3b5',null);
      // 라벨: a 는 끝점 오른쪽 아래, b 는 끝점 위쪽(b 가 a 에서 반시계로 돌아 위쪽에 있음)
      ctx.font='600 16px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='#7ab8ff'; ctx.fillText('a=(2,1)', P.X(ax)+10, P.Y(ay)+22);
      ctx.fillStyle='#8fe3b5'; ctx.textAlign=(bx<ax-0.3?'right':'left'); ctx.fillText('b=('+bxs+', '+bys+')', P.X(bx)+(bx<ax-0.3?-10:10), P.Y(by)+(by>=0?-12:24));
      // 두 벡터 사이 호(angle) — 화면 y축 반전이므로 각도 부호 음수
      ctx.strokeStyle=perp?'rgba(255,178,122,0.9)':'rgba(255,255,255,0.4)'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.arc(P.X(0),P.Y(0),22,-aA,-bA,true); ctx.stroke();
      var mA=(aA+bA)/2;
      ctx.fillStyle=perp?'#ffb27a':'rgba(223,238,251,0.9)'; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText('θ='+this.s.deg+'°', P.X(0)+34*Math.cos(mA), P.Y(0)-34*Math.sin(mA)); ctx.textBaseline='alphabetic';
      if(perp){ // 직각기호(작은 사각형) — a·b=0 일 때만
        ctx.save(); ctx.translate(P.X(0),P.Y(0)); ctx.scale(1,-1); ctx.rotate(aA);
        ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2; ctx.strokeRect(0,0,15,15); ctx.restore(); }
      ctx.fillStyle=perp?'#ffb27a':'#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      var kind=perp?'내적이 0 이므로 두 벡터는 수직입니다':(dot>0?'내적이 양수이므로 사이각이 90° 보다 작습니다 (예각)':'내적이 음수이므로 사이각이 90° 보다 큽니다 (둔각)');
      ctx.fillText(kind, P.X(-3.9), P.Y(3.6));
      E.big('a · b = 2·('+bxs+') + 1·('+bys+') = '+dot.toFixed(2), perp?'내적 = 0  →  두 벡터 수직(직교)! ⊥':'내적 = 성분곱의 합 = |a||b|cosθ'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
