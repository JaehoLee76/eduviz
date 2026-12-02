/* 제12장 이차곡선 — 12.1 포물선·타원·쌍곡선 · 12.2 이심률 · 12.3 회전
   동작(behavior)만. 텍스트는 content/ch12.json  (회전 정확하도록 range 1.5) */
(function(){
  var TAU=Math.PI*2;
  var EVALS=[0,0.3,0.5,0.7,0.8,1,1.2,1.5,1.8];   // 화면 안에 곡선이 다 들어오는 이심률만 (e=0.9 이상 타원은 범위를 넘음)

  var scenes=[

  // ══════════ 12.1 이차곡선 ══════════
  // 12.1a 포물선 — 초점과 준선 (점 P 를 움직여 두 거리가 늘 같음을 확인)
  { id:'ch12_01',
    enter:function(E){ this.s={p:1,px:3}; E.Plot.range(-6,6,-2,6).lab('x','y');
      E.controls('<div class="ctrl"><label>초점거리 p</label><input type="range" id="pp" min="0.5" max="2" step="0.5" value="1"><output id="ppo">1</output><label style="margin-left:14px">점 P 의 x</label><input type="range" id="px" min="-3" max="3" step="1" value="3"><output id="pxo">3</output></div>');
      var self=this; E.bind('#pp','input',function(e){ self.s.p=+e.target.value; document.getElementById('ppo').textContent=(+e.target.value); E.blip(440,0.1); });
      E.bind('#px','input',function(e){ self.s.px=+e.target.value; document.getElementById('pxo').textContent=e.target.value; E.blip(420,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, p=this.s.p, ctx=E.ctx; P.axes();
      P.curve(function(x){ return x*x/(4*p); }, '#7ab8ff');
      // 준선 y=-p
      ctx.strokeStyle='rgba(244,160,192,0.7)'; ctx.lineWidth=1.5; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(-6),P.Y(-p)); ctx.lineTo(P.X(6),P.Y(-p)); ctx.stroke(); ctx.setLineDash([]);
      // 준선 라벨은 선 아래쪽(축에서 먼 방향)에 둬 x축 눈금 행과 안 겹치게
      ctx.fillStyle='#f4a0c0'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('준선 y = −'+p, P.X(3.6), P.Y(-p)+16);
      // 초점 — y축 위 점이라 기본(중앙정렬) 라벨은 y축 눈금열과 겹침 → 점 오른쪽으로
      P.dot(0,p,'#ffb27a',null);
      // 같은 거리 시연: 점 P (슬라이더로 이동)
      var px=this.s.px, py=px*px/(4*p);
      ctx.fillStyle='#ffb27a'; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      var focusFY=P.Y(p)-16, pLabelY=P.Y(py)-13;   // 기본 위치 vs 점 P 라벨(Plot.dot 기본오프셋 -13) 높이
      // p값에 따라 점 P와 초점이 화면에서 비슷한 높이로 올 수 있음 → 겹치면 그 위로 확실히 밀어올림
      if(Math.abs(P.X(px)-P.X(0))<150 && focusFY+14*0.3 > pLabelY-14*0.8-4 && focusFY-14 < pLabelY+4) focusFY = Math.min(focusFY, pLabelY-14*1.1-4);
      ctx.fillText('초점 F(0, '+p+')', P.X(0)+10, focusFY);
      ctx.strokeStyle='rgba(255,178,122,0.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(P.X(px),P.Y(py)); ctx.lineTo(P.X(0),P.Y(p)); ctx.stroke();
      ctx.strokeStyle='rgba(143,227,181,0.9)'; ctx.beginPath(); ctx.moveTo(P.X(px),P.Y(py)); ctx.lineTo(P.X(px),P.Y(-p)); ctx.stroke();
      P.dot(px,py,'#fff','P');
      var d1=Math.sqrt(px*px+(py-p)*(py-p)), d2=py+p;
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('점 P 에서 초점까지(주황) = '+d1.toFixed(2)+',  준선까지(초록) = '+d2.toFixed(2)+'  → 같음', P.X(-5.9), P.Y(5.7));
      ctx.fillText('5장의 y = ax² 로 쓰면 a = 1/(4p) = '+(1/(4*p)).toFixed(2)+'  (p 가 커질수록 a 는 작아져 넓게 벌어집니다)', P.X(-5.9), P.Y(5.2));
      E.big('x² = 4·'+p+'·y', '포물선 = 초점과 준선에서 거리가 같은 점들 (주황=초록 길이)'); }
  },

  // 12.1b 타원 — 두 초점 거리의 합 (점 P 를 타원 위에서 돌려 합이 늘 같음을 확인)
  { id:'ch12_02',
    enter:function(E){ this.s={a:4,b:2,t:50}; E.Plot.range(-6,6,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>가로 a</label><input type="range" id="ea" min="2" max="5" step="1" value="4"><output id="eao">4</output><label style="margin-left:14px">세로 b</label><input type="range" id="eb" min="1" max="3" step="1" value="2"><output id="ebo">2</output><label style="margin-left:14px">점 P 의 위치</label><input type="range" id="et" min="0" max="345" step="15" value="50"><output id="eto">50°</output></div>');
      var self=this;
      E.bind('#ea','input',function(e){ self.s.a=+e.target.value; document.getElementById('eao').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#eb','input',function(e){ self.s.b=+e.target.value; document.getElementById('ebo').textContent=e.target.value; E.blip(420,0.1); });
      E.bind('#et','input',function(e){ self.s.t=+e.target.value; document.getElementById('eto').textContent=e.target.value+'°'; E.blip(400,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, ctx=E.ctx, a=s.a, b=s.b, big=Math.max(a,b), sm=Math.min(a,b), c=Math.sqrt(big*big-sm*sm); P.axes();
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2.5; ctx.beginPath();
      for(var i=0;i<=120;i++){ var t=TAU*i/120, x=a*Math.cos(t), y=b*Math.sin(t); var X=P.X(x),Y=P.Y(y); if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      // 초점 (a>b 가정시 x축, 아니면 y축)
      var f1,f2; if(a>=b){ f1=[-c,0]; f2=[c,0]; } else { f1=[0,-c]; f2=[0,c]; }
      if(c<1e-9) P.dot(0,0,'#ffb27a','F₁=F₂ (원)'); else { P.dot(f1[0],f1[1],'#ffb27a','F₁'); P.dot(f2[0],f2[1],'#ffb27a','F₂'); }
      // 타원 위의 점 P 에서 두 초점까지
      var th=s.t*Math.PI/180, px=a*Math.cos(th), py=b*Math.sin(th);
      ctx.strokeStyle='rgba(143,227,181,0.85)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(P.X(px),P.Y(py)); ctx.lineTo(P.X(f1[0]),P.Y(f1[1])); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(P.X(px),P.Y(py)); ctx.lineTo(P.X(f2[0]),P.Y(f2[1])); ctx.stroke();
      P.dot(px,py,'#fff','P');
      var d1=Math.hypot(px-f1[0],py-f1[1]), d2=Math.hypot(px-f2[0],py-f2[1]);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('P 에서 두 초점까지: 거리 d₁ = '+d1.toFixed(2)+',  d₂ = '+d2.toFixed(2)+',  합 = '+(d1+d2).toFixed(2)+'  (= 2 × 긴 반지름 '+big+' = '+(2*big)+')', P.X(-5.9), P.Y(3.7));
      E.big('x²/'+(a*a)+' + y²/'+(b*b)+' = 1', '타원 = 두 초점까지 거리의 합이 일정 (초록 두 선의 합 = 2×'+big+')'); }
  },

  // 12.1c 쌍곡선 — 두 초점 거리의 차 (점 P 를 오른쪽 갈래에서 움직여 차가 늘 2a)
  { id:'ch12_03',
    enter:function(E){ this.s={a:2,b:2,u:0.5}; E.Plot.range(-6,6,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>a</label><input type="range" id="ha" min="1" max="3" step="1" value="2"><output id="hao">2</output><label style="margin-left:14px">b</label><input type="range" id="hb" min="1" max="3" step="1" value="2"><output id="hbo">2</output><label style="margin-left:14px">점 P 의 위치</label><input type="range" id="hu" min="-1" max="1" step="0.25" value="0.5"><output id="huo">0.5</output></div>');
      var self=this;
      E.bind('#ha','input',function(e){ self.s.a=+e.target.value; document.getElementById('hao').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#hb','input',function(e){ self.s.b=+e.target.value; document.getElementById('hbo').textContent=e.target.value; E.blip(420,0.1); });
      E.bind('#hu','input',function(e){ self.s.u=+e.target.value; document.getElementById('huo').textContent=e.target.value; E.blip(400,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, ctx=E.ctx, a=s.a, b=s.b; P.axes();
      // 점근선 y=±(b/a)x
      ctx.strokeStyle='rgba(244,160,192,0.5)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]);
      [b/a,-b/a].forEach(function(m){ ctx.beginPath(); ctx.moveTo(P.X(-6),P.Y(-6*m)); ctx.lineTo(P.X(6),P.Y(6*m)); ctx.stroke(); }); ctx.setLineDash([]);
      var asl=b/a, aslT=(asl===1?'':(asl%1===0?asl:asl.toFixed(2)));
      ctx.fillStyle='#f4a0c0'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('점근선 y = ±'+aslT+'x', P.X(3.4), P.Y(3.4*(b/a))-6);
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2.5;
      [1,-1].forEach(function(sgn){ ctx.beginPath(); var on=false;
        for(var i=-30;i<=30;i++){ var tau=i/10, x=sgn*a*Math.cosh(tau), y=b*Math.sinh(tau); if(Math.abs(x)>7||Math.abs(y)>6){on=false;continue;} var X=P.X(x),Y=P.Y(y); if(on)ctx.lineTo(X,Y); else{ctx.moveTo(X,Y);on=true;} } ctx.stroke(); });
      var c=Math.sqrt(a*a+b*b); P.dot(-c,0,'#ffb27a','F₁'); P.dot(c,0,'#ffb27a','F₂');
      // 오른쪽 갈래 위의 점 P = (a·cosh u, b·sinh u) → 두 초점까지 거리와 그 차
      var px=a*Math.cosh(s.u), py=b*Math.sinh(s.u);
      ctx.strokeStyle='rgba(143,227,181,0.85)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(P.X(px),P.Y(py)); ctx.lineTo(P.X(-c),P.Y(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(P.X(px),P.Y(py)); ctx.lineTo(P.X(c),P.Y(0)); ctx.stroke();
      P.dot(px,py,'#fff','P');
      var d1=Math.hypot(px+c,py), d2=Math.hypot(px-c,py);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('초점은 c = √(a²+b²) = '+c.toFixed(2)+' 만큼 떨어진 F₁(−'+c.toFixed(2)+', 0), F₂('+c.toFixed(2)+', 0)', P.X(-5.9), P.Y(3.7));
      ctx.fillText('P 에서 두 초점까지: d₁ = '+d1.toFixed(2)+',  d₂ = '+d2.toFixed(2)+',  차 d₁ − d₂ = '+(d1-d2).toFixed(2)+'  (= 2a = '+(2*a)+')', P.X(-5.9), P.Y(3.2));
      var sl=b/a, slT=(sl===1?'':(sl%1===0?sl:sl.toFixed(2)));
      E.big('x²/'+(a*a)+' − y²/'+(b*b)+' = 1', '쌍곡선 = 두 초점까지 거리의 차가 일정 · 점근선 y = ±'+slT+'x'); }
  },

  // ══════════ 12.2 통일: 이심률 ══════════
  // ★이심률 e 하나로 타원→포물선→쌍곡선 morph (화면 안에 모두 들어오는 e 값만 고름)
  { id:'ch12_04',
    enter:function(E){ this.s={i:2}; E.Plot.range(-7,5,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>이심률 e</label><input type="range" id="ec" min="0" max="8" step="1" value="2"><output id="eco">0.5</output></div>');
      var self=this; E.bind('#ec','input',function(e){ self.s.i=+e.target.value; document.getElementById('eco').textContent=EVALS[self.s.i]; E.blip(420+EVALS[self.s.i]*200,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ee=EVALS[this.s.i], ctx=E.ctx, l=1.2; P.axes();
      P.dot(0,0,'#ffb27a','초점');
      // 준선 x = l/e (e>0)
      if(ee>0){ var dx=l/ee; ctx.strokeStyle='rgba(244,160,192,0.7)'; ctx.lineWidth=1.5; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(dx),P.Y(-4)); ctx.lineTo(P.X(dx),P.Y(4)); ctx.stroke(); ctx.setLineDash([]);
        if(dx<5){ ctx.fillStyle='#f4a0c0'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('준선', P.X(dx)+6, P.Y(-3.3)); } }
      // 극형식 r = l/(1+e cosθ) — 분모가 음수가 되는 구간의 r<0 점들이 쌍곡선의 다른 갈래
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2.5; ctx.beginPath(); var on=false;
      for(var i=0;i<=720;i++){ var th=TAU*i/720, den=1+ee*Math.cos(th); if(Math.abs(den)<0.05){on=false;continue;} var r=l/den; if(Math.abs(r)>14){on=false;continue;}
        var x=r*Math.cos(th), y=r*Math.sin(th); if(Math.abs(x)>8||Math.abs(y)>6){on=false;continue;} var X=P.X(x),Y=P.Y(y); if(on)ctx.lineTo(X,Y); else{ctx.moveTo(X,Y);on=true;} } ctx.stroke();
      // 곡선 위 한 점 Q(θ=70°) 에서 초점까지 / 준선까지 거리의 비
      var t0=70*Math.PI/180, rq=l/(1+ee*Math.cos(t0)), qx=rq*Math.cos(t0), qy=rq*Math.sin(t0);
      ctx.fillStyle='#8fe3b5'; ctx.beginPath(); ctx.arc(P.X(qx),P.Y(qy),5,0,TAU); ctx.fill();
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      if(ee>0){ var df=Math.hypot(qx,qy), dd=Math.abs(l/ee-qx);
        ctx.fillText('초록 점 Q: 초점까지 '+df.toFixed(2)+' ÷ 준선까지 '+dd.toFixed(2)+' = '+(df/dd).toFixed(2)+' = e', P.X(-6.9), P.Y(3.7)); }
      else ctx.fillText('e = 0: 준선이 한없이 멀어져 거리의 비가 0 이 되고, 초점에서 늘 같은 거리 '+l+' 인 점들 = 원', P.X(-6.9), P.Y(3.7));
      var kind = ee<1?(ee===0?'원 (e = 0)':'타원 (e < 1)') : ee===1?'포물선 (e = 1)' : '쌍곡선 (e > 1, 두 갈래)';
      E.big('이심률 e = '+ee.toFixed(1)+'  →  '+kind, '★하나의 정의(초점거리/준선거리 = e)로 세 곡선이 연결! e만 바꿔보세요'); }
  },

  // ══════════ 12.3 회전 ══════════
  // 타원을 회전 → xy 항 등장 (10장 복소수 회전 회수) — A, B, C 와 B²−4AC 를 실계산
  { id:'ch12_05',
    enter:function(E){ this.s={deg:0}; E.Plot.range(-6,6,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>회전각 φ</label><input type="range" id="rt" min="0" max="90" step="15" value="0"><output id="rto">0°</output></div>');
      var self=this; E.bind('#rt','input',function(e){ self.s.deg=+e.target.value; document.getElementById('rto').textContent=e.target.value+'°'; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, a=3.5, b=1.6, phi=this.s.deg*Math.PI/180, cs=Math.cos(phi), sn=Math.sin(phi); P.axes();
      // 원래 타원 옅게
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1.5; ctx.beginPath();
      for(var i=0;i<=120;i++){ var t=TAU*i/120; var X=P.X(a*Math.cos(t)),Y=P.Y(b*Math.sin(t)); if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      // 회전 타원
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2.5; ctx.beginPath();
      for(var j=0;j<=120;j++){ var u=TAU*j/120, x0=a*Math.cos(u), y0=b*Math.sin(u), x=x0*cs-y0*sn, y=x0*sn+y0*cs; var X2=P.X(x),Y2=P.Y(y); if(j===0)ctx.moveTo(X2,Y2); else ctx.lineTo(X2,Y2); } ctx.stroke();
      // 장축 방향
      ctx.strokeStyle='rgba(255,178,122,0.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(P.X(-a*cs),P.Y(-a*sn)); ctx.lineTo(P.X(a*cs),P.Y(a*sn)); ctx.stroke();
      // 거의 수직(φ≈90°)이면 장축 끝이 상단에 몰려 y축 이름 라벨과 겹치므로 그때만 아래쪽에
      var majBelow = Math.abs(cs) < 0.3;
      ctx.fillStyle='#ffb27a'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('장축 (φ='+this.s.deg+'°)', P.X(a*cs)+6, P.Y(a*sn)+(majBelow?16:-4));
      // 회전한 타원의 식 A x² + B xy + C y² = 1 : (x', y') = 되돌린 좌표를 (x'/a)² + (y'/b)² = 1 에 넣어 전개
      function z0(t){ return Math.abs(t)<1e-12?0:t; }
      var A=cs*cs/(a*a)+sn*sn/(b*b), B=z0(2*sn*cs*(1/(a*a)-1/(b*b))), C=sn*sn/(a*a)+cs*cs/(b*b), disc=B*B-4*A*C;
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('식 A·x² + B·xy + C·y² = 1 에서  A = '+A.toFixed(4)+',  B = '+B.toFixed(4)+',  C = '+C.toFixed(4), P.X(-5.9), P.Y(3.7));
      ctx.fillText('B² − 4AC = '+disc.toFixed(4)+'  (φ 를 바꿔도 같은 값, 음수 → 타원)', P.X(-5.9), P.Y(3.2));
      E.big('φ = '+this.s.deg+'° 회전', this.s.deg===0?'축에 나란한 표준형 (xy 항 없음)':'기울면 식에 xy 항 등장 — 회전변환(10장)으로 표준형 복원'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
