/* 알고리즘 제8장 설계 패러다임 — VIZ 포맷
   그리디=코드+스텝, 그리디함정·분할정복·P vs NP·피날레=concept. 텍스트는 content/algo8.json. */
(function(){
  var TAU=Math.PI*2, BLU='#7ab8ff', ORA='#ffb27a', GRN='#8fe3b5', PNK='#f4a0c0', DIM='#6f6e7a';

  var scenes=[

  // ══════════ 8.1 그리디 — 거스름돈 (코드+스텝) ══════════
  { id:'algo8_01',
    input:'금액 = 710원 ,  동전 = [ 500, 100, 50, 10 ]',
    code:[
      'GREEDY-COINS(amount, coins[]) {   // coins 내림차순',
      '  for each c in coins:',
      '    k = amount / c     // 이 동전 몇 개?',
      '    if (k > 0) use k coins of c',
      '    amount = amount - c*k',
      '  // amount == 0 이면 성공',
      '}'
    ],
    build:function(V){ var amt=710, coins=[500,100,50,10], rem=amt, picks=[], st=[];
      st.push({amt:amt, line:0, cap:'거스름돈 <b>'+amt+'원</b>을 최소 동전으로 — 큰 동전부터 욕심껏.', picks:[], rem:rem, cur:-1});
      coins.forEach(function(c){
        var k=Math.floor(rem/c);
        st.push({amt:amt, line:2, cap:c+'원: '+rem+' ÷ '+c+' = <b>'+k+'개</b> 쓸 수 있음.', picks:picks.slice(), rem:rem, cur:c});
        if(k>0){ picks.push([c,k]); rem-=c*k;
          st.push({amt:amt, line:3, cap:c+'원 <b>'+k+'개</b> 사용 → 남은 거스름돈 '+rem+'원.', picks:picks.slice(), rem:rem, cur:c, used:c}); }
        else st.push({amt:amt, line:3, cap:c+'원은 '+k+'개 → <b>건너뜀</b>(k>0 이 아님). 남은 거스름돈 '+rem+'원 그대로.', picks:picks.slice(), rem:rem, cur:c});
      });
      var total=picks.reduce(function(s,p){return s+p[1];},0);
      var mult=coins.every(function(c,i){ return i===coins.length-1 || c%coins[i+1]===0; });
      st.push({amt:amt, line:5, cap:'<b>완료!</b> 총 '+total+'개. 이 동전 묶음은 '+coins.map(function(c,i){ return i<coins.length-1?(c+'='+(c/coins[i+1])+'×'+coins[i+1]):''; }).filter(Boolean).join(', ')+' 처럼 <b>큰 동전이 바로 아래 동전의 배수</b>'+(mult?'(맞음)':'')+'라서, 큰 동전 하나를 작은 동전 여럿으로 바꿔 이득 볼 길이 없고 그리디가 항상 최소 개수를 줍니다. 배수 관계는 그리디가 최소가 되기 위한 충분조건일 뿐이라(1·5·10·25 처럼 배수가 아니어도 그리디가 최소인 동전 묶음이 있습니다), 이 관계가 없으면 보장이 깨질 수 있습니다. 다음 장면의 [4,3,1] 이 깨지는 예입니다.', picks:picks.slice(), rem:0, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx, cx=V.W/2;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('거스름돈 '+f.amt+'원을 최소 동전 수로', cx, V.H*0.09);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('큰 동전부터 욕심껏 집기(그리디)', cx, V.H*0.09+20);
      ctx.font='600 12px sans-serif'; ctx.textAlign='center'; ctx.fillStyle=DIM; ctx.fillText('남은 거스름돈', cx, V.H*0.185);
      ctx.fillStyle=f.rem===0?GRN:ORA; ctx.font='600 34px sans-serif'; ctx.fillText(f.rem+'원', cx, V.H*0.305);
      var y=V.H*0.42;
      f.picks.forEach(function(p,i){ var hot=(p[0]===f.used); ctx.fillStyle=hot?ORA:'#cfcdc6'; ctx.font='600 18px sans-serif'; ctx.fillText(p[0]+'원 × '+p[1]+'개', cx, y+i*32); });
      if(f.cur>0&&!f.done){ ctx.fillStyle=PNK; ctx.font='600 15px sans-serif'; ctx.fillText('지금 보는 동전: '+f.cur+'원', cx, V.H*0.74); } }
  },

  // ══════════ 8.1 그리디의 함정 (concept) ══════════
  { id:'algo8_02',
    input:'금액 = 6원 ,  동전 = [ 4, 3, 1 ]',
    code:[
      'GREEDY-COINS(amount, coins[]) {   // coins 내림차순',
      '  for each c in coins:',
      '    k = amount / c     // 이 동전 몇 개?',
      '    if (k > 0) use k coins of c',
      '    amount = amount - c*k',
      '}   // 큰 동전부터 욕심껏',
      'DP-COINS(amount, coins[]) {   // 모든 가능성을 표로',
      '  dp[0] = 0',
      '  for a = 1 to amount:',
      '    dp[a] = min over c ≤ a of ( dp[a-c] + 1 )',
      '  return dp[amount]',
      '}'
    ],
    build:function(V){ var amt=6, coins=[4,3,1], st=[], rem=amt, picks=[];
      function snap(line,cap,extra){ var f={line:line,cap:cap,amt:amt,coins:coins,picks:picks.map(function(p){return p.slice();}),rem:rem,dp:null,phase:'g'}; if(extra)for(var k in extra)f[k]=extra[k]; st.push(f); }
      snap(0,'앞 장면과 같은 그리디 코드를 이번에는 동전 <b>[4, 3, 1]</b> 로 <b>'+amt+'원</b>에 돌립니다.',{});
      coins.forEach(function(c){ var k=Math.floor(rem/c);
        snap(2,c+'원: '+rem+' ÷ '+c+' = <b>'+k+'개</b>.',{cur:c});
        if(k>0){ picks.push([c,k]); rem-=c*k; snap(3,c+'원 <b>'+k+'개</b> 사용 → 남은 거스름돈 '+rem+'원.',{cur:c,used:c}); }
        else snap(3,c+'원은 0개 → 건너뜀. 남은 거스름돈 '+rem+'원.',{cur:c}); });
      var gn=picks.reduce(function(s,p){return s+p[1];},0);
      snap(5,'그리디 결과: '+picks.map(function(p){return p[0]+'×'+p[1];}).join(' + ')+' = <b>'+gn+'개</b>. 큰 4를 먼저 집은 탓에 남은 2원을 1원짜리 둘로 채웠습니다.',{greedyN:gn});
      var dp=[0], opt=[null];
      snap(7,'이제 같은 문제를 <b>표(DP)</b>로 풉니다. dp[a] = a원을 만드는 최소 동전 수. dp[0]=0.',{phase:'d',dp:dp.slice(),opt:opt.slice(),greedyN:gn,cur:0});
      for(var a=1;a<=amt;a++){ var best=1e9, bc=0, tries=[];
        coins.forEach(function(c){ if(c<=a){ var v=dp[a-c]+1; tries.push(c+'원→dp['+(a-c)+']+1='+v); if(v<best){ best=v; bc=c; } } });
        dp[a]=best; opt[a]=bc;
        snap(9,'dp['+a+'] = min( '+tries.join(', ')+' ) = <b>'+best+'</b> (마지막 동전 '+bc+'원).',{phase:'d',dp:dp.slice(),opt:opt.slice(),greedyN:gn,cur:a}); }
      // 최적 구성 복원
      var parts=[], x=amt; while(x>0){ parts.push(opt[x]); x-=opt[x]; }
      snap(10,'dp['+amt+'] = <b>'+dp[amt]+'</b> → 구성은 '+parts.join(' + ')+'. 그리디의 '+gn+'개보다 <b>'+(gn-dp[amt])+'개 적습니다</b> — 그리디는 4를 고르는 순간 3+3 길을 닫아 버렸습니다.',{phase:'d',dp:dp.slice(),opt:opt.slice(),greedyN:gn,cur:amt,done:true,parts:parts});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx, W=V.W, H=V.H, cx=W/2;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('동전 [4, 3, 1] 로 '+f.amt+'원 — 그리디 대 최적', cx, H*0.09);
      // 그리디 줄
      ctx.textAlign='left'; ctx.fillStyle=DIM; ctx.font='600 12px sans-serif'; ctx.fillText('그리디', W*0.08, H*0.20);
      var x=W*0.08, y=H*0.24, tot=0;
      f.picks.forEach(function(p){ for(var q=0;q<p[1];q++){ ctx.fillStyle=(p[0]===f.used&&q===p[1]-1&&f.phase==='g'&&!f.done)?'rgba(255,178,122,0.35)':'rgba(244,160,192,0.20)'; ctx.strokeStyle=PNK; ctx.lineWidth=2; ctx.fillRect(x,y,40,34); ctx.strokeRect(x,y,40,34);
        ctx.fillStyle=PNK; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.fillText(p[0],x+20,y+23); x+=46; tot++; } });
      ctx.textAlign='left'; ctx.fillStyle=(f.rem===0)?PNK:ORA; ctx.font='600 14px sans-serif';
      ctx.fillText('남은 '+f.rem+'원', W*0.62, y+22);
      if(f.greedyN!=null){ ctx.fillStyle=PNK; ctx.fillText('= '+f.greedyN+'개', W*0.78, y+22); }
      // DP 표
      ctx.fillStyle=DIM; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('DP 표 dp[a] = a원의 최소 동전 수', W*0.08, H*0.42);
      var n=f.amt+1, cw=Math.min(64,(W*0.84)/n), tx=W*0.08, ty=H*0.53;
      for(var a=0;a<n;a++){ var has=f.dp&&f.dp[a]!=null, hot=(f.phase==='d'&&f.cur===a);
        ctx.fillStyle=hot?'rgba(255,178,122,0.30)':has?'rgba(143,227,181,0.16)':'rgba(255,255,255,0.04)'; ctx.strokeStyle=hot?ORA:has?GRN:'#3c4a5e'; ctx.lineWidth=hot?3:1.5;
        ctx.fillRect(tx+a*cw,ty,cw-4,40); ctx.strokeRect(tx+a*cw,ty,cw-4,40);
        ctx.textAlign='center'; ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(a+'원',tx+a*cw+(cw-4)/2,ty-6);
        ctx.fillStyle=has?(hot?ORA:GRN):'#5a5a64'; ctx.font='600 17px sans-serif'; ctx.fillText(has?f.dp[a]:'·',tx+a*cw+(cw-4)/2,ty+27); }
      if(f.done){ ctx.textAlign='center'; ctx.fillStyle=GRN; ctx.font='600 15px sans-serif'; ctx.fillText('최적: '+f.parts.join(' + ')+'  →  '+f.dp[f.amt]+'개 (그리디 '+f.greedyN+'개)', cx, ty+82); } }
  },

  // ══════════ 8.2 분할정복 (concept) ══════════
  { id:'algo8_03', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,
        L0=[[8,3,5,1,9,2,7,4]], L1=[[8,3,5,1],[9,2,7,4]], L2=[[8,3],[5,1],[9,2],[7,4]],
        merged=[[1,3,5,8],[2,4,7,9]], top=E.H*0.20;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('분할정복 — 반으로 쪼개(분할) 각각 정복한 뒤 합치기(병합)', E.W/2, E.H*0.08);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('병합 정렬의 흐름: 파랑 = 쪼개는 중, 초록 = 정렬되어 합쳐짐', E.W/2, E.H*0.08+20);
      function row(arrs,y,col){ var totalW=arrs.reduce(function(s,a){return s+a.length;},0), gapGroups=arrs.length, cell=Math.min(34,(E.W*0.7)/(totalW+gapGroups)), x=E.W/2-(totalW*cell+(gapGroups-1)*20)/2;
        arrs.forEach(function(a){ a.forEach(function(v){ ctx.fillStyle='rgba(122,184,255,0.14)'; ctx.strokeStyle=col; ctx.lineWidth=1.5; ctx.fillRect(x,y,cell-2,cell-2); ctx.strokeRect(x,y,cell-2,cell-2);
          ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(v,x+cell/2,y+cell/2); ctx.textBaseline='alphabetic'; x+=cell; }); x+=20; }); }
      ctx.fillStyle='#9b99a3'; ctx.font='12px sans-serif'; ctx.textAlign='left';
      row(L0, top, BLU); row(L1, top+E.H*0.13, BLU); row(L2, top+E.H*0.26, BLU);
      ctx.fillText('분할 ↓', E.W*0.04, top+E.H*0.15); ctx.fillText('정복·병합 ↑', E.W*0.04, top+E.H*0.43);
      row(merged, top+E.H*0.42, GRN); }
  },

  // ══════════ 8.3 P vs NP (concept) ══════════
  { id:'algo8_04', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, cy=E.H*0.46;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('P vs NP — 빨리 푸는 문제 vs 정답 검산만 빠른 문제', cx, E.H*0.10);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('P ⊆ NP. "P = NP 인가?"는 컴퓨터과학 최대 난제(미해결).', cx, E.H*0.10+20);
      ctx.fillStyle='rgba(244,160,192,0.10)'; ctx.strokeStyle=PNK; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(cx,cy,E.W*0.26,E.H*0.22,0,0,TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle='rgba(143,227,181,0.18)'; ctx.strokeStyle=GRN; ctx.beginPath(); ctx.ellipse(cx-E.W*0.08,cy+E.H*0.02,E.W*0.13,E.H*0.12,0,0,TAU); ctx.fill(); ctx.stroke();
      ctx.font='600 16px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle=GRN; ctx.fillText('P', cx-E.W*0.08, cy+E.H*0.02);
      ctx.fillStyle=PNK; ctx.fillText('NP', cx+E.W*0.12, cy-E.H*0.13);
      ctx.fillStyle='#9b99a3'; ctx.font='12px sans-serif';
      ctx.fillText('정렬·탐색·최단경로', cx-E.W*0.08, cy+E.H*0.07);
      ctx.fillStyle=PNK; ctx.fillText('외판원·배낭·스도쿠', cx+E.W*0.12, cy+E.H*0.0); }
  },

  // ══════════ 종합 피날레 (concept) ══════════
  { id:'algo8_05', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, cy=E.H*0.46,
        items=['복잡도','배열','연결리스트','스택·큐','해시','정렬','탐색','트리','그래프','DP'], R=Math.min(170,E.H*0.26);
      var pts=items.map(function(s,i){ var t=-Math.PI/2+i*TAU/items.length; return [cx+R*Math.cos(t),cy+R*Math.sin(t),s]; });
      ctx.strokeStyle='rgba(122,184,255,0.3)'; ctx.lineWidth=1.5; ctx.beginPath();
      for(var i=0;i<pts.length;i++){ if(i===0)ctx.moveTo(pts[i][0],pts[i][1]); else ctx.lineTo(pts[i][0],pts[i][1]); } ctx.closePath(); ctx.stroke();
      for(var k=0;k<pts.length;k++){ var bl=0.5+0.5*Math.sin(E.frame*0.05+k); ctx.globalAlpha=0.5+0.5*bl;
        ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(pts[k][0],pts[k][1],5,0,TAU); ctx.fill(); ctx.globalAlpha=1;
        ctx.fillStyle='#cfcdc6'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(pts[k][2], pts[k][0], pts[k][1]-12); }
      ctx.fillStyle='#bfe0ff'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.fillText('{ }', cx, cy+7); }
  },

  // ══════════ 분할정복·다항식·백트래킹 심화 (concept) ══════════
  { id:'algo8_06', concept:true, enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ window.AlgoMap(E, {
      title:'분할정복·다항식·백트래킹 심화',
      sub:'쪼개서 곱하고, 가지를 쳐가며 뒤진다. ↓ 심화학습에서 순서대로.',
      stages:[
        {c:'#8fe3b5', t:'1) 빠른 곱셈', items:['카라츠바','스트라센','FFT','FFT 곱셈']},
        {c:'#ffb27a', t:'2) 변환·다항식', items:['NTT','월시-아다마르','다항식 역원·exp·log','다중점 평가']},
        {c:'#f4a0c0', t:'3) 오프라인 D&C', items:['CDQ 분할정복']},
        {c:'#7ab8ff', t:'4) 백트래킹', items:['N-퀸','댄싱 링크(DLX)','브론-커보시']},
        {c:'#b99cff', t:'5) 탐색 전략·병렬', items:['반복적 깊이증가','병렬 알고리즘']}
      ],
      foot:'쪼개서 곱셈을 가속 → 변환으로 합성곱·다항식 → 오프라인 차원 분할 → 가지치기 완전탐색 → 탐색 순서와 병렬 실행' }); }
  },

  // ══════════ 조합·게임·점화식 분석 (concept) ══════════
  { id:'algo8_07', concept:true, enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ window.AlgoMap(E, {
      title:'조합·게임·점화식 분석',
      sub:'세고, 이기고, 증명한다. ↓ 심화학습에서 순서대로.',
      stages:[
        {c:'#8fe3b5', t:'1) 세기',     items:['포함배제','번사이드','키르히호프 정리']},
        {c:'#ffb27a', t:'2) 비트·게임', items:['XOR 선형 기저','님과 그런디']},
        {c:'#f4a0c0', t:'3) 점화식 분석', items:['재귀 트리(짐작)','치환법(증명)','아크라-바지 정리']}
      ],
      foot:'겹침을 더하고 빼며 세고 → 대칭·행렬식으로 세고 → XOR 게임 → 점화식은 재귀 트리로 짐작하고 치환법으로 증명' }); }
  },

  { id:'algo8_08', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){
      window.AlgoMap(E, {
        title:'세계 수준 LLM을 만든다는 것',
        sub:'데이터에서 서빙까지 — 프론티어 모델 개발의 전 과정 (분기 여섯 개)',
        stages:[
          {c:'#7ab8ff', t:'1) 전체 그림·모델', items:['분기 1 · 여섯 정거장 파이프라인(정렬·평가 개요 포함)','분기 2 · 셀프 어텐션과 스케일링 법칙(토큰 ≈ 20·N)']},
          {c:'#ffb27a', t:'2) 학습과 비용', items:['분기 3 · 학습 루프와 3D 병렬(메모리·GPU 대수 계산)','분기 4 · 컴퓨트 비용 C ≈ 6·N·D']},
          {c:'#8fe3b5', t:'3) 현실과 운영', items:['분기 5 · 여섯 허들(고장·loss spike·안전·평가 등)','분기 6 · 서빙(KV 캐시·연속 배칭·양자화·추측 디코딩)']} ],
        foot:'데이터 → 토크나이저 → 사전학습 → 정렬 → 평가 → 서빙 — 코드 몇십 줄보다 이 흐름 전체를 멈추지 않게 돌리는 일이 어렵습니다.' });
    } },

  { id:'algo8_09', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ window.AlgoMap(E, {
      title:'온톨로지 — 세계를 모델링해 결정을 자동화한다',
      sub:'객체·관계·액션으로 기업의 세계를 코드화하는 의미 계층',
      stages:[
        {c:'#7ab8ff', t:'1) 세계를 객체·관계로', items:['객체(Object) — 펌프·주문·고객','속성(Property) — 온도·상태·금액','관계(Link) — 설비—센서, 고객—주문','테이블이 아니라 사물의 그래프']},
        {c:'#ffb27a', t:'2) AI·규칙을 결합', items:['LLM이 같은 모델 위에서 질의·제안','규칙엔진·최적화가 판단을 보조','사람과 AI가 하나의 세계를 공유','정의된 객체·액션 안에서만 제안·실행 — 통제가 쉬워짐']},
        {c:'#8fe3b5', t:'3) 행동으로 되먹임', items:['액션(Action)이 현실에 write-back','데이터→판단→행동→다시 데이터','분석이 아니라 운영 — 디지털 트윈','루프가 닫히면 결정이 자동화됩니다']} ],
      foot:'분석으로 끝나지 않고 행동까지 — 데이터·의사결정·실행을 한 루프로 묶는 것이 온톨로지의 본질입니다.' });
    } },

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
