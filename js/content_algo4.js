/* 알고리즘 제4장 탐색 — VIZ 포맷
   선형·이분 탐색=코드+스텝, 비교·전략=concept. 텍스트는 content/algo4.json. */
(function(){
  var BLU='#7ab8ff', ORA='#ffb27a', GRN='#8fe3b5', PNK='#f4a0c0', DIM='#6f6e7a';

  var scenes=[

  // ══════════ 4.1 선형 탐색 (코드+스텝) ══════════
  { id:'algo4_01',
    input:'A = [ 42, 17, 8, 99, 23, 4, 61 ] ,  찾는 값 x = 23  (정렬 안 됨)',
    code:[
      'LINEAR-SEARCH(A, n, x) {',
      '  for (i = 0; i < n; i++)',
      '    if (A[i] == x)',
      '      return i      // 찾음',
      '  return NIL        // 끝까지 없음',
      '}'
    ],
    build:function(V){ var A=[42,17,8,99,23,4,61], x=23, st=[];
      st.push({line:0, cap:'정렬 안 된 배열에서 <b>'+x+'</b> 을 찾습니다(처음부터 하나씩).', A:A, i:-1});
      for(var i=0;i<A.length;i++){
        st.push({line:2, cap:'A['+i+']=<b>'+A[i]+'</b> 이 '+x+' 인가?', A:A, i:i});
        if(A[i]===x){ st.push({line:3, cap:'일치! 위치 <b>'+i+'</b> 반환 ('+(i+1)+'번 확인). 최악 O(n).', A:A, i:i, found:i}); return st; }
      }
      st.push({line:4, cap:'끝까지 없음 → NIL. 정렬 불필요하지만 최악 n번(O(n)).', A:A, i:A.length, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('정렬 안 된 배열에서  찾는 값 x = 23  탐색', V.W/2, V.H*0.20);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('처음부터 하나씩 비교 (주황 = 확인 중, 회색 = 이미 지나침)', V.W/2, V.H*0.20+22);
      AV.arr(V, f.A, { y:V.H*0.42, bw:64, gap:10, idx:true, hl:function(k){
      if(k===f.found) return {fill:'rgba(143,227,181,0.35)',stroke:GRN,text:GRN,tag:'찾음!'};
      if(k===f.i&&f.found==null) return {fill:'rgba(255,178,122,0.3)',stroke:ORA,text:ORA,tag:'확인'};
      if(k<f.i) return {fill:'rgba(255,255,255,0.04)',stroke:'rgba(255,255,255,0.2)',text:DIM}; return null; } }); }
  },

  // ══════════ 4.2 이분 탐색 (코드+스텝) ══════════
  { id:'algo4_02',
    input:'A = [ 4, 8, 17, 23, 42, 55, 61, 99 ] ,  찾는 값 x = 23  (정렬됨)',
    code:[
      'BINARY-SEARCH(A, x) {        // A는 정렬됨',
      '  lo = 0;  hi = n-1',
      '  while (lo <= hi) {',
      '    mid = lo + (hi - lo) / 2    // 소수점 버림 정수 나눗셈',
      '    if (A[mid] == x) return mid',
      '    else if (A[mid] < x) lo = mid+1   // 오른쪽',
      '    else hi = mid-1                    // 왼쪽',
      '  }',
      '  return NIL',
      '}'
    ],
    build:function(V){ var A=[4,8,17,23,42,55,61,99], x=23, lo=0, hi=A.length-1, st=[];
      st.push({line:1, cap:'<b>정렬된</b> 배열에서 '+x+' 찾기. lo=0, hi='+hi+'.', A:A, lo:lo, hi:hi, mid:-1});
      while(lo<=hi){
        var mid=Math.floor((lo+hi)/2);
        st.push({line:3, cap:'중앙 mid='+mid+' → A['+mid+']=<b>'+A[mid]+'</b> 과 '+x+' 비교.', A:A, lo:lo, hi:hi, mid:mid});
        if(A[mid]===x){ st.push({line:4, cap:'일치! 위치 <b>'+mid+'</b>. 매번 절반을 버려 O(log n).', A:A, lo:lo, hi:hi, mid:mid, found:mid}); return st; }
        else if(A[mid]<x){ st.push({line:5, cap:'A[mid] '+A[mid]+' < '+x+' → 왼쪽 절반 버림. lo='+(mid+1)+'.', A:A, lo:lo, hi:hi, mid:mid}); lo=mid+1; }
        else { st.push({line:6, cap:'A[mid] '+A[mid]+' > '+x+' → 오른쪽 절반 버림. hi='+(mid-1)+'.', A:A, lo:lo, hi:hi, mid:mid}); hi=mid-1; }
      }
      st.push({line:8, cap:'범위 소진 → 없음. n개도 약 log₂n 번이면 끝!', A:A, lo:lo, hi:hi, mid:-1, done:true});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('정렬된 배열에서  찾는 값 x = 23  탐색', V.W/2, V.H*0.20);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('가운데(mid)와 비교 → 절반을 버림 (회색 = 버려진 범위)', V.W/2, V.H*0.20+22);
      var info=AV.arr(V, f.A, { y:V.H*0.42, bw:58, gap:8, idx:true, hl:function(k){
        if(k===f.found) return {fill:'rgba(143,227,181,0.35)',stroke:GRN,text:GRN,tag:'찾음!'};
        if(k===f.mid&&f.found==null) return {fill:'rgba(255,178,122,0.3)',stroke:ORA,text:ORA,tag:'mid'};
        if(k<f.lo||k>f.hi) return {fill:'rgba(255,255,255,0.03)',stroke:'rgba(255,255,255,0.12)',text:'#4a4955'};
        return {fill:'rgba(122,184,255,0.16)',stroke:BLU,text:'#dfeefb'}; } });
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('회색 = 버려진 범위 (절반씩 사라짐)   lo='+f.lo+', hi='+f.hi, V.W/2, info.y+info.bw+50); }
  },

  // ══════════ 4.2 선형 vs 이분 비교 (concept) ══════════
  { id:'algo4_03', concept:true,
    enter:function(E){ this.s={n:1024,k:1}; E.setOn([]);
      E.controls('<div class="ctrl"><label>데이터 크기 n</label><input type="range" id="nn" min="16" max="1000000" step="16" value="1024"><output id="nno">1024</output></div>'
        +'<div class="ctrl"><label>찾는 횟수 k</label><input type="range" id="kk" min="1" max="100" step="1" value="1"><output id="kko">1</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=(+e.target.value).toLocaleString(); E.blip(440,0.08); });
      E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=(+e.target.value).toLocaleString(); E.blip(440,0.08); }); },
    draw:function(E){ var ctx=E.ctx, n=this.s.n, k=this.s.k, lin=n, bin=Math.floor(Math.log2(n))+1, cx=E.W/2;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 17px sans-serif';
      ctx.fillText('데이터 '+n.toLocaleString()+'개에서 한 값 찾기 — 최악 몇 번 볼까?', cx, E.H*0.15);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('아래 슬라이더로 n을 키우면 두 방법의 차이가 폭발합니다.', cx, E.H*0.15+22);
      function card(x,title,val,col){ var w=E.W*0.40, h=E.H*0.26, y=E.H*0.30;
        ctx.strokeStyle=col; ctx.lineWidth=2; ctx.fillStyle='rgba(255,255,255,0.03)';
        if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x-w/2,y,w,h,14);ctx.fill();ctx.stroke();}else ctx.strokeRect(x-w/2,y,w,h);
        ctx.fillStyle=col; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.fillText(title, x, y+30);
        ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.fillText('최악의 경우 확인 횟수', x, y+h-46);
        ctx.fillStyle=col; ctx.font='600 28px sans-serif'; ctx.fillText(val.toLocaleString(), x, y+h-12); }
      card(cx-E.W*0.22, '선형 O(n)', lin, PNK);
      card(cx+E.W*0.22, '이분 O(log n)', bin, GRN);
      ctx.fillStyle=ORA; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.fillText('한 번 찾을 때 약 '+Math.round(lin/bin).toLocaleString()+'배 빠름!', cx, E.H*0.64);
      // 조회 횟수 k 에 따른 총비용 (정렬 비용은 비교 횟수를 n·log2 n 으로 어림)
      var sortCost=n*Math.log2(n), totLin=k*lin, totBin=sortCost+k*bin, better=(totBin<totLin);
      ctx.font='14px sans-serif'; ctx.fillStyle=PNK; ctx.fillText(k.toLocaleString()+'번 찾는 총비용: 선형 '+Math.round(totLin).toLocaleString()+' 번 확인', cx, E.H*0.74);
      ctx.fillStyle=GRN; ctx.fillText('정렬 한 번(약 '+Math.round(sortCost).toLocaleString()+') + 이분 '+k.toLocaleString()+'번 = '+Math.round(totBin).toLocaleString(), cx, E.H*0.80);
      ctx.fillStyle=better?GRN:PNK; ctx.font='600 15px sans-serif'; ctx.fillText(better?'이 횟수부터는 정렬해 두고 이분 탐색이 이득입니다':'아직은 정렬하지 않고 선형이 낫습니다 (k를 키워 보세요)', cx, E.H*0.87); }
  },

  // ══════════ 4.2 탐색 전략 (concept, quiz) ══════════
  { id:'algo4_04', concept:true,
    enter:function(E){ this.s={}; E.setOn([]);
      E.quiz({q:'정렬 안 된 데이터에서 딱 한 번만 찾을 때 가장 적합한 탐색은?', choices:['선형 탐색','이분 탐색','정렬 후 이분','해시'], answer:0, explain:'한 번뿐이면 정렬(O(n log n)) 비용이 아까움 → 선형 O(n)이 최선. 자주 찾으면 정렬·해시가 유리.'}); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, y0=E.H*0.18, rh=Math.min(50,E.H*0.10),
        rows=[['정렬 안 됨, 가끔 찾기','선형 O(n)',PNK],['정렬됨, 자주 찾기','이분 O(log n)',GRN],['정확한 키로 자주 조회','해시 O(1) (평균)',BLU],['삽입·삭제하며 정렬 유지','이진 탐색 트리 O(log n) (평균)',ORA]];
      for(var i=0;i<rows.length;i++){ var y=y0+i*rh;
        ctx.fillStyle='#cfcdc6'; ctx.font='14px sans-serif'; ctx.textAlign='left'; ctx.fillText(rows[i][0], cx-E.W*0.32, y+18);
        ctx.fillStyle=rows[i][2]; ctx.font='600 14px sans-serif'; ctx.textAlign='right'; ctx.fillText(rows[i][1], cx+E.W*0.32, y+18); } }
  },

  // ══════════ 4.5 문자열 알고리즘 — 심화 섹션 지도 (concept) ══════════
  { id:'algo4_05', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, cx=W/2;
      function rr(x,y,w,h,r){ if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}else{ctx.beginPath();ctx.rect(x,y,w,h);} }
      ctx.textAlign='center'; ctx.textBaseline='alphabetic';
      ctx.fillStyle='#dfeefb'; ctx.font='600 19px sans-serif';
      ctx.fillText('문자열 알고리즘 — 학습 지도', cx, H*0.11);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('텍스트를 다루는 도구들. ↓ 심화학습에서 아래 순서대로 하나씩 만납니다.', cx, H*0.11+22);
      ctx.font='12px sans-serif'; ctx.fillText('3)은 앞 매칭의 "이미 맞춘 정보 재활용"을 회문(매내처)과 여러 패턴(아호-코라식)으로 넓힌 묶음입니다.', cx, H*0.11+40); ctx.font='13px sans-serif';
      var stages=[
        {c:GRN, t:'1) 해싱',         items:['문자열 해싱']},
        {c:ORA, t:'2) 한 패턴 찾기',  items:['KMP','KMP 자동자','Z 함수']},
        {c:PNK, t:'3) 재활용의 확장', items:['매내처','아호-코라식']},
        {c:BLU, t:'4) 접미사 색인',   items:['접미사 배열','SA 구축','SA-IS','LCP (Kasai)','접미사 트리(우코넨)','SAM','SAM 응용']},
        {c:GRN, t:'5) 구조 더 보기',  items:['회문 트리','Lyndon 분해']}
      ];
      var n=stages.length, x0=W*0.04, colW=W*0.92/n, top=H*0.26;
      var maxItems=4; stages.forEach(function(s0){ if(s0.items.length>maxItems) maxItems=s0.items.length; });
      var step=Math.min(40,(H*0.90-top-22-30)/(maxItems-1)), bh=Math.min(30,step-4);
      for(var i=0;i<n;i++){ var s=stages[i], cxi=x0+i*colW+colW*0.5;
        ctx.fillStyle=s.c; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText(s.t, cxi, top);
        if(i<n-1){ var ax=x0+(i+1)*colW-colW*0.04; ctx.strokeStyle='rgba(255,255,255,0.22)'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.moveTo(ax-10, top-5); ctx.lineTo(ax, top-5); ctx.lineTo(ax-5, top-9); ctx.moveTo(ax,top-5); ctx.lineTo(ax-5,top-1); ctx.stroke(); }
        for(var k=0;k<s.items.length;k++){ var y=top+22+k*step, bw=colW*0.88, bx=cxi-bw/2;
          ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.strokeStyle=s.c; ctx.lineWidth=1.5; rr(bx,y,bw,bh,8); ctx.fill(); ctx.stroke();
          ctx.fillStyle='#dfeefb'; ctx.textAlign='center';
          var txt=s.items[k], fs=13; ctx.font=fs+'px sans-serif';
          while(fs>11 && ctx.measureText(txt).width>bw-8){ fs--; ctx.font=fs+'px sans-serif'; }
          if(ctx.measureText(txt).width>bw-8 && txt.indexOf(' ')>0){   // 11px 로도 넘치면 두 줄
            var sp=txt.lastIndexOf(' ', Math.ceil(txt.length/2)+2); if(sp<0) sp=txt.indexOf(' ');
            ctx.fillText(txt.slice(0,sp), cxi, y+bh/2-1); ctx.fillText(txt.slice(sp+1), cxi, y+bh/2+11);
          } else ctx.fillText(txt, cxi, y+bh/2+5); } }
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
      ctx.fillText('해싱으로 비교 → 한 패턴 → 회문·여러 패턴 → 텍스트 전체를 색인하는 구조 → 회문 트리·Lyndon 분해', cx, H*0.93); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
