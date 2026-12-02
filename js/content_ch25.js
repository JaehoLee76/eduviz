/* 제25장 엄밀한 극한 — 25.1 ε-N · 25.2 ε-δ·연속
   동작(behavior)만. 텍스트는 content/ch25.json */
(function(){
  // 가로·세로 눈금 길이를 같게: x범위(±hx, 중심 cx)를 기준으로 y범위를 캔버스 비율에 맞춰 잡는다
  function eqRange(P,hx,cx,cy){ var g=P.geom(), hy=hx*g.h/g.w; P.xmin=cx-hx; P.xmax=cx+hx; P.ymin=cy-hy; P.ymax=cy+hy; }
  var scenes=[

  // ══════════ 25.1 ε-N 논법 ══════════
  { id:'ch25_01',
    enter:function(E){ this.s={eps:0.4}; E.Plot.range(0,14,0,2.6).lab('n','aₙ');
      E.controls('<div class="ctrl"><label>허용오차 ε</label><input type="range" id="ee" min="0.1" max="0.8" step="0.1" value="0.4"><output id="eeo">0.4</output></div>');
      var self=this; E.bind('#ee','input',function(e){ self.s.eps=+e.target.value; document.getElementById('eeo').textContent=(+e.target.value).toFixed(1); E.blip(700-self.s.eps*300,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, eps=this.s.eps, ctx=E.ctx, L=1; P.axes();
      // ε 밴드
      ctx.fillStyle='rgba(255,178,122,0.14)'; ctx.fillRect(P.X(0),P.Y(L+eps),P.X(14)-P.X(0),P.Y(L-eps)-P.Y(L+eps));
      ctx.strokeStyle='#ffb27a'; ctx.lineWidth=1.5; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(L)); ctx.lineTo(P.X(14),P.Y(L)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#ffb27a'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('극한 L = 1', P.X(11.6), P.Y(L)-6);
      ctx.fillText('L ± ε', P.X(11.6), P.Y(L+eps)-4);
      // N 계산: |aₙ−1| = 1/n < ε ⟺ n > 1/ε.  n>N 이면 항상 n>1/ε 가 되는 가장 작은 N = ⌊1/ε⌋
      var N=Math.floor(1/eps+1e-9);
      ctx.strokeStyle='rgba(143,227,181,0.6)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(P.X(N),P.Y(0)); ctx.lineTo(P.X(N),P.Y(2.6)); ctx.stroke();
      ctx.fillStyle='#8fe3b5'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('N='+N, P.X(N), P.Y(2.6)+0);
      var outAfter=0;
      for(var n=1;n<=13;n++){ var v=1+1/n, inb=(n>N); P.dot(n,v, inb?'#8fe3b5':'#7ab8ff'); if(inb && Math.abs(v-L)>=eps-1e-12) outAfter++; }
      ctx.fillStyle='#7ab8ff'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('aₙ = 1 + 1/n', P.X(3.3), P.Y(1+1/3)-8);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('|aₙ−1| = 1/n < ε  ⟺  n > 1/ε = '+(1/eps).toFixed(2)+'  →  N = '+N+'.   n>N 인 항 중 띠 밖에 있는 것: '+outAfter+'개,  N번째 항의 오차 1/N = '+(1/N).toFixed(2)+' (ε 이상이라 띠 밖)', E.W/2, P.geom().bot+38);
      E.big('∀ε>0  ∃N  :  n>N ⟹ |aₙ−1|<ε  ('+'ε='+eps.toFixed(1)+'→N='+N+')', 'ε-N 논법 — 아무리 좁은 ε 띠를 줘도, 그 후 모든 항이 띠 안인 N이 존재! 극한의 엄밀한 정의'); }
  },

  // ══════════ 25.2 ε-δ 논법 ══════════
  { id:'ch25_02',
    enter:function(E){ this.s={eps:1,del:0.5}; E.Plot.range(-1,4,-1,6).lab('x','y');
      E.controls('<div class="ctrl"><label>목표오차 ε</label><input type="range" id="ee" min="0.4" max="2" step="0.2" value="1"><output id="eeo">1.0</output><label style="margin-left:14px">입력 폭 δ</label><input type="range" id="dl" min="0.1" max="1.5" step="0.1" value="0.5"><output id="dlo">0.5</output></div>');
      var self=this; E.bind('#ee','input',function(e){ self.s.eps=+e.target.value; document.getElementById('eeo').textContent=(+e.target.value).toFixed(1); E.blip(440,0.1); });
      E.bind('#dl','input',function(e){ self.s.del=+e.target.value; document.getElementById('dlo').textContent=(+e.target.value).toFixed(1); E.blip(520,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, eps=this.s.eps, del=this.s.del, ctx=E.ctx, a=1, L=2; eqRange(P,3.5,1.5,2.0); P.axes(); // f(x)=2x, lim x→1 =2
      function f(x){return 2*x;}
      // ε 띠(가로, 출력) + δ 띠(세로, 입력). δ 는 직접 정한다
      var g=P.geom();
      ctx.fillStyle='rgba(255,178,122,0.12)'; ctx.fillRect(g.left,P.Y(L+eps),g.w,P.Y(L-eps)-P.Y(L+eps));
      ctx.fillStyle='rgba(122,184,255,0.14)'; ctx.fillRect(P.X(a-del),g.top,P.X(a+del)-P.X(a-del),g.h);
      ctx.save(); ctx.beginPath(); ctx.rect(g.left,g.top,g.w,g.h); ctx.clip(); P.curve(f,'#8fe3b5'); ctx.restore();
      ctx.fillStyle='#8fe3b5'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f(x) = 2x', P.X(2.5), P.Y(f(2.5))-8);
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(g.left,P.Y(L)); ctx.lineTo(g.right,P.Y(L)); ctx.stroke(); ctx.setLineDash([]);
      P.dot(a,L,'#ffb27a','(1, 2)');
      ctx.fillStyle='#ffb27a'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('ε', P.X(3.4), P.Y(L+eps)-4);
      ctx.fillStyle='#7ab8ff'; ctx.fillText('δ', P.X(a+del)+3, P.Y(P.ymin)-8);
      // δ 띠 안의 모든 x(x=a 제외)에서 |f(x)−2| 가 ε 안인지 실제로 잰다: 열린 구간의 끝값 오차가 상한
      var edge=Math.max(Math.abs(f(a-del)-L),Math.abs(f(a+del)-L)), maxIn=0;
      for(var i=1;i<=999;i++){ if(i===500) continue; var xx=a-del+2*del*i/1000; maxIn=Math.max(maxIn,Math.abs(f(xx)-L)); }
      var ok=(edge<=eps+1e-9&&maxIn<eps);
      ctx.textAlign='center'; ctx.fillStyle=ok?'#8fe3b5':'#f0888a'; ctx.font='600 14px sans-serif';
      ctx.fillText('δ띠 안(x≠1)에서 |f(x)−2|가 가장 커지는 값 ≈ '+edge.toFixed(2)+'  '+(ok?'≤':'>')+'  ε = '+eps.toFixed(1)+'  →  '+(ok?'성공: 이 δ로 충분':'실패: δ를 더 줄여야 함'), E.W/2, g.bot+22);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.fillText('|2x−2| = 2|x−1| < ε  ⟺  |x−1| < ε/2 = '+(eps/2).toFixed(1)+'  →  δ ≤ ε/2 이면 모두 성공 (더 작은 δ도 됩니다)', E.W/2, g.bot+42);
      E.big('∀ε ∃δ : 0<|x−1|<δ ⟹ |f(x)−2|<ε   (δ='+del.toFixed(1)+')', 'ε-δ 논법 — 출력 오차 ε를 정하면, 그걸 보장하는 입력 폭 δ를 찾을 수 있습니다. 함수 극한의 엄밀한 정의'); }
  },

  // ══════════ 25.2 연속의 엄밀한 정의 ══════════
  { id:'ch25_03',
    // ty: 0=연속, 1=구멍(f(a) 없음), 2=구멍+값이 따로, 3=점프
    enter:function(E){ this.s={ty:0}; E.Plot.range(-1,4,-1,6).lab('x','y');
      E.controls('<div class="ctrl"><label>함수 모양</label><input type="range" id="ty" min="0" max="3" step="1" value="0"><output id="tyo">연속</output></div>');
      var self=this, names=['연속','구멍','값이 따로','점프'];
      E.bind('#ty','input',function(e){ self.s.ty=+e.target.value; document.getElementById('tyo').textContent=names[self.s.ty]; E.blip(440+self.s.ty*60,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, a=2, ty=this.s.ty; eqRange(P,3.2,1.5,1.9); P.axes();
      function base(x){return 0.8*x+0.6;}
      function f(x){ if(ty===3&&x>=a) return base(x)+1.6; if((ty===1||ty===2)&&x===a) return ty===2?base(a)+1.4:NaN; return base(x); }
      var h=1e-6, left=f(a-h), right=f(a+h), fa=f(a), hasLim=Math.abs(left-right)<1e-4, lim=(left+right)/2;
      var c1=isFinite(fa), c2=hasLim, c3=c1&&c2&&Math.abs(fa-lim)<1e-4;
      // 곡선: 왼쪽 가지와 오른쪽 가지를 따로 그린다(a 에서 끊김 표현)
      var g=P.geom(); ctx.save(); ctx.beginPath(); ctx.rect(g.left,g.top,g.w,g.h); ctx.clip();
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.moveTo(P.X(P.xmin),P.Y(f(P.xmin))); ctx.lineTo(P.X(a),P.Y(left)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(P.X(a),P.Y(right)); ctx.lineTo(P.X(P.xmax),P.Y(f(P.xmax))); ctx.stroke(); ctx.restore();
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('f', P.X(3.2), P.Y(f(3.2))-8);
      // 극한값 자리: 속 빈 원(왼쪽·오른쪽 가지 끝), f(a): 속 찬 점
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(P.X(a),P.Y(left),6,0,7); ctx.stroke();
      if(!hasLim){ ctx.beginPath(); ctx.arc(P.X(a),P.Y(right),6,0,7); ctx.stroke(); }
      if(c1){ ctx.globalAlpha=E.blink(); P.dot(a,fa,'#ffb27a'); ctx.globalAlpha=1; }
      ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.lineWidth=1; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(P.X(a),P.Y(P.ymin)); ctx.lineTo(P.X(a),P.Y(Math.max(left,right,c1?fa:left))); ctx.stroke(); ctx.setLineDash([]);
      var yes='#8fe3b5', no='#f0888a';
      ctx.textAlign='center'; ctx.font='600 14px sans-serif';
      ctx.fillStyle=c1?yes:no; ctx.fillText('1) f(2) '+(c1?'= '+fa.toFixed(2)+' (정의됨)':'가 정의되지 않음 (구멍)'), E.W/2, g.bot+22);
      ctx.fillStyle=c2?yes:no; ctx.fillText('2) 극한: 왼쪽에서 '+left.toFixed(2)+', 오른쪽에서 '+right.toFixed(2)+(c2?' → 극한 '+lim.toFixed(2)+' 존재':' → 극한이 없음 (점프)'), E.W/2, g.bot+42);
      ctx.fillStyle=c3?yes:no; ctx.fillText('3) 극한 = 함숫값 ?  '+(c3?'일치 → 연속':(c1&&c2?'극한 '+lim.toFixed(2)+' ≠ f(2) '+fa.toFixed(2)+' → 연속이 아님':'→ 연속이 아님')), E.W/2, g.bot+62);
      E.big(c3?'연속:  lim(x→a) f(x) = f(a)':'연속이 아님: 세 조건 중 하나가 깨짐', '엄밀한 연속 = 극한값이 함숫값과 일치(17장 #98의 정밀판). 구멍·값이 따로·점프는 각각 1)·3)·2)가 깨진 모양'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
