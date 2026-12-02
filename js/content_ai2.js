/* 인공지능 제2장 — 데이터와 학습: 데이터 종류 · 스케일링(정규화/표준화) · 인코딩·결측치 · 피처 엔지니어링 · 데이터 양과 성능
   동작(behavior)만. 텍스트=content/ai2.json. 엔진 js/engine.js 공유. 색: AI=시안.
   골든룰: 스케일 변환·원핫·분리 정확도·학습곡선 검증오차는 전부 draw()에서 실제 계산(베껴 그리기 금지). */
(function(){
  var CYA='#3dd6dc', BLU='#7ab8ff', GLD='#ffd27a', GRN='#7ee0b0', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';
  function noise(i){ return ((Math.sin(i*12.9898)*43758.5453)%1+1)%1 - 0.5; }
  function mean(a){ var s=0,i; for(i=0;i<a.length;i++)s+=a[i]; return s/a.length; }
  function std(a){ var m=mean(a),s=0,i; for(i=0;i<a.length;i++)s+=(a[i]-m)*(a[i]-m); return Math.sqrt(s/a.length); }


  // ai2_04용 두 고리 자료(결정적). 현실처럼 경계에서 섞인 점 둘(i=3 바깥 고리가 안쪽으로, i=14 안쪽 고리가 바깥으로)을 포함.
  var RING=(function(){ var a=[]; for(var i=0;i<28;i++){ var ang=i*2.39, rr=(i%2===0)?(0.4+0.35*((Math.sin(i*7.7)*1e3%1+1)%1)):(1.2+0.4*((Math.sin(i*3.3)*1e3%1+1)%1));
      if(i===3) rr=0.9; if(i===14) rr=1.05;
      a.push({x:Math.cos(ang)*rr, y:Math.sin(ang)*rr, cls:(i%2===0)?0:1, r:rr}); } return a; })();
  // 직선 하나로 낼 수 있는 최고 정확도: 방향(0~178°)·위치를 전부 시험(실계산)
  var RING_LINE=(function(){ var best={acc:0,ang:0,off:0}, n=RING.length;
    for(var a=0;a<180;a+=2){ var c=Math.cos(a*Math.PI/180), sn=Math.sin(a*Math.PI/180);
      for(var o=-1.7;o<=1.7001;o+=0.05){ var ok=0; for(var i=0;i<n;i++){ if(((RING[i].x*c+RING[i].y*sn)>o?1:0)===RING[i].cls) ok++; }
        var acc=Math.max(ok,n-ok)/n; if(acc>best.acc) best={acc:acc,ang:a,off:o}; } }
    return best; })();
  // 반지름 임계값 하나로 낼 수 있는 최고 맞힘 수(0.01 간격 전부 시험)
  var RING_BEST=(function(){ var best=0, n=RING.length; for(var t=0.4;t<=1.6001;t+=0.01){ var ok=0; for(var i=0;i<n;i++){ if(((RING[i].r<t)?0:1)===RING[i].cls) ok++; } if(ok>best) best=ok; } return best; })();

  var scenes = [

  // ══════════ 1. 데이터의 종류 ══════════
  { id:'ai2_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(360,0.07); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 정형 vs 비정형
      ctx.fillStyle='#dfeef0'; ctx.font='600 17px sans-serif'; ctx.textAlign='center';
      if(s.step===0){
        ctx.fillText('정형 데이터 (테이블) — 행=샘플, 열=특징', W*0.5, H*0.12);
        var tx=W*0.22, ty=H*0.24, cw=W*0.13, rh=H*0.09, cols=['키(cm)','나이','도시','구매?'], rows=[['172','25','서울','예'],['158','41','부산','아니오'],['180','33','서울','예']];
        for(var c=0;c<4;c++){ ctx.fillStyle=(c<2?BLU:(c<3?GLD:GRN)); ctx.font='600 14px sans-serif'; ctx.fillText(cols[c], tx+c*cw+cw/2, ty-8); }
        for(var r=0;r<3;r++){ for(c=0;c<4;c++){ ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.strokeRect(tx+c*cw, ty+r*rh, cw, rh);
          ctx.fillStyle='#dfeef0'; ctx.font='14px sans-serif'; ctx.fillText(rows[r][c], tx+c*cw+cw/2, ty+r*rh+rh*0.62); } }
        ctx.fillStyle=BLU; ctx.font='14px sans-serif'; ctx.fillText('● 수치형(키·나이): 크기·순서 의미', W*0.5, ty+3*rh+34);
        ctx.fillStyle=GLD; ctx.fillText('● 범주형(도시): 종류만, 크기 의미 없음', W*0.5, ty+3*rh+58);
      } else {
        ctx.fillText('비정형 데이터 — 표로 안 떨어지는 것들', W*0.5, H*0.12);
        var items=[['🖼','이미지','픽셀 격자',BLU],['📝','텍스트','단어의 열',GRN],['🔊','음성','파형 신호',PNK]];
        for(var i=0;i<3;i++){ var cx=W*(0.25+i*0.25);
          ctx.font='40px sans-serif'; ctx.fillText(items[i][0], cx, H*0.34);
          ctx.fillStyle=items[i][3]; ctx.font='600 16px sans-serif'; ctx.fillText(items[i][1], cx, H*0.42);
          ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText(items[i][2], cx, H*0.46); }
        ctx.fillStyle='#dfeef0'; ctx.font='14px sans-serif'; ctx.fillText('비정형도 결국 숫자(벡터)로 바꿔 모델에 넣습니다 — 임베딩(10장).', W*0.5, H*0.56);
      }
      E.tapHint(W/2, H*0.93, '화면 탭 = 정형 ↔ 비정형', true);
      E.big('데이터의 종류 — 정형·비정형, 수치형·범주형', 'AI의 연료는 데이터입니다. 표로 깔끔히 떨어지는 <b>정형</b>(테이블)과 이미지·텍스트 같은 <b>비정형</b>이 있고, 특징은 크기·순서가 있는 <b>수치형</b>과 종류만 있는 <b>범주형</b>으로 나뉩니다. 종류에 따라 다루는 법이 달라지죠.'); }
  },

  // ══════════ 2. 스케일링 — 정규화 vs 표준화 ══════════
  { id:'ai2_02',
    enter:function(E){ var self=this; this.s={mode:0};
      E.controls('<div class="ctrl"><label>변환 방법</label><input type="range" id="md" min="0" max="2" step="1" value="0"><output id="mdo">원본</output></div>');
      E.bind('#md','input',function(e){ self.s.mode=+e.target.value; document.getElementById('mdo').textContent=['원본','정규화(0~1)','표준화(평균0)'][self.s.mode]; E.blip(360,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, i;
      // 두 특징: 나이(세), 연봉(만원) — 스케일 천차만별
      var N=14, age=[], sal=[]; for(i=0;i<N;i++){ age.push(30+noise(i)*30); sal.push(5000+noise(i*3+1)*4500); }
      function tx(arr){ if(s.mode===0) return arr.slice();
        if(s.mode===1){ var mn=Math.min.apply(null,arr),mx=Math.max.apply(null,arr); return arr.map(function(v){return (v-mn)/(mx-mn);}); }
        var m=mean(arr),sd=std(arr); return arr.map(function(v){return (v-m)/sd;}); }
      var ax=tx(age), sx=tx(sal);
      var aMin=Math.min.apply(null,age), aMax=Math.max.apply(null,age), sMin=Math.min.apply(null,sal), sMax=Math.max.apply(null,sal);
      // 두 축은 항상 같은 축척(눈금 한 칸의 길이가 같음)의 정사각형 칸에 그린다
      var side=Math.min(W*0.46,H*0.54), ox=W*0.15, oy=H*0.76, lo=(s.mode===1?-0.1:-2.6), hi=(s.mode===1?1.1:2.6), unit=side/(sMax-sMin)*0.92;
      function PX(v){ return s.mode===0 ? ox+side/2+(v-(aMin+aMax)/2)*unit : ox+(v-lo)/(hi-lo)*side; }
      function PY(v){ return s.mode===0 ? oy-side/2-(v-(sMin+sMax)/2)*unit : oy-(v-lo)/(hi-lo)*side; }
      ctx.strokeStyle='rgba(61,214,220,0.25)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+side,oy); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy-side); ctx.stroke();
      ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('연봉'+(s.mode===0?'(만원)':'')+' ↑', ox+4, oy-side-6);
      ctx.fillStyle=BLU; ctx.textAlign='right'; ctx.fillText('나이'+(s.mode===0?'(세)':'')+' →', ox+side, oy+32);
      // 눈금 글자(실제 값)
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right';
      if(s.mode===0){ ctx.fillText(sMax.toFixed(0), ox-6, PY(sMax)+4); ctx.fillText(sMin.toFixed(0), ox-6, PY(sMin)+4);
        ctx.textAlign='center'; ctx.fillText('나이 '+aMin.toFixed(0)+'~'+aMax.toFixed(0)+' — 같은 축척에서 폭이 '+((aMax-aMin)*unit).toFixed(0)+'픽셀뿐', ox+side/2, oy+16); }
      else { var tk=(s.mode===1)?[0,1]:[-2,0,2]; for(i=0;i<tk.length;i++){ ctx.textAlign='right'; ctx.fillText(''+tk[i], ox-6, PY(tk[i])+4); ctx.textAlign='center'; ctx.fillText(''+tk[i], PX(tk[i]), oy+16); } }
      // 나이 차이가 가장 큰 두 점(금색)
      var pa=0, pb=1, bd=-1, aRg=aMax-aMin, sRg=sMax-sMin;   // 나이 차와 연봉 차가 (각자의 범위 대비) 모두 큰 쌍
      for(i=0;i<N;i++){ for(var j=i+1;j<N;j++){ var dd=Math.min(Math.abs(age[i]-age[j])/aRg, Math.abs(sal[i]-sal[j])/sRg); if(dd>bd){ bd=dd; pa=i; pb=j; } } }
      for(i=0;i<N;i++){ ctx.fillStyle=CYA; ctx.beginPath(); ctx.arc(PX(ax[i]),PY(sx[i]),6,0,7); ctx.fill(); }
      ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(PX(ax[pa]),PY(sx[pa])); ctx.lineTo(PX(ax[pb]),PY(sx[pb])); ctx.stroke();
      ctx.fillStyle=GLD; [pa,pb].forEach(function(q){ ctx.beginPath(); ctx.arc(PX(ax[q]),PY(sx[q]),7.5,0,7); ctx.fill(); });
      // 두 점 사이 거리와 나이의 몫(실계산)
      var dA=ax[pa]-ax[pb], dS=sx[pa]-sx[pb], dist=Math.sqrt(dA*dA+dS*dS), share=dA*dA/(dA*dA+dS*dS)*100, dg=(s.mode===0?1:2);
      var px=ox+side+Math.max(30,W*0.05), py=H*0.24, lab=['원본 — 단위 그대로','정규화: (x−최소)/(최대−최소) → 0~1','표준화: (x−평균)/표준편차 → 평균0·표준편차1'][s.mode];
      ctx.fillStyle='#dfeef0'; ctx.font='600 15px sans-serif'; ctx.textAlign='left'; ctx.fillText(lab, px, py);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif';
      if(s.mode===1) ctx.fillText('변환 뒤 나이 '+Math.min.apply(null,ax).toFixed(2)+'~'+Math.max.apply(null,ax).toFixed(2)+' · 연봉 '+Math.min.apply(null,sx).toFixed(2)+'~'+Math.max.apply(null,sx).toFixed(2), px, py+24);
      else if(s.mode===2) ctx.fillText('변환 뒤 평균 나이 '+mean(ax).toFixed(2)+' · 연봉 '+mean(sx).toFixed(2)+' / 표준편차 '+std(ax).toFixed(2)+' · '+std(sx).toFixed(2), px, py+24);
      else ctx.fillText('변환 전 평균 나이 '+mean(age).toFixed(1)+' · 연봉 '+mean(sal).toFixed(0), px, py+24);
      ctx.fillStyle='#dfeef0'; ctx.font='600 13px sans-serif'; ctx.fillText('나이·연봉이 모두 크게 다른 두 점(금색)의 거리', px, py+54);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif';
      ctx.fillText('나이 차 = '+Math.abs(dA).toFixed(dg)+'    연봉 차 = '+Math.abs(dS).toFixed(dg), px, py+76);
      ctx.fillText('거리 = √(나이 차² + 연봉 차²) = '+dist.toFixed(dg), px, py+96);
      ctx.fillStyle=(share<5)?RED:GRN; ctx.font='600 15px sans-serif'; ctx.fillText('거리² 중 나이의 몫 = '+share.toFixed(share<1?3:1)+'%', px, py+124);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText(share<5?'연봉이 거리를 지배 — 나이는 사실상 무시됩니다.':(share>95?'나이가 거리를 지배합니다.':'두 특징이 모두 거리에 반영됩니다.'), px, py+146);
      E.tapHint(W/2, H*0.95, '변환 방법을 바꿔 두 특징이 같은 눈금이 되는 걸 보세요', true);
      E.big('스케일링 — 정규화 vs 표준화', '특징마다 단위·범위가 다르면(나이 vs 연봉) 큰 값이 거리·경사하강을 지배합니다. 그래서 같은 눈금으로 맞춥니다 — <b>정규화</b>는 [0,1]로, <b>표준화</b>는 평균0·표준편차1로 바꿉니다. 스케일링은 거의 모든 모델의 필수 전처리입니다.'); }
  },

  // ══════════ 3. 범주형 인코딩 · 결측치 ══════════
  { id:'ai2_03',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(360,0.07); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var cities=['서울','부산','서울','대구'], cats=['서울','부산','대구'];
      ctx.textAlign='center';
      if(s.step===0){
        ctx.fillStyle='#dfeef0'; ctx.font='600 16px sans-serif'; ctx.fillText('범주형 "도시"를 숫자로? — 원-핫 인코딩', W*0.5, H*0.12);
        // 원본 열
        var ox=W*0.18, oy=H*0.24, rh=H*0.10;
        ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.fillText('도시', ox, oy-8);
        for(var r=0;r<4;r++){ ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.strokeRect(ox-40,oy+r*rh,80,rh); ctx.fillStyle='#dfeef0'; ctx.font='14px sans-serif'; ctx.fillText(cities[r], ox, oy+r*rh+rh*0.62); }
        // 화살표
        ctx.fillStyle=CYA; ctx.font='22px sans-serif'; ctx.fillText('→', W*0.34, oy+2*rh);
        // 원핫(실제 계산)
        var hx=W*0.46;
        for(var c=0;c<3;c++){ ctx.fillStyle=CYA; ctx.font='600 13px sans-serif'; ctx.fillText('도시='+cats[c], hx+c*W*0.13, oy-8);
          for(r=0;r<4;r++){ var v=(cities[r]===cats[c])?1:0; ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.strokeRect(hx+c*W*0.13-36,oy+r*rh,72,rh);
            ctx.fillStyle=v?CYA:DIM; ctx.font=(v?'600 ':'')+'15px sans-serif'; ctx.fillText(v, hx+c*W*0.13, oy+r*rh+rh*0.62); } }
        ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText('각 범주를 별도의 0/1 열로 — "서울=1·부산=2"처럼 크기를 주면 안 됨(순서 없음).', W*0.5, oy+4*rh+30);
      } else {
        ctx.fillStyle='#dfeef0'; ctx.font='600 16px sans-serif'; ctx.fillText('결측치(빈 칸) 다루기', W*0.5, H*0.12);
        var vals=[172,null,180,165,null], filled=vals.filter(function(v){return v!==null;}), m=mean(filled);
        var ox2=W*0.30, oy2=H*0.26, rh2=H*0.085;
        ctx.font='14px sans-serif';
        for(var i=0;i<5;i++){ ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.strokeRect(ox2-50,oy2+i*rh2,100,rh2);
          if(vals[i]===null){ ctx.fillStyle=RED; ctx.fillText('(빈 칸)', ox2, oy2+i*rh2+rh2*0.62); }
          else { ctx.fillStyle='#dfeef0'; ctx.fillText(vals[i], ox2, oy2+i*rh2+rh2*0.62); } }
        ctx.fillStyle=CYA; ctx.font='22px sans-serif'; ctx.fillText('→', W*0.46, oy2+2.5*rh2);
        var hx2=W*0.62;
        for(i=0;i<5;i++){ var fv=(vals[i]===null)?m:vals[i]; ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.strokeRect(hx2-50,oy2+i*rh2,100,rh2);
          ctx.fillStyle=(vals[i]===null)?GRN:'#dfeef0'; ctx.fillText(fv.toFixed(1), hx2, oy2+i*rh2+rh2*0.62); }
        ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText('빈 칸을 평균('+m.toFixed(1)+')으로 채움(실계산) — 또는 중앙값·최빈값·예측값.', W*0.5, oy2+5*rh2+28);
      }
      E.tapHint(W/2, H*0.93, '화면 탭 = 인코딩 ↔ 결측치', true);
      E.big('범주형 인코딩 · 결측치', '모델은 숫자만 먹습니다. 범주형(도시·색)은 <b>원-핫 인코딩</b>으로 각 범주를 0/1 열로 펼칩니다(숫자 1·2·3을 주면 가짜 순서가 생기니까요). 빈 칸(결측치)은 버리거나 <b>평균·중앙값·최빈값</b>으로 채웁니다.'); }
  },

  // ══════════ 4. 피처 엔지니어링 — 좋은 특징이 절반 ══════════
  { id:'ai2_04',
    enter:function(E){ var self=this; this.s={thr:1.0};
      E.controls('<div class="ctrl"><label>반지름 r 임계값</label><input type="range" id="th" min="0.4" max="1.6" step="0.05" value="1.0"><output id="tho">1.00</output></div>');
      E.bind('#th','input',function(e){ self.s.thr=+e.target.value; document.getElementById('tho').textContent=(+e.target.value).toFixed(2); E.blip(360,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, pts=RING, i;
      // 왼쪽: 원래 2D 공간 — 직선 하나로는 못 가르는 두 고리 + 모든 직선을 시험해 얻은 최고 직선(점선)
      var cx=W*0.28, cy=H*0.52, sc=Math.min(W*0.13,H*0.21);
      ctx.strokeStyle='rgba(255,255,255,0.1)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,sc*1.0,0,7); ctx.stroke();
      for(i=0;i<pts.length;i++){ ctx.fillStyle=pts[i].cls?PNK:BLU; ctx.beginPath(); ctx.arc(cx+pts[i].x*sc, cy-pts[i].y*sc, 5,0,7); ctx.fill(); }
      var ca=Math.cos(RING_LINE.ang*Math.PI/180), sa=Math.sin(RING_LINE.ang*Math.PI/180), lx=ca*RING_LINE.off, ly=sa*RING_LINE.off, L=1.8;
      ctx.strokeStyle=RED; ctx.lineWidth=2; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.moveTo(cx+(lx-sa*L)*sc, cy-(ly+ca*L)*sc); ctx.lineTo(cx+(lx+sa*L)*sc, cy-(ly-ca*L)*sc); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('원래 특징 (x, y) — 직선 하나로는 최고 '+(RING_LINE.acc*100).toFixed(0)+'%', cx, cy+sc*1.7+6);
      ctx.fillStyle=RED; ctx.font='12px sans-serif'; ctx.fillText('점선 = 모든 방향·위치의 직선을 시험해 얻은 최고 직선', cx, cy+sc*1.7+22);
      // 오른쪽: 새 특징 r=√(x²+y²) 1D 축 → 임계값으로 분리
      var ax0=W*0.52, ax1=W*0.92, ay=H*0.52, rmax=1.7;
      ctx.strokeStyle='rgba(61,214,220,0.4)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(ax0,ay); ctx.lineTo(ax1,ay); ctx.stroke();
      ctx.fillStyle=CYA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('새 특징  r = √(x²+y²)  →', (ax0+ax1)/2, ay-sc*1.6);
      var correct=0;
      for(i=0;i<pts.length;i++){ var px=ax0+(pts[i].r/rmax)*(ax1-ax0), pred=(pts[i].r<s.thr)?0:1; if(pred===pts[i].cls)correct++;
        ctx.fillStyle=pts[i].cls?PNK:BLU; ctx.beginPath(); ctx.arc(px, ay+(pts[i].cls?14:-14), 5,0,7); ctx.fill(); }
      var thX=ax0+(s.thr/rmax)*(ax1-ax0);
      ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(thX, ay-sc*1.4); ctx.lineTo(thX, ay+sc*1.4); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.fillText('임계값 r='+s.thr.toFixed(2), thX, ay+sc*1.7);
      var acc=correct/pts.length*100, top=(correct===RING_BEST);
      ctx.fillStyle=top?GRN:CYA; ctx.font='600 17px sans-serif'; ctx.textAlign='center'; ctx.fillText('분리 정확도 = '+acc.toFixed(0)+'%  ('+correct+'/'+pts.length+')'+(top?'  ★ 임계값 하나로 낼 수 있는 최고':''), W*0.5, H*0.07);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText('이 자료에서 임계값 하나로 낼 수 있는 최고 = '+(RING_BEST/pts.length*100).toFixed(0)+'%  (경계에서 섞인 점 때문에 100%는 안 됩니다)', W*0.5, H*0.07+22);
      E.tapHint(W/2, H*0.95, '임계값을 옮겨 정확도가 가장 높은 구간을 찾아 보세요', true);
      E.big('피처 엔지니어링 — 좋은 특징이 모델 절반', '왼쪽 두 고리는 직선으로 못 가릅니다. 그런데 <b>새 특징 r=√(x²+y²)</b> 하나를 만들면, r 임계값 하나로 거의 <b>완벽히 분리</b>되죠. 복잡한 모델보다 <b>좋은 특징</b>이 더 강력할 때가 많습니다 — 이것이 피처 엔지니어링입니다.'); }
  },

  // ══════════ 5. 데이터 양과 성능 — 학습 곡선 ══════════
  { id:'ai2_05',
    enter:function(E){ var self=this; this.s={n:12};
      E.controls('<div class="ctrl"><label>훈련 데이터 수 N</label><input type="range" id="nn" min="4" max="80" step="4" value="12"><output id="nno">12</output></div>');
      E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(300+self.s.n,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 참함수 + 잡음. N개 훈련으로 평균(상수)·1차 적합? → 검증오차를 N에 따라 실측(학습곡선)
      function f(x){ return 0.5+0.35*Math.sin(2.2*x+0.4); }
      function fit1(N){ // 1차 회귀(최소제곱)로 N개 훈련 → 검증오차
        var X=[],Y=[]; for(var i=0;i<N;i++){ var x=((Math.sin(i*1.7)*1e3%1+1)%1); X.push(x); Y.push(f(x)+noise(i*5+2)*0.12); }
        var n=N,sx=0,sy=0,sxx=0,sxy=0; for(i=0;i<n;i++){sx+=X[i];sy+=Y[i];sxx+=X[i]*X[i];sxy+=X[i]*Y[i];}
        var w=(n*sxy-sx*sy)/(n*sxx-sx*sx||1e-9), b=(sy-w*sx)/n;
        // 검증오차: 고정 검증셋 30개
        var ve=0,M=30; for(i=0;i<M;i++){ var xv=(i+0.5)/M, e=(w*xv+b)-f(xv); ve+=e*e; } return {w:w,b:b,ve:ve/M}; }
      var r=fit1(s.n);
      // 직선 모델의 한계 오차: 잡음 없는 진짜 곡선에 직선을 맞춘 뒤의 검증오차(데이터를 무한히 늘려도 남는 값)
      function limitErr(){ var X=[],Y=[],G=1000,n=G,sx=0,sy=0,sxx=0,sxy=0,i; for(i=0;i<G;i++){ var x=(i+0.5)/G; X.push(x); Y.push(f(x)); }
        for(i=0;i<n;i++){sx+=X[i];sy+=Y[i];sxx+=X[i]*X[i];sxy+=X[i]*Y[i];}
        var w=(n*sxy-sx*sy)/(n*sxx-sx*sx), b=(sy-w*sx)/n, ve=0,M=30; for(i=0;i<M;i++){ var xv=(i+0.5)/M, e=(w*xv+b)-f(xv); ve+=e*e; } return ve/M; }
      var lim=limitErr(), curve=[]; for(var Nq=4;Nq<=80;Nq+=4) curve.push(fit1(Nq).ve);
      // 왼쪽: 현재 적합
      var ox=W*0.12, oy=H*0.70, pw=W*0.42, pv=H*0.46;
      function SX(x){return ox+x*pw;} function SY(y){return oy-(y-0.05)/0.95*pv;}
      ctx.strokeStyle='rgba(61,214,220,0.22)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(ox,oy);ctx.lineTo(ox+pw,oy);ctx.moveTo(ox,oy);ctx.lineTo(ox,oy-pv);ctx.stroke();
      ctx.strokeStyle='rgba(126,224,176,0.5)'; ctx.lineWidth=1.5; ctx.beginPath(); for(var x=0;x<=1;x+=0.02){var p=SY(f(x));if(x===0)ctx.moveTo(SX(x),p);else ctx.lineTo(SX(x),p);} ctx.stroke();
      for(var i=0;i<s.n;i++){ var xx=((Math.sin(i*1.7)*1e3%1+1)%1), yy=f(xx)+noise(i*5+2)*0.12; ctx.fillStyle=CYA; ctx.beginPath(); ctx.arc(SX(xx),SY(yy),4,0,7); ctx.fill(); }
      ctx.strokeStyle=GLD; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(SX(0),SY(r.b)); ctx.lineTo(SX(1),SY(r.w+r.b)); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('N='+s.n+'개로 학습한 직선 모델 (초록 = 진짜 곡선)', ox+pw/2, oy+18);
      // 오른쪽: 학습 곡선(N vs 검증오차) — 여러 N에서 실측
      var bx=W*0.62, by=H*0.24, bw=W*0.30, bh=H*0.42;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(bx,by);ctx.lineTo(bx,by+bh);ctx.lineTo(bx+bw,by+bh);ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('데이터 수 N →', bx+bw/2, by+bh+18);
      var vmax=Math.max.apply(null,curve.concat([r.ve,lim]))*1.15;
      function VY(v){ return by+bh-Math.min(bh,v/vmax*bh); }
      ctx.strokeStyle=CYA; ctx.lineWidth=2; ctx.beginPath();
      for(var q=0;q<curve.length;q++){ var Nn=4+q*4, px=bx+(Nn-4)/76*bw, py=VY(curve[q]); if(q===0)ctx.moveTo(px,py); else ctx.lineTo(px,py); } ctx.stroke();
      // 한계 오차(점선)
      ctx.strokeStyle=GRN; ctx.lineWidth=1.6; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(bx,VY(lim)); ctx.lineTo(bx+bw,VY(lim)); ctx.stroke(); ctx.setLineDash([]);
      var curPx=bx+(s.n-4)/76*bw, curPy=VY(r.ve);
      ctx.fillStyle=GLD; ctx.beginPath(); ctx.arc(curPx,curPy,6,0,7); ctx.fill();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText(vmax.toFixed(3), bx-6, by+4); ctx.fillText('0', bx-6, by+bh+4);
      ctx.textAlign='left'; ctx.fillStyle=GRN; ctx.fillText('점선 = 직선 모델의 한계 '+lim.toFixed(4)+' (N을 무한히 늘려도 남는 오차)', bx, by+bh+38);
      ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText('검증오차 = '+r.ve.toFixed(4), bx+bw/2, by-6);
      E.tapHint(W/2, H*0.95, 'N을 늘려 보세요 — 데이터가 많을수록 검증오차가 줄고 안정됩니다', true);
      E.big('데이터 양과 성능 — 학습 곡선', '<b>데이터는 많을수록 좋습니다.</b> 훈련 데이터 N을 늘리면 모델이 잡음에 덜 휘둘려 검증오차가 줄고 안정됩니다. “더 똑똑한 모델”보다 “더 많은 좋은 데이터”가 성능을 끌어올릴 때가 많죠 — 그래서 데이터 수집·정제가 AI의 절반입니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
