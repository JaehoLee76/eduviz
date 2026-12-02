/* 파이썬 제10장 — scikit-learn 회귀: 워크플로(fit/predict/score) · 선형회귀 학습 · R²·MSE 평가 · 다중특징·과적합 · 실전 예측
   동작(behavior)만. 텍스트=content/py10.json. 엔진 js/engine.js 공유. 색: Python=골드(#ffd343).
   골든룰: 화면의 모든 계수 w·b, R², MSE, 예측값은 JS에서 실제 최소제곱/실측으로 계산(베껴 박지 않음).
   왼쪽=Colab서 바로 도는 진짜 sklearn 코드, 오른쪽=그 코드의 실제 결과 시각화. "fit→predict→score 3박자". */
(function(){
  var PYL='#ffd343', PYB='#6cb6e8', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  // 등폭 코드 패널: lines=[{t:'코드', hl:'tok'}|문자열]. hl 토큰만 골드 강조. dim:true=흐림. actLine=현재 실행 줄(줄커서).
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, lh=20, pad=13, top=y, n=lines.length, ht=n*lh+pad*2+(title?26:0);
    ctx.fillStyle='rgba(255,255,255,0.035)'; ctx.strokeStyle='rgba(255,211,67,0.30)'; ctx.lineWidth=1;
    roundRect(ctx,x,top,w,ht,10); ctx.fill(); ctx.stroke();
    var cy=top+pad+(title?26:0);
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
        ctx.fillStyle=(typeof L==='object'&&L.dim?DIM:'#e7ecda'); ctx.fillText(t, x+pad, ty);
      }
    }
    return top+ht;
  }
  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function plotAxes(E,ox,oy,pw,pv){ var ctx=E.ctx; ctx.strokeStyle='rgba(255,211,67,0.22)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+pw,oy); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy-pv); ctx.stroke(); }

  // ── 결정적 데이터셋 (난수 금지: sin 해시) — sklearn make_regression 한 특징을 모사 ──
  function noise(i){ return ((Math.sin(i*12.9898)*43758.5453)%1+1)%1 - 0.5; }
  // 진짜 관계 y = 3.2·x + 1.5 + 잡음. x∈[0,1] (정규화 가정). 결정적 16점.
  var DATA = (function(){ var a=[], N=16; for(var i=0;i<N;i++){ var x=0.04+i/(N-1)*0.92; var y=3.2*x+1.5+noise(i*5+1)*0.9; a.push([x,y]); } return a; })();

  // 단순 최소제곱(1특징): ŷ = w·x + b. 닫힌식 정규방정식.
  function fitLine(pts){ var n=pts.length, sx=0,sy=0,sxx=0,sxy=0,i;
    for(i=0;i<n;i++){ sx+=pts[i][0]; sy+=pts[i][1]; sxx+=pts[i][0]*pts[i][0]; sxy+=pts[i][0]*pts[i][1]; }
    var w=(n*sxy-sx*sy)/(n*sxx-sx*sx), b=(sy-w*sx)/n; return {w:w,b:b}; }
  // R² = 1 − SS_res/SS_tot,  MSE = mean(잔차²)
  function evalLine(pts,w,b){ var n=pts.length, ybar=0,i; for(i=0;i<n;i++) ybar+=pts[i][1]; ybar/=n;
    var ssr=0, sst=0; for(i=0;i<n;i++){ var yh=w*pts[i][0]+b, e=pts[i][1]-yh; ssr+=e*e; var d=pts[i][1]-ybar; sst+=d*d; }
    return {mse:ssr/n, r2:1-ssr/sst, ssr:ssr, sst:sst, ybar:ybar}; }

  // 다항회귀(과적합 장면): 정규방정식 + 가우스 소거. x를 [-1,1]로 스케일.
  function gsolve(A,bb){ var n=bb.length,i,j,k; A=A.map(function(r){return r.slice();}); bb=bb.slice();
    for(i=0;i<n;i++){ var p=i; for(k=i+1;k<n;k++) if(Math.abs(A[k][i])>Math.abs(A[p][i])) p=k;
      var t=A[i];A[i]=A[p];A[p]=t; var tb=bb[i];bb[i]=bb[p];bb[p]=tb;
      var piv=A[i][i]||1e-9; for(k=i+1;k<n;k++){ var f=A[k][i]/piv; for(j=i;j<n;j++) A[k][j]-=f*A[i][j]; bb[k]-=f*bb[i]; } }
    var x=new Array(n); for(i=n-1;i>=0;i--){ var s=bb[i]; for(j=i+1;j<n;j++) s-=A[i][j]*x[j]; x[i]=s/(A[i][i]||1e-9); } return x; }
  // 최소제곱을 정규방정식(AᵀA)이 아니라 하우스홀더 QR 로 풂 — 차수 8 처럼 조건이 나쁠 때 AᵀA 는 정밀도를 잃음. x 는 [-1,1] 로 스케일.
  function polyfit(pts,deg){ var n=pts.length, m=deg+1, A=[], y=[], i, j, k;
    for(i=0;i<n;i++){ var xs=2*pts[i][0]-1, row=[], v=1; for(j=0;j<m;j++){ row.push(v); v*=xs; } A.push(row); y.push(pts[i][1]); }
    for(k=0;k<m;k++){ var nrm=0; for(i=k;i<n;i++) nrm+=A[i][k]*A[i][k]; nrm=Math.sqrt(nrm); if(nrm<1e-14) continue;
      var alpha=A[k][k]>0?-nrm:nrm, vv=[]; for(i=k;i<n;i++) vv.push(A[i][k]); vv[0]-=alpha;
      var vn=0; for(i=0;i<vv.length;i++) vn+=vv[i]*vv[i]; if(vn<1e-30) continue;
      for(j=k;j<m;j++){ var d=0; for(i=k;i<n;i++) d+=vv[i-k]*A[i][j]; d=2*d/vn; for(i=k;i<n;i++) A[i][j]-=d*vv[i-k]; }
      var dy=0; for(i=k;i<n;i++) dy+=vv[i-k]*y[i]; dy=2*dy/vn; for(i=k;i<n;i++) y[i]-=dy*vv[i-k]; }
    var co=new Array(m).fill(0); for(i=m-1;i>=0;i--){ var sm=y[i]; for(j=i+1;j<m;j++) sm-=A[i][j]*co[j]; co[i]=sm/(A[i][i]||1e-14); } return co; }
  function polyval(co,x){ var xs=2*x-1, v=0, j; for(j=co.length-1;j>=0;j--) v=v*xs+co[j]; return v; }
  function pmse(pts,co){ var s=0,i; for(i=0;i<pts.length;i++){ var e=polyval(co,pts[i][0])-pts[i][1]; s+=e*e; } return s/pts.length; }
  // 과적합용 곡선 데이터 + 훈련/검증 분할
  function gfn(x){ return 1.0 + 0.7*Math.sin(2.6*x+0.3); }
  var TR=[], TE=[];
  (function(){ var N=18; for(var i=0;i<N;i++){ var x=0.04+i/(N-1)*0.92, y=gfn(x)+noise(i*7+3)*0.16; (i%2?TE:TR).push([x,y]); } })();

  var scenes = [

  // ══════════ 1. sklearn 워크플로 — 5단계 (load→X,y→model→fit→score) ══════════
  { id:'py10_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%6; E.blip(340+this.s.step*50,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 당뇨 데이터에 실제로 돌린 값(고정 상수): python3.11 · scikit-learn 1.8.0 · random_state=0
      //  load_diabetes → X(442,10), y(442,) / 분할 훈련 331·검증 111 / LinearRegression coef_ 길이 10 / score(R²)=0.359
      var DIAB={n:442, p:10, ntr:331, nte:111, r2:0.359};
      var code=[
        {t:'from sklearn.datasets import load_diabetes', hl:'sklearn.datasets'},
        {t:'from sklearn.linear_model import LinearRegression', hl:'LinearRegression'},
        {t:'from sklearn.model_selection import train_test_split', hl:'train_test_split'},
        {t:'', dim:true},
        {t:'X, y = load_diabetes(return_X_y=True)   # 1.데이터', hl:'load_diabetes'},
        {t:'Xtr, Xte, ytr, yte = train_test_split(    # 2.분할', hl:'train_test_split'},
        {t:'    X, y, random_state=0)', dim:true},
        {t:'model = LinearRegression()              # 3.모델', hl:'LinearRegression'},
        {t:'model.fit(Xtr, ytr)                     # 4.학습', hl:'fit'},
        {t:'pred  = model.predict(Xte)              # 5.예측', hl:'predict'},
        {t:'score = model.score(Xte, yte)           # R² 평가', hl:'score'}
      ];
      // 줄커서: step 0~5 = 로드(4)·분할(5)·모델(7)·학습(8)·예측(9)·평가(10)
      var act=[4,5,7,8,9,10][s.step];
      // 단계 s.step 에 해당하는 카드(①~⑤). 예측·평가 카드는 step 4·5 둘 다.
      var cardOf=[0,1,2,3,4,4][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.10, W*0.50, code, 'sklearn_workflow.py', act);

      // 우측: 5단계 파이프라인 카드 (현재 step 강조) — 당뇨 데이터로 나온 값을 함께 표시
      var steps=[
        {t:'① 데이터 로드', d:'X ('+DIAB.n+', '+DIAB.p+') · y ('+DIAB.n+',)', c:PYB},
        {t:'② 훈련/검증 분할', d:'훈련 '+DIAB.ntr+'개 · 검증 '+DIAB.nte+'개', c:BLU},
        {t:'③ 모델 만들기', d:'model = LinearRegression()', c:GLD},
        {t:'④ 학습 (fit)', d:'coef_ 길이 '+DIAB.p+' (특징 '+DIAB.p+'개)', c:PNK},
        {t:'⑤ 예측·평가', d:(s.step>=5?'score = R² '+DIAB.r2.toFixed(3):'predict(Xte) → 111개 예측'), c:GRN}
      ];
      var bx=W*0.58, bw=W*0.38, bh=46, gap=12, by=H*0.14;
      for(var i=0;i<steps.length;i++){ var y=by+i*(bh+gap), it=steps[i], on=(i<=cardOf), cur=(i===cardOf);
        ctx.globalAlpha=on?1:0.32;
        ctx.fillStyle=cur?'rgba(255,255,255,0.08)':'rgba(255,255,255,0.04)'; ctx.strokeStyle=it.c; ctx.lineWidth=cur?2.4:1.3;
        roundRect(ctx,bx,y,bw,bh,8); ctx.fill(); ctx.stroke();
        ctx.fillStyle=it.c; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText(it.t, bx+12, y+19);
        ctx.fillStyle='#e7ecda'; ctx.font='13.5px ui-monospace,Menlo,monospace'; ctx.fillText(on?it.d:'', bx+12, y+36);
        ctx.globalAlpha=1;
        // 단계 사이 화살표
        if(i<steps.length-1){ ctx.fillStyle=on?it.c:DIM; ctx.globalAlpha=(i<cardOf)?1:0.3; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('▼', bx+bw/2, y+bh+9); ctx.globalAlpha=1; }
      }
      // 하단: fit/predict/score 3박자 강조
      var ty=Math.max(H*0.90,codeBot+22);
      ctx.textAlign='left'; ctx.fillStyle=GRN; ctx.font='600 15px sans-serif';
      ctx.fillText('어떤 모델이든 똑같은 3박자: fit → predict → score', W*0.06, ty);
      ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
      ctx.fillText('이 장 뒤의 장면(2~5)은 특징 하나짜리 단순 데이터로 같은 틀을 보여 줍니다.', W*0.06, ty+20);

      E.tapHint(W/2, H*0.96, '화면 탭 = 다음 단계 (load → split → model → fit → predict → score)', true);
      E.big('scikit-learn 워크플로 — fit·predict·score 3박자', 'sklearn으로 머신러닝을 하는 흐름은 언제나 똑같습니다. 데이터를 불러 X(특징)와 y(라벨)로 나누고, 시험용을 따로 숨겨 두고(train_test_split), 모델을 하나 만들어 fit으로 학습시킨 뒤, predict로 예측하고 score로 채점합니다. 왼쪽은 당뇨 데이터셋을 쓰는 sklearn 코드예요 — 모델만 바꾸면 어떤 알고리즘이든 같은 세 줄로 씁니다.'); }
  },

  // ══════════ 2. 선형회귀 학습 — 최소제곱으로 직선 적합 + 잔차 ══════════
  { id:'py10_02',
    enter:function(E){ var self=this; this.s={t:150};
      E.controls('<div class="ctrl"><label>경사하강 반복 횟수 T</label><input type="range" id="ft" min="0" max="150" step="5" value="150"><output id="fto">150</output></div>');
      E.bind('#ft','input',function(e){ self.s.t=+e.target.value; document.getElementById('fto').textContent=e.target.value; E.blip(340+self.s.t*0.8,0.05); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // sklearn LinearRegression 의 닫힌 해(최소제곱, 한 번에 계산) — fit() 이 하는 일
      var fit=fitLine(DATA), W_=fit.w, B_=fit.b;
      // 직접 쓴 경사하강법: w=b=0 에서 출발해 T 번 반복 (학습률 0.5). sklearn 의 fit 은 이런 반복을 하지 않지만, 같은 답으로 다가갑니다.
      var w=0, b=0, n=DATA.length, t, i;
      for(t=0;t<s.t;t++){ var gw=0, gb=0; for(i=0;i<n;i++){ var er=w*DATA[i][0]+b-DATA[i][1]; gw+=er*DATA[i][0]; gb+=er; } w-=0.5*2*gw/n; b-=0.5*2*gb/n; }

      var code=[
        {t:'import numpy as np', hl:'numpy'},
        {t:'from sklearn.linear_model import LinearRegression', hl:'LinearRegression'},
        {t:'x = np.linspace(0.04, 0.96, 16)', hl:'np.linspace'},
        {t:'noise = lambda i: np.sin(i*12.9898)*43758.5453 % 1 - .5', hl:'noise'},
        {t:'y = 3.2*x + 1.5 + 0.9*noise(np.arange(16)*5 + 1)', hl:'y'},
        {t:'# ① sklearn: 최소제곱을 한 번에 풂', dim:true},
        {t:'m = LinearRegression().fit(x.reshape(-1, 1), y)', hl:'fit'},
        {t:'m.coef_, m.intercept_   # ['+W_.toFixed(3)+'] '+B_.toFixed(3), hl:'coef_'},
        {t:'# ② 직접 쓴 경사하강 (T 번 반복)', dim:true},
        {t:'w = b = 0.0', hl:'w'},
        {t:'for _ in range('+s.t+'):', hl:'for'},
        {t:'    err = w*x + b - y', hl:'err'},
        {t:'    w -= 0.5*2*np.mean(err*x); b -= 0.5*2*np.mean(err)', hl:'w -='},
        {t:'# → w = '+w.toFixed(3)+', b = '+b.toFixed(3), dim:true}
      ];
      var codeBot=codePanel(E, W*0.03, H*0.06, W*0.55, code, 'linear_fit.py');

      // 우측 산점도 + 직선 + 잔차
      var ox=W*0.63, oy=H*0.66, pw=W*0.32, pv=H*0.48;
      function SX(x){ return ox+x*pw; } function SY(yy){ return oy-(yy/5.2)*pv; }
      plotAxes(E,ox,oy,pw,pv);
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('y', ox+4, oy-pv-4); ctx.textAlign='right'; ctx.fillText('x →', ox+pw, oy+16);
      // 잔차(현재 직선 기준 실측)
      for(i=0;i<DATA.length;i++){ var yh=w*DATA[i][0]+b;
        ctx.strokeStyle='rgba(244,160,192,0.55)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(SX(DATA[i][0]),SY(DATA[i][1])); ctx.lineTo(SX(DATA[i][0]),SY(yh)); ctx.stroke();
        ctx.fillStyle=PYB; ctx.beginPath(); ctx.arc(SX(DATA[i][0]),SY(DATA[i][1]),4.5,0,7); ctx.fill(); }
      // 현재 직선(경사하강 T 번째) + 닫힌 해(점선)
      ctx.strokeStyle='rgba(126,224,176,0.7)'; ctx.lineWidth=1.6; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(SX(0),SY(B_)); ctx.lineTo(SX(1),SY(W_+B_)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=GLD; ctx.lineWidth=2.8; ctx.beginPath(); ctx.moveTo(SX(0),SY(b)); ctx.lineTo(SX(1),SY(w+b)); ctx.stroke();
      // 현재 MSE(실측) = 잔차 제곱의 평균, 닫힌 해의 MSE
      var m=0; for(i=0;i<DATA.length;i++){ var e=(w*DATA[i][0]+b)-DATA[i][1]; m+=e*e; } m/=DATA.length;
      var mmin=evalLine(DATA,W_,B_).mse;
      var done=(m<=mmin*1.01);

      // 패널 — 플롯 아래
      var px=ox-W*0.04, py=oy+34;
      ctx.textAlign='left'; ctx.fillStyle=GLD; ctx.font='600 14px ui-monospace,Menlo,monospace';
      ctx.fillText('w = '+w.toFixed(3)+'   b = '+b.toFixed(3), px, py);
      ctx.fillStyle=(done?GRN:DIM); ctx.font='600 13.5px sans-serif';
      ctx.fillText('MSE = '+m.toFixed(4)+(done?'  ≈ 최솟값 '+mmin.toFixed(4):''), px, py+22);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('노랑 = 경사하강 T번째 직선, 초록 점선 = sklearn 의 답.', px, py+42);
      ctx.fillText('MSE = 분홍 잔차를 제곱해 평균낸 값(평균제곱오차).', px, py+60);

      E.tapHint(W/2, H*0.95, '슬라이더로 반복 횟수 T를 늘려 보세요 — 직선이 sklearn의 답으로 다가갑니다', true);
      E.big('선형회귀 학습 — fit()이 하는 일', 'fit(X, y)을 호출하면 sklearn은 점들과 직선의 세로 거리(잔차, 분홍선)를 제곱해 모두 더한 값이 가장 작아지는 기울기 w와 절편 b를 최소제곱법으로 한 번에 계산합니다. 학습이 끝나면 그 두 숫자가 model.coef_와 model.intercept_에 들어 있습니다.'); }
  },

  // ══════════ 3. 평가 R²·MSE — 결정계수와 좋은 적합 판정 ══════════
  { id:'py10_03',
    enter:function(E){ var self=this; this.s={spread:1};
      E.controls('<div class="ctrl"><label>데이터 흩어짐 (잡음 크기)</label><input type="range" id="sp" min="0" max="3" step="0.05" value="1"><output id="spo">1.00</output></div>');
      E.bind('#sp','input',function(e){ self.s.spread=+e.target.value; document.getElementById('spo').textContent=(+e.target.value).toFixed(2); E.blip(340,0.05); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 흩어짐을 키운 데이터(잡음 ×spread) — 결정적
      var pts=[]; for(var i=0;i<DATA.length;i++){ pts.push([DATA[i][0], 3.2*DATA[i][0]+1.5 + noise(i*5+1)*0.9*s.spread]); }
      var fit=fitLine(pts), ev=evalLine(pts, fit.w, fit.b);

      var code=[
        {t:'import numpy as np', hl:'numpy'},
        {t:'from sklearn.linear_model import LinearRegression', hl:'LinearRegression'},
        {t:'from sklearn.metrics import r2_score, mean_squared_error', hl:'sklearn.metrics'},
        {t:'s = '+s.spread.toFixed(2)+'   # 흩어짐(잡음 배수)', hl:'s'},
        {t:'x = np.linspace(0.04, 0.96, 16)', hl:'np.linspace'},
        {t:'noise = lambda i: np.sin(i*12.9898)*43758.5453 % 1 - .5', hl:'noise'},
        {t:'y = 3.2*x + 1.5 + s*0.9*noise(np.arange(16)*5 + 1)', hl:'noise'},
        {t:'X = x.reshape(-1, 1)', hl:'reshape'},
        {t:'model = LinearRegression().fit(X, y)', hl:'fit'},
        {t:'pred = model.predict(X)', hl:'predict'},
        {t:'r2  = r2_score(y, pred)        # ≈ '+ev.r2.toFixed(4), hl:'r2_score'},
        {t:'mse = mean_squared_error(y, pred)   # ≈ '+ev.mse.toFixed(4), hl:'mean_squared_error'},
        {t:'# R² = 1 − '+ev.ssr.toFixed(2)+' / '+ev.sst.toFixed(2)+' = '+ev.r2.toFixed(3)+'  (1−SS_res/SS_tot)', dim:true}
      ];
      var codeBot=codePanel(E, W*0.03, H*0.05, W*0.55, code, 'evaluate.py');

      // 우측 산점도: 평균선(SS_tot)·회귀선(SS_res) 둘 다
      var ox=W*0.64, oy=H*0.56, pw=W*0.31, pv=H*0.38;
      function SX(x){ return ox+x*pw; } function SY(yy){ return oy-(yy/6.2)*pv; }
      plotAxes(E,ox,oy,pw,pv);
      // 평균선(빨강 점선) — SS_tot 기준
      ctx.strokeStyle='rgba(240,136,138,0.55)'; ctx.lineWidth=1.6; ctx.setLineDash([5,4]);
      ctx.beginPath(); ctx.moveTo(SX(0),SY(ev.ybar)); ctx.lineTo(SX(1),SY(ev.ybar)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=RED; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('평균 ȳ (R²=0 기준)', SX(0.02), SY(ev.ybar)-4);
      // 회귀선
      ctx.strokeStyle=GLD; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(SX(0),SY(fit.b)); ctx.lineTo(SX(1),SY(fit.w+fit.b)); ctx.stroke();
      for(i=0;i<pts.length;i++){ ctx.fillStyle=PYB; ctx.beginPath(); ctx.arc(SX(pts[i][0]),SY(pts[i][1]),4.2,0,7); ctx.fill(); }

      // 게이지: R² — 플롯 아래
      var gx=W*0.60, gy=oy+14, gw=W*0.34, gh=16;
      ctx.fillStyle='rgba(255,255,255,0.06)'; roundRect(ctx,gx,gy,gw,gh,8); ctx.fill();
      var frac=Math.max(0,Math.min(1,ev.r2));
      var gcol = ev.r2>=0.85?GRN : ev.r2>=0.5?GLD : RED;
      ctx.fillStyle=gcol; roundRect(ctx,gx,gy,gw*frac,gh,8); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1; roundRect(ctx,gx,gy,gw,gh,8); ctx.stroke();

      // 수치 패널
      var px=gx, py=gy+gh+30;
      ctx.textAlign='left'; ctx.fillStyle=gcol; ctx.font='600 24px sans-serif';
      ctx.fillText('R² = '+ev.r2.toFixed(3), px, py);
      ctx.fillStyle='#e7ecda'; ctx.font='600 15px ui-monospace,Menlo,monospace';
      ctx.fillText('MSE = '+ev.mse.toFixed(4), px+W*0.19, py-3);
      var verdict = ev.r2>=0.85?'좋은 적합 — 변동의 대부분을 설명' : ev.r2>=0.5?'보통 — 어느 정도 설명' : (ev.r2>=0.1?'낮은 설명력 — 평균선보다는 낫지만 약함':'평균선과 거의 같음 — 설명력 거의 없음');
      ctx.fillStyle=gcol; ctx.font='600 14px sans-serif'; ctx.fillText(verdict, px, py+24);
      ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
      ctx.fillText('R²는 ‘모델이 y의 변동 중 몇 %를 설명하나’,', px, py+46);
      ctx.fillText('1에 가까울수록 좋습니다.', px, py+64);

      E.tapHint(W/2, H*0.95, '슬라이더로 흩어짐을 키워 보세요 — R²↓ MSE↑ (적합이 나빠짐)', true);
      E.big('평가 — R²와 MSE', 'fit만 하고 끝이 아닙니다. score(X,y)는 결정계수 R²를 돌려주는데, R² = 1 − (잔차제곱합)/(평균선 기준 제곱합)이에요. 1이면 완벽, 0이면 그냥 평균을 찍는 것과 같고, 음수면 평균보다도 못합니다. MSE는 오차의 평균 크기죠. 데이터가 흩어질수록 같은 모델이라도 R²가 내려가는 걸 직접 보세요.'); }
  },

  // ══════════ 4. 다중 특징·과적합 — 다항회귀 차수↑ 훈련↓검증↑ ══════════
  { id:'py10_04',
    enter:function(E){ var self=this; this.s={deg:3};
      E.controls('<div class="ctrl"><label>다항식 차수 (모델 복잡도)</label><input type="range" id="dg" min="1" max="8" step="1" value="3"><output id="dgo">3</output></div>');
      E.bind('#dg','input',function(e){ self.s.deg=+e.target.value; document.getElementById('dgo').textContent=e.target.value; E.blip(300+self.s.deg*40,0.06); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var co=polyfit(TR,s.deg);
      var etr=pmse(TR,co), ete=pmse(TE,co); // 실측 훈련/검증 MSE
      // 차수 1~8 의 검증오차를 모두 계산해 ‘검증오차가 가장 작은 차수’를 찾음 (훈련 점은 9개라 차수 8 이 한계: 계수 9개 = 점 9개)
      var bestDeg=1, bestErr=1e9;
      for(var dg=1; dg<=8; dg++){ var e2=pmse(TE,polyfit(TR,dg)); if(e2<bestErr){ bestErr=e2; bestDeg=dg; } }
      var over=(s.deg>bestDeg && ete>bestErr*2);

      var code=[
        {t:'from sklearn.preprocessing import PolynomialFeatures', hl:'PolynomialFeatures'},
        {t:'from sklearn.linear_model import LinearRegression', hl:'LinearRegression'},
        {t:'from sklearn.pipeline import make_pipeline', hl:'make_pipeline'},
        {t:'model = make_pipeline(', hl:'make_pipeline'},
        {t:'    PolynomialFeatures(degree='+s.deg+'),', hl:'degree='+s.deg},
        {t:'    LinearRegression())', hl:'LinearRegression'},
        {t:'model.fit(Xtr, ytr)   # 훈련 9점(짝수 번째)', hl:'fit'},
        {t:'# 훈련 MSE = '+etr.toFixed(4), dim:true},
        {t:'# 검증 MSE = '+ete.toFixed(4)+(over?'  ⚠ 과적합':''), dim:true}
      ];
      var codeBot=codePanel(E, W*0.04, H*0.12, W*0.50, code, 'overfit.py');

      // 우측: 적합 곡선 + 훈련/검증 점
      var ox=W*0.58, oy=H*0.70, pw=W*0.36, pv=H*0.46;
      function SX(x){ return ox+x*pw; } function SY(yy){ return oy-((yy)/2.2)*pv; }
      plotAxes(E,ox,oy,pw,pv);
      ctx.strokeStyle=GLD; ctx.lineWidth=2.4; ctx.beginPath();
      for(var x=0;x<=1.0001;x+=0.005){ var y=polyval(co,x), py=SY(y); if(py<H*0.14)py=H*0.14; if(py>oy+4)py=oy+4; if(x===0)ctx.moveTo(SX(x),py); else ctx.lineTo(SX(x),py); } ctx.stroke();
      var i; for(i=0;i<TR.length;i++){ ctx.fillStyle=PYB; ctx.beginPath(); ctx.arc(SX(TR[i][0]),SY(TR[i][1]),4.2,0,7); ctx.fill(); }
      for(i=0;i<TE.length;i++){ ctx.fillStyle=PNK; ctx.beginPath(); ctx.arc(SX(TE[i][0]),SY(TE[i][1]),4.2,0,7); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.4; ctx.stroke(); }
      ctx.fillStyle=PYB; ctx.font='13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('● 훈련', ox, oy-pv-4); ctx.fillStyle=PNK; ctx.fillText('◯ 검증(흰테)', ox+58, oy-pv-4);

      // 오차 막대(실측) — 플롯 아래 가로 막대
      var bmax=Math.max(0.4,Math.max(etr,ete)), bwid=W*0.20, by0=oy+26;
      function hbar(y,v,c,lab){ var wv=Math.max(2,v/bmax*bwid); ctx.fillStyle='#e7ecda'; ctx.font='12.5px sans-serif'; ctx.textAlign='left'; ctx.fillText(lab, ox, y+12);
        ctx.fillStyle=c; roundRect(ctx,ox+62,y,wv,16,4); ctx.fill();
        ctx.fillStyle=c; ctx.font='600 13px sans-serif'; ctx.fillText(v.toFixed(4), ox+62+wv+6, y+13); }
      hbar(by0, etr, PYB, '훈련오차'); hbar(by0+24, ete, PNK, '검증오차');
      var verdict = s.deg<bestDeg ? '과소적합 — 너무 단순(차수를 올리면 검증오차↓)' : (s.deg===bestDeg ? '검증오차 최소 — 가장 잘 일반화하는 차수' : (over ? '과적합 — 훈련은 줄었는데 검증이 최솟값의 2배 넘게' : '조금 복잡 — 검증오차가 최솟값 근처'));
      var vy=Math.max(H*0.84,codeBot+22);
      ctx.fillStyle = s.deg<bestDeg?GLD : (over?RED:GRN); ctx.font='600 15px sans-serif'; ctx.textAlign='left';
      ctx.fillText(verdict, W*0.06, vy);
      ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
      ctx.fillText('x 에서 x², x³… 을 새 특징으로 만들어 특징을 늘린 것이 다항회귀입니다.', W*0.06, vy+20);
      ctx.fillText('검증오차가 가장 작은 차수: '+bestDeg+' (점이 9개뿐이라 차수마다 들쭉날쭉할 수 있습니다)', W*0.06, vy+38);

      E.tapHint(W/2, H*0.96, '차수를 올려 보세요 — 훈련오차↓ 인데 검증오차↑ 되는 순간이 과적합', true);
      E.big('특징 늘리기·과적합 — 복잡할수록 좋을까', '특징을 늘리거나 다항식 차수를 올리면 모델이 데이터를 더 구불구불 따라갑니다. 훈련 데이터는 점점 완벽히 통과하지만(훈련오차↓), 못 본 검증 데이터에서는 오히려 오차가 치솟아요(검증오차↑) — 잡음까지 외운 겁니다. 이게 과적합입니다. 검증오차가 가장 작은 차수와 그 위로 다시 솟는 구간을 직접 찾아 보세요.'); }
  },

  // ══════════ 5. 실전 예측 — 새 입력 슬라이더 → 학습된 모델로 예측 + 전체 코드 ══════════
  { id:'py10_05',
    enter:function(E){ var self=this; this.s={x:0.5};
      E.controls('<div class="ctrl"><label>새 입력 x (예측할 값)</label><input type="range" id="xi" min="0" max="1" step="0.01" value="0.5"><output id="xio">0.50</output></div>');
      E.bind('#xi','input',function(e){ self.s.x=+e.target.value; document.getElementById('xio').textContent=(+e.target.value).toFixed(2); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var fit=fitLine(DATA), w=fit.w, b=fit.b, ev=evalLine(DATA,w,b);
      var yh=w*s.x+b; // 학습된 모델 예측

      // 아래 코드를 그대로 실행하면 같은 값이 나옵니다 (numpy 배열 출력은 소수 8자리: python3.11 확인)
      var code=[
        {t:'import numpy as np', hl:'numpy'},
        {t:'from sklearn.linear_model import LinearRegression', hl:'LinearRegression'},
        {t:'x = np.linspace(0.04, 0.96, 16)', hl:'np.linspace'},
        {t:'noise = lambda i: np.sin(i*12.9898)*43758.5453 % 1 - .5', hl:'noise'},
        {t:'y = 3.2*x + 1.5 + 0.9*noise(np.arange(16)*5 + 1)', hl:'noise'},
        {t:'X = x.reshape(-1, 1)', hl:'reshape'},
        {t:'model = LinearRegression().fit(X, y)', hl:'fit'},
        {t:'x_new = np.array([['+s.x.toFixed(2)+']])   # 새 입력', dim:true},
        {t:'print(model.predict(x_new))   # → ['+yh.toFixed(8)+']', hl:'predict'},
        {t:'print(model.score(X, y))      # R² ≈ '+ev.r2.toFixed(4), hl:'score'}
      ];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.55, code, 'predict.py');

      // 우측: 학습된 직선 + 새 입력 점선 투영
      var ox=W*0.64, oy=H*0.66, pw=W*0.31, pv=H*0.50;
      function SX(x){ return ox+x*pw; } function SY(yy){ return oy-(yy/5.2)*pv; }
      plotAxes(E,ox,oy,pw,pv);
      var i; for(i=0;i<DATA.length;i++){ ctx.fillStyle=PYB; ctx.beginPath(); ctx.arc(SX(DATA[i][0]),SY(DATA[i][1]),4.2,0,7); ctx.fill(); }
      ctx.strokeStyle=GLD; ctx.lineWidth=2.8; ctx.beginPath(); ctx.moveTo(SX(0),SY(b)); ctx.lineTo(SX(1),SY(w+b)); ctx.stroke();
      // 새 입력 투영
      ctx.strokeStyle='rgba(126,224,176,0.7)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]);
      ctx.beginPath(); ctx.moveTo(SX(s.x),oy); ctx.lineTo(SX(s.x),SY(yh)); ctx.lineTo(SX(0),SY(yh)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(SX(s.x),SY(yh),7,0,7); ctx.fill();
      ctx.strokeStyle=GRN; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(SX(s.x),SY(yh),11,0,7); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.textAlign='center'; ctx.fillText('x='+s.x.toFixed(2), SX(s.x), oy+15);

      // 패널: 예측 결과 — 플롯 아래
      var px=ox-W*0.05, py=oy+38;
      ctx.textAlign='left'; ctx.fillStyle='#e7ecda'; ctx.font='13.5px sans-serif';
      ctx.fillText('학습된 모델 ŷ = '+w.toFixed(3)+'·x + '+b.toFixed(3), px, py);
      ctx.fillStyle=GRN; ctx.font='600 20px sans-serif';
      ctx.fillText('predict('+s.x.toFixed(2)+') = '+yh.toFixed(3), px, py+28);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('새 입력에 w·b 를 곧바로 적용해 답합니다(추론).', px, py+50);

      E.tapHint(W/2, H*0.95, '슬라이더로 새 입력 x를 바꿔 보세요 — 예측값이 따라 바뀝니다', true);
      E.big('실전 예측 — 학습된 모델을 쓰다', '학습이 끝나면 모델은 ‘쓰는’ 단계입니다. predict에 새 입력 x를 넣으면, 학습으로 찾은 w·b를 곧바로 적용해 ŷ를 계산해 답하죠(추론). 왼쪽은 데이터를 만드는 줄부터 예측·채점까지 이어진 전체 코드 — 이게 scikit-learn 회귀의 전부입니다. fit으로 배우고, predict로 답하고, score로 채점한다.'); }
  }

  ];

  // 보조: fit 진행도에 따른 색
  function CYAorDim(t){ return t>0.6?'#7ee0b0':'#9b99a3'; }

  if(window.Engine) window.Engine.addScenes(scenes);
})();
