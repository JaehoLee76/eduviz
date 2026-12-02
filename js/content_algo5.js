/* 알고리즘 제5장 트리 — VIZ 포맷
   중위순회·BST탐색=코드+스텝, 이진트리·힙·균형=concept. 텍스트는 content/algo5.json.
   완전이진트리 배열 인덱싱: 노드 i의 자식 = 2i+1, 2i+2 */
(function(){
  var BLU='#7ab8ff', ORA='#ffb27a', GRN='#8fe3b5', PNK='#f4a0c0', DIM='#6f6e7a';
  // arr: 값 배열(null=빈자리). hl(i)→{fill,stroke,text,tag}|null
  function drawTree(E, arr, hl, opts){ opts=opts||{}; var ctx=E.ctx, top=opts.top||E.H*0.26, levelGap=opts.lg||E.H*0.18,
      W=E.W, r=opts.r||22, left=opts.left||W*0.12, right=opts.right||W*0.88, eh=opts.edgeHl;
    function pos(i){ var L=Math.floor(Math.log2(i+1)), cnt=Math.pow(2,L), pil=i-(cnt-1);
      var x=left+(right-left)*((pil+0.5)/cnt), y=top+L*levelGap; return [x,y]; }
    for(var i=0;i<arr.length;i++){ if(arr[i]==null) continue; var p=pos(i);
      [2*i+1,2*i+2].forEach(function(c){ if(c<arr.length && arr[c]!=null){ var cp=pos(c);
        var on=eh&&eh(i,c); ctx.strokeStyle=on||'rgba(255,255,255,0.22)'; ctx.lineWidth=on?4:2; ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(cp[0],cp[1]); ctx.stroke(); } }); }
    for(var j=0;j<arr.length;j++){ if(arr[j]==null) continue; var q=pos(j), h=hl&&hl(j);
      AV.node(E, q[0], q[1], arr[j], { r:r, fill:h&&h.fill?h.fill:'rgba(122,184,255,0.18)', stroke:h&&h.stroke?h.stroke:'#7ab8ff', text:h&&h.text?h.text:'#dfeefb', tag:h&&h.tag, fs:16 }); }
    return pos;
  }
  var BST=[8,3,10,1,6,null,14]; // 중위순회 = 1,3,6,8,10,14

  var scenes=[

  // ══════════ 5.1 이진 트리 (concept) ══════════
  { id:'algo5_01', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx;
      drawTree(E, BST, function(i){ if(i===0) return {fill:'rgba(255,178,122,0.3)',stroke:ORA,text:ORA,tag:'루트'};
        if(i===3||i===4||i===6) return {fill:'rgba(143,227,181,0.22)',stroke:GRN,text:GRN,tag:'리프'}; return null; });
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('각 노드는 자식이 최대 2개', E.W/2, E.H*0.86); }
  },

  // ══════════ 5.1 중위순회 (코드+스텝, 재귀) ══════════
  { id:'algo5_02',
    input:'이진 트리 = [ 8, 3, 10, 1, 6, ·, 14 ]  (값이 왼쪽 < 부모 < 오른쪽으로 놓인 트리 — 다음 장면의 BST)',
    code:[
      'INORDER(x) {',
      '  if (x == NIL) return',
      '  INORDER(x.left)    // ① 왼쪽',
      '  visit(x)           // ② 자신 출력',
      '  INORDER(x.right)   // ③ 오른쪽',
      '}'
    ],
    build:function(V){ var T=BST, st=[], out=[], vidx=[], stk=[];
      function snap(line,cap,cur,extra){ var f={line:line,cap:cap,cur:cur,out:out.slice(),vidx:vidx.slice(),edge:null,stack:stk.slice()}; if(extra)for(var k in extra)f[k]=extra[k]; st.push(f); }
      function has(i){ return i<T.length&&T[i]!=null; }
      function vis(i){ var L=2*i+1, R=2*i+2; stk.push(T[i]);
        if(has(L)){ snap(2,'INORDER('+T[i]+'): 왼쪽 자식 '+T[L]+' 로 INORDER 를 호출합니다 — 아래로 내려갑니다.', i,{edge:[i,L]}); vis(L); }
        else snap(1,'INORDER('+T[i]+'): 왼쪽 자식이 없어(NIL) INORDER(NIL) 이 줄 1 에서 곧바로 return 합니다.', i);
        out.push(T[i]); vidx.push(i); snap(3,'노드 <b>'+T[i]+'</b> 방문(출력). 지금까지: '+out.join(', '), i,{visit:i});
        if(has(R)){ snap(4,'INORDER('+T[i]+'): 오른쪽 자식 '+T[R]+' 로 INORDER 를 호출합니다 — 아래로 내려갑니다.', i,{edge:[i,R]}); vis(R); }
        else snap(1,'INORDER('+T[i]+'): 오른쪽 자식이 없어(NIL) INORDER(NIL) 이 곧바로 return 합니다.', i);
        stk.pop();
        if(i>0){ var pi=Math.floor((i-1)/2); snap(5,'노드 '+T[i]+' 의 순회가 끝났습니다 — 스택에서 꺼내고 부모 '+T[pi]+' 로 <b>return</b> 합니다.', pi,{edge:[pi,i]}); }
      }
      snap(0,'중위순회: <b>왼쪽 → 자신 → 오른쪽</b>. 이 트리처럼 값이 왼쪽 &lt; 부모 &lt; 오른쪽으로 놓여 있으면(다음 장면에서 BST 라는 이름을 붙입니다) 방문 결과가 정렬됩니다. 재귀 호출은 아래 호출 스택에 쌓입니다.', -1);
      vis(0);
      snap(0,'<b>완료!</b> 방문 순서 = '+out.join(', ')+' (오름차순 정렬!). 호출 스택이 다시 비었습니다.', -1,{done:true});
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('중위순회 — 왼쪽 → 자신 → 오른쪽 순서로 방문', V.W/2, V.H*0.10);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('값이 왼쪽 < 부모 < 오른쪽인 트리를 이 순서로 돌면 결과가 오름차순입니다.', V.W/2, V.H*0.10+20);
      drawTree(V, BST, function(i){ if(i===f.cur) return {fill:'rgba(255,178,122,0.32)',stroke:ORA,text:ORA,tag:'현재'};
        if(f.vidx.indexOf(i)>=0) return {fill:'rgba(143,227,181,0.22)',stroke:GRN,text:GRN}; return null; },
        {edgeHl:function(a,b){ if(f.edge&&((a===f.edge[0]&&b===f.edge[1])||(a===f.edge[1]&&b===f.edge[0]))) return ORA; return null; }});
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('호출 스택(아래가 먼저 호출): '+(f.stack.length?f.stack.join(' → '):'(비어 있음)'), V.W/2, V.H*0.80);
      ctx.fillStyle=GRN; ctx.font='600 19px sans-serif'; ctx.textAlign='center'; ctx.fillText(f.out.join('  →  ')||'(시작)', V.W/2, V.H*0.90); }
  },

  // ══════════ 5.2 BST 탐색 (코드+스텝, 반복) ══════════
  { id:'algo5_03',
    input:'위 BST 에서  찾는 값 = 6 (있는 값), 이어서 13 (없는 값)',
    code:[
      'TREE-SEARCH(x, k) {        // x=루트',
      '  while (x != NIL && k != x.key)',
      '    if (k < x.key)',
      '      x = x.left           // 왼쪽 절반',
      '    else',
      '      x = x.right          // 오른쪽 절반',
      '  return x',
      '}'
    ],
    build:function(V){ var T=BST, st=[];
      function run(k){ var i=0, path=[];
        function snap(line,cap,cur,extra){ var f={line:line,cap:cap,cur:cur,path:path.slice(),k:k}; if(extra)for(var x in extra)f[x]=extra[x]; st.push(f); }
        snap(0,'BST에서 <b>'+k+'</b> 찾기 — 루트부터 시작.', 0);
        while(i<T.length && T[i]!=null){
          path.push(i);
          snap(1,'현재 노드 <b>'+T[i]+'</b> 와 '+k+' 비교.', i);
          if(T[i]===k){ snap(6,'<b>찾음!</b> '+k+' ('+path.length+'번 비교). 한 번 비교할 때마다 한쪽 가지를 통째로 버렸습니다 = O(log n).', i,{found:i}); return; }
          if(k<T[i]){ snap(3,k+' &lt; '+T[i]+' → <b>왼쪽</b>으로.', i); i=2*i+1; }
          else { snap(5,k+' &gt; '+T[i]+' → <b>오른쪽</b>으로.', i); i=2*i+2; }
        }
        snap(6,'<b>NIL 도달</b> — 내려갈 자식이 없어 while 의 조건(x != NIL)이 거짓이 되고, 줄 6 이 NIL 을 돌려줍니다 → '+k+' 는 이 트리에 <b>없습니다</b>('+path.length+'번 비교 끝에 확인).', path[path.length-1],{nilAt:i,notFound:true}); }
      run(6); run(13);
      return st; },
    draw:function(V,f){ if(!f)return; var ctx=V.ctx;
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif';
      ctx.fillText('정렬된 BST에서  찾는 값 '+f.k+'  탐색', V.W/2, V.H*0.10);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif';
      ctx.fillText('한 번 비교마다 한쪽 가지를 통째로 버립니다 (O(log n))', V.W/2, V.H*0.10+20);
      var pos=drawTree(V, BST, function(j){ if(j===f.found) return {fill:'rgba(143,227,181,0.35)',stroke:GRN,text:GRN,tag:'찾음'};
        if(j===f.cur) return {fill:'rgba(255,178,122,0.32)',stroke:ORA,text:ORA,tag:'현재'};
        if(f.path.indexOf(j)>=0) return {fill:'rgba(255,178,122,0.18)',stroke:ORA,text:ORA}; return null; }, {top:V.H*0.27,lg:V.H*0.145});
      if(f.nilAt!=null){ var q=pos(f.nilAt); ctx.save(); ctx.setLineDash([5,4]); ctx.strokeStyle=PNK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(q[0],q[1],20,0,7); ctx.stroke(); ctx.restore();
        ctx.fillStyle=PNK; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('NIL',q[0],q[1]); ctx.textBaseline='alphabetic'; }
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('규칙: 왼쪽 자식 < 부모 < 오른쪽 자식', V.W/2, V.H*0.92); }
  },

  // ══════════ 5.3 힙 (concept, 삽입+sift-up 시연) ══════════
  { id:'algo5_04', concept:true,
    base:[42,28,35,12,18,9,30], inserts:[40,50],
    enter:function(E){ var self=this;
      function fresh(){ return {heap:self.base.slice(), sift:-1, down:-1, dchild:-1, ins:0, flash:0, taken:[], msg:'E 로 새 값을 넣고, M 으로 최댓값을 꺼내 보세요'}; }
      this.s=fresh(); E.setOn([]);
      function stepE(EE){ var s=self.s;
        if(s.down>=0){ s.msg='꺼낸 뒤 내려가는 중입니다 — M 으로 마저 진행하세요'; EE.blip(220,0.08); return; }
        if(s.sift<0){ // 삽입 단계: 맨 끝에 새 값 추가
          if(s.ins<self.inserts.length){ var v=self.inserts[s.ins++]; s.heap.push(v); s.sift=s.heap.length-1; s.flash=14; s.msg='새 값 '+v+'을 맨 끝에 넣고 위로 올립니다(sift-up)'; EE.blip(560,0.1); }
          else { s.msg='더 넣을 값 없음 — C로 리셋'; EE.blip(220,0.08); } }
        else { var i=s.sift, par=Math.floor((i-1)/2);
          if(i>0 && s.heap[i]>s.heap[par]){ var t=s.heap[i]; s.heap[i]=s.heap[par]; s.heap[par]=t; s.sift=par; s.flash=14; s.msg=s.heap[par]+' > 부모 '+s.heap[i]+' → 교환하고 한 칸 위로'; EE.blip(500,0.1); }
          else { s.msg=(i===0?'루트 도달':'부모보다 작거나 같음')+' → 제자리. 최대 힙 성질 유지!'; s.sift=-1; EE.blip(660,0.12); } } }
      function stepM(EE){ var s=self.s, H=s.heap;
        if(s.sift>=0){ s.msg='올라가는 중입니다 — E 로 마저 진행하세요'; EE.blip(220,0.08); return; }
        if(s.down<0){ // 꺼내기 시작: 루트를 빼고 맨 끝 값을 루트 자리로
          if(H.length===0){ s.msg='힙이 비었습니다'; EE.blip(220,0.08); return; }
          var top=H[0], last=H.pop(); s.taken.push(top);
          if(H.length===0){ s.msg='최댓값 '+top+' 을 꺼냈습니다. 힙이 비었습니다'; EE.blip(560,0.1); return; }
          H[0]=last; s.down=0; s.dchild=-1; s.flash=14; s.msg='최댓값 '+top+' 을 꺼내고, 맨 끝 값 '+last+' 을 루트 자리에 올립니다 → 이제 아래로 내려보냅니다(sift-down)'; EE.blip(560,0.1); return; }
        var i=s.down, c=2*i+1;
        if(c>=H.length){ s.msg='자식이 없는 자리 → 제자리. 최대 힙 성질 회복!'; s.down=-1; s.dchild=-1; EE.blip(660,0.12); return; }
        if(c+1<H.length && H[c+1]>H[c]) c++;
        if(H[i]>=H[c]){ s.msg='부모 '+H[i]+' ≥ 큰 자식 '+H[c]+' → 제자리. 최대 힙 성질 회복!'; s.down=-1; s.dchild=-1; EE.blip(660,0.12); return; }
        var t2=H[i]; H[i]=H[c]; H[c]=t2; s.msg='큰 자식 '+H[i]+' 이 부모 '+H[c]+' 보다 큽니다 → 교환하고 한 칸 아래로'; s.down=c; s.dchild=-1; s.flash=14; EE.blip(500,0.1); }
      this.keys=[
        {code:'KeyE', key:'E', label:'삽입 / 위로(sift-up) 한 단계', act:stepE},
        {code:'KeyM', key:'M', label:'최댓값 꺼내기 / 아래로(sift-down) 한 단계', act:stepM},
        {code:'KeyC', key:'C', label:'리셋', act:function(EE){ self.s=fresh(); EE.blip(330,0.1); }} ]; },
    tap:function(E){ this.keys[0].act.call(this,E); },
    draw:function(E){ var ctx=E.ctx, s=this.s, H=s.heap; if(s.flash>0)s.flash--;
      var sift=s.sift, par=sift>0?Math.floor((sift-1)/2):-1, dn=s.down;
      var dch=-1; if(dn>=0){ var c0=2*dn+1; if(c0<H.length){ dch=c0; if(c0+1<H.length && H[c0+1]>H[c0]) dch=c0+1; } }
      drawTree(E, H, function(i){
        if(i===sift) return {fill:'rgba(255,178,122,'+(s.flash>0?0.42:0.3)+')',stroke:ORA,text:ORA,tag:'올라가는 중'};
        if(i===par) return {fill:'rgba(143,227,181,0.24)',stroke:GRN,text:GRN,tag:'부모(비교)'};
        if(i===dn) return {fill:'rgba(244,160,192,'+(s.flash>0?0.42:0.3)+')',stroke:PNK,text:PNK,tag:'내려가는 중'};
        if(i===dch) return {fill:'rgba(143,227,181,0.24)',stroke:GRN,text:GRN,tag:'큰 자식(비교)'};
        if(i===0&&sift<0&&dn<0) return {fill:'rgba(255,178,122,0.3)',stroke:ORA,text:ORA,tag:'최대=루트'}; return null;
      }, {top:E.H*0.22,lg:E.H*0.155});
      AV.arr(E, H, { y:E.H*0.70, bw:40, idx:true, hl:function(i){ if(i===sift||i===dn)return{fill:'rgba(255,178,122,0.3)',stroke:ORA,text:ORA}; if(i===par||i===dch)return{fill:'rgba(143,227,181,0.2)',stroke:GRN,text:GRN}; return i===0&&sift<0&&dn<0?{fill:'rgba(255,178,122,0.22)',stroke:ORA,text:ORA}:null; } });
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('배열 저장(0번 칸부터): 노드 i의 부모 = (i−1)/2, 자식 = 2i+1, 2i+2', E.W/2, E.H*0.65);
      if(s.taken.length){ ctx.fillStyle=PNK; ctx.font='600 13px sans-serif'; ctx.fillText('꺼낸 값(큰 순서대로): '+s.taken.join(', '), E.W/2, E.H*0.80); }
      ctx.fillStyle=(sift<0&&dn<0)?GRN:ORA; ctx.font='600 14px sans-serif'; ctx.fillText(s.msg, E.W/2, E.H*0.88);
      E.big('최대 힙 — 부모 ≥ 자식 (최댓값이 늘 꼭대기)', '힙 = 완전이진트리를 배열로. 부모가 자식보다 크다는 규칙만 지키면 최댓값이 항상 루트 → 꺼내기·우선순위 큐 O(log n). E=새 값 삽입 후 부모보다 크면 위로 교환(sift-up), M=최댓값을 꺼내고 아래로 교환(sift-down).'); }
  },

  // ══════════ 5.3 균형의 중요성 (concept) ══════════
  { id:'algo5_05', concept:true,
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx;
      drawTree(E, [4,2,6,1,3,5,7], function(){ return {fill:'rgba(143,227,181,0.2)',stroke:GRN,text:GRN}; }, {top:E.H*0.28,lg:E.H*0.16,left:E.W*0.04,right:E.W*0.48,r:18});
      drawTree(E, [1,null,2,null,null,null,3,null,null,null,null,null,null,null,4], function(){ return {fill:'rgba(244,160,192,0.2)',stroke:PNK,text:PNK}; }, {top:E.H*0.28,lg:E.H*0.15,left:E.W*0.52,right:E.W*0.96,r:18});
      ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle=GRN; ctx.fillText('균형 → 깊이 log n → O(log n)', E.W*0.26, E.H*0.86);
      ctx.fillStyle=PNK; ctx.fillText('편향 → 깊이 n → O(n) ✗', E.W*0.74, E.H*0.86); }
  },

  // ══════════ 균형 트리 — 스스로 균형 잡는 BST (concept) ══════════
  { id:'algo5_06', concept:true, enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ window.AlgoMap(E, {
      title:'균형 트리 — 스스로 균형 잡는 BST',
      sub:'편향을 막아 깊이를 log n으로 유지한다. ↓ 심화학습에서 순서대로.',
      stages:[
        {c:'#8fe3b5', t:'① BST 기본', items:['BST 삽입','BST 삭제','회전']},
        {c:'#ffb27a', t:'② 높이·색 균형', items:['AVL','레드블랙','RB 삽입 fixup']},
        {c:'#f4a0c0', t:'③ 자기조정·무작위', items:['스플레이','트립(Treap)']},
        {c:'#7ab8ff', t:'④ 디스크', items:['B-트리']}
      ],
      foot:'삽입·삭제·회전 → 높이(AVL)·색(RB) 균형 → 자기조정·무작위 → 디스크용 넓은 트리' }); }
  },

  // ══════════ 고급 트리 — 질의·분해·연결성 (concept) ══════════
  { id:'algo5_07', concept:true, enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ window.AlgoMap(E, {
      title:'고급 트리 — 질의·분해·연결성',
      sub:'트리를 배열·경로로 펼쳐 빠르게 묻는다. ↓ 심화학습에서 순서대로.',
      stages:[
        {c:'#8fe3b5', t:'① 조상·LCA', items:['LCA','이진 점프','union-find','타잔 오프라인 LCA','오일러 투어']},
        {c:'#ffb27a', t:'② 트리 DP·동형', items:['트리 DP','트리 지름·중심','트리 동형']},
        {c:'#f4a0c0', t:'③ 경로 분해', items:['Heavy-Light','DSU on tree','센트로이드','가상 트리']},
        {c:'#7ab8ff', t:'④ 되돌리는 연결성', items:['롤백 DSU','오프라인 동적연결','링크컷 트리','영속 자료구조']}
      ],
      foot:'조상·LCA를 빠르게 → 서브트리 DP·동형 → 경로를 구간으로 분해 → 합치고 되돌리는 연결성' }); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
