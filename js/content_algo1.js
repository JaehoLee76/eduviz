/* 알고리즘 제1장 알고리즘과 복잡도 — VIZ 포맷
   algo1_01: 코드+스텝(최댓값 찾기). 나머지: concept(오른쪽 핵심요약 + 왼쪽 인터랙티브 시각화).
   텍스트는 content/algo1.json. */
(function(){
  var BLU='#7ab8ff', ORA='#ffb27a', GRN='#8fe3b5', PNK='#f4a0c0';
  var A=[3,7,2,8,5];

  var scenes=[

  // ══════════ 1.1 알고리즘이란 — 최댓값 찾기 (코드+스텝) ══════════
  { id:'algo1_01',
    input:'a = [ 3, 7, 2, 8, 5 ]',
    code:[
      'int findMax(int a[], int n) {',
      '  int max = a[0];',
      '  for (int i = 1; i < n; i++) {',
      '    if (a[i] > max)',
      '      max = a[i];',
      '  }',
      '  return max;',
      '}'
    ],
    build:function(V){ var n=A.length, max=A[0], mi=0, st=[];
      st.push({line:1, cap:'첫 값을 최댓값 후보로: max = <b>'+A[0]+'</b>', scan:0, maxIdx:0});
      for(var i=1;i<n;i++){
        st.push({line:3, cap:'비교: a['+i+']=<b>'+A[i]+'</b> > max '+max+' ?', scan:i, maxIdx:mi});
        if(A[i]>max){ max=A[i]; mi=i; st.push({line:4, cap:'더 큼 → max 를 <b>'+A[i]+'</b> 로 갱신', scan:i, maxIdx:mi, upd:true}); }
      }
      st.push({line:6, cap:'끝! 최댓값 = <b>'+max+'</b>. n개를 한 번씩 훑음 = <b>O(n)</b>', maxIdx:mi, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx, MAXV=Math.max.apply(null,A), maxH=V.H*0.34, baseY=V.H*0.66;
      // ── 헤더: 입력 배열이 무엇인지 명시(애니메이션만으로 이해되게) ──
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 17px sans-serif';
      ctx.fillText('입력 배열   a = [ '+A.join(',  ')+' ]', V.W/2, V.H*0.15);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('막대 하나 = 배열의 한 칸. 왼쪽부터 차례로 보며 가장 큰 값을 찾습니다.', V.W/2, V.H*0.15+22);
      var info=AV.bars(V, A, { baseY:baseY, maxH:maxH, label:true, bw:60, gap:18, hl:function(k){
        if(k===f.maxIdx) return ORA; if(k===f.scan&&f.found==null&&!f.done) return GRN; return BLU; } });
      // 인덱스 라벨 a[0]..a[n-1] → 코드의 a[i] 와 그림이 연결됨
      ctx.fillStyle='#6f6e7a'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      for(var k=0;k<A.length;k++){ var bx=info.x0+k*(info.bw+info.gap)+info.bw/2; ctx.fillText('a['+k+']', bx, baseY+30); }
      // 현재 최대 높이 가로 점선 + 라벨 → "가장 큰 값"이 시각적으로 명확
      if(f.maxIdx!=null && f.maxIdx>=0){ var mv=A[f.maxIdx], ly=baseY-(mv/MAXV)*maxH, rightX=info.x0+A.length*(info.bw+info.gap)-info.gap;
        ctx.strokeStyle=ORA; ctx.lineWidth=1.5; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.moveTo(info.x0-24, ly); ctx.lineTo(rightX+10, ly); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=ORA; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('지금까지 최대 = '+mv, info.x0-24, ly-9);
        var mx=info.x0+f.maxIdx*(info.bw+info.gap)+info.bw/2; ctx.textAlign='center'; ctx.fillText('▲ MAX', mx, ly-26); }
      if(f.scan!=null && f.scan>=0 && f.found==null && !f.done){ var sx=info.x0+f.scan*(info.bw+info.gap)+info.bw/2; ctx.fillStyle=GRN; ctx.font='600 12px sans-serif'; ctx.textAlign='center'; ctx.fillText('● 보는 중', sx, baseY+46); } }
  },

  // ══════════ 1.2 효율성 — 같은 답, 다른 비용 (concept) ══════════
  { id:'algo1_02', concept:true,
    enter:function(E){ this.s={n:10}; E.setOn([]);
      E.controls('<div class="ctrl"><label>n (1+2+…+n)</label><input type="range" id="nn" min="5" max="100" step="5" value="10"><output id="nno">10</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(440,0.08); }); },
    draw:function(E){ var ctx=E.ctx, n=this.s.n, cx=E.W/2, sum=n*(n+1)/2;
      // ── 무엇을 계산하나: 1+2+…+n ──
      var expr = n<=8 ? (function(){var a=[];for(var i=1;i<=n;i++)a.push(i);return a.join('+');})() : '1+2+⋯+'+n;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 18px sans-serif';
      ctx.fillText('1 부터 '+n+' 까지 모두 더하면?', cx, E.H*0.11);
      // 카드: 제목 / 식 여러 줄(마지막=결과 강조) / 계산 횟수 — 결과를 사각형 안에 두어 시선 이동 최소화
      var cardY=E.H*0.24, cardH=248;   // 내용에 맞춘 고정 높이(화면 높이에 안 늘어남)
      function card(x, title, lines, resultIdx, steps, col){ var w=E.W*0.42, y=cardY, h=cardH;
        ctx.fillStyle='rgba(255,255,255,0.03)'; ctx.strokeStyle=col; ctx.lineWidth=2;
        if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x-w/2,y,w,h,14);ctx.fill();ctx.stroke();}else ctx.strokeRect(x-w/2,y,w,h);
        ctx.textAlign='center'; ctx.fillStyle=col; ctx.font='600 16px sans-serif'; ctx.fillText(title, x, y+32);
        var ly=y+78;
        lines.forEach(function(t,i){ var isR=(i===resultIdx);
          ctx.fillStyle=isR?col:'#cfd6e2'; ctx.font=(isR?'700 30px':'600 19px')+' ui-monospace, monospace';
          ctx.fillText(t, x, ly); ly+=(isR?46:34); });
        ctx.fillStyle='#8a8893'; ctx.font='12px sans-serif'; ctx.fillText('계산 횟수', x, y+h-32);
        ctx.fillStyle=col; ctx.font='700 20px sans-serif'; ctx.fillText(steps, x, y+h-9); }
      // 계산 횟수는 실제로 세어서 표시: 하나씩 더하기 = 덧셈 n−1번, 가우스 공식 = 덧셈·곱셈·나눗셈 각 1번
      var addOps=0, acc=1; for(var q=2;q<=n;q++){ acc+=q; addOps++; }
      var fOps=0, fv=(n+1); fOps++; fv=n*fv; fOps++; fv=fv/2; fOps++;
      card(cx-E.W*0.23, '① 하나씩 더하기', [expr, '= '+acc], 1, '덧셈 '+addOps+' 번', PNK);
      card(cx+E.W*0.23, '② 가우스 공식', ['n(n+1)/2', '= '+n+'×'+(n+1)+'/2', '= '+fv], 2, fOps+' 번 (+ × ÷ 각 1번)', GRN);
      // 카드 바로 아래 한 줄 핵심(결과는 이미 카드 안)
      ctx.fillStyle='#8a8893'; ctx.font='14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('두 방법의 답('+sum+')은 같습니다 — 다른 것은 ‘계산 횟수’뿐. n을 키워 보세요.', cx, Math.min(cardY+cardH+40, E.H-10)); }
  },

  // ══════════ 1.3 빅오 — 성장 곡선 (concept) ══════════
  { id:'algo1_03', concept:true,
    enter:function(E){ this.s={}; E.Plot.range(0,20,0,40).lab('n','연산수'); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx; P.axes();
      P.curve(function(x){return 1;}, GRN);
      P.curve(function(x){return x>0?Math.log2(x):0;}, BLU);
      P.curve(function(x){return x;}, ORA);
      P.curve(function(x){return x*x;}, PNK);
      function lab(t,col,x,y){ ctx.fillStyle=col; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText(t, P.X(x), P.Y(y)); }
      lab('O(n²)',PNK,5.5,38); lab('O(n)',ORA,16,18); lab('O(log n)',BLU,14,5.4); lab('O(1)',GRN,16,2.4); }
  },

  // ══════════ 1.3 O(log n)의 마법 (concept) ══════════
  { id:'algo1_04', concept:true,
    enter:function(E){ this.s={n:64}; E.setOn([]);
      E.controls('<div class="ctrl"><label>후보 개수 n</label><input type="range" id="nn" min="2" max="1024" step="1" value="64"><output id="nno">64</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(440,0.08); }); },
    draw:function(E){ var ctx=E.ctx, n=this.s.n, cx=E.W/2, y0=E.H*0.30,
        // 이분 탐색 최악의 비교 횟수를 실제로 센다: 후보 cur 개 중 가운데 하나를 비교하고, 최악에는 floor(cur/2) 개가 남는다
        steps=(function(m){ var c=0; while(m>=1){ c++; m=Math.floor(m/2); } return c; })(n),
        cur=n, x=cx-E.W*0.36, bw=E.W*0.50, k=0;
      // ── 제목 + 막대가 무엇을 뜻하는지 ──
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 18px sans-serif';
      ctx.fillText('후보 '+n+'개에서 매 단계 절반씩 버리면?', cx, E.H*0.13);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('가로 막대 = 아직 남은 후보 수 (예: 정렬된 데이터에서 가운데와 비교 → 절반 제거)', cx, E.H*0.13+22);
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      var sp=Math.min(32,(E.H*0.77-y0)/steps), bh=Math.max(14,sp-7);   // 행 간격: 11행도 요약 줄 위에 들어가게
      while(cur>=1){ var w=bw*cur/n, yy=y0+k*sp, last=(Math.floor(cur/2)<1);
        ctx.fillStyle=last?'rgba(255,178,122,0.4)':'rgba(122,184,255,0.22)'; ctx.strokeStyle=last?ORA:BLU; ctx.lineWidth=1.5;
        if(w>2){ ctx.fillRect(x,yy,Math.max(w,3),bh); ctx.strokeRect(x,yy,Math.max(w,3),bh); }
        ctx.fillStyle='#9b99a3'; ctx.fillText((k+1)+'번째 비교: 후보 '+cur+'개 중 가운데 확인', x+bw+12, yy+bh/2+5);
        cur=Math.floor(cur/2); k++; }
      ctx.fillStyle=ORA; ctx.font='600 18px sans-serif'; ctx.textAlign='center'; ctx.fillText('n = '+n+' → 최악 '+steps+'번 비교  =  ⌊log₂('+n+')⌋ + 1 = '+Math.floor(Math.log2(n))+' + 1', cx, E.H*0.80);
      ctx.fillStyle='#8fe3b5'; ctx.font='13px sans-serif'; ctx.fillText('n을 2배로 키워도 비교는 +1번뿐 — 그래서 백만 개도 최대 20번이면 끝납니다.', cx, E.H*0.80+24); }
  },

  // ══════════ 1.3 복잡도 등급 한눈에 (concept) ══════════
  { id:'algo1_05', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, y0=E.H*0.24, rh=Math.min(48,E.H*0.10),
        N=1000, cnt=[1, Math.log2(N), N, N*Math.log2(N), N*N, Math.pow(2,N)],   // n=1000 에서의 계산 횟수(실제 계산)
        fmt=function(v){ if(v>=1e12){ var e=Math.log10(v), ef=Math.floor(e); return '약 '+Math.pow(10,e-ef).toFixed(1)+'×10^'+ef; } if(v<20) return '약 '+Math.round(v); return '약 '+Math.round(v).toLocaleString('en-US'); },
        rows=[['O(1)','상수',fmt(cnt[0]),GRN],['O(log n)','로그',fmt(cnt[1]),BLU],['O(n)','선형',fmt(cnt[2]),'#cfcdc6'],['O(n log n)','선형로그',fmt(cnt[3]),ORA],['O(n²)','제곱',fmt(cnt[4]),PNK],['O(2ⁿ)','지수',fmt(cnt[5]),'#e24b4a']];
      ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='#6f6e7a';
      ctx.fillText('n = 1,000 일 때 대략 계산 횟수', cx-E.W*0.32, y0-18);
      for(var i=0;i<rows.length;i++){ var y=y0+i*rh, r=rows[i];
        ctx.fillStyle=r[3]; ctx.font='600 17px sans-serif'; ctx.textAlign='left'; ctx.fillText(r[0], cx-E.W*0.32, y+18);
        ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.fillText(r[1], cx-E.W*0.16, y+18);
        var lg=(i===5)?1:Math.min(1,(Math.log10(cnt[i])+0.3)/6.3);   // 막대 길이 = 계산 횟수의 자릿수(로그 눈금), 2ⁿ 은 끝까지
        ctx.fillStyle=r[3]; ctx.globalAlpha=0.5; ctx.fillRect(cx-E.W*0.02, y+2, Math.max(6,E.W*0.26*lg), rh-14); ctx.globalAlpha=1;
        ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='right'; ctx.fillText(r[2], cx+E.W*0.34, y+18); ctx.textAlign='left'; }
      ctx.fillStyle='#8fe3b5'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('막대 길이는 계산 횟수의 자릿수(로그 눈금)입니다. 한 등급 아래(n²→n log n)는 n='+N+'에서 '+Math.round(cnt[4]/cnt[3])+'배, n=1,000,000에서 '+Math.round(1e6/Math.log2(1e6)).toLocaleString('en-US')+'배 적은 계산입니다.', cx-E.W*0.32, y0+rows.length*rh+16); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
