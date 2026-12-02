/* 파이썬 제11장 — scikit-learn 분류(iris): 데이터 적재 · 훈련/시험 분할·fit · 분류기 비교(결정경계·정확도) · 평가(혼동행렬·정밀도/재현율) · 새 꽃 예측
   동작(behavior)만. 텍스트=content/py11.json. 엔진 js/engine.js 공유. 색: Python=골드(#ffd343).
   골든룰: 150송이 실제 iris(꽃잎 길이·폭)에서 로지스틱·SVC·결정트리·kNN 을 직접 구현해 fit 하고, 정확도·혼동행렬·결정영역·확률을 매 프레임 그 모델의 예측으로 계산한다.
   검증: 같은 데이터·같은 분할(random_state=42)에서 scikit-learn 1.8 결과와 일치 확인(시험·훈련 정확도, 결정영역 2400칸, 교차검증 점수).
   window.PyML 로 12장이 같은 구현(스케일러·교차검증 폴드 포함)을 받아 쓴다. */
(function(){
  var PYL='#ffd343', PYB='#6cb6e8', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  // 등폭 코드 패널(content_py7.js 패턴). actLine=현재 실행 줄(줄커서).
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, pad=14, top=y, n=lines.length, lh=Math.max(14,Math.min(20,Math.floor((E.H*0.95-y-pad*2-(title?26:0))/n))), ht=n*lh+pad*2+(title?26:0);
    ctx.fillStyle='rgba(255,255,255,0.035)'; ctx.strokeStyle='rgba(255,211,67,0.30)'; ctx.lineWidth=1;
    roundRect(ctx,x,top,w,ht,10); ctx.fill(); ctx.stroke();
    var cy=top+pad+ (title?26:0);
    if(title){ ctx.fillStyle=PYL; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(title, x+pad, top+pad+12); }
    ctx.font='12.5px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign='left';
    for(var i=0;i<n;i++){
      var L=lines[i], t=(typeof L==='string')?L:L.t, hl=(typeof L==='object')?L.hl:null;
      var ty=cy+i*lh+11;
      if(actLine!=null && i===actLine){ ctx.fillStyle='rgba(255,211,67,0.16)'; ctx.fillRect(x+4, cy+i*lh+1, w-8, lh-2); ctx.fillStyle=PYL; ctx.fillRect(x+4, cy+i*lh+1, 3, lh-2); }
      ctx.font='12.5px ui-monospace,Menlo,Consolas,monospace';
      if(hl && t.indexOf(hl)>=0){
        var a=t.split(hl), pre=a[0], post=a.slice(1).join(hl);
        ctx.fillStyle=DIM; ctx.fillText(pre, x+pad, ty);
        var wpre=ctx.measureText(pre).width;
        ctx.fillStyle=PYL; ctx.fillText(hl, x+pad+wpre, ty);
        var whl=ctx.measureText(hl).width;
        ctx.fillStyle=DIM; ctx.fillText(post, x+pad+wpre+whl, ty);
      } else {
        ctx.fillStyle=(L.dim?DIM:'#e7ecda'); ctx.fillText(t, x+pad, ty);
      }
    }
    return top+ht;
  }
  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }


  // ── 실제 iris(150×4). 열 = [꽃받침 길이, 꽃받침 폭, 꽃잎 길이, 꽃잎 폭](cm), 라벨 0=setosa 1=versicolor 2=virginica ──
  var IRIS4 = [[5.1,3.5,1.4,0.2],[4.9,3,1.4,0.2],[4.7,3.2,1.3,0.2],[4.6,3.1,1.5,0.2],[5,3.6,1.4,0.2],[5.4,3.9,1.7,0.4],[4.6,3.4,1.4,0.3],[5,3.4,1.5,0.2],[4.4,2.9,1.4,0.2],[4.9,3.1,1.5,0.1],[5.4,3.7,1.5,0.2],[4.8,3.4,1.6,0.2],[4.8,3,1.4,0.1],[4.3,3,1.1,0.1],[5.8,4,1.2,0.2],[5.7,4.4,1.5,0.4],[5.4,3.9,1.3,0.4],[5.1,3.5,1.4,0.3],[5.7,3.8,1.7,0.3],[5.1,3.8,1.5,0.3],[5.4,3.4,1.7,0.2],[5.1,3.7,1.5,0.4],[4.6,3.6,1,0.2],[5.1,3.3,1.7,0.5],[4.8,3.4,1.9,0.2],[5,3,1.6,0.2],[5,3.4,1.6,0.4],[5.2,3.5,1.5,0.2],[5.2,3.4,1.4,0.2],[4.7,3.2,1.6,0.2],[4.8,3.1,1.6,0.2],[5.4,3.4,1.5,0.4],[5.2,4.1,1.5,0.1],[5.5,4.2,1.4,0.2],[4.9,3.1,1.5,0.2],[5,3.2,1.2,0.2],[5.5,3.5,1.3,0.2],[4.9,3.6,1.4,0.1],[4.4,3,1.3,0.2],[5.1,3.4,1.5,0.2],[5,3.5,1.3,0.3],[4.5,2.3,1.3,0.3],[4.4,3.2,1.3,0.2],[5,3.5,1.6,0.6],[5.1,3.8,1.9,0.4],[4.8,3,1.4,0.3],[5.1,3.8,1.6,0.2],[4.6,3.2,1.4,0.2],[5.3,3.7,1.5,0.2],[5,3.3,1.4,0.2],[7,3.2,4.7,1.4],[6.4,3.2,4.5,1.5],[6.9,3.1,4.9,1.5],[5.5,2.3,4,1.3],[6.5,2.8,4.6,1.5],[5.7,2.8,4.5,1.3],[6.3,3.3,4.7,1.6],[4.9,2.4,3.3,1],[6.6,2.9,4.6,1.3],[5.2,2.7,3.9,1.4],[5,2,3.5,1],[5.9,3,4.2,1.5],[6,2.2,4,1],[6.1,2.9,4.7,1.4],[5.6,2.9,3.6,1.3],[6.7,3.1,4.4,1.4],[5.6,3,4.5,1.5],[5.8,2.7,4.1,1],[6.2,2.2,4.5,1.5],[5.6,2.5,3.9,1.1],[5.9,3.2,4.8,1.8],[6.1,2.8,4,1.3],[6.3,2.5,4.9,1.5],[6.1,2.8,4.7,1.2],[6.4,2.9,4.3,1.3],[6.6,3,4.4,1.4],[6.8,2.8,4.8,1.4],[6.7,3,5,1.7],[6,2.9,4.5,1.5],[5.7,2.6,3.5,1],[5.5,2.4,3.8,1.1],[5.5,2.4,3.7,1],[5.8,2.7,3.9,1.2],[6,2.7,5.1,1.6],[5.4,3,4.5,1.5],[6,3.4,4.5,1.6],[6.7,3.1,4.7,1.5],[6.3,2.3,4.4,1.3],[5.6,3,4.1,1.3],[5.5,2.5,4,1.3],[5.5,2.6,4.4,1.2],[6.1,3,4.6,1.4],[5.8,2.6,4,1.2],[5,2.3,3.3,1],[5.6,2.7,4.2,1.3],[5.7,3,4.2,1.2],[5.7,2.9,4.2,1.3],[6.2,2.9,4.3,1.3],[5.1,2.5,3,1.1],[5.7,2.8,4.1,1.3],[6.3,3.3,6,2.5],[5.8,2.7,5.1,1.9],[7.1,3,5.9,2.1],[6.3,2.9,5.6,1.8],[6.5,3,5.8,2.2],[7.6,3,6.6,2.1],[4.9,2.5,4.5,1.7],[7.3,2.9,6.3,1.8],[6.7,2.5,5.8,1.8],[7.2,3.6,6.1,2.5],[6.5,3.2,5.1,2],[6.4,2.7,5.3,1.9],[6.8,3,5.5,2.1],[5.7,2.5,5,2],[5.8,2.8,5.1,2.4],[6.4,3.2,5.3,2.3],[6.5,3,5.5,1.8],[7.7,3.8,6.7,2.2],[7.7,2.6,6.9,2.3],[6,2.2,5,1.5],[6.9,3.2,5.7,2.3],[5.6,2.8,4.9,2],[7.7,2.8,6.7,2],[6.3,2.7,4.9,1.8],[6.7,3.3,5.7,2.1],[7.2,3.2,6,1.8],[6.2,2.8,4.8,1.8],[6.1,3,4.9,1.8],[6.4,2.8,5.6,2.1],[7.2,3,5.8,1.6],[7.4,2.8,6.1,1.9],[7.9,3.8,6.4,2],[6.4,2.8,5.6,2.2],[6.3,2.8,5.1,1.5],[6.1,2.6,5.6,1.4],[7.7,3,6.1,2.3],[6.3,3.4,5.6,2.4],[6.4,3.1,5.5,1.8],[6,3,4.8,1.8],[6.9,3.1,5.4,2.1],[6.7,3.1,5.6,2.4],[6.9,3.1,5.1,2.3],[5.8,2.7,5.1,1.9],[6.8,3.2,5.9,2.3],[6.7,3.3,5.7,2.5],[6.7,3,5.2,2.3],[6.3,2.5,5,1.9],[6.5,3,5.2,2],[6.2,3.4,5.4,2.3],[5.9,3,5.1,1.8]];
  var IRIS_Y = (function(){ var y=[]; for(var i=0;i<150;i++) y.push(Math.floor(i/50)); return y; })();
  // train_test_split(X, y, test_size=0.2, random_state=42) 가 나눈 훈련 120개·검증 30개의 번호와 순서(실제 실행 결과, scikit-learn 1.8)
  var TEST_IDX = [73,18,118,78,76,31,64,141,68,82,110,12,36,9,19,56,104,69,55,132,29,127,26,128,131,145,108,143,45,30];
  var TRAIN_IDX = [22,15,65,11,42,146,51,27,4,32,142,85,86,16,10,81,133,137,75,109,96,105,66,0,122,67,28,40,44,60,123,24,25,23,94,39,95,117,47,97,113,33,138,101,62,84,148,53,5,93,111,49,35,80,77,34,114,7,43,70,98,120,83,134,135,89,8,13,119,125,3,17,38,72,136,6,112,100,2,63,54,126,50,115,46,139,61,147,79,59,91,41,58,90,48,88,107,124,21,57,144,129,37,140,1,52,130,103,99,116,87,74,121,149,20,71,106,14,92,102];
  function splitIdx(){ return {tr:TRAIN_IDX.slice(), te:TEST_IDX.slice()}; }
  function cols(idx, cs){ return idx.map(function(i){ return cs.map(function(c){ return IRIS4[i][c]; }); }); }
  function labs(idx){ return idx.map(function(i){ return IRIS_Y[i]; }); }
  function argmax(a){ var b=0; for(var i=1;i<a.length;i++) if(a[i]>a[b]) b=i; return b; }

  // StandardScaler: 열마다 평균·표준편차(ddof=0)
  function scalerFit(X){ var d=X[0].length, n=X.length, m=[], s=[], j, i;
    for(j=0;j<d;j++){ var a=0; for(i=0;i<n;i++) a+=X[i][j]; a/=n; var v=0; for(i=0;i<n;i++) v+=(X[i][j]-a)*(X[i][j]-a); m.push(a); s.push(Math.sqrt(v/n)||1); }
    return {m:m, s:s}; }
  function scalerTf(sc,X){ return X.map(function(r){ return r.map(function(v,j){ return (v-sc.m[j])/sc.s[j]; }); }); }

  // 연립방정식 가우스 소거(부분 피벗)
  function solveLin(A,b){ var n=b.length, i, j, k; A=A.map(function(r){ return r.slice(); }); b=b.slice();
    for(i=0;i<n;i++){ var p=i; for(j=i+1;j<n;j++) if(Math.abs(A[j][i])>Math.abs(A[p][i])) p=j;
      var t=A[i]; A[i]=A[p]; A[p]=t; var tb=b[i]; b[i]=b[p]; b[p]=tb;
      for(j=i+1;j<n;j++){ var f=A[j][i]/A[i][i]; for(k=i;k<n;k++) A[j][k]-=f*A[i][k]; b[j]-=f*b[i]; } }
    var x=new Array(n); for(i=n-1;i>=0;i--){ var s=b[i]; for(j=i+1;j<n;j++) s-=A[i][j]*x[j]; x[i]=s/A[i][i]; } return x; }

  // LogisticRegression(C=1) — 다항(소프트맥스), L2 규제. 뉴턴법으로 목적함수 C·Σ(로그손실) + ½‖W‖² 를 최소화
  function softmaxRow(z){ var m=Math.max.apply(null,z), s=0, o=[], i; for(i=0;i<z.length;i++){ o[i]=Math.exp(z[i]-m); s+=o[i]; } for(i=0;i<z.length;i++) o[i]/=s; return o; }
  function logregFit(X,y,C){ C=C||1; var n=X.length, d=X[0].length, K=3, D=d+1, N=K*D, th=[], i, k, l, a, b;
    for(i=0;i<N;i++) th.push(0);
    function obj(t){ var f=0, r; for(r=0;r<n;r++){ var z=[]; for(k=0;k<K;k++){ var s=t[k*D+d]; for(a=0;a<d;a++) s+=t[k*D+a]*X[r][a]; z.push(s); }
        var mx=Math.max.apply(null,z), se=0; for(k=0;k<K;k++) se+=Math.exp(z[k]-mx); f+=C*(mx+Math.log(se)-z[y[r]]); }
      for(k=0;k<K;k++) for(a=0;a<d;a++) f+=0.5*t[k*D+a]*t[k*D+a]; return f; }
    for(var it=0; it<60; it++){ var g=[], H=[]; for(i=0;i<N;i++){ g.push(0); H.push(new Array(N).fill(0)); }
      for(var r=0;r<n;r++){ var z=[]; for(k=0;k<K;k++){ var s=th[k*D+d]; for(a=0;a<d;a++) s+=th[k*D+a]*X[r][a]; z.push(s); }
        var p=softmaxRow(z), xt=X[r].concat([1]);
        for(k=0;k<K;k++){ var e=C*(p[k]-(y[r]===k?1:0)); for(a=0;a<D;a++) g[k*D+a]+=e*xt[a];
          for(l=0;l<K;l++){ var w=C*p[k]*((k===l?1:0)-p[l]); for(a=0;a<D;a++) for(b=0;b<D;b++) H[k*D+a][l*D+b]+=w*xt[a]*xt[b]; } } }
      for(k=0;k<K;k++) for(a=0;a<d;a++){ g[k*D+a]+=th[k*D+a]; H[k*D+a][k*D+a]+=1; }
      for(i=0;i<N;i++) H[i][i]+=1e-8;
      var gn=0; for(i=0;i<N;i++) gn+=g[i]*g[i]; if(Math.sqrt(gn)<1e-9) break;
      var dl=solveLin(H,g), f0=obj(th), step=1, nt;
      for(var ls=0; ls<30; ls++){ nt=th.map(function(v,j){ return v-step*dl[j]; }); if(obj(nt)<=f0) break; step/=2; }
      th=nt; }
    var W=[], bb=[]; for(k=0;k<K;k++){ W.push(th.slice(k*D,k*D+d)); bb.push(th[k*D+d]); }
    return {W:W, b:bb}; }
  function logregProba(m,x){ return softmaxRow(m.W.map(function(w,k){ var s=m.b[k]; for(var a=0;a<w.length;a++) s+=w[a]*x[a]; return s; })); }
  function logregPredict(m,x){ return argmax(logregProba(m,x)); }

  // SVC(kernel="linear", C=1) — 쌍마다(one-vs-one) SMO 로 이중문제를 풀고 투표
  function smoLinear(X,y,C){ var n=X.length, al=[], G=[], i, j, t; for(i=0;i<n;i++){ al.push(0); G.push(-1); }
    function K(a,b){ var s=0; for(var q=0;q<X[a].length;q++) s+=X[a][q]*X[b][q]; return s; }
    var Kc=[]; for(i=0;i<n;i++){ Kc.push([]); for(j=0;j<n;j++) Kc[i].push(K(i,j)); }
    for(var it=0; it<20000; it++){
      var gi=-1e30, ii=-1, gj=1e30, jj=-1;
      for(t=0;t<n;t++){ var v=-y[t]*G[t];
        if((y[t]===1&&al[t]<C)||(y[t]===-1&&al[t]>0)){ if(v>gi){ gi=v; ii=t; } }
        if((y[t]===1&&al[t]>0)||(y[t]===-1&&al[t]<C)){ if(v<gj){ gj=v; jj=t; } } }
      if(ii<0||jj<0||gi-gj<1e-4) break;
      var Qii=Kc[ii][ii], Qjj=Kc[jj][jj], Qij=y[ii]*y[jj]*Kc[ii][jj], quad=Qii+Qjj-2*y[ii]*y[jj]*Kc[ii][jj]; if(quad<=0) quad=1e-12;
      var delta=(gi-gj)/quad, oi=al[ii], oj=al[jj];
      al[ii]+=y[ii]*delta; al[jj]-=y[jj]*delta;
      var sum=y[ii]*oi+y[jj]*oj;
      al[ii]=Math.min(Math.max(al[ii],0),C); al[jj]=y[jj]*(sum-y[ii]*al[ii]); al[jj]=Math.min(Math.max(al[jj],0),C); al[ii]=y[ii]*(sum-y[jj]*al[jj]); al[ii]=Math.min(Math.max(al[ii],0),C);
      var di=al[ii]-oi, dj=al[jj]-oj;
      for(t=0;t<n;t++) G[t]+=y[t]*y[ii]*Kc[t][ii]*di + y[t]*y[jj]*Kc[t][jj]*dj; }
    var ub=0, nub=0, up=1e30, lo=-1e30, sumf=0;
    for(t=0;t<n;t++){ var yg=y[t]*G[t];
      if(al[t]>1e-12&&al[t]<C-1e-12){ ub+=yg; nub++; }
      else if(al[t]>=C-1e-12){ if(y[t]===-1) up=Math.min(up,yg); else lo=Math.max(lo,yg); }
      else { if(y[t]===1) up=Math.min(up,yg); else lo=Math.max(lo,yg); } }
    var rho = nub>0 ? ub/nub : (up+lo)/2;
    var w=new Array(X[0].length).fill(0); for(t=0;t<n;t++) for(var q=0;q<w.length;q++) w[q]+=al[t]*y[t]*X[t][q];
    return {w:w, b:-rho}; }
  function svcFit(X,y,C){ C=C||1; var pairs=[[0,1],[0,2],[1,2]], ms=[];
    pairs.forEach(function(pr){ var XX=[], yy=[]; for(var i=0;i<X.length;i++){ if(y[i]===pr[0]){ XX.push(X[i]); yy.push(1); } else if(y[i]===pr[1]){ XX.push(X[i]); yy.push(-1); } }
      var m=smoLinear(XX,yy,C); m.pr=pr; ms.push(m); });
    return {ms:ms}; }
  function svcPredict(m,x){ var v=[0,0,0]; m.ms.forEach(function(p){ var s=p.b; for(var q=0;q<x.length;q++) s+=p.w[q]*x[q]; v[s>0?p.pr[0]:p.pr[1]]++; }); return argmax(v); }

  // DecisionTreeClassifier(max_depth) — 지니 불순도, 특징 번호 순으로 가장 좋은 분할(동률이면 먼저 찾은 것)
  function gini(c,n){ var s=0; for(var k=0;k<3;k++){ var p=c[k]/n; s+=p*p; } return 1-s; }
  function treeFit(X,y,maxDepth){ function build(idx,depth){ var c=[0,0,0], i; for(i=0;i<idx.length;i++) c[y[idx[i]]]++;
      var node={c:c, n:idx.length, g:gini(c,idx.length), cls:argmax(c)};
      if(depth>=maxDepth||node.g===0) return node;
      var best=null;
      for(var f=0;f<X[0].length;f++){ var o=idx.slice().sort(function(a,b){ return X[a][f]-X[b][f]; }), L=[0,0,0], R=c.slice();
        for(i=0;i<o.length-1;i++){ L[y[o[i]]]++; R[y[o[i]]]--; if(X[o[i]][f]===X[o[i+1]][f]) continue;
          var nl=i+1, nr=o.length-nl, imp=(nl*gini(L,nl)+nr*gini(R,nr))/o.length;
          if(best===null||imp<best.imp-1e-12) best={f:f, th:(X[o[i]][f]+X[o[i+1]][f])/2, imp:imp}; } }
      if(best===null||best.imp>=node.g-1e-12) return node;
      node.f=best.f; node.th=best.th;
      node.l=build(idx.filter(function(a){ return X[a][best.f]<=best.th; }),depth+1);
      node.r=build(idx.filter(function(a){ return X[a][best.f]>best.th; }),depth+1); return node; }
    var idx=[]; for(var i=0;i<X.length;i++) idx.push(i); return build(idx,0); }
  function treePredict(t,x){ while(t.l) t=(x[t.f]<=t.th)?t.l:t.r; return t.cls; }

  // KNeighborsClassifier(n_neighbors=k, weights)
  function knnProba(tr,ytr,x,k,weights){ var ds=[], i; for(i=0;i<tr.length;i++){ var s=0; for(var q=0;q<x.length;q++){ var d=tr[i][q]-x[q]; s+=d*d; } ds.push({d:Math.sqrt(s), c:ytr[i], i:i}); }
    ds.sort(function(a,b){ return a.d-b.d || a.i-b.i; });
    var v=[0,0,0]; for(i=0;i<k;i++){ var w=1; if(weights==='distance') w=ds[i].d===0?1e12:1/ds[i].d; v[ds[i].c]+=w; }
    var sum=v[0]+v[1]+v[2]; return {p:v.map(function(a){ return a/sum; }), nb:ds.slice(0,k)}; }
  function knnPredict(tr,ytr,x,k,weights){ return argmax(knnProba(tr,ytr,x,k,weights).p); }

  // StratifiedKFold(n_splits=k) — 섞지 않고, 클래스별로 앞에서부터 순서대로 폴드에 배분(scikit-learn 과 같은 배분 규칙)
  function stratifiedFolds(y,k){ var n=y.length, i, c, order=[], enc=[];   // 클래스 번호는 처음 나온 순서대로 다시 매긴다(scikit-learn 과 같음)
    for(i=0;i<n;i++){ if(order.indexOf(y[i])<0) order.push(y[i]); enc.push(order.indexOf(y[i])); }
    var ys=enc.slice().sort(function(a,b){ return a-b; }), alloc=[];
    for(i=0;i<k;i++){ var bc=[0,0,0]; for(var t=i;t<n;t+=k) bc[ys[t]]++; alloc.push(bc); }
    var folds=[]; for(i=0;i<k;i++) folds.push([]);
    for(c=0;c<3;c++){ var idx=[]; for(i=0;i<n;i++) if(enc[i]===c) idx.push(i); var st=0; for(i=0;i<k;i++){ for(var q=0;q<alloc[i][c];q++) folds[i].push(idx[st+q]); st+=alloc[i][c]; } }
    return folds; }

  // ── 이 장에서 쓰는 모델·점수 묶음(전부 위 구현이 계산) ──
  var FEAT=[2,3];   // iris.data[:, 2:4] — 꽃잎 길이, 꽃잎 폭
  var SPC=[GRN, PYL, PNK], SPN=['setosa','versicolor','virginica'];
  var ST=null;
  function state(){ if(ST) return ST;
    var sp=splitIdx(), Xtr=cols(sp.tr,FEAT), ytr=labs(sp.tr), Xte=cols(sp.te,FEAT), yte=labs(sp.te);
    var lr=logregFit(Xtr,ytr,1), sv=svcFit(Xtr,ytr,1), tr=treeFit(Xtr,ytr,3);
    var M=[
      {name:'LogisticRegression', key:'로지스틱', sk:'LogisticRegression()', col:PYB, linear:true, pred:function(x){ return logregPredict(lr,x); }},
      {name:'DecisionTreeClassifier', key:'트리', sk:'DecisionTreeClassifier(max_depth=3, random_state=42)', col:GLD, linear:false, pred:function(x){ return treePredict(tr,x); }},
      {name:'SVC', key:'SVM', sk:'SVC(kernel="linear")', col:GRN, linear:true, pred:function(x){ return svcPredict(sv,x); }},
      {name:'KNeighborsClassifier', key:'kNN', sk:'KNeighborsClassifier(3)', col:PNK, linear:false, pred:function(x){ return knnPredict(Xtr,ytr,x,3,'uniform'); }}
    ];
    M.forEach(function(m){ m.trPred=Xtr.map(m.pred); m.tePred=Xte.map(m.pred);
      m.trAcc=m.trPred.filter(function(p,i){ return p===ytr[i]; }).length/Xtr.length;
      m.teAcc=m.tePred.filter(function(p,i){ return p===yte[i]; }).length/Xte.length; m.grid=null; });
    ST={sp:sp, Xtr:Xtr, ytr:ytr, Xte:Xte, yte:yte, lr:lr, sv:sv, tree:tr, M:M}; return ST; }
  var LX0=0.5, LX1=7.2, WY0=0, WY1=2.8, GXN=40, GYN=26;
  function gridOf(m){ if(m.grid) return m.grid; var g=[];
    for(var i=0;i<GXN;i++){ g.push([]); for(var j=0;j<GYN;j++) g[i].push(m.pred([LX0+(i+0.5)/GXN*(LX1-LX0), WY0+(j+0.5)/GYN*(WY1-WY0)])); }
    m.grid=g; return g; }
  function planeMaker(ox,oy,pw,pv){
    return { X:function(len){ return ox+(len-LX0)/(LX1-LX0)*pw; },
             Y:function(wid){ return oy-(wid-WY0)/(WY1-WY0)*pv; },
             ox:ox, oy:oy, pw:pw, pv:pv }; }
  function axesXY(E,P,xlab,ylab){ var ctx=E.ctx;
    ctx.strokeStyle='rgba(255,211,67,0.22)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(P.ox,P.oy); ctx.lineTo(P.ox+P.pw,P.oy); ctx.moveTo(P.ox,P.oy); ctx.lineTo(P.ox,P.oy-P.pv); ctx.stroke();
    ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText(xlab, P.ox+P.pw, P.oy+28);
    ctx.textAlign='left'; ctx.fillText(ylab, P.ox+4, P.oy-P.pv-8);
    ctx.textAlign='center'; for(var v=1; v<=7; v+=2){ ctx.fillText(''+v, P.X(v), P.oy+13); }
    ctx.textAlign='right'; for(var w=1; w<=2; w++){ ctx.fillText(''+w, P.ox-4, P.Y(w)+4); } }
  function shade(E,P,m){ var ctx=E.ctx, g=gridOf(m), cw=P.pw/GXN, ch=P.pv/GYN;
    for(var i=0;i<GXN;i++) for(var j=0;j<GYN;j++){ ctx.fillStyle=SPC[g[i][j]]; ctx.globalAlpha=0.13;
      ctx.fillRect(P.ox+i*cw, P.oy-(j+1)*ch, cw+0.6, ch+0.6); }
    ctx.globalAlpha=1; }
  function xMark(ctx,x,y,r,col){ ctx.strokeStyle=col; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x-r,y-r); ctx.lineTo(x+r,y+r); ctx.moveTo(x+r,y-r); ctx.lineTo(x-r,y+r); ctx.stroke(); }
  function pct(v){ return (v*100).toFixed(1)+'%'; }
  function pad(s,n){ s=''+s; while(s.length<n) s=' '+s; return s; }

  var scenes = [

  // ══════════ 1. iris 데이터 — load_iris ══════════
  { id:'py11_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(360+this.s.step*100,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var code=[
        {t:'from sklearn.datasets import load_iris', hl:'load_iris'},
        {t:'iris = load_iris()', hl:'load_iris'},
        {t:'X = iris.data[:, 2:4]  # 꽃잎 길이·폭', hl:'iris.data'},
        {t:'y = iris.target        # 0, 1, 2', hl:'iris.target'},
        {t:'print(X.shape, y.shape)', hl:'.shape'},
        {t:'# (150, 2) (150,)', dim:true},
        {t:'print(iris.feature_names[2:4])', hl:'.feature_names'},
        {t:"# ['petal length (cm)', 'petal width (cm)']", dim:true},
        {t:'print(iris.target_names)', hl:'.target_names'},
        {t:"# ['setosa' 'versicolor' 'virginica']", dim:true}
      ];
      var act=[3,6,8][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.12, W*0.48, code, 'load_iris.py', act);

      // 우측: 실제 iris 150송이의 꽃잎 길이·폭 산점(종별 색)
      var P=planeMaker(W*0.60, H*0.80, W*0.34, H*0.54);
      axesXY(E,P,'꽃잎 길이 (cm) →','꽃잎 폭 (cm)');
      var showK=s.step+1;
      for(var i=0;i<150;i++){ var sp=IRIS_Y[i]; if(sp>=showK) continue;
        ctx.fillStyle=SPC[sp]; ctx.globalAlpha=0.75;
        ctx.beginPath(); ctx.arc(P.X(IRIS4[i][2]),P.Y(IRIS4[i][3]),4,0,7); ctx.fill(); ctx.globalAlpha=1; }
      var lx=W*0.62, ly=H*0.14;
      for(i=0;i<3;i++){ ctx.globalAlpha=(i<showK)?1:0.30;
        ctx.fillStyle=SPC[i]; ctx.beginPath(); ctx.arc(lx+8, ly+i*20, 6,0,7); ctx.fill();
        ctx.fillStyle='#e7ecda'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText(SPN[i]+' (라벨 '+i+')', lx+22, ly+i*20+5);
        ctx.globalAlpha=1; }

      // 좌하단: 데이터 요약(코드 패널 밑단 기준)
      var px=W*0.05, py=codeBot+26;
      ctx.textAlign='left'; ctx.fillStyle=PYL; ctx.font='600 14px sans-serif';
      ctx.fillText('150송이 · 특징은 4개 중 꽃잎 길이·폭 2개 · 3종(각 50송이)', px, py);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('이 장의 모든 점수는 이 150송이로 계산합니다.', px, py+20);

      E.tapHint(W/2, H*0.95, '화면 탭 = 종 추가 (setosa → versicolor → virginica)', true);
      E.big('iris 데이터 — 머신러닝의 Hello World', '150송이의 꽃잎 길이·폭 두 열(X)과 종 라벨(y)입니다.'); }
  },

  // ══════════ 2. 훈련/시험 분할 · 학습 — train_test_split · fit ══════════
  { id:'py11_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(340+this.s.step*120,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, S=state();
      var code=[
        {t:'from sklearn.model_selection import \\', dim:true},
        {t:'    train_test_split', hl:'train_test_split'},
        {t:'from sklearn.linear_model import \\', dim:true},
        {t:'    LogisticRegression', hl:'LogisticRegression'},
        {t:'X_train, X_test, y_train, y_test = \\', dim:true},
        {t:'  train_test_split(X, y, test_size=0.2,', hl:'train_test_split'},
        {t:'                   random_state=42)', dim:true},
        {t:'print(len(X_train), len(X_test))  # 120 30', dim:true},
        {t:'model = LogisticRegression()', hl:'LogisticRegression'},
        {t:'model.fit(X_train, y_train)', hl:'.fit'},
        {t:'print(model.coef_.round(1))', hl:'.coef_'}
      ];
      var act=[5,9][s.step];
      var codeBot=codePanel(E, W*0.03, H*0.11, W*0.50, code, 'split_fit.py', act);
      var rx=W*0.57, rw=W*0.39;

      if(s.step===0){
        // 150송이를 15×10 칸으로: 훈련(옅은 색)·시험(흰 테두리) — 실제 train_test_split 결과
        var isTe={}; for(var q=0;q<S.sp.te.length;q++) isTe[S.sp.te[q]]=1;
        var cs=Math.min(rw/15, H*0.050), gx=rx, gy=H*0.18;
        ctx.fillStyle='#e7ecda'; ctx.font='600 13px sans-serif'; ctx.textAlign='left';
        ctx.fillText('150송이 — 시험셋 30송이(흰 테두리)가 무작위로 뽑힘', rx, gy-10);
        for(var i=0;i<150;i++){ var cx=gx+(i%15)*cs, cy=gy+Math.floor(i/15)*cs, te=!!isTe[i];
          ctx.fillStyle=SPC[IRIS_Y[i]]; ctx.globalAlpha=te?1:0.38; ctx.fillRect(cx,cy,cs-2,cs-2); ctx.globalAlpha=1;
          if(te){ ctx.strokeStyle='#fff'; ctx.lineWidth=1.6; ctx.strokeRect(cx,cy,cs-2,cs-2); } }
        var cnt=function(arr,c){ var n=0; for(var k=0;k<arr.length;k++) if(IRIS_Y[arr[k]]===c) n++; return n; };
        var ty=gy+10*cs+20;
        ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle=DIM;
        ctx.fillText('종별 개수(훈련 : 시험)', rx, ty);
        for(i=0;i<3;i++){ ctx.fillStyle=SPC[i]; ctx.fillText(SPN[i]+'  '+cnt(S.sp.tr,i)+' : '+cnt(S.sp.te,i), rx+(i%3)*rw/3, ty+20); }
        ctx.fillStyle=DIM; ctx.fillText('stratify 를 주지 않아 시험셋 비율이 10:9:11 로 조금 기웁니다.', rx, ty+42);
        ctx.fillStyle=PYL; ctx.font='13px sans-serif';
        ctx.fillText('훈련 '+S.sp.tr.length+'송이로 배우고, 시험 '+S.sp.te.length+'송이는 점수 매길 때까지 봉인합니다.', W*0.04, codeBot+26);
      } else {
        // fit 결과: 로지스틱이 배운 가중치와 그 결과의 결정영역
        var m=S.M[0], P=planeMaker(W*0.62, H*0.86, W*0.33, H*0.46);
        shade(E,P,m); axesXY(E,P,'꽃잎 길이 →','꽃잎 폭');
        for(i=0;i<S.Xtr.length;i++){ ctx.fillStyle=SPC[S.ytr[i]]; ctx.globalAlpha=0.8; ctx.beginPath(); ctx.arc(P.X(S.Xtr[i][0]),P.Y(S.Xtr[i][1]),3.4,0,7); ctx.fill(); ctx.globalAlpha=1; }
        ctx.fillStyle=GRN; ctx.font='600 13px sans-serif'; ctx.textAlign='left';
        ctx.fillText('fit 이 배운 것 — 종마다 가중치 2개 + 절편 1개(소수 첫째 자리)', rx, H*0.15);
        ctx.font='12.5px ui-monospace,Menlo,monospace';
        for(i=0;i<3;i++){ ctx.fillStyle=SPC[i];
          ctx.fillText(SPN[i].padEnd(11)+pad(S.lr.W[i][0].toFixed(1),6)+pad(S.lr.W[i][1].toFixed(1),6)+'  절편 '+S.lr.b[i].toFixed(1), rx, H*0.15+22+i*19); }
        ctx.fillStyle=DIM; ctx.font='12px sans-serif';
        ctx.fillText('점수 = 길이×w1 + 폭×w2 + 절편, 가장 높은 종을 답으로 고릅니다.', W*0.04, codeBot+26);
        ctx.fillText('색칠된 영역이 그 점수로 정해진 ‘이 자리 꽃은 이 종’ 판정입니다.', W*0.04, codeBot+46);
      }

      E.tapHint(W/2, H*0.96, '화면 탭 = 다음 (분할 → fit 학습)', true);
      E.big('훈련/시험 분할 · 학습(fit)', '시험을 정직하게 보려면 시험지를 미리 보면 안 됩니다. 데이터를 훈련셋과 시험셋으로 가른 뒤 훈련셋으로만 fit 합니다.'); }
  },

  // ══════════ 3. 분류기 비교 — 결정경계·정확도 ══════════
  { id:'py11_03',
    enter:function(E){ var self=this; this.s={m:0};
      E.controls('<div class="ctrl"><label>분류기 선택</label><input type="range" id="mdl" min="0" max="3" step="1" value="0"><output id="mdlo">LogisticRegression</output></div>');
      E.bind('#mdl','input',function(e){ self.s.m=+e.target.value; document.getElementById('mdlo').textContent=state().M[self.s.m].name; E.blip(340+self.s.m*40,0.06); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, S=state(), m=S.M[s.m];
      var code=[
        {t:'from sklearn.linear_model import LogisticRegression', dim:true},
        {t:'from sklearn.tree import DecisionTreeClassifier', dim:true},
        {t:'from sklearn.svm import SVC', dim:true},
        {t:'from sklearn.neighbors import KNeighborsClassifier', dim:true},
        {t:'models = {"로지스틱": LogisticRegression(),', hl:'LogisticRegression'},
        {t:'  "트리": DecisionTreeClassifier(max_depth=3,', hl:'DecisionTreeClassifier'},
        {t:'                       random_state=42),', dim:true},
        {t:'  "SVM": SVC(kernel="linear"),', hl:'SVC'},
        {t:'  "kNN": KNeighborsClassifier(3)}', hl:'KNeighborsClassifier'},
        {t:'m = models["'+m.key+'"]', dim:true},
        {t:'m.fit(X_train, y_train)', hl:'.fit'},
        {t:'m.score(X_train, y_train)  # '+pct(m.trAcc).replace('%','')+' %', hl:'.score'},
        {t:'m.score(X_test, y_test)    # '+pct(m.teAcc).replace('%','')+' %', hl:'.score'}
      ];
      var act=[10,11,12][Math.floor(E.frame/55)%3];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.50, code, 'compare_classifiers.py', act);

      var rx=W*0.57;
      ctx.textAlign='left'; ctx.fillStyle=m.col; ctx.font='600 15px sans-serif'; ctx.fillText(m.name, rx, H*0.12);
      ctx.fillStyle=DIM; ctx.font='11.5px ui-monospace,Menlo,monospace'; ctx.fillText(m.sk, rx, H*0.12+17);
      var nTrOk=Math.round(m.trAcc*S.Xtr.length), nTeOk=Math.round(m.teAcc*S.Xte.length);
      ctx.fillStyle='#e7ecda'; ctx.font='13px sans-serif';
      ctx.fillText('훈련 정확도 '+pct(m.trAcc)+'  ('+S.Xtr.length+'송이 중 '+nTrOk+')', rx, H*0.12+38);
      ctx.fillStyle=(m.teAcc>=0.9?GRN:(m.teAcc>=0.7?GLD:RED)); ctx.font='600 14px sans-serif';
      ctx.fillText('시험 정확도 '+pct(m.teAcc)+'  ('+S.Xte.length+'송이 중 '+nTeOk+')', rx, H*0.12+58);
      var P=planeMaker(W*0.62, H*0.86, W*0.33, H*0.44);
      shade(E,P,m); axesXY(E,P,'꽃잎 길이 →','꽃잎 폭');
      for(var i=0;i<S.Xtr.length;i++){ var tx0=P.X(S.Xtr[i][0]), ty0=P.Y(S.Xtr[i][1]);
        ctx.fillStyle=SPC[S.ytr[i]]; ctx.globalAlpha=0.6; ctx.beginPath(); ctx.arc(tx0,ty0,3.2,0,7); ctx.fill(); ctx.globalAlpha=1;
        if(m.trPred[i]!==S.ytr[i]) xMark(ctx,tx0,ty0,5,RED); }
      for(i=0;i<S.Xte.length;i++){ var tx=P.X(S.Xte[i][0]), ty=P.Y(S.Xte[i][1]);
        ctx.fillStyle=SPC[S.yte[i]]; ctx.beginPath(); ctx.arc(tx,ty,5.5,0,7); ctx.fill();
        ctx.strokeStyle='#fff'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(tx,ty,5.5,0,7); ctx.stroke();
        if(m.tePred[i]!==S.yte[i]) xMark(ctx,tx,ty,9,RED); }

      var ly=Math.max(codeBot+24, H*0.70);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      var info=m.linear?'경계 = 곧은 직선':(s.m===1?('첫 질문: 꽃잎 길이 ≤ '+S.tree.th.toFixed(2)+' ?  (훈련셋에서 fit 이 찾은 값)'):'경계 = 이웃 다수결이 만든 울퉁불퉁한 선');
      if(codeBot+24<H*0.93) ctx.fillText(info, W*0.04, codeBot+24);
      var badTr=S.Xtr.length-nTrOk, badTe=S.Xte.length-nTeOk;
      if(codeBot+44<H*0.93) ctx.fillText('흰 테두리 = 시험 30송이'+(badTr>0?', 빨간 X = 훈련셋에서 틀린 꽃 '+badTr+'송이':'')+(badTe>0?' (시험셋 오답 '+badTe+')':'  (시험셋은 오답 없음)'), W*0.04, codeBot+44);

      E.tapHint(W/2, H*0.96, '슬라이더로 분류기를 바꿔 결정경계·정확도를 비교하세요', true);
      E.big('분류기 비교 — 경계를 긋는 네 가지 방법', '같은 훈련셋으로 fit 하고 같은 시험셋으로 score 합니다.'); }
  },

  // ══════════ 4. 평가 — 혼동행렬·정밀도·재현율 ══════════
  { id:'py11_04',
    enter:function(E){ var self=this; this.s={m:3, d:0};
      E.controls('<div class="ctrl"><label>분류기</label><input type="range" id="mev" min="0" max="3" step="1" value="3"><output id="mevo">KNeighborsClassifier</output>'
        +'<label style="margin-left:14px">채점할 꽃</label><input type="range" id="dev" min="0" max="1" step="1" value="0"><output id="devo">시험 30송이</output></div>');
      E.bind('#mev','input',function(e){ self.s.m=+e.target.value; document.getElementById('mevo').textContent=state().M[self.s.m].name; E.blip(340+self.s.m*40,0.06); });
      E.bind('#dev','input',function(e){ self.s.d=+e.target.value; document.getElementById('devo').textContent=self.s.d?'훈련 120송이':'시험 30송이'; E.blip(380,0.06); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, S=state(), m=S.M[s.m];
      var yt=s.d?S.ytr:S.yte, yp=s.d?m.trPred:m.tePred, sfx=s.d?'train':'test';
      var M=[[0,0,0],[0,0,0],[0,0,0]], i, j, N=yt.length, diag=0;
      for(i=0;i<N;i++){ M[yt[i]][yp[i]]++; if(yt[i]===yp[i]) diag++; }
      var acc=diag/N;
      function prec(c){ var col=0; for(var r=0;r<3;r++) col+=M[r][c]; return col?M[c][c]/col:0; }
      function rec(c){ var row=0; for(var k=0;k<3;k++) row+=M[c][k]; return row?M[c][c]/row:0; }
      function f1(c){ var p=prec(c), r=rec(c); return (p+r)?2*p*r/(p+r):0; }
      function sup(c){ return M[c][0]+M[c][1]+M[c][2]; }

      var code=[
        {t:'from sklearn.metrics import (', dim:true},
        {t:'  accuracy_score, confusion_matrix,', hl:'confusion_matrix'},
        {t:'  classification_report)', hl:'classification_report'},
        {t:'y_pred = m.predict(X_'+sfx+')', hl:'.predict'},
        {t:'accuracy_score(y_'+sfx+', y_pred)', hl:'accuracy_score'},
        {t:'#  = '+acc.toFixed(3), dim:true},
        {t:'confusion_matrix(y_'+sfx+', y_pred)', hl:'confusion_matrix'},
        {t:'print(classification_report(', hl:'classification_report'},
        {t:'  y_'+sfx+', y_pred,', dim:true},
        {t:'  target_names=iris.target_names))', dim:true}
      ];
      var act=[3,4,6,7][Math.floor(E.frame/60)%4];
      var codeBot=codePanel(E, W*0.03, H*0.10, W*0.46, code, 'evaluate.py', act);

      var gx=W*0.60, gy=H*0.17, cw=Math.min(W*0.062,H*0.085);
      ctx.fillStyle='#e7ecda'; ctx.font='600 12px sans-serif'; ctx.textAlign='left';
      ctx.fillText(m.name+' · 채점 대상 '+(s.d?'훈련 ':'시험 ')+N+'송이', gx-W*0.03, gy-30);
      ctx.textAlign='center'; ctx.fillText('예측 →', gx+cw*1.5, gy-14);
      for(var c=0;c<3;c++){ ctx.fillStyle=SPC[c]; ctx.font='11px sans-serif'; ctx.fillText(SPN[c].slice(0,6), gx+c*cw+cw/2, gy-2); }
      for(var r=0;r<3;r++){
        ctx.save(); ctx.translate(gx-12, gy+r*cw+cw/2); ctx.rotate(-Math.PI/2); ctx.fillStyle=SPC[r]; ctx.font='11px sans-serif'; ctx.textAlign='center'; ctx.fillText(SPN[r].slice(0,6),0,0); ctx.restore();
        for(c=0;c<3;c++){ var x=gx+c*cw, y=gy+r*cw, v=M[r][c], on=(r===c);
          ctx.fillStyle= on ? 'rgba(126,224,176,0.18)' : (v>0?'rgba(240,136,138,0.20)':'rgba(255,255,255,0.03)');
          ctx.fillRect(x,y,cw,cw);
          ctx.strokeStyle= on?GRN:(v>0?RED:'rgba(255,255,255,0.12)'); ctx.lineWidth=1.4; ctx.strokeRect(x,y,cw,cw);
          ctx.fillStyle= on?GRN:(v>0?RED:DIM); ctx.font='700 '+Math.round(cw*0.45)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(''+v, x+cw/2, y+cw/2+1); ctx.textBaseline='alphabetic'; } }
      ctx.fillStyle=DIM; ctx.font='11.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('가로 = 예측, 세로 = 실제. 대각선 = 정답', gx-W*0.03, gy+3*cw+16);

      // classification_report 와 같은 열(정밀도·재현율·f1·개수) — 표 전체를 실제 혼동행렬에서 계산
      var ty=gy+3*cw+44, tx=gx-W*0.05, lh=16;
      ctx.font='11.5px ui-monospace,Menlo,monospace'; ctx.textAlign='left'; ctx.fillStyle='#e7ecda';
      ctx.fillText('              precision recall f1-score support', tx, ty);
      for(i=0;i<3;i++){ ctx.fillStyle=SPC[i];
        ctx.fillText(SPN[i].padStart(12)+pad(prec(i).toFixed(2),10)+pad(rec(i).toFixed(2),7)+pad(f1(i).toFixed(2),9)+pad(sup(i),8), tx, ty+lh*(i+1)); }
      var mp=(prec(0)+prec(1)+prec(2))/3, mr=(rec(0)+rec(1)+rec(2))/3, mf=(f1(0)+f1(1)+f1(2))/3;
      var wp=0, wr=0, wf=0; for(i=0;i<3;i++){ wp+=prec(i)*sup(i)/N; wr+=rec(i)*sup(i)/N; wf+=f1(i)*sup(i)/N; }
      ctx.fillStyle=DIM;
      ctx.fillText('    accuracy'.padEnd(12)+'                  '+pad(acc.toFixed(2),9)+pad(N,8), tx, ty+lh*4+4);
      ctx.fillText('   macro avg'+pad(mp.toFixed(2),10)+pad(mr.toFixed(2),7)+pad(mf.toFixed(2),9)+pad(N,8), tx, ty+lh*5+4);
      ctx.fillText('weighted avg'+pad(wp.toFixed(2),10)+pad(wr.toFixed(2),7)+pad(wf.toFixed(2),9)+pad(N,8), tx, ty+lh*6+4);
      var col=acc>=0.9?GRN:(acc>=0.7?GLD:RED);
      ctx.fillStyle=col; ctx.font='600 14px sans-serif'; ctx.fillText('정확도 = '+pct(acc)+'  ('+diag+'/'+N+')', gx-W*0.03, ty+lh*7+20);
      if(codeBot+22<H*0.93){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(s.d?'훈련셋은 모델이 이미 본 꽃이라 점수 비교용으로만 봅니다.':'시험 30송이는 모델이 본 적 없는 꽃입니다.', W*0.04, codeBot+22); }

      E.tapHint(W/2, H*0.96, '슬라이더로 분류기와 채점할 꽃(시험·훈련)을 바꿔 보세요', true);
      E.big('평가 — 혼동행렬과 정밀도·재현율', '혼동행렬 한 장에서 정확도·정밀도·재현율이 모두 나옵니다.'); }
  },

  // ══════════ 5. 새 꽃 예측 — predict · predict_proba ══════════
  { id:'py11_05',
    enter:function(E){ var self=this; this.s={len:4.5, wid:1.4};
      E.controls('<div class="ctrl"><label>꽃잎 길이 (cm)</label><input type="range" id="pl" min="1" max="6.9" step="0.1" value="4.5"><output id="plo">4.5</output>'
        +'<label style="margin-left:14px">꽃잎 폭 (cm)</label><input type="range" id="pw" min="0.1" max="2.5" step="0.1" value="1.4"><output id="pwo">1.4</output></div>');
      E.bind('#pl','input',function(e){ self.s.len=+e.target.value; document.getElementById('plo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.05); });
      E.bind('#pw','input',function(e){ self.s.wid=+e.target.value; document.getElementById('pwo').textContent=(+e.target.value).toFixed(1); E.blip(330,0.05); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, S=state();
      var x=[s.len, s.wid], K=3;
      var kp=knnProba(S.Xtr,S.ytr,x,K,'uniform'), probs=kp.p, pred=argmax(probs), nbs=kp.nb;
      var code=[
        {t:'from sklearn.neighbors import KNeighborsClassifier', dim:true},
        {t:'knn = KNeighborsClassifier(n_neighbors=3)', hl:'KNeighborsClassifier'},
        {t:'knn.fit(X_train, y_train)', hl:'.fit'},
        {t:'new_flower = [['+s.len.toFixed(1)+', '+s.wid.toFixed(1)+']]', dim:true},
        {t:'knn.predict(new_flower)', hl:'.predict'},
        {t:'#  → ['+pred+']  ('+SPN[pred]+')', dim:true},
        {t:'knn.predict_proba(new_flower)', hl:'.predict_proba'},
        {t:'#  → ['+probs.map(function(p){ return p.toFixed(2); }).join(' ')+']', dim:true}
      ];
      var act=[2,4,6][Math.floor(E.frame/70)%3];
      var codeBot=codePanel(E, W*0.03, H*0.10, W*0.50, code, 'predict_new.py', act);

      var P=planeMaker(W*0.62, H*0.84, W*0.33, H*0.62);
      axesXY(E,P,'꽃잎 길이 →','꽃잎 폭');
      for(var i=0;i<S.Xtr.length;i++){ ctx.fillStyle=SPC[S.ytr[i]]; ctx.globalAlpha=0.7; ctx.beginPath(); ctx.arc(P.X(S.Xtr[i][0]),P.Y(S.Xtr[i][1]),3.6,0,7); ctx.fill(); ctx.globalAlpha=1; }
      var nx=P.X(x[0]), ny=P.Y(x[1]);
      for(i=0;i<K;i++){ var nb=S.Xtr[nbs[i].i]; ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=1.4; ctx.setLineDash([4,3]);
        ctx.beginPath(); ctx.moveTo(nx,ny); ctx.lineTo(P.X(nb[0]),P.Y(nb[1])); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle=SPC[S.ytr[nbs[i].i]]; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(P.X(nb[0]),P.Y(nb[1]),7,0,7); ctx.stroke(); }
      ctx.fillStyle=SPC[pred]; ctx.strokeStyle='#fff'; ctx.lineWidth=2.4;
      ctx.beginPath(); ctx.arc(nx,ny,10,0,7); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#10131a'; ctx.font='700 12px sans-serif'; ctx.textAlign='center'; ctx.fillText('?', nx, ny+4);

      var px=W*0.04, py=codeBot+26;
      ctx.textAlign='left'; ctx.fillStyle='#e7ecda'; ctx.font='13px sans-serif'; ctx.fillText('예측:', px, py);
      ctx.fillStyle=SPC[pred]; ctx.font='700 20px sans-serif'; ctx.fillText(SPN[pred], px+44, py+1);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('가장 가까운 훈련 꽃 3송이의 다수결 — 확신도(predict_proba):', px, py+22);
      var by=py+34, bw=W*0.20;
      for(i=0;i<3;i++){ var yv=by+i*20;
        ctx.fillStyle=SPC[i]; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText(SPN[i], px, yv+11);
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(px+86, yv, bw, 13);
        ctx.fillStyle=SPC[i]; ctx.fillRect(px+86, yv, bw*probs[i], 13);
        ctx.fillStyle='#e7ecda'; ctx.font='600 12px ui-monospace,Menlo,monospace'; ctx.fillText(probs[i].toFixed(2), px+86+bw+8, yv+11); }

      E.tapHint(W/2, H*0.96, '슬라이더로 꽃잎 크기를 바꾸면 예측 종·확률이 바뀝니다', true);
      E.big('새 꽃 예측 — predict, 그리고 확신도', '학습이 끝난 분류기에 처음 보는 꽃을 건네면 종과 확률을 돌려줍니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
  window.PyML={IRIS4:IRIS4, IRIS_Y:IRIS_Y, splitIdx:splitIdx, cols:cols, labs:labs, argmax:argmax, scalerFit:scalerFit, scalerTf:scalerTf, logregFit:logregFit, logregPredict:logregPredict, logregProba:logregProba, svcFit:svcFit, svcPredict:svcPredict, treeFit:treeFit, treePredict:treePredict, knnPredict:knnPredict, knnProba:knnProba, stratifiedFolds:stratifiedFolds};
})();
