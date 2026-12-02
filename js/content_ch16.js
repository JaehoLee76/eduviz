/* 제16장 확률 — 16.1 확률과 기본 성질 · 16.2 조건부확률·곱셈정리
   동작(behavior)만. 텍스트는 content/ch16.json */
(function(){
  var TAU=Math.PI*2;
  // 고정 시드 의사난수(mulberry32) — 같은 시드면 항상 같은 순서
  function mkRand(seed){ var a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
  // 주사위 눈 그리기
  function die(ctx,x,y,s,val,on){
    ctx.fillStyle=on?'rgba(255,178,122,0.22)':'rgba(255,255,255,0.05)';
    ctx.strokeStyle=on?'#ffb27a':'rgba(255,255,255,0.25)'; ctx.lineWidth=2;
    if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,s,s,10);ctx.fill();ctx.stroke();}else{ctx.fillRect(x,y,s,s);ctx.strokeRect(x,y,s,s);}
    var p=s/4, pos={1:[[2,2]],2:[[1,1],[3,3]],3:[[1,1],[2,2],[3,3]],4:[[1,1],[3,1],[1,3],[3,3]],5:[[1,1],[3,1],[2,2],[1,3],[3,3]],6:[[1,1],[3,1],[1,2],[3,2],[1,3],[3,3]]}[val];
    ctx.fillStyle=on?'#ffb27a':'#9b99a3';
    pos.forEach(function(q){ ctx.beginPath(); ctx.arc(x+q[0]*p, y+q[1]*p, s*0.06, 0, TAU); ctx.fill(); });
  }

  var scenes=[

  // ══════════ 16.1 확률과 기본 성질 ══════════
  // 16.1a 확률이란 = 경우의 수 비율
  { id:'ch16_01',
    enter:function(E){ this.s={k:3}; E.setOn([]);
      E.controls('<div class="ctrl"><label>k 이하가 나올 확률</label><input type="range" id="kk" min="1" max="6" step="1" value="3"><output id="kko">3</output></div>');
      var self=this; E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=e.target.value; E.blip(420+self.s.k*40,0.1); }); },
    draw:function(E){ var ctx=E.ctx, k=this.s.k, s=Math.min(86,E.W*0.10), gap=18, totalW=6*s+5*gap, x0=E.W/2-totalW/2, y=E.H*0.40;
      for(var i=1;i<=6;i++) die(ctx, x0+(i-1)*(s+gap), y, s, i, i<=k);
      function gcd(a,b){ return b?gcd(b,a%b):a; } var g=gcd(k,6);
      E.big('P = '+k+'/6 = '+(k/6).toFixed(3)+'  ('+(k/g)+'/'+(6/g)+')', '확률 = (원하는 경우의 수) / (전체 경우의 수) — 0과 1 사이'); }
  },

  // 16.1b 큰수의 법칙 — 동전 시뮬
  { id:'ch16_02',
    // 동전 던지기는 고정 시드 의사난수로 재현(같은 순서로 다시 던져도 같은 그림). 가로축 = 던진 횟수(0~600, 균등 눈금).
    enter:function(E){ this.s={hist:[],h:0,n:0,rand:mkRand(41)}; E.setOn([]); },
    tap:function(E){ var s=this.s; if(s.n>=600){ s.hist=[]; s.h=0; s.n=0; s.rand=mkRand(41); E.blip(320,0.12); return; }
      for(var i=0;i<30;i++){ s.n++; if(s.rand()<0.5) s.h++; s.hist.push(s.h/s.n); } E.blip(560,0.1); },
    draw:function(E){ var ctx=E.ctx, s=this.s, x0=E.W*0.16, x1=E.W*0.86, yT=E.H*0.30, yB=E.H*0.64, LO=0.2, HI=0.8;
      function py(p){ p=Math.max(LO,Math.min(HI,p)); return yB-(yB-yT)*(p-LO)/(HI-LO); }
      function px(n){ return x0+(x1-x0)*n/600; }
      var mid=py(0.5);
      // 축 + 0.5선
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0,yB); ctx.lineTo(x1,yB); ctx.moveTo(x0,yT); ctx.lineTo(x0,yB); ctx.stroke();
      ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(x0,mid); ctx.lineTo(x1,mid); ctx.stroke(); ctx.setLineDash([]);
      // 0.5 ± 0.5/√n 띠: n번 던졌을 때 상대도수가 보통 벗어나는 폭(점점 좁아짐)
      ctx.strokeStyle='rgba(143,227,181,0.45)'; ctx.lineWidth=1; ['+','-'].forEach(function(sg){ ctx.beginPath();
        for(var n=4;n<=600;n+=4){ var v=0.5+(sg==='+'?1:-1)*0.5/Math.sqrt(n); if(n===4) ctx.moveTo(px(n),py(v)); else ctx.lineTo(px(n),py(v)); } ctx.stroke(); });
      ctx.fillStyle='#ffb27a'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('P = 0.5 (이론값)', x1-110, mid-6);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('초록 띠: 0.5 ± 0.5/√n', x0+8, yT+14);
      ctx.fillStyle='#9b99a3'; ctx.textAlign='right'; ctx.fillText(HI.toFixed(1), x0-6, yT+4); ctx.fillText('0.5', x0-6, mid+4); ctx.fillText(LO.toFixed(1), x0-6, yB+4);
      ctx.textAlign='center'; for(var t=0;t<=600;t+=100){ ctx.fillText(t, px(t), yB+16); } ctx.fillText('던진 횟수', (x0+x1)/2, yB+32);
      // 빈도 곡선
      var H=s.hist.length;
      if(H>1){ ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; ctx.beginPath();
        for(var i=0;i<H;i++){ var X=px(i+1), Y=py(s.hist[i]); if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
        var lp=s.hist[H-1]; var lx=px(H), lpy=py(lp); ctx.fillStyle='#7ab8ff'; ctx.beginPath(); ctx.arc(lx,lpy,5,0,TAU); ctx.fill();
        ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('상대도수 = '+lp.toFixed(3), lx-8, lpy-10); }
      E.tapHint(E.W/2, yB+52, s.n>=600?'↻ 다시 (30회씩, 현재 '+s.n+'회)':'▶ 30회 더 던지기 ('+s.n+'회)', true);
      var cur=s.n? (s.h/s.n):0;
      if(s.n){ ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText(s.n+'번 던진 지금 비율과 0.5 의 차이 = '+Math.abs(cur-0.5).toFixed(3)+'  (보통 벗어나는 폭 0.5/√'+s.n+' = '+(0.5/Math.sqrt(s.n)).toFixed(3)+')', E.W*0.03, E.H*0.93); }
      E.big('앞면 '+s.h+' / '+s.n+'회 = '+(s.n?cur.toFixed(3):'—'), '던질수록 상대도수가 0.5에 수렴 = 큰수의 법칙 (확률의 실험적 의미)'); }
  },

  // 16.1c 덧셈정리 (벤다이어그램 — 겹침 슬라이더, 면적비 실계산)
  { id:'ch16_03',
    // 표본공간 S = 점선 사각형(가로 4r, 세로 2.6r). 두 원은 반지름 고정, 중심거리 d를 슬라이더로 조절 →
    // 교집합(렌즈) 면적을 식으로 계산해 S 대비 비율로 P(A)·P(B)·P(A∩B)·P(A∪B)를 계산한다.
    enter:function(E){ this.s={ov:55}; E.setOn([]);  // ov = 겹침 정도 0~100(클수록 두 원이 가까움)
      E.controls('<div class="ctrl"><label>두 사건의 겹침 정도</label><input type="range" id="ov" min="0" max="100" step="1" value="55"><output id="ovo">보통</output></div>');
      var self=this; E.bind('#ov','input',function(e){ self.s.ov=+e.target.value; var v=+e.target.value;
        document.getElementById('ovo').textContent = v===0?'배반(겹침 없음)' : v<8?'거의 맞닿음' : v>92?'거의 같은 사건' : v<40?'조금 겹침' : v<70?'보통' : '많이 겹침';
        E.blip(420+v*4,0.08); }); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, cy=E.H*0.40, r=Math.min(108,E.H*0.155);
      // 표본공간 S = 두 원이 들어가는 사각형. 면적비의 분모.
      var sw=4*r, sh=2.6*r, S = sw*sh;
      // 겹침 슬라이더 → 중심거리 d. ov=0이면 d=2r(접함=배반), ov=100이면 d≈0(완전 일치).
      var t=this.s.ov/100, d=2*r*(1-t);
      var ax=cx-d/2, bx=cx+d/2;
      // 두 원 면적(같음)
      var areaA=Math.PI*r*r, areaB=Math.PI*r*r;
      // 두 동일 반지름 원의 교집합(렌즈) 면적: 2 r² acos(d/2r) − (d/2)√(4r²−d²)
      var lens=0; if(d < 2*r){ var hd=d/2; lens = 2*r*r*Math.acos(hd/r) - hd*Math.sqrt(Math.max(0,4*r*r-d*d)); }
      function q3(v){ return Math.round(v*1000)/1000; }
      var pA=q3(areaA/S), pB=q3(areaB/S), pI=q3(lens/S);
      var pU=q3(pA+pB-pI);          // 화면에 적힌 세 수로 그대로 계산한 값
      // 표본공간 S (점선 사각형)
      ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=1.5; ctx.setLineDash([6,4]); ctx.strokeRect(cx-sw/2,cy-sh/2,sw,sh); ctx.setLineDash([]);
      ctx.fillStyle='#9b99a3'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('S (표본공간)', cx-sw/2+6, cy-sh/2+14);
      // ── 원 그리기 ──
      ctx.fillStyle='rgba(122,184,255,0.20)'; ctx.beginPath(); ctx.arc(ax,cy,r,0,TAU); ctx.fill();
      ctx.fillStyle='rgba(143,227,181,0.20)'; ctx.beginPath(); ctx.arc(bx,cy,r,0,TAU); ctx.fill();
      // 교집합 강조(두 원 클립 교차)
      if(lens>0.5){ ctx.save(); ctx.beginPath(); ctx.arc(ax,cy,r,0,TAU); ctx.clip();
        ctx.beginPath(); ctx.arc(bx,cy,r,0,TAU); ctx.fillStyle='rgba(244,160,192,0.45)'; ctx.fill(); ctx.restore(); }
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(ax,cy,r,0,TAU); ctx.stroke();
      ctx.strokeStyle='#8fe3b5'; ctx.beginPath(); ctx.arc(bx,cy,r,0,TAU); ctx.stroke();
      ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('A', ax-r*0.55, cy-r*0.4); ctx.fillStyle='#8fe3b5'; ctx.fillText('B', bx+r*0.55, cy-r*0.4);
      if(pI>0.005){ ctx.fillStyle='#f4a0c0'; ctx.fillText('A∩B', (ax+bx)/2, cy); }
      ctx.textBaseline='alphabetic';
      // ── 수치 패널 ──
      ctx.font='13px sans-serif'; ctx.textAlign='left'; var lx=E.W*0.06, ly=cy+sh/2+26, lh=20;
      ctx.fillStyle='#7ab8ff'; ctx.fillText('P(A) = '+pA.toFixed(3), lx, ly);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('P(B) = '+pB.toFixed(3), lx, ly+lh);
      ctx.fillStyle='#f4a0c0'; ctx.fillText('P(A∩B) = '+pI.toFixed(3), lx, ly+lh*2);
      ctx.fillStyle='#ffb27a'; ctx.font='600 14px sans-serif';
      ctx.fillText('P(A∪B) = '+pA.toFixed(3)+' + '+pB.toFixed(3)+' − '+pI.toFixed(3)+' = '+pU.toFixed(3), lx, ly+lh*3+4);
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText('확률 = 도형 넓이 ÷ S 넓이 (소수 셋째 자리 반올림)', E.W*0.97, ly+lh*3+4); ctx.textAlign='left';
      var note = pI<0.0005 ? '겹침이 0 → 배반사건이라 그냥 더한 값입니다' : '겹친 부분을 두 번 더했으니 한 번 빼서 합집합 확률을 얻습니다';
      E.big('P(A∪B) = P(A) + P(B) − P(A∩B)', '겹침 슬라이더를 움직이면 면적비로 계산한 합집합 확률이 실시간으로 바뀝니다 — '+note); }
  },

  // ══════════ 16.2 조건부확률·곱셈정리 ══════════
  // 16.2a 조건부확률
  { id:'ch16_04',
    enter:function(E){ this.s={}; E.setOn([]);
      E.quiz({q:'주사위에서 "짝수가 나왔다"고 알 때, 그 수가 6일 확률은?', choices:['1/6','1/3','1/2','1/4'], answer:1, explain:'짝수는 {2,4,6} 3개로 좁혀짐 → 그 중 6은 1개 → 1/3'}); },
    draw:function(E){ var ctx=E.ctx, s=Math.min(70,E.W*0.08), gap=14, x0=E.W/2-(3*s+2*gap)/2, y=E.H*0.30, evens=[2,4,6];
      // 표본공간 {1..6} 에서 사건 A(짝수), B(6) 를 실제로 골라 세어 식에 넣는다
      var omega=[1,2,3,4,5,6], A=omega.filter(function(v){return v%2===0;}), AB=A.filter(function(v){return v===6;});
      ctx.fillStyle='#cfcdc6'; ctx.font='14px sans-serif'; ctx.textAlign='center'; ctx.fillText('조건: 짝수가 나왔다 → 표본공간이 {2,4,6}으로 축소', E.W/2, y-22);
      for(var i=0;i<3;i++){ var on=(evens[i]===6); ctx.fillStyle=on?'rgba(255,178,122,0.25)':'rgba(122,184,255,0.15)'; ctx.strokeStyle=on?'#ffb27a':'#7ab8ff'; ctx.lineWidth=2;
        var x=x0+i*(s+gap); if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,s,s,8);ctx.fill();ctx.stroke();}else{ctx.fillRect(x,y,s,s);ctx.strokeRect(x,y,s,s);}
        ctx.fillStyle=on?'#ffb27a':'#cfcdc6'; ctx.font='600 24px sans-serif'; ctx.textBaseline='middle'; ctx.fillText(evens[i], x+s/2, y+s/2); ctx.textBaseline='alphabetic'; }
      var ly=y+s+30, lh=22; ctx.font='14px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('A = 짝수 {'+A.join(', ')+'}  →  P(A) = '+A.length+'/'+omega.length, E.W/2, ly);
      ctx.fillStyle='#ffb27a'; ctx.fillText('B = 6 이 나옴. A 와 B 가 함께: A∩B = {'+AB.join(', ')+'}  →  P(A∩B) = '+AB.length+'/'+omega.length, E.W/2, ly+lh);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('P(B|A) = P(A∩B) ÷ P(A) = ('+AB.length+'/'+omega.length+') ÷ ('+A.length+'/'+omega.length+') = '+AB.length+'/'+A.length+'   ← 좁힌 세계 {2,4,6} 에서 6 의 비율', E.W/2, ly+lh*2);
      E.big('P(B | A) = P(A∩B) / P(A)', '조건부확률 — "A가 일어났다"는 정보로 표본공간이 A로 좁아집니다'); }
  },

  // 16.2b 곱셈정리·독립 (확률 나무 — 가지확률 슬라이더, 잎=부모×자식 실곱셈)
  { id:'ch16_05',
    // p1 = 첫 번째 뽑기에서 '빨강' 공이 나올 확률(변수). 공을 뽑아 색을 보고 도로 넣으므로 두 번째 뽑기도 같은 분포(독립).
    // 잎 확률은 draw에서 (부모가지 × 자식가지)로 실제 곱셈해 표시한다.
    enter:function(E){ this.s={p1:50}; E.setOn([]);  // p1 = 빨강 확률(%) 0~100
      E.controls('<div class="ctrl"><label>빨강이 나올 확률 P(빨강)</label><input type="range" id="p1" min="5" max="95" step="5" value="50"><output id="p1o">0.50</output></div>');
      var self=this; E.bind('#p1','input',function(e){ self.s.p1=+e.target.value; document.getElementById('p1o').textContent=(self.s.p1/100).toFixed(2); E.blip(440+self.s.p1*3,0.08); }); },
    draw:function(E){ var ctx=E.ctx, rootX=E.W*0.22, rootY=E.H*0.40, midX=E.W*0.48, leafX=E.W*0.70;
      var pR=this.s.p1/100, pB=1-pR;                 // 1차 가지확률(실수)
      var br=[['빨강',pR],['파랑',pB]];               // 부모 가지: [라벨, 확률]
      var child=[['빨강',pR],['파랑',pB]];            // 도로 넣으므로 자식 가지도 같은 분포
      ctx.fillStyle='#ffb27a'; ctx.beginPath(); ctx.arc(rootX,rootY,8,0,TAU); ctx.fill();
      ctx.fillStyle='#8a8893'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('시작', rootX, rootY-16);
      ctx.font='13px sans-serif';
      var sum=0;
      for(var i=0;i<2;i++){ var ty=rootY+(i-0.5)*E.H*0.34, parentP=br[i][1];
        ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(rootX,rootY); ctx.lineTo(midX,ty); ctx.stroke();
        ctx.fillStyle='#7ab8ff'; ctx.textAlign='center'; ctx.fillText(parentP.toFixed(2), (rootX+midX)/2, ty+(i?18:-8)-5);
        ctx.beginPath(); ctx.arc(midX,ty,6,0,TAU); ctx.fill(); ctx.textAlign='right'; ctx.fillText(br[i][0], midX-10, ty+4);
        for(var j=0;j<2;j++){ var ly=ty+(j-0.5)*E.H*0.14, childP=child[j][1];
          var leafP=parentP*childP;                  // ★ 실제 곱셈 = 부모가지 × 자식가지
          sum+=leafP;
          ctx.strokeStyle='rgba(143,227,181,0.7)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(midX,ty); ctx.lineTo(leafX,ly); ctx.stroke();
          ctx.fillStyle='#8fe3b5'; ctx.textAlign='center'; ctx.fillText(childP.toFixed(2), (midX+leafX)/2, ly+(j?16:-6)-4);
          ctx.beginPath(); ctx.arc(leafX,ly,5,0,TAU); ctx.fill();
          ctx.fillStyle='#dfeefb'; ctx.textAlign='left';
          ctx.fillText(br[i][0].slice(0,1)+'→'+child[j][0].slice(0,1)+'  '+parentP.toFixed(2)+'×'+childP.toFixed(2)+'='+leafP.toFixed(4), leafX+10, ly+4); } }
      // 잎 확률 합 검산(항상 1)
      ctx.fillStyle='#9b99a3'; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('네 잎 확률의 합 = '+sum.toFixed(2)+' (전체 = 1)', E.W*0.06, E.H*0.78);
      ctx.fillStyle='#cfcdc6'; ctx.fillText('공을 도로 넣고 다시 뽑는 경우(독립): 둘째 가지가 첫째와 같음', E.W*0.06, E.H*0.84);
      var rr=(pR*pR);
      E.big('P(빨강∩빨강) = P(빨강) · P(빨강) = '+pR.toFixed(2)+' × '+pR.toFixed(2)+' = '+rr.toFixed(4),
        '곱셈정리 — 가지를 따라 곱합니다. 두 시행이 독립이라 P(B|A)=P(B), 잎 확률은 부모×자식으로 계산됩니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
