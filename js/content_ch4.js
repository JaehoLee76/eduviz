/* 제4장 부등식 — 4.1 기본 성질 · 4.2 해법 · 4.3 집합·명제·조건 */
(function(){
  function ez(p){ p=Math.max(0,Math.min(1,p)); return p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2; }
  function sg(v){ v=Math.round(v*100)/100; return v<0?'−'+(-v):''+v; }   // 음수는 −(유니코드 마이너스)로 표기

  var scenes = [

  // ══════════ 4.1 부등식의 기본 성질 ══════════
  // 1과 3 에 슬라이더로 고른 수 k 를 곱한다 — 음수는 모두 뒤집고 양수는 그대로임을 k 를 바꿔 가며 확인
  { id:'ch4_01',
    enter:function(E){ this.s={p:0,tgt:0,auto:false,a:1,b:3,k:-1}; E.NL.range(-10,10); E.setOn([]);
      E.controls('<div class="ctrl"><label>곱하는 수 k</label><input type="range" id="mk" min="-3" max="3" step="1" value="-1"><output id="mko">−1</output></div>');
      var self=this;
      E.bind('#mk','input',function(e){ var v=+e.target.value; self.s.k=v; document.getElementById('mko').textContent=sg(v); self.s.p=0; self.s.tgt=0; self.s.auto=false; E.blip(420+v*30,0.1); }); },
    tap:function(E){ var s=this.s; if(s.p>=1){ s.p=0; s.tgt=0; s.auto=false; E.blip(340,0.12); } else { s.tgt=1; s.auto=false; E.blip(540,0.15); } },
    back:function(E){ E.NL.step(); E.NL.draw(); },
    draw:function(E){ var s=this.s, ctx=E.ctx, k=s.k; var tgt=s.auto?1:(s.tgt||0); if(s.p<tgt) s.p=Math.min(tgt,s.p+0.012); if(s.auto&&s.p>=1)s.auto=false;
      var mp=ez(s.p), f=1+(k-1)*mp, a=s.a*f, b=s.b*f, y=E.NL.yy();
      // 0 기준 반사선(애니 중 옅게)
      if(s.p>0&&s.p<1){ ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(E.NL.px(0),y-60); ctx.lineTo(E.NL.px(0),y+60); ctx.stroke(); ctx.setLineDash([]); }
      E.NL.dot(a,'#7ab8ff',8); E.NL.dot(b,'#ffb27a',8);
      ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('a = '+Math.round(a),E.NL.px(a),y-20);
      ctx.fillStyle='#ffb27a'; ctx.fillText('b = '+Math.round(b),E.NL.px(b),y-44);   // k=0 이면 두 점이 겹치므로 라벨 높이를 달리함
      var done=s.p>=1, ea=s.a*k, eb=s.b*k, rel=ea<eb?'<':(ea>eb?'>':'=');
      if(done){ ctx.fillStyle='#cfcdc6'; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
        ctx.fillText('k·1 = '+sg(ea)+',  k·3 = '+sg(eb)+'   →   '+sg(ea)+' '+rel+' '+sg(eb), E.W/2, y+60);
        ctx.fillText(k<0?'음수를 곱했으므로 순서가 뒤집혔습니다':(k>0?'양수를 곱했으므로 순서가 그대로입니다':'0을 곱하면 둘이 같아져 크고 작음이 사라집니다'), E.W/2, y+84); }
      if(s.p<=0) E.tapHint(E.W/2, y+78,'화면 탭 = ×'+sg(k)+' 실행',true);
      else if(done) E.tapHint(E.W/2, y+78,'화면 탭 = 처음으로',false);
      E.big(done?(sg(ea)+' '+(rel==='<'?'&lt;':(rel==='>'?'&gt;':'='))+' '+sg(eb)):'1 &lt; 3', done?(k<0?'부등호가 뒤집힘 ✓':'부등호 방향 유지'):'곱하는 수 k 를 고른 뒤 화면을 누르세요'); }
  },

  // ══════════ 4.2 부등식의 해법 ══════════
  // 2x + 1 (>|≥) c  →  2x (>|≥) c−1  →  x (>|≥) (c−1)/2  : 풀이 세 줄을 화면에 그대로 둔다
  { id:'ch4_02',
    enter:function(E){ this.s={c:5,incl:false}; E.NL.range(-3,7);
      E.controls('<div class="ctrl"><label>우변 상수 c  (2x + 1 &gt; c)</label><input type="range" id="rc" min="1" max="9" step="2" value="5"><output id="rco">5</output></div>');
      var self=this;
      E.bind('#rc','input',function(e){ self.s.c=+e.target.value; document.getElementById('rco').textContent=e.target.value; E.blip(440,0.1); }); E.setOn([]); },
    tap:function(E){ this.s.incl=!this.s.incl; E.blip(this.s.incl?520:420,0.15); },
    back:function(E){ E.NL.step(); E.NL.draw(); },
    draw:function(E){ var s=this.s, ctx=E.ctx, y=E.NL.yy();
      var ep=(s.c-1)/2, sign=s.incl?'≥':'>', xe=E.NL.px(ep), xr=E.NL.px(E.NL.tmax-0.3);
      var eTxt=(ep%1===0?ep:ep.toFixed(1));
      // 풀이 세 줄 (오른쪽 표시는 각 줄에서 한 일: −1 은 양변에서 1을 뺌, ÷2 는 양변을 2로 나눔)
      var x0=E.NL.px(E.NL.tmin)+10, ly=y-128;
      ctx.textAlign='left'; ctx.font='600 16px sans-serif'; ctx.fillStyle='#cfcdc6';
      ctx.fillText('2x + 1 '+sign+' '+s.c, x0, ly);
      ctx.fillText('2x '+sign+' '+(s.c-1), x0, ly+26); ctx.fillStyle='#9b99a3'; ctx.fillText('(−1)', x0+130, ly+26);
      ctx.fillStyle='#cfcdc6'; ctx.fillText('x '+sign+' '+eTxt, x0, ly+52); ctx.fillStyle='#9b99a3'; ctx.fillText('(÷ 2)', x0+130, ly+52);
      ctx.strokeStyle=E.COL.accent; ctx.lineWidth=6; ctx.globalAlpha=0.5; ctx.beginPath(); ctx.moveTo(xe,y); ctx.lineTo(xr,y); ctx.stroke(); ctx.globalAlpha=1;
      ctx.fillStyle=E.COL.accent; ctx.beginPath(); ctx.moveTo(xr,y); ctx.lineTo(xr-10,y-6); ctx.lineTo(xr-10,y+6); ctx.fill();
      // 끝점: ≥ 면 닫힌(●) · > 면 열린(○)
      ctx.lineWidth=2.5; ctx.strokeStyle=E.COL.accent; ctx.beginPath(); ctx.arc(xe,y,7,0,7);
      if(s.incl){ ctx.fillStyle=E.COL.accent; ctx.fill(); } else { ctx.fillStyle='#0b0b10'; ctx.fill(); ctx.stroke(); }
      ctx.fillStyle=E.COL.accent; ctx.font='700 16px sans-serif'; ctx.textAlign='center';
      ctx.fillText('x '+sign+' '+eTxt, (xe+xr)/2, y-18);
      ctx.font='600 13px sans-serif'; ctx.fillText('끝점 x = '+eTxt, xe, y+48);
      E.tapHint(E.W/2, y+78, '화면 탭 = '+(s.incl?'≥ → > (열린 끝점)':'> → ≥ (닫힌 끝점)'), true);
      E.big('2x + 1 '+sign+' '+s.c+'  →  x '+sign+' '+eTxt, s.incl?'끝점 포함(●) — 닫힌 끝점':'끝점 미포함(○) — 열린 끝점'); }
  },

  // y = x² − x + c : c 를 올리면 근이 가까워지다 사라진다 — 근의 개수는 판별식 D = 1 − 4c 의 부호
  { id:'ch4_03',
    enter:function(E){ this.s={lt:true,c:-6}; E.Plot.range(-5,6,-9,5).lab('x','y');
      E.controls('<div class="ctrl"><label>상수항 c  (y = x² − x + c)</label><input type="range" id="qc" min="-6" max="2" step="0.25" value="-6"><output id="qco">−6</output></div>');
      var self=this;
      E.bind('#qc','input',function(e){ self.s.c=+e.target.value; document.getElementById('qco').textContent=sg(self.s.c); E.blip(400+self.s.c*20,0.1); }); E.setOn([]); },
    tap:function(E){ this.s.lt=!this.s.lt; E.blip(this.s.lt?420:520,0.15); },
    draw:function(E){ var s=this.s, P=E.Plot, ctx=E.ctx, c=s.c; P.axes();
      P.curve(function(x){return x*x-x+c;},'#7ab8ff');
      var D=1-4*c, n=(D>1e-9?2:(Math.abs(D)<=1e-9?1:0)), r1=0.5, r2=0.5, y0=P.Y(0);
      if(n===2){ var q=Math.sqrt(D); r1=(1-q)/2; r2=(1+q)/2; }
      ctx.fillStyle=s.lt?'rgba(255,178,122,0.35)':'rgba(143,227,181,0.35)';
      if(s.lt){ if(n===2) ctx.fillRect(P.X(r1), y0-6, P.X(r2)-P.X(r1), 12); }
      else if(n===2){ ctx.fillRect(P.X(-5), y0-6, P.X(r1)-P.X(-5), 12); ctx.fillRect(P.X(r2), y0-6, P.X(6)-P.X(r2), 12); }
      else if(n===1){ ctx.fillRect(P.X(-5), y0-6, P.X(0.5)-P.X(-5)-4, 12); ctx.fillRect(P.X(0.5)+4, y0-6, P.X(6)-P.X(0.5)-4, 12); }
      else { ctx.fillRect(P.X(-5), y0-6, P.X(6)-P.X(-5), 12); }
      ctx.globalAlpha=E.blink(); if(n>=1){ P.dot(r1,0,'#ffb27a',null); if(n===2) P.dot(r2,0,'#ffb27a',null); } ctx.globalAlpha=1;
      ctx.font='600 13px sans-serif'; ctx.fillStyle='#ffb27a';
      if(n===2){ ctx.textAlign='right'; ctx.fillText('x = '+sg(r1), P.X(r1)-8, y0-14); ctx.textAlign='left'; ctx.fillText('x = '+sg(r2), P.X(r2)+8, y0-14); }
      else if(n===1){ ctx.textAlign='left'; ctx.fillText('x = 0.5  (중근)', P.X(r1)+8, y0-14); }
      ctx.fillStyle='#cfcdc6'; ctx.font='600 13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('D = (−1)² − 4·1·c = '+sg(D), P.geom().left+12, P.geom().top+22);
      ctx.fillText('x축과 만나는 점 '+n+'개', P.geom().left+12, P.geom().top+44);
      E.tapHint(E.W/2, P.geom().bot+40, '▶ 부등호 방향 바꾸기 (탭)', true);
      var expr='x² − x'+(c<0?' − '+sg(-c):(c>0?' + '+sg(c):'')), sol;
      if(s.lt) sol=(n===2?sg(r1)+' &lt; x &lt; '+sg(r2):'해 없음');
      else sol=(n===2?'x &lt; '+sg(r1)+' 또는 x &gt; '+sg(r2):(n===1?'x ≠ 0.5':'모든 실수'));
      E.big(expr+(s.lt?' &lt; 0':' &gt; 0')+'  →  '+sol, s.lt?'포물선이 x축 아래인 구간':'포물선이 x축 위인 구간'); }
  },

  // ══════════ 4.3 집합·명제·조건 ══════════
  // U={1..6}, A={1,2,3}, B={2,3,4} 의 원소를 영역별로 놓고, 칠해진 영역에 든 원소가 곧 결과 집합
  { id:'ch4_04',
    enter:function(E){ this.s={op:0}; E.setOn([]); },
    tap:function(E){ this.s.op=(this.s.op+1)%3; E.blip(440+this.s.op*60,0.15); },
    draw:function(E){ var s=this.s, ctx=E.ctx, cx=E.W/2, cy=E.H*0.44, r=Math.min(140,E.H*0.19), d=r*0.85, ax=cx-d/2, bx=cx+d/2, col='rgba(255,178,122,0.32)';
      var U=[1,2,3,4,5,6], A=[1,2,3], B=[2,3,4];
      function inA(v){ return A.indexOf(v)>=0; } function inB(v){ return B.indexOf(v)>=0; }
      function inRes(v){ return s.op===0?(inA(v)||inB(v)):(s.op===1?(inA(v)&&inB(v)):!inA(v)); }
      function cir(X){ ctx.beginPath(); ctx.arc(X,cy,r,0,7); }
      ctx.save();
      if(s.op===0){ ctx.fillStyle=col; cir(ax); ctx.fill(); cir(bx); ctx.fill(); }
      else if(s.op===1){ cir(ax); ctx.clip(); ctx.fillStyle=col; cir(bx); ctx.fill(); }
      else { ctx.fillStyle=col; ctx.fillRect(cx-r*2.3, cy-r*1.5, r*4.6, r*3.0);
        ctx.globalCompositeOperation='destination-out'; ctx.fillStyle='#000'; cir(ax); ctx.fill(); }
      ctx.restore();
      // 전체집합 U — 바깥 사각형
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=1.5; ctx.strokeRect(cx-r*2.3, cy-r*1.5, r*4.6, r*3.0);
      ctx.fillStyle='rgba(255,255,255,0.75)'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('U (전체집합)', cx-r*2.3+10, cy-r*1.5+20);
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; cir(ax); ctx.stroke();
      ctx.strokeStyle='#8fe3b5'; cir(bx); ctx.stroke();
      ctx.font='600 18px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('A', ax-r*0.45, cy-r*0.72); ctx.fillStyle='#8fe3b5'; ctx.fillText('B', bx+r*0.45, cy-r*0.72);
      // 원소: 소속(A·B 에 드는가)에 따라 네 영역 중 한 곳에 놓는다
      var slot={0:0,1:0,2:0,3:0};
      U.forEach(function(v){ var cat=(inA(v)?1:0)+(inB(v)?2:0), i=slot[cat]++, X, Y;
        if(cat===1){ X=ax-r*0.575; Y=cy+i*28; } else if(cat===3){ X=cx; Y=cy-14+i*28; } else if(cat===2){ X=bx+r*0.575; Y=cy+i*28; }
        else { X=cx+(i%2?1:-1)*r*1.8; Y=cy+r*0.8-Math.floor(i/2)*28; }
        var on=inRes(v);
        ctx.beginPath(); ctx.arc(X,Y,12,0,7);
        if(on){ ctx.fillStyle='rgba(255,178,122,0.95)'; ctx.fill(); ctx.fillStyle='#14110d'; } else { ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,0.55)'; }
        ctx.font='700 14px sans-serif'; ctx.fillText(v,X,Y); });
      ctx.textBaseline='alphabetic';
      ctx.fillStyle='#cfcdc6'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('U = {1, 2, 3, 4, 5, 6}    A = {1, 2, 3}    B = {2, 3, 4}', cx, cy-r*1.5-12);
      E.tapHint(cx, cy+r*1.5+30, '▶ 연산 바꾸기', true);   // 전체집합 박스(cy±1.5r) 아래로
      var res=U.filter(inRes), t=['A ∪ B','A ∩ B','Aᶜ'][s.op];
      E.big(t+' = {'+res.join(', ')+'}', ['A 또는 B (둘 중 하나라도)','A 그리고 B (겹친 부분)','U 안에서 A 가 아닌 모든 것'][s.op]); }
  },

  // P ⊂ Q 판정 + 반례: P 안의 점 중 Q 밖에 있는 점이 하나라도 있으면 p→q 거짓, Q 안에는 늘 P 밖의 점이 있어 q→p 는 거짓
  { id:'ch4_05',
    enter:function(E){ this.s={d:0}; // d = P 중심을 Q 중심에서 오른쪽으로 민 거리(반지름 R 단위, 0~1.6)
      E.controls('<div class="ctrl"><label>P의 위치 (Q 밖으로)</label><input type="range" id="pp" min="0" max="1.6" step="0.2" value="0"><output id="ppo">0.0</output></div>');
      var self=this; E.bind('#pp','input',function(e){ self.s.d=+e.target.value; document.getElementById('ppo').textContent=(+e.target.value).toFixed(1); E.blip(420+self.s.d*120,0.1); }); E.setOn([]); },
    draw:function(E){ var s=this.s, ctx=E.ctx, cx=E.W/2, cy=E.H*0.46, R=Math.min(150,E.H*0.21), r=R*0.5;
      var px=cx+s.d*R, py=cy;   // P 중심
      // P ⊂ Q 판정: 두 중심거리 + r ≤ R 이면 P가 Q 안에 완전히 들어감(실계산)
      var dist=Math.abs(px-cx), subset=(dist+r<=R+0.001);
      // Q
      ctx.fillStyle='rgba(143,227,181,0.14)'; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill();
      ctx.strokeStyle='#8fe3b5'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke();
      // P (포함이면 주황, 벗어나면 분홍 경고)
      var pcol=subset?'#ffb27a':'#f4a0c0';
      ctx.fillStyle=subset?'rgba(255,178,122,0.28)':'rgba(244,160,192,0.28)'; ctx.beginPath(); ctx.arc(px,py,r,0,7); ctx.fill();
      ctx.strokeStyle=pcol; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(px,py,r,0,7); ctx.stroke();
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillStyle=pcol; ctx.font='600 14px sans-serif'; ctx.fillText('P', px, py);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('Q', cx, cy+R*0.78); ctx.textBaseline='alphabetic';
      // 반례(실계산): P 안의 점 (px+0.9r, py) 이 Q 밖이면 'p인데 q가 아닌' 원소
      var ex=px+0.9*r, ey=py;
      if(!subset && Math.hypot(ex-cx,ey-cy)>R){
        ctx.strokeStyle='#f4a0c0'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(ex-7,ey-7); ctx.lineTo(ex+7,ey+7); ctx.moveTo(ex+7,ey-7); ctx.lineTo(ex-7,ey+7); ctx.stroke();
        ctx.fillStyle='#f4a0c0'; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('반례: p인데 q가 아님', ex, ey-14); }
      // 역(q→p) 반례: Q 안의 점 (cx−0.75R, cy) 은 P 밖 — 정사각형이 아닌 직사각형
      var qx=cx-0.75*R, qy=cy;
      if(Math.hypot(qx-px,qy-py)>r){ ctx.strokeStyle='#8fe3b5'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(qx,qy,5,0,7); ctx.stroke();
        ctx.fillStyle='#8fe3b5'; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('q인데 p가 아님', qx, qy-14); }
      ctx.globalAlpha=E.blink(); ctx.fillStyle=subset?'#8fe3b5':'#f4a0c0'; ctx.font='700 16px sans-serif'; ctx.textAlign='center';
      ctx.fillText(subset?'P ⊂ Q  성립  →  p → q  참':'P ⊄ Q  불성립  →  p → q  거짓', cx, cy-R-16); ctx.globalAlpha=1;
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('p : 정사각형이다      q : 직사각형이다', cx, cy+R+24);
      E.tapHint(E.W/2, cy+R+54, '◂▸ P를 Q 안팎으로 이동', true);
      E.big('p → q   ⟺   P ⊂ Q', subset?'P가 Q 안에 있으면 명제 p→q 는 참 (p는 충분조건)':'P가 Q를 벗어나면 반례 존재 → 명제 거짓'); }
  }

  ];

  if(window.Engine) window.Engine.addScenes(scenes);
})();
