/* 파이썬 제12장 — 전처리·파이프라인·교차검증: StandardScaler · Pipeline · cross_val_score · GridSearchCV · 전체 파이프라인
   동작(behavior)만. 텍스트=content/py12.json. 엔진 js/engine.js 공유. 색: Python=골드(#ffd343).
   골든룰: 11장이 구현한 스케일러·로지스틱·층화 폴드(window.PyML)로 실제 iris 150송이에서 교차검증·격자탐색 점수를 계산한다.
   검증: scikit-learn 1.8 의 cross_val_score(cv=2..50, LeaveOneOut)·GridSearchCV 점수와 일치 확인(cv=3 은 lbfgs 수렴 허용오차 때문에 한 폴드가 달라 슬라이더에서 뺐다).
   좌측=그대로 실행되는 sklearn 코드, 우측=그 코드가 내는 값. */
(function(){
  var PYL='#ffd343', PYB='#6cb6e8', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  // ── 등폭 코드 패널: lines=[{t:'코드', hl:'tok'}|문자열]. hl 토큰만 골드 강조 ──
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, pad=14, top=y, n=lines.length, lh=Math.max(14,Math.min(21,Math.floor((E.H*0.95-y-pad*2-(title?26:0))/n))), ht=n*lh+pad*2+(title?26:0);
    ctx.fillStyle='rgba(255,255,255,0.035)'; ctx.strokeStyle='rgba(255,211,67,0.30)'; ctx.lineWidth=1;
    roundRect(ctx,x,top,w,ht,10); ctx.fill(); ctx.stroke();
    var cy=top+pad+ (title?26:0);
    if(title){ ctx.fillStyle=PYL; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(title, x+pad, top+pad+12); }
    ctx.font='13px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign='left';
    for(var i=0;i<n;i++){
      var L=lines[i], t=(typeof L==='string')?L:L.t, hl=(typeof L==='object')?L.hl:null;
      var ty=cy+i*lh+11;
      var isAct=(actLine!=null && i===actLine);
      if(isAct){ ctx.fillStyle='rgba(255,211,67,0.16)'; ctx.fillRect(x+4, cy+i*lh+1, w-8, lh-2); ctx.fillStyle=PYL; ctx.fillRect(x+4, cy+i*lh+1, 3, lh-2); }
      var base=isAct?'#fff7df':DIM;
      if(hl && t.indexOf(hl)>=0){
        var a=t.split(hl), pre=a[0], post=a.slice(1).join(hl);
        ctx.fillStyle=base; ctx.fillText(pre, x+pad, ty);
        var wpre=ctx.measureText(pre).width;
        ctx.fillStyle=PYL; ctx.fillText(hl, x+pad+wpre, ty);
        var whl=ctx.measureText(hl).width;
        ctx.fillStyle=base; ctx.fillText(post, x+pad+wpre+whl, ty);
      } else {
        ctx.fillStyle=isAct?'#fff7df':(L.dim?DIM:'#e7ecda'); ctx.fillText(t, x+pad, ty);
      }
    }
    return top+ht;
  }
  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  // ── 11장의 구현(window.PyML)을 받아 쓴다: 스케일러·로지스틱·교차검증 폴드 ──
  function PM(){ return window.PyML; }
  function mean(a){ var s=0,i; for(i=0;i<a.length;i++) s+=a[i]; return s/a.length; }
  function std(a){ var m=mean(a),s=0,i; for(i=0;i<a.length;i++) s+=(a[i]-m)*(a[i]-m); return Math.sqrt(s/a.length); }
  function pad(s,n){ s=''+s; while(s.length<n) s=' '+s; return s; }
  function xmark(ctx,x,y,r,col){ ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x-r,y-r); ctx.lineTo(x+r,y+r); ctx.moveTo(x+r,y-r); ctx.lineTo(x-r,y+r); ctx.stroke(); }

  // 폴드 하나를 평가: 훈련 부분으로 (스케일러) → 로지스틱 fit, 검증 부분 정확도
  function foldAcc(X,y,te,C,scale){ var P=PM(), s={}, i; te.forEach(function(t){ s[t]=1; });
    var A=[], yA=[], B=[], yB=[];
    for(i=0;i<X.length;i++){ if(s[i]){ B.push(X[i]); yB.push(y[i]); } else { A.push(X[i]); yA.push(y[i]); } }
    if(scale){ var sc=P.scalerFit(A); A=P.scalerTf(sc,A); B=P.scalerTf(sc,B); }
    var m=P.logregFit(A,yA,C), ok=0;
    for(i=0;i<B.length;i++) if(P.logregPredict(m,B[i])===yB[i]) ok++;
    return ok/B.length; }
  var CV_CACHE={};
  function cvScores(k){ if(CV_CACHE[k]) return CV_CACHE[k]; var P=PM(), X=P.IRIS4, y=P.IRIS_Y, folds, i;
    if(k===150){ folds=[]; for(i=0;i<150;i++) folds.push([i]); } else folds=P.stratifiedFolds(y,k);
    var sc=folds.map(function(te){ return foldAcc(X,y,te,1,true); });
    return (CV_CACHE[k]={folds:folds, scores:sc}); }
  var KS=[2,4,5,6,7,8,9,10,15,30,50,150];

  // GridSearchCV(훈련 120송이, cv=5, 파이프라인 = 스케일러 → 로지스틱)
  var GS=null;
  function gridState(){ if(GS) return GS; var P=PM(), sp=P.splitIdx(), Xa=P.cols(sp.tr,[0,1,2,3]), ya=P.labs(sp.tr), Xb=P.cols(sp.te,[0,1,2,3]), yb=P.labs(sp.te);
    var folds=P.stratifiedFolds(ya,5), Cs=[0.01,0.1,1,10,100], rows=[true,false], cells=[], best=null;
    // scikit-learn 의 ParameterGrid 순서: 키 이름순(clf__C → scaler), 마지막 키가 가장 빨리 바뀜
    Cs.forEach(function(C){ rows.forEach(function(scaled){
      var sc=folds.map(function(te){ return foldAcc(Xa,ya,te,C,scaled); }), m=mean(sc), cell={C:C, scaled:scaled, mean:m};
      cells.push(cell); if(best===null||m>best.mean+1e-12) best=cell; }); });
    // 05: 스케일러 고정, C 만 격자
    var only=cells.filter(function(c){ return c.scaled; }), best2=null; only.forEach(function(c){ if(best2===null||c.mean>best2.mean+1e-12) best2=c; });
    function testAcc(C,scaled){ var A=Xa, B=Xb; if(scaled){ var sc=P.scalerFit(A); A=P.scalerTf(sc,A); B=P.scalerTf(sc,B); }
      var m=P.logregFit(A,ya,C), ok=0; B.forEach(function(x,i){ if(P.logregPredict(m,x)===yb[i]) ok++; }); return ok/B.length; }
    GS={Cs:Cs, cells:cells, best:best, only:only, best2:best2, test2:testAcc(best2.C,true), nTr:Xa.length, nTe:Xb.length}; return GS; }

  var scenes = [

  // ══════════ 1. StandardScaler — 표준화(평균0·표준편차1) ══════════
  { id:'py12_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(360+this.s.step*100,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 코드의 X 와 같은 값: [나이, 연봉(만원)] 8명
      var AGE=[25,32,38,45,51,58,29,41], SAL=[3200,4100,5300,6800,7200,8700,3800,5900], N=8, i;
      var mA=mean(AGE), sA=std(AGE), mS=mean(SAL), sS=std(SAL);
      var zA=AGE.map(function(v){ return (v-mA)/sA; }), zS=SAL.map(function(v){ return (v-mS)/sS; });
      var code=[
        {t:'import numpy as np', hl:'numpy'},
        {t:'from sklearn.preprocessing import StandardScaler', hl:'StandardScaler'},
        {t:'X = np.array([[25, 3200], [32, 4100],', hl:'np.array'},
        {t:'              [38, 5300], [45, 6800],', dim:true},
        {t:'              [51, 7200], [58, 8700],', dim:true},
        {t:'              [29, 3800], [41, 5900]])', dim:true},
        {t:'#  열 = [나이, 연봉(만원)]', dim:true},
        {t:'scaler = StandardScaler()', hl:'StandardScaler'},
        {t:'Xs = scaler.fit_transform(X)', hl:'fit_transform'},
        {t:'print(Xs.mean(axis=0).round(2),', hl:'.mean'},
        {t:'      Xs.std(axis=0).round(2))', hl:'.std'},
        {t:'# [0. 0.] [1. 1.]', dim:true}
      ];
      var act=s.step===0?2:8;
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.50, code, 'scaler.py', act);

      var ox=W*0.60, oy=H*0.58, pw=W*0.34, pv=H*0.36;
      ctx.textAlign='center'; ctx.font='600 13px sans-serif';
      if(s.step===0){
        ctx.fillStyle=PYB; ctx.fillText('변환 전 — 나이 평균 '+mA.toFixed(1)+' · 연봉 평균 '+mS.toFixed(0)+'만원', ox+pw/2, H*0.12);
        ctx.strokeStyle='rgba(255,211,67,0.22)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+pw,oy); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy-pv); ctx.stroke();
        function PX(a){ return ox+(a-20)/(60-20)*pw; } function PY(v){ return oy-(v-3000)/(9000-3000)*pv; }
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='center';
        [20,30,40,50,60].forEach(function(a){ ctx.fillText(''+a, PX(a), oy+14); });
        ctx.textAlign='right'; [3000,6000,9000].forEach(function(v){ ctx.fillText(''+v, ox-4, PY(v)+4); });
        ctx.textAlign='left'; ctx.fillStyle=GLD; ctx.fillText('연봉(만원)', ox+4, oy-pv-6); ctx.fillStyle=PYB; ctx.textAlign='right'; ctx.fillText('나이 →', ox+pw, oy+28);
        for(i=0;i<N;i++){ ctx.fillStyle=(i<2)?PNK:PYL; ctx.beginPath(); ctx.arc(PX(AGE[i]),PY(SAL[i]),5.5,0,7); ctx.fill(); }
        var dA=(AGE[0]-AGE[1])*(AGE[0]-AGE[1]), dS=(SAL[0]-SAL[1])*(SAL[0]-SAL[1]), tot=dA+dS;
        var by=oy+44, bw=W*0.30, bx=ox;
        ctx.textAlign='left'; ctx.fillStyle='#e7ecda'; ctx.font='12.5px sans-serif';
        ctx.fillText('분홍 두 사람 사이 거리² = 나이 차² + 연봉 차²', bx, by);
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx, by+8, bw, 12);
        ctx.fillStyle=GLD; ctx.fillRect(bx, by+8, bw*dS/tot, 12);
        ctx.fillStyle=PYB; ctx.fillRect(bx+bw*dS/tot, by+8, Math.max(2,bw*dA/tot), 12);
        ctx.fillStyle=DIM; ctx.font='12px ui-monospace,Menlo,monospace';
        ctx.fillText('연봉 '+dS.toLocaleString()+' ('+(100*dS/tot).toFixed(3)+'%) · 나이 '+dA+' ('+(100*dA/tot).toFixed(3)+'%)', bx, by+36);
        if(codeBot+26<H*0.93){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('눈금이 큰 연봉이 거리를 지배해 나이는 사실상 무시됩니다.', W*0.04, codeBot+26); }
      } else {
        ctx.fillStyle=GRN; ctx.fillText('표준화 후 — 두 열 모두 평균 0, 표준편차 1', ox+pw/2, H*0.12);
        var cx=ox+pw/2, cy=oy-pv/2, sc=pv/6.2;
        ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(cx-3*sc,cy); ctx.lineTo(cx+3*sc,cy); ctx.moveTo(cx,cy-3*sc); ctx.lineTo(cx,cy+3*sc); ctx.stroke();
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='center';
        for(var z=-2; z<=2; z++){ if(z===0) continue; ctx.fillText(''+z, cx+z*sc, cy+14); ctx.textAlign='right'; ctx.fillText(''+z, cx-4, cy-z*sc+4); ctx.textAlign='center'; }
        ctx.fillText('z(나이) →', cx+2.4*sc, cy-8); ctx.textAlign='left'; ctx.fillText('z(연봉)', cx+6, cy-2.9*sc);
        for(i=0;i<N;i++){ ctx.fillStyle=(i<2)?PNK:GRN; ctx.beginPath(); ctx.arc(cx+zA[i]*sc, cy-zS[i]*sc, 5.5,0,7); ctx.fill(); }
        var dzA=(zA[0]-zA[1])*(zA[0]-zA[1]), dzS=(zS[0]-zS[1])*(zS[0]-zS[1]), tz=dzA+dzS;
        var by2=oy+44, bw2=W*0.30, bx2=ox;
        ctx.textAlign='left'; ctx.fillStyle='#e7ecda'; ctx.font='12.5px sans-serif';
        ctx.fillText('같은 두 사람의 거리² — 이제 두 열이 함께 기여', bx2, by2);
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx2, by2+8, bw2, 12);
        ctx.fillStyle=GLD; ctx.fillRect(bx2, by2+8, bw2*dzS/tz, 12);
        ctx.fillStyle=PYB; ctx.fillRect(bx2+bw2*dzS/tz, by2+8, bw2*dzA/tz, 12);
        ctx.fillStyle=DIM; ctx.font='12px ui-monospace,Menlo,monospace';
        ctx.fillText('연봉 '+dzS.toFixed(3)+' ('+(100*dzS/tz).toFixed(1)+'%) · 나이 '+dzA.toFixed(3)+' ('+(100*dzA/tz).toFixed(1)+'%)', bx2, by2+36);
        if(codeBot+26<H*0.93){ ctx.fillStyle=GRN; ctx.font='12.5px ui-monospace,Menlo,monospace';
          ctx.fillText('검산: z(나이) 평균 '+mean(zA).toFixed(2)+' 표준편차 '+std(zA).toFixed(2), W*0.04, codeBot+26);
          ctx.fillText('      z(연봉) 평균 '+mean(zS).toFixed(2)+' 표준편차 '+std(zS).toFixed(2), W*0.04, codeBot+46); }
      }
      E.tapHint(W/2, H*0.95, '화면 탭 = 다음 (변환 전 → 표준화 후)', true);
      E.big('StandardScaler — 특징을 같은 눈금으로', '열마다 (값 − 평균) / 표준편차 로 바꿔 평균 0, 표준편차 1 로 맞춥니다.'); }
  },

  // ══════════ 2. Pipeline — 전처리+모델을 한 객체로, 누수 방지 ══════════
  { id:'py12_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(340+this.s.step*80,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, P=PM();
      var sp=P.splitIdx(), Xa=P.cols(sp.tr,[0,1,2,3]), ya=P.labs(sp.tr), Xb=P.cols(sp.te,[0,1,2,3]), yb=P.labs(sp.te), Xall=P.IRIS4;
      var scTr=P.scalerFit(Xa), scAll=P.scalerFit(Xall);
      // 올바른 파이프라인 점수와, 스케일러를 전체 150송이로 fit 한 경우의 점수
      var m1=P.logregFit(P.scalerTf(scTr,Xa),ya,1), B1=P.scalerTf(scTr,Xb), ok1=0, ok2=0;
      B1.forEach(function(x,i){ if(P.logregPredict(m1,x)===yb[i]) ok1++; });
      var A2=P.scalerTf(scAll,Xa), B2=P.scalerTf(scAll,Xb), m2=P.logregFit(A2,ya,1);
      B2.forEach(function(x,i){ if(P.logregPredict(m2,x)===yb[i]) ok2++; });
      var code=[
        {t:'from sklearn.datasets import load_iris', dim:true},
        {t:'from sklearn.model_selection import train_test_split', dim:true},
        {t:'from sklearn.pipeline import make_pipeline', hl:'make_pipeline'},
        {t:'from sklearn.preprocessing import StandardScaler', dim:true},
        {t:'from sklearn.linear_model import LogisticRegression', dim:true},
        {t:'X, y = load_iris(return_X_y=True)', dim:true},
        {t:'X_train, X_test, y_train, y_test = \\', dim:true},
        {t:'  train_test_split(X, y, test_size=0.2, random_state=42)', dim:true},
        {t:'pipe = make_pipeline(StandardScaler(),', hl:'make_pipeline'},
        {t:'                     LogisticRegression())', hl:'LogisticRegression'},
        {t:'pipe.fit(X_train, y_train)   # 둘이 한 몸', hl:'.fit'},
        {t:'pipe.score(X_test, y_test)   # = '+(ok1/30).toFixed(3), hl:'.score'}
      ];
      var act=[10,11,10][s.step];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.54, code, 'pipeline.py', act);

      var bx=W*0.60, by=H*0.22, bw=W*0.35;
      function stage(x,y,w,h,col,t,sub){
        ctx.fillStyle='rgba(255,255,255,0.05)'; ctx.strokeStyle=col; ctx.lineWidth=1.8; roundRect(ctx,x,y,w,h,9); ctx.fill(); ctx.stroke();
        ctx.fillStyle=col; ctx.font='600 12.5px sans-serif'; ctx.textAlign='center'; ctx.fillText(t, x+w/2, y+h*0.42);
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.fillText(sub, x+w/2, y+h*0.80); }
      function arrow(x0,y0,x1,y1,col){ ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
        var an=Math.atan2(y1-y0,x1-x0); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x1-8*Math.cos(an-0.4),y1-8*Math.sin(an-0.4)); ctx.lineTo(x1-8*Math.cos(an+0.4),y1-8*Math.sin(an+0.4)); ctx.closePath(); ctx.fillStyle=col; ctx.fill(); }
      ctx.strokeStyle='rgba(255,211,67,0.45)'; ctx.lineWidth=1.4; ctx.setLineDash([6,4]);
      var sw=bw*0.30, sh=H*0.12, gap=(bw-sw*3)/2;
      roundRect(ctx, bx-6, by-8, bw+12, sh+16, 12); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=PYL; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('pipe (한 객체)', bx-4, by-16);
      stage(bx, by, sw, sh, GLD, 'Scaler', '평균·표준편차');
      stage(bx+sw+gap, by, sw, sh, PYB, 'LogReg', 'fit / predict');
      stage(bx+2*(sw+gap), by, sw, sh, GRN, '예측', '종 번호');
      arrow(bx+sw+2, by+sh/2, bx+sw+gap-2, by+sh/2, DIM);
      arrow(bx+2*sw+gap+2, by+sh/2, bx+2*(sw+gap)-2, by+sh/2, DIM);

      var ty=by+sh+34;
      ctx.textAlign='left';
      if(s.step===0){
        ctx.fillStyle='#e7ecda'; ctx.font='600 13px sans-serif'; ctx.fillText('pipe.fit(X_train, y_train) 한 줄이', bx-W*0.03, ty);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('1) 스케일러가 훈련 120송이의 평균·표준편차를 배우고 변환', bx-W*0.03, ty+22);
        ctx.fillText('2) 변환된 훈련 꽃으로 로지스틱을 fit', bx-W*0.03, ty+42);
        ctx.fillText('까지 순서대로 처리합니다.', bx-W*0.03, ty+62);
      } else if(s.step===1){
        ctx.fillStyle='#e7ecda'; ctx.font='600 13px sans-serif'; ctx.fillText('pipe.score(X_test, y_test) 도 한 줄', bx-W*0.03, ty);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('시험 꽃은 훈련셋의 평균·표준편차로 변환(transform)만 되고', bx-W*0.03, ty+22);
        ctx.fillText('그대로 모델에 들어가 예측됩니다.', bx-W*0.03, ty+42);
        ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.fillText('시험 정확도 '+ok1+'/30 = '+(ok1/30).toFixed(3), bx-W*0.03, ty+68);
      } else {
        ctx.fillStyle=RED; ctx.font='600 13px sans-serif'; ctx.fillText('★ 누수: fit 이 시험 꽃을 미리 보는 일', bx-W*0.03, ty);
        ctx.fillStyle='#e7ecda'; ctx.font='12px ui-monospace,Menlo,monospace';
        ctx.fillText('꽃잎 길이 평균  훈련 120만 '+scTr.m[2].toFixed(3), bx-W*0.03, ty+22);
        ctx.fillText('               전체 150  '+scAll.m[2].toFixed(3), bx-W*0.03, ty+40);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif';
        ctx.fillText('스케일러를 전체 X 에 fit 하면 시험 꽃의 정보가 평균에 섞입니다.', bx-W*0.03, ty+62);
        ctx.fillText('이 자료에서 점수는 '+ok2+'/30 → '+(ok1===ok2?'차이 없음(시험 30송이가 작음).':'올바른 파이프라인보다 달라졌습니다.'), bx-W*0.03, ty+80);
      }
      if(codeBot+24<H*0.93){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        ctx.fillText(s.step===2?'누수는 점수가 같아도 규칙 위반이고, 자료가 작거나 전처리가 강할수록 점수를 부풀립니다.':'pipe 를 쓰면 스케일러의 fit 이 언제나 훈련셋에서만 일어납니다.', W*0.04, codeBot+24); }

      E.tapHint(W/2, H*0.95, '화면 탭 = 다음 (fit → score → 누수가 생기는 곳)', true);
      E.big('Pipeline — 전처리와 모델을 한 몸으로', '전처리와 모델을 하나의 객체로 묶으면 fit 과 score 가 한 줄씩이 됩니다.'); }
  },

  // ══════════ 3. cross_val_score — 층화 k-겹 교차검증 ══════════
  { id:'py12_03',
    enter:function(E){ var self=this; this.s={ki:2};
      E.controls('<div class="ctrl"><label>폴드 수 cv</label><input type="range" id="kf" min="0" max="'+(KS.length-1)+'" step="1" value="2"><output id="kfo">5</output></div>');
      E.bind('#kf','input',function(e){ self.s.ki=+e.target.value; var k=KS[self.s.ki]; document.getElementById('kfo').textContent=(k===150?'LeaveOneOut (150)':k); E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, k=KS[s.ki], loo=(k===150);
      var R=cvScores(k), sc=R.scores, avg=mean(sc), sd=std(sc), i, f;
      var scTxt=sc.map(function(v){ return +v.toFixed(3); }).join(' ');
      var code=[
        {t:'from sklearn.datasets import load_iris', dim:true},
        {t:'from sklearn.model_selection import (', dim:true},
        {t:'    cross_val_score, LeaveOneOut)', hl:'cross_val_score'},
        {t:'from sklearn.pipeline import make_pipeline', dim:true},
        {t:'from sklearn.preprocessing import StandardScaler', dim:true},
        {t:'from sklearn.linear_model import LogisticRegression', dim:true},
        {t:'X, y = load_iris(return_X_y=True)', dim:true},
        {t:'pipe = make_pipeline(StandardScaler(),', hl:'make_pipeline'},
        {t:'                     LogisticRegression())', dim:true},
        {t:'scores = cross_val_score(pipe, X, y,', hl:'cross_val_score'},
        {t:'                         cv='+(loo?'LeaveOneOut()':k)+')', hl:'cv'},
        {t:'print(scores.mean().round(3), scores.std().round(3))', hl:'.mean'},
        {t:'# '+avg.toFixed(3)+' '+sd.toFixed(3), dim:true}
      ];
      var act=[9,11][Math.floor(E.frame/70)%2];
      var codeBot=codePanel(E, W*0.03, H*0.07, W*0.53, code, 'cross_val.py', act);

      var rx=W*0.60, rw=W*0.36;
      ctx.textAlign='left'; ctx.fillStyle=PYL; ctx.font='700 17px sans-serif';
      ctx.fillText('평균 '+avg.toFixed(3)+'  ± '+sd.toFixed(3), rx, H*0.12);
      ctx.fillStyle=DIM; ctx.font='11.5px sans-serif';
      ctx.fillText((loo?'150':k)+'개 점수의 평균과 표준편차(np.std, 모집단 기준)', rx, H*0.12+17);
      // 폴드 구성(k≤10): 행마다 검증 폴드=금색
      var ty=H*0.22, ry=ty;
      if(k<=10){ var rowH=Math.min(11, H*0.30/k), gapR=rowH+3;
        ctx.fillStyle='#e7ecda'; ctx.font='600 11.5px sans-serif'; ctx.fillText('줄마다 금색 폴드가 검증, 나머지가 훈련', rx, ty);
        for(f=0;f<k;f++){ var yy=ty+8+f*gapR;
          for(var b=0;b<k;b++){ ctx.fillStyle=(b===f)?GLD:'rgba(108,182,232,0.45)'; ctx.fillRect(rx+b*(rw*0.62)/k, yy, (rw*0.62)/k-2, rowH); }
          ctx.fillStyle=GLD; ctx.font='11px ui-monospace,Menlo,monospace'; ctx.fillText(sc[f].toFixed(3), rx+rw*0.66, yy+rowH-1); }
        ry=ty+8+k*gapR+14;
      } else { ctx.fillStyle='#e7ecda'; ctx.font='600 11.5px sans-serif';
        ctx.fillText(loo?'꽃 한 송이씩 검증에 쓰고 나머지 149송이로 학습':'폴드 '+k+'개 — 폴드마다 꽃 '+Math.round(150/k)+'송이가 검증', rx, ty); ry=ty+18; }
      // 폴드별 점수 막대
      var ch=Math.max(40, H*0.94-ry-18), cx0=rx, cw=rw;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(cx0,ry+ch); ctx.lineTo(cx0+cw,ry+ch); ctx.moveTo(cx0,ry); ctx.lineTo(cx0,ry+ch); ctx.stroke();
      var bwid=cw/sc.length;
      for(f=0;f<sc.length;f++){ var v=sc[f], h=ch*v;
        ctx.fillStyle=(v>=1)?'rgba(126,224,176,0.75)':(v>=0.9?'rgba(255,211,67,0.7)':'rgba(240,136,138,0.8)');
        ctx.fillRect(cx0+f*bwid+0.5, ry+ch-h, Math.max(1,bwid-1), h); }
      ctx.strokeStyle=PNK; ctx.lineWidth=1.4; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(cx0,ry+ch*(1-avg)); ctx.lineTo(cx0+cw,ry+ch*(1-avg)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='left'; ctx.fillText('폴드별 점수(막대 높이 = 정확도, 분홍 점선 = 평균)', cx0, ry+ch+14);
      if(codeBot+24<H*0.93){ ctx.fillStyle=DIM; ctx.font='12px sans-serif';
        ctx.fillText(k<=10?('폴드 '+k+'개 → 폴드 점수 '+sc.length+'개: '+(sc.length<=6?scTxt:'위 막대')):'폴드 수를 늘릴수록 학습 횟수도 늘어납니다.', W*0.04, codeBot+24);
        ctx.fillText('분류에서 cv=정수 는 종 비율을 지키는 StratifiedKFold 입니다.', W*0.04, codeBot+44); }

      E.tapHint(W/2, H*0.96, '슬라이더로 cv 를 바꾸면 폴드·점수·평균·표준편차가 다시 계산됩니다', true);
      E.big('cross_val_score — 한 번 분할의 운을 제거', 'k조각으로 나눠 돌아가며 한 조각씩 검증에 쓰고 점수 k개의 평균과 표준편차를 봅니다.'); }
  },

  // ══════════ 4. GridSearchCV — 스케일러 × C 격자 ══════════
  { id:'py12_04',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, G=gridState(), best=G.best;
      var code=[
        {t:'# 앞 절의 import 와 X_train, y_train 을 이어서 씁니다', dim:true},
        {t:'from sklearn.model_selection import GridSearchCV', hl:'GridSearchCV'},
        {t:'from sklearn.pipeline import Pipeline', dim:true},
        {t:'pipe = Pipeline([("scaler", StandardScaler()),', hl:'Pipeline'},
        {t:'    ("clf", LogisticRegression(max_iter=1000))])', dim:true},
        {t:'grid = {"clf__C": [0.01, 0.1, 1, 10, 100],', hl:'clf__C'},
        {t:'        "scaler": [StandardScaler(), "passthrough"]}', hl:'scaler'},
        {t:'gs = GridSearchCV(pipe, grid, cv=5)', hl:'GridSearchCV'},
        {t:'gs.fit(X_train, y_train)', hl:'.fit'},
        {t:'gs.best_params_   # C='+best.C+', '+(best.scaled?'StandardScaler':'passthrough'), hl:'best_params_'},
        {t:'gs.best_score_    # = '+best.mean.toFixed(3), hl:'best_score_'}
      ];
      var act=[7,8,9,10][Math.floor(E.frame/60)%4];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.52, code, 'gridsearch.py', act);

      var gx=W*0.66, gy=H*0.26, cw=W*0.060, ch=H*0.12;
      ctx.fillStyle='#e7ecda'; ctx.font='600 12.5px sans-serif'; ctx.textAlign='left';
      ctx.fillText('교차검증 평균 점수 — 10가지 조합 × 5폴드', W*0.58, H*0.12);
      for(var c=0;c<G.Cs.length;c++){ ctx.fillStyle=PYL; ctx.font='12px ui-monospace,Menlo,monospace'; ctx.textAlign='center'; ctx.fillText('C='+G.Cs[c], gx+c*cw+cw/2, gy-8); }
      var rl=['StandardScaler','passthrough'];
      for(var r=0;r<2;r++){ ctx.fillStyle=PYB; ctx.font='11.5px ui-monospace,Menlo,monospace'; ctx.textAlign='right'; ctx.fillText(rl[r], gx-6, gy+r*ch+ch*0.58); }
      var lo=1, hi=0; G.cells.forEach(function(q){ if(q.mean<lo) lo=q.mean; if(q.mean>hi) hi=q.mean; });
      G.cells.forEach(function(q){
        var cc=G.Cs.indexOf(q.C), rr=q.scaled?0:1, t=(q.mean-lo)/(hi-lo||1);
        var red=Math.round(240-140*t), gr=Math.round(110+114*t), bl=Math.round(110-30*t);
        var x=gx+cc*cw, y=gy+rr*ch, isBest=(q===best);
        ctx.fillStyle='rgba('+red+','+gr+','+bl+','+(0.30+0.55*t)+')'; ctx.fillRect(x,y,cw-2,ch-2);
        ctx.strokeStyle=isBest?GRN:'rgba(255,255,255,0.12)'; ctx.lineWidth=isBest?3:1; ctx.strokeRect(x,y,cw-2,ch-2);
        ctx.fillStyle=isBest?'#0c1a12':'#1a1208'; ctx.font=(isBest?'700 ':'600 ')+'12px ui-monospace,Menlo,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(q.mean.toFixed(3), x+(cw-2)/2, y+(ch-2)/2); ctx.textBaseline='alphabetic'; });
      var ly=gy+2*ch+26;
      ctx.textAlign='left'; ctx.fillStyle=GRN; ctx.font='600 13.5px sans-serif';
      ctx.fillText('best_params_ = C '+best.C+', '+(best.scaled?'StandardScaler':'passthrough')+'  (초록 테두리)', W*0.58, ly);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('C가 너무 작으면(규제 과다) 점수가 낮고, 커지면 오르다 평평해집니다.', W*0.58, ly+20);
      ctx.fillText('iris 네 열은 모두 cm 단위라 스케일러가 이득을 주지 못합니다.', W*0.58, ly+38);
      if(codeBot+24<H*0.93){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('시험셋은 한 번도 쓰지 않고, 훈련 120송이 안의 5폴드 점수만으로 고릅니다.', W*0.04, codeBot+24); }

      E.tapHint(W/2, H*0.95, '초록 테두리가 격자에서 가장 높은 교차검증 점수', true);
      E.big('GridSearchCV — 모든 조합을 시도해 최적을 찾기', '격자의 모든 조합을 교차검증으로 평가해 가장 높은 조합을 best_params_ 로 돌려줍니다.'); }
  },

  // ══════════ 5. 전체 파이프라인 정리 ══════════
  { id:'py12_05',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, G=gridState(), b2=G.best2;
      var code=[
        {t:'# 12.1~12.4 의 import 와 X, y 를 이어서 씁니다', dim:true},
        {t:'X_tr, X_te, y_tr, y_te = train_test_split(', hl:'train_test_split'},
        {t:'    X, y, test_size=0.2, random_state=42)', hl:'random_state'},
        {t:'pipe = Pipeline([("scaler", StandardScaler()),', hl:'Pipeline'},
        {t:'    ("clf", LogisticRegression(max_iter=1000))])', dim:true},
        {t:'grid = {"clf__C": [0.01, 0.1, 1, 10, 100]}', hl:'clf__C'},
        {t:'gs = GridSearchCV(pipe, grid, cv=5)', hl:'GridSearchCV'},
        {t:'gs.fit(X_tr, y_tr)       # 훈련셋만으로 튜닝', hl:'.fit'},
        {t:'gs.best_params_          # {"clf__C": '+b2.C+'}', hl:'best_params_'},
        {t:'gs.score(X_te, y_te)     # 시험: 딱 한 번', hl:'.score'},
        {t:'#  = '+G.test2.toFixed(3), dim:true}
      ];
      var act=[2,7,8,9][Math.floor(E.frame/65)%4];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.52, code, 'full_pipeline.py', act);

      var steps=[
        {t:'전체 데이터', d:'iris 150송이', c:PYB},
        {t:'train_test_split', d:'훈련 '+G.nTr+' · 시험 '+G.nTe+'(봉인)', c:GLD},
        {t:'Pipeline', d:'스케일러 + 로지스틱', c:PYL},
        {t:'GridSearchCV (cv=5)', d:'C 5가지 → 최고 '+b2.mean.toFixed(3), c:GRN},
        {t:'최적 모델', d:'C = '+b2.C+' 로 훈련셋 전체 재학습', c:BLU},
        {t:'시험셋 평가', d:'딱 한 번 → '+G.test2.toFixed(3), c:PNK}
      ];
      var fx=W*0.62, fy=H*0.08, fw=W*0.34, fh=H*0.105, gap=H*0.034;
      function arrowV(x,y0,y1,col){ ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x,y1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x,y1); ctx.lineTo(x-5,y1-7); ctx.lineTo(x+5,y1-7); ctx.closePath(); ctx.fillStyle=col; ctx.fill(); }
      for(var i=0;i<steps.length;i++){ var y=fy+i*(fh+gap), st=steps[i];
        ctx.fillStyle='rgba(255,255,255,0.05)'; ctx.strokeStyle=st.c; ctx.lineWidth=1.6; roundRect(ctx,fx,y,fw,fh,8); ctx.fill(); ctx.stroke();
        ctx.fillStyle=st.c; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText(st.t, fx+12, y+fh*0.42);
        ctx.fillStyle='#cfe6d8'; ctx.font='12px sans-serif'; ctx.fillText(st.d, fx+12, y+fh*0.80);
        if(i<steps.length-1) arrowV(fx+fw/2, y+fh+1, y+fh+gap-1, DIM); }

      var px=W*0.04, py=codeBot+26;
      if(py<H*0.80){
        ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
        ctx.fillText('누수 없는 파이프라인의 두 원칙', px, py);
        ctx.fillStyle='#e7ecda'; ctx.font='12.5px sans-serif';
        ctx.fillText('1) 시험셋은 처음 분할 때 봉인 — 튜닝·전처리에 쓰지 않는다.', px, py+22);
        ctx.fillText('2) 전처리는 Pipeline 안에서 — 폴드마다 훈련 부분으로만 fit.', px, py+42);
        ctx.fillStyle=PYL; ctx.font='12px ui-monospace,Menlo,monospace';
        ctx.fillText('random_state 를 고정하면 누구나 같은 결과를 얻습니다.', px, py+66); }

      E.tapHint(W/2, H*0.95, '분할 → 파이프라인 → 교차검증 → 최적 모델 → 시험, 한 화면', true);
      E.big('전체 파이프라인 — 한 줄기로 잇기', '시험셋을 봉인하고, 전처리를 Pipeline 에 넣고, 훈련셋 안에서 교차검증으로 튜닝한 뒤 시험셋으로 한 번만 평가합니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
