/* 알고리즘 제3장 정렬 — VIZ 포맷(코드 + 애니메이션 + 단계 컨트롤)
   각 장면: code[](오른쪽 코드 패널) + build(V)→frames(시뮬레이션) + draw(V, frame)(현재 프레임 렌더).
   frame = {line:현재코드줄, cap:설명, a:배열스냅샷, ...강조상태}. 텍스트(title/narr/more)는 content/algo3.json. */
(function(){
  var BLU='#7ab8ff', ORA='#ffb27a', GRN='#8fe3b5', PNK='#f4a0c0';
  function bars(V, a, hl, title, tags){ var ctx=V.ctx;
    if(title){ ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif'; ctx.fillText(title, V.W/2, V.H*0.12);
      ctx.fillStyle='#8a8893'; ctx.font='12px sans-serif';
      ctx.fillText('막대 높이 = 값  ·  주황 = 비교 중  ·  분홍 = 교환  ·  초록 = 정렬 확정', V.W/2, V.H*0.12+20); }
    var bi=AV.bars(V, a, { baseY:V.H*0.72, maxH:V.H*0.42, label:true,
      bw:Math.min(58,(V.W*0.66)/a.length), gap:12, hl:hl });
    ctx.fillStyle='#6f6e7a'; ctx.font='13px sans-serif'; ctx.textAlign='center';
    for(var k=0;k<a.length;k++){ ctx.fillText('['+k+']', bi.x0+k*(bi.bw+bi.gap)+bi.bw/2, bi.baseY+28); }
    if(tags){ ctx.fillStyle=ORA; ctx.font='600 13px sans-serif';   // 같은 값끼리 구분하는 꼬리표(앞·뒤)
      for(var q=0;q<a.length;q++){ if(tags[q]) ctx.fillText(a[q]+'('+tags[q]+')', bi.x0+q*(bi.bw+bi.gap)+bi.bw/2, bi.baseY+48); } } }

  var scenes=[

  // ══════════ 3.1a 버블 정렬 ══════════
  { id:'algo3_01',
    input:'a = [ 5, 2, 8, 1, 9, 3 ]  (오름차순 정렬)',
    code:[
      'void bubbleSort(int a[], int n) {',
      '  for (int i = 0; i < n-1; i++) {',
      '    bool swapped = false;            // 이번 바퀴에 교환이 있었나',
      '    for (int j = 0; j < n-1-i; j++) {',
      '      if (a[j] > a[j+1]) {',
      '        swap(a[j], a[j+1]); swapped = true;',
      '      }',
      '    }',
      '    if (!swapped) break;             // 교환 0회 → 이미 정렬됨, 조기 종료',
      '  }',
      '}'
    ],
    build:function(V){ var a=[5,2,8,1,9,3], n=a.length, st=[], cmpN=0, swpN=0;
      st.push({line:0, cap:'배열을 오름차순 정렬합니다: <b>['+a.join(', ')+']</b>', a:a.slice(), sorted:n});
      for(var i=0;i<n-1;i++){
        var swapped=false;
        st.push({line:1, cap:(i+1)+'번째 바퀴 시작 — 가장 큰 값을 뒤로 밀어냅니다.', a:a.slice(), sorted:n-i});
        for(var j=0;j<n-1-i;j++){
          cmpN++;
          st.push({line:4, cap:'비교: a['+j+']=<b>'+a[j]+'</b> 와 a['+(j+1)+']=<b>'+a[j+1]+'</b>', a:a.slice(), cmp:[j,j+1], sorted:n-i});
          if(a[j]>a[j+1]){ var t=a[j]; a[j]=a[j+1]; a[j+1]=t; swapped=true; swpN++;
            st.push({line:5, cap:a[j+1]+' > '+a[j]+' 이므로 <b>교환</b> → ['+a.join(', ')+']', a:a.slice(), swap:[j,j+1], sorted:n-i}); }
        }
        if(!swapped){
          st.push({line:8, cap:'이번 바퀴에는 <b>교환이 한 번도 없었습니다</b> → 이미 정렬된 것이므로 남은 바퀴를 돌지 않고 <b>조기 종료</b>합니다.', a:a.slice(), sorted:0});
          break; }
        st.push({line:8, cap:'한 바퀴 끝 — <b>'+a[n-1-i]+'</b> 이(가) 뒷자리에 확정됐습니다. 교환이 있었으니 다음 바퀴로.', a:a.slice(), sorted:n-1-i});
      }
      st.push({line:10, cap:'<b>정렬 완료!</b> ['+a.join(', ')+'] — 비교 <b>'+cmpN+'</b>번·교환 <b>'+swpN+'</b>번. 정렬된 입력이었다면 첫 바퀴(비교 '+(n-1)+'번)에서 끝나 O(n)입니다.', a:a.slice(), sorted:0, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; bars(V, f.a, function(k){ if(f.done)return GRN; if(f.sorted!=null&&k>=f.sorted)return GRN;
      if(f.swap&&(k===f.swap[0]||k===f.swap[1]))return PNK; if(f.cmp&&(k===f.cmp[0]||k===f.cmp[1]))return ORA; return BLU; }, '버블 정렬 — 이웃끼리 비교해 큰 값을 뒤로 (오름차순)'); }
  },

  // ══════════ 3.1b 선택 정렬 ══════════
  { id:'algo3_02',
    input:'a = [ 5, 2, 8, 1, 9, 3 ]  (오름차순 정렬)',
    code:[
      'void selectionSort(int a[], int n) {',
      '  for (int i = 0; i < n-1; i++) {',
      '    int min = i;',
      '    for (int j = i+1; j < n; j++) {',
      '      if (a[j] < a[min])',
      '        min = j;',
      '    }',
      '    if (min != i)                    // 이미 제자리면 교환을 건너뜀',
      '      swap(a[i], a[min]);',
      '  }',
      '}'
    ],
    build:function(V){ var a=[5,2,8,1,9,3], n=a.length, st=[], cmpN=0, swpN=0, skipN=0;
      // 같은 입력을 버블 정렬로 처리했을 때의 교환 횟수(비교용, 이웃 교환 = 역전 쌍 수)
      var b=a.slice(), bubSwp=0; for(var bi=0;bi<n-1;bi++) for(var bj=0;bj<n-1-bi;bj++) if(b[bj]>b[bj+1]){ var bt=b[bj]; b[bj]=b[bj+1]; b[bj+1]=bt; bubSwp++; }
      st.push({line:0, cap:'남은 부분에서 <b>최솟값</b>을 찾아 맨 앞에 놓기를 반복합니다.', a:a.slice(), sortedTo:0});
      for(var i=0;i<n-1;i++){
        var min=i;
        st.push({line:2, cap:'최솟값 후보를 a['+i+']=<b>'+a[i]+'</b> 로 두고 시작.', a:a.slice(), cur:i, min:min, sortedTo:i});
        for(var j=i+1;j<n;j++){
          cmpN++;
          st.push({line:4, cap:'비교: a['+j+']=<b>'+a[j]+'</b> < 현재 최소 '+a[min]+' ?', a:a.slice(), cur:i, min:min, scan:j, sortedTo:i});
          if(a[j]<a[min]){ min=j;
            st.push({line:5, cap:'더 작습니다 → 최솟값 후보를 a['+j+']=<b>'+a[j]+'</b> 로 갱신.', a:a.slice(), cur:i, min:min, scan:j, sortedTo:i}); }
        }
        if(min!==i){
          var t=a[i]; a[i]=a[min]; a[min]=t; swpN++;
          st.push({line:8, cap:'최솟값 <b>'+a[i]+'</b> 을 '+i+'번 자리로 교환 → 앞부분 확정.', a:a.slice(), swap:[i,min], sortedTo:i+1});
        } else {
          skipN++;
          st.push({line:7, cap:'최솟값 <b>'+a[i]+'</b> 이(가) 이미 '+i+'번 자리에 있습니다 → <b>교환을 건너뜁니다</b>(자기 자신과 바꾸는 헛교환은 세지 않음).', a:a.slice(), cur:i, min:min, sortedTo:i+1});
        }
      }
      st.push({line:10, cap:'<b>정렬 완료!</b> 비교 '+cmpN+'번, 교환 <b>'+swpN+'</b>번(건너뛴 것 '+skipN+'번). 같은 입력을 버블 정렬로 하면 교환이 <b>'+bubSwp+'</b>번 — 교환은 최대 n−1번뿐이라 선택 정렬이 적습니다.', a:a.slice(), sortedTo:n, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; bars(V, f.a, function(k){ if(f.done)return GRN; if(f.sortedTo!=null&&k<f.sortedTo)return GRN;
      if(f.swap&&(k===f.swap[0]||k===f.swap[1]))return PNK; if(k===f.min)return ORA; if(k===f.scan)return PNK; return BLU; }, '선택 정렬 — 남은 곳의 최솟값을 골라 앞으로 (오름차순)'); }
  },

  // ══════════ 3.1c 삽입 정렬 ══════════
  { id:'algo3_03',
    input:'a = [ 5, 2, 8, 2, 9, 3 ]  (오름차순 정렬, 2가 두 개 — 앞·뒤 꼬리표로 구분)',
    code:[
      'void insertionSort(int a[], int n) {',
      '  for (int i = 1; i < n; i++) {',
      '    int key = a[i], j = i-1;',
      '    while (j >= 0 && a[j] > key) {   // 엄격히 큰 것만 밀기 (같으면 멈춤)',
      '      a[j+1] = a[j];',
      '      j--;',
      '    }',
      '    a[j+1] = key;',
      '  }',
      '}'
    ],
    build:function(V){ var a=[5,2,8,2,9,3], n=a.length, st=[];
      var tg=['','앞','','뒤','',''];   // 같은 값 2 두 개의 원래 순서 꼬리표
      function snp(o){ o.tags=tg.slice(); o.a=a.slice(); st.push(o); }
      snp({line:0, cap:'카드 정리처럼 하나씩 꺼내 <b>앞쪽 정렬된 곳</b>의 제자리에 끼웁니다. 값 2가 두 개 있어서 원래 앞쪽 2에는 (앞), 뒤쪽 2에는 (뒤) 꼬리표를 달았습니다.', sortedTo:1});
      for(var i=1;i<n;i++){
        var key=a[i], ktag=tg[i], j=i-1;
        snp({line:2, cap:'꺼낸 값 key=<b>'+key+'</b> (a['+i+']) 을 앞쪽에 끼울 차례.', key:i, sortedTo:i});
        while(j>=0 && a[j]>key){
          snp({line:3, cap:'a['+j+']=<b>'+a[j]+'</b> > key '+key+' → 한 칸 오른쪽으로 밀기.', cmp:j, keyVal:key, hole:j+1, sortedTo:i});
          a[j+1]=a[j]; tg[j+1]=tg[j]; j--;
        }
        // while 조건이 거짓이 되는 마지막 검사도 한 번 보여 준다(비교 1번이 일어남)
        if(j>=0){
          var eq=(a[j]===key);
          snp({line:3, cap:'a['+j+']=<b>'+a[j]+'</b> > key '+key+' ? 아니오 → 밀기를 멈춥니다.'+(eq?' 같은 값이면 멈추므로 <b>같은 값끼리 원래 순서가 유지됩니다(안정)</b>. 만약 조건이 <b>&gt;=</b> 였다면 같은 값 앞으로 끼어들어 순서가 뒤집힙니다.':(j===i-1?' 밀 것이 하나도 없어 <b>비교 한 번</b>으로 끝났습니다 — 정렬된 입력에서 O(n)이 되는 이유입니다.':'')), cmp:j, keyVal:key, sortedTo:i});
        } else {
          snp({line:3, cap:'j='+j+' 이라 맨 앞까지 모두 밀었습니다 → 멈춥니다.', keyVal:key, sortedTo:i});
        }
        a[j+1]=key; tg[j+1]=ktag;
        snp({line:7, cap:'제자리 발견 → key <b>'+key+(ktag?'('+ktag+')':'')+'</b> 을 '+(j+1)+'번에 삽입. ['+a.join(', ')+']', placed:j+1, sortedTo:i+1});
      }
      snp({line:9, cap:'<b>정렬 완료!</b> ['+a.join(', ')+'] — 같은 값 2 는 (앞)이 (뒤)보다 계속 앞에 있습니다. 거의 정렬된 데이터엔 비교가 원소당 한 번 안팎이라 매우 빠릅니다(O(n)).', sortedTo:n, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; bars(V, f.a, function(k){ if(f.done)return GRN;
      if(k===f.placed)return PNK; if(f.sortedTo!=null&&k<f.sortedTo&&k!==f.key)return GRN;
      if(k===f.key)return PNK; if(k===f.cmp)return ORA; return BLU; }, '삽입 정렬 — 카드 정리처럼 앞쪽 제자리에 끼우기 (오름차순)', f.tags); }
  },

  // ══════════ 3.2 병합 정렬 — 분할정복 (merge 단계) ══════════
  { id:'algo3_04',
    input:'L = [ 2, 5, 8 ] ,  R = [ 1, 5, 9 ]  (정렬된 두 줄 — 5가 양쪽에 하나씩)',
    code:[
      'void merge(int L[], int R[], int out[]) {',
      '  int li = 0, ri = 0, k = 0;',
      '  while (li < L.len && ri < R.len) {',
      '    if (L[li] <= R[ri])',
      '      out[k++] = L[li++];',
      '    else',
      '      out[k++] = R[ri++];',
      '  }',
      '  while (li < L.len) out[k++] = L[li++];   // 남은 왼쪽',
      '  while (ri < R.len) out[k++] = R[ri++];   // 남은 오른쪽',
      '}'
    ],
    build:function(V){ var L=[2,5,8], R=[1,5,9], li=0, ri=0, out=[], st=[];
      st.push({line:0, cap:'<b>이미 정렬된</b> 두 줄 L, R 을 하나로 병합합니다.', L:L.slice(), R:R.slice(), out:[], li:0, ri:0});
      while(li<L.length && ri<R.length){
        st.push({line:2, cap:'두 앞을 비교: L['+li+']=<b>'+L[li]+'</b> vs R['+ri+']=<b>'+R[ri]+'</b>', L:L.slice(), R:R.slice(), out:out.slice(), li:li, ri:ri, cmp:true});
        if(L[li]<=R[ri]){ out.push(L[li]); st.push({line:4, cap:(L[li]===R[ri]?L[li]+' = '+R[ri]+' (같은 값) → <b>왼쪽을 먼저</b> 꺼내야 같은 값의 원래 순서(왼쪽 줄이 앞)가 유지됩니다(안정). 조건이 <b>&lt;</b> 였다면 오른쪽 '+R[ri]+' 이 먼저 나가 순서가 뒤집힙니다. 왼쪽 <b>'+L[li]+'</b> 을 결과로.':L[li]+' ≤ '+R[ri]+' → 왼쪽 <b>'+L[li]+'</b> 을 결과로.'), L:L.slice(), R:R.slice(), out:out.slice(), li:li, ri:ri, took:'L'}); li++; }
        else { out.push(R[ri]); st.push({line:6, cap:R[ri]+' < '+L[li]+' → 오른쪽 <b>'+R[ri]+'</b> 을 결과로.', L:L.slice(), R:R.slice(), out:out.slice(), li:li, ri:ri, took:'R'}); ri++; }
      }
      while(li<L.length){ out.push(L[li]); st.push({line:8, cap:'R이 동났습니다 → L에 남은 <b>'+L[li]+'</b> 을 그대로 복사.', L:L.slice(), R:R.slice(), out:out.slice(), li:li, ri:ri, took:'L'}); li++; }
      while(ri<R.length){ out.push(R[ri]); st.push({line:9, cap:'L이 동났습니다 → R에 남은 <b>'+R[ri]+'</b> 을 그대로 복사.', L:L.slice(), R:R.slice(), out:out.slice(), li:li, ri:ri, took:'R'}); ri++; }
      st.push({line:10, cap:'<b>병합 완료!</b> ['+out.join(', ')+'] — 이 병합 한 번은 두 줄의 원소 '+out.length+'개를 한 번씩만 훑었습니다. 큰 배열은 반씩 쪼개 내려간 뒤 이런 병합을 층마다 올라오며 하므로 O(n log n)입니다 — 쪼개는 층은 아래 심화 \'병합 정렬 재귀 구조\'에서 봅니다.', L:L.slice(), R:R.slice(), out:out.slice(), li:L.length, ri:R.length, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('병합 정렬 — 이미 정렬된 두 줄을 하나로 합치기', V.W/2, V.H*0.07);
      ctx.fillStyle='#8a8893'; ctx.font='12px sans-serif';
      ctx.fillText('양쪽 맨 앞(▲)을 비교해 작은 값부터 결과로 옮깁니다.', V.W/2, V.H*0.07+19);
      ctx.fillStyle='#6f6e7a'; ctx.font='13px sans-serif';
      ctx.fillText('정렬된 왼쪽 L', V.W*0.28, V.H*0.24-32); ctx.fillText('정렬된 오른쪽 R', V.W*0.72, V.H*0.24-32);
      AV.arr(V, f.L, { cx:V.W*0.28, y:V.H*0.24, bw:48, idx:true, hl:function(i){ return (i===f.li&&!f.done)?{fill:'rgba(255,178,122,0.3)',stroke:ORA,text:ORA,tag:'li='+f.li+' ▲'}:(i<f.li?{fill:'rgba(255,255,255,0.03)',stroke:'rgba(255,255,255,0.18)',text:'#5a5f6b'}:null); } });
      AV.arr(V, f.R, { cx:V.W*0.72, y:V.H*0.24, bw:48, idx:true, hl:function(i){ return (i===f.ri&&!f.done)?{fill:'rgba(143,227,181,0.3)',stroke:GRN,text:GRN,tag:'ri='+f.ri+' ▲'}:(i<f.ri?{fill:'rgba(255,255,255,0.03)',stroke:'rgba(255,255,255,0.18)',text:'#5a5f6b'}:null); } });
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.fillText('병합 결과 (작은 것부터)', V.W/2, V.H*0.62-32);
      if(f.out.length) AV.arr(V, f.out, { cx:V.W/2, y:V.H*0.62, bw:48, idx:true, hl:function(i){ return (i===f.out.length-1&&(f.took))?{fill:'rgba(244,160,192,0.25)',stroke:PNK,text:PNK,tag:'방금 넣음'}:{fill:'rgba(122,184,255,0.2)',stroke:BLU,text:'#dfeefb'}; } }); }
  },

  // ══════════ 3.3 퀵 정렬 — 피벗 분할(Lomuto) ══════════
  { id:'algo3_05',
    input:'a = [ 3, 7, 1, 8, 2, 5 ] ,  pivot = 5',
    code:[
      'int partition(int a[], int lo, int hi) {',
      '  int pivot = a[hi];',
      '  int i = lo;',
      '  for (int j = lo; j < hi; j++) {',
      '    if (a[j] < pivot) {',
      '      swap(a[i], a[j]); i++;',
      '    }',
      '  }',
      '  swap(a[i], a[hi]);',
      '  return i;',
      '}'
    ],
    build:function(V){ var a=[3,7,1,8,2,5], n=a.length, hi=n-1, pivot=a[hi], i=0, st=[];
      st.push({line:1, cap:'맨 끝 값을 <b>피벗</b>으로: pivot=<b>'+pivot+'</b> (분홍).', a:a.slice(), pivot:hi, i:i});
      st.push({line:2, cap:'경계 i='+i+' — 이 왼쪽엔 피벗보다 작은 값만 모읍니다.', a:a.slice(), pivot:hi, i:i, bound:i});
      for(var j=0;j<hi;j++){
        st.push({line:4, cap:'비교: a['+j+']=<b>'+a[j]+'</b> < 피벗 '+pivot+' ?', a:a.slice(), pivot:hi, i:i, scan:j, bound:i});
        if(a[j]<pivot){ var t=a[i]; a[i]=a[j]; a[j]=t;
          st.push({line:5, cap:'작음 → a['+i+']↔a['+j+'] 교환 후 경계 i를 '+(i+1)+'로.', a:a.slice(), pivot:hi, i:i, swap:[i,j], scan:j}); i++; }
      }
      var t2=a[i]; a[i]=a[hi]; a[hi]=t2;
      st.push({line:8, cap:'피벗을 경계 i='+i+' 자리로 → <b>피벗이 제자리</b>! 왼쪽<피벗<오른쪽.', a:a.slice(), pivotFinal:i, swap:[i,hi]});
      st.push({line:9, cap:'<b>분할 완료.</b> 양쪽을 재귀로 같은 방식 정렬 → 평균 O(n log n), 실전 최강.', a:a.slice(), pivotFinal:i, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx;
      bars(V, f.a, function(k){ if(k===f.pivot)return PNK; if(k===f.pivotFinal)return GRN;
        if(f.swap&&(k===f.swap[0]||k===f.swap[1]))return PNK; if(k===f.scan)return ORA;
        if(f.bound!=null&&k<f.bound)return GRN; return BLU; }, '퀵 정렬 — 피벗 기준으로 작은 값/큰 값 분할 (분홍=피벗)');
      if(f.bound!=null&&!f.done){ var bx=AV; ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='center';
        ctx.fillText('← 피벗보다 작은 영역', V.W*0.5, V.H*0.72+54); } }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
