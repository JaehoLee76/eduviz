/* 제24장 집합론 — 24.1 농도 · 24.2 가산집합 · 24.3 농도의 대소(비가산)
   동작(behavior)만. 텍스트는 content/ch24.json */
(function(){
  var TAU=Math.PI*2;
  function gcd(a,b){ return b?gcd(b,a%b):a; }

  var scenes=[

  // ══════════ 24.1 일대일 대응 = 크기 비교 ══════════
  { id:'ch24_01',
    enter:function(E){ this.s={n:0}; E.setOn([]); },   // n = 그어진 짝짓기 선 수 0..4
    tap:function(E){ this.s.n=(this.s.n+1)%5; E.blip(440+this.s.n*40,0.12); },
    draw:function(E){ var ctx=E.ctx, A=['🍎','🍊','🍐','🍇'], B=['1','2','3','4'], lx=E.W*0.36, rx=E.W*0.60, y0=E.H*0.33, gap=E.H*0.10, n=this.s.n;
      // 짝짓기 선 (탭으로 하나씩)
      for(var i=0;i<n;i++){ var ly=y0+i*gap;
        ctx.strokeStyle='rgba(143,227,181,0.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(lx+20,ly); ctx.lineTo(rx-20,ly); ctx.stroke(); }
      ctx.font='22px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      for(var j=0;j<4;j++){ var y=y0+j*gap, paired=j<n;
        ctx.fillStyle=paired?'#7ab8ff':'rgba(122,184,255,0.45)'; ctx.font='22px sans-serif'; ctx.fillText(A[j], lx, y);
        ctx.fillStyle=paired?'#ffb27a':'rgba(255,178,122,0.45)'; ctx.font='600 20px sans-serif'; ctx.fillText(B[j], rx, y); }
      ctx.textBaseline='alphabetic';
      ctx.fillStyle='#9b99a3'; ctx.font='14px sans-serif'; ctx.fillText('집합 A', lx, y0-30); ctx.fillText('집합 B', rx, y0-30);
      E.tapHint(E.W/2, y0+4*gap+10, '▶ 짝짓기 ('+n+'/4)', true);
      E.big('A ↔ B : 일대일 대응', '두 집합의 크기가 같다 = 빠짐·겹침 없이 짝지을 수 있다. 세지 않고 비교!'); }
  },

  // ══════════ 24.2 가산무한 — 부분이 전체와 같다 ══════════
  { id:'ch24_02',
    enter:function(E){ this.s={k:0}; E.setOn([]); },   // k = 그어진 짝짓기 수 0..6, 7 = 정수 줄까지 보임
    tap:function(E){ this.s.k=(this.s.k+1)%8; E.blip(440+this.s.k*30,0.12); },
    draw:function(E){ var ctx=E.ctx, n=6, x0=E.W*0.16, gap=(E.W*0.68)/n, yN=E.H*0.24, yE=E.H*0.42, yZ=E.H*0.64, k=this.s.k, kk=Math.min(k,6);
      ctx.font='600 17px sans-serif'; ctx.textAlign='center';
      for(var i=1;i<=n;i++){ var x=x0+(i-1)*gap, on=i<=kk;
        ctx.fillStyle=on?'#7ab8ff':'rgba(122,184,255,0.4)'; ctx.fillText(i, x, yN);
        ctx.fillStyle=on?'#8fe3b5':'rgba(143,227,181,0.4)'; ctx.fillText(2*i, x, yE);
        if(on){ ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x,yN+8); ctx.lineTo(x,yE-14); ctx.stroke(); } }
      ctx.fillStyle='#9b99a3'; ctx.font='14px sans-serif'; ctx.textAlign='right';
      ctx.fillText('자연수 ℕ', x0-16, yN); ctx.fillText('짝수', x0-16, yE);
      ctx.textAlign='center'; ctx.fillText('… ∞', x0+n*gap, yN); ctx.fillText('… ∞', x0+n*gap, yE);
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.fillText('어떤 자연수 n 에게도 짝 2n 이 있고, 어떤 짝수 2m 에게도 짝 m 이 있어 남거나 겹치는 것이 없습니다', E.W/2, yE+34);
      if(k===7){ // 정수도 같은 크기: n 이 짝수면 n/2, 홀수면 −(n−1)/2 (0, 1, −1, 2, −2, 3 …)
        ctx.font='600 17px sans-serif'; ctx.textAlign='center';
        for(var m=1;m<=n;m++){ var xm=x0+(m-1)*gap, z=(m%2===0)?m/2:-(m-1)/2;
          ctx.fillStyle='#7ab8ff'; ctx.fillText(m, xm, yZ-34);
          ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(xm,yZ-26); ctx.lineTo(xm,yZ-14); ctx.stroke();
          ctx.fillStyle='#f4a0c0'; ctx.fillText(z, xm, yZ); }
        ctx.fillStyle='#9b99a3'; ctx.font='14px sans-serif'; ctx.textAlign='right'; ctx.fillText('정수 ℤ', x0-16, yZ);
        ctx.textAlign='center'; ctx.fillText('… ∞', x0+n*gap, yZ); }
      E.tapHint(E.W/2, yE+44, k<7?('▶ n ↔ 2n 짝짓기 ('+k+'/6)'):'▶ 처음부터', true);
      E.big('ℕ ↔ 짝수 :  n ↔ 2n  (같은 크기!)', '★무한의 역설 — 짝수는 자연수의 절반? 아닙니다! 일대일 대응이 되니 크기 같음(ℵ₀, 가산무한)'); }
  },

  // ══════════ 24.2 유리수도 가산 (대각선 나열) ══════════
  { id:'ch24_03',
    // 대각선(p+q=s)을 s=2,3,… 순으로 훑되 s가 홀수면 p 증가, 짝수면 p 감소(지그재그). 약분되는 분수(p,q의 공약수>1)는 건너뛴다
    enter:function(E){ this.s={k:1}; E.setOn([]); },   // k = 현재까지 번호 매긴 분수 수 1..order.length
    tap:function(E){ var len=11; this.s.k=this.s.k>=len?1:this.s.k+1; E.blip(440+this.s.k*25,0.12); },
    draw:function(E){ var ctx=E.ctx, N=5, x0=E.W*0.30, y0=E.H*0.34, cell=Math.min(54,E.H*0.10);
      var order=[]; for(var sm=2;sm<=2*N&&order.length<11;sm++){ var ps=[]; for(var pp=1;pp<sm;pp++){ var qq=sm-pp; if(pp<=N&&qq<=N) ps.push(pp); }
        if(sm%2===0) ps.reverse(); ps.forEach(function(pv){ var qv=sm-pv; if(gcd(pv,qv)===1) order.push([pv,qv]); }); }
      var k=Math.min(this.s.k, order.length);
      ctx.font='15px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      for(var p=1;p<=N;p++)for(var q=1;q<=N;q++){ var x=x0+(q-1)*cell, y=y0+(p-1)*cell, g=gcd(p,q);
        if(g>1){ ctx.fillStyle='#55545e'; ctx.font='15px sans-serif'; ctx.fillText(p+'/'+q, x, y-5); ctx.fillStyle='#8a8893'; ctx.font='11px sans-serif'; ctx.fillText('='+(p/g)+'/'+(q/g), x, y+9); }
        else { ctx.fillStyle='#8a8893'; ctx.font='15px sans-serif'; ctx.fillText(p+'/'+q, x, y); } }
      // 격자 머리표 (분자 p / 분모 q)
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif';
      ctx.fillText('분모 q →', x0+(N-1)*cell*0.5, y0-cell*1.05);
      ctx.save(); ctx.translate(x0-cell*0.75, y0+(N-1)*cell*0.5); ctx.rotate(-Math.PI/2); ctx.fillText('분자 p →', 0, 0); ctx.restore();
      ctx.textBaseline='alphabetic';
      // 대각선 지그재그 경로 (탭한 데까지)
      ctx.strokeStyle='rgba(255,178,122,0.8)'; ctx.lineWidth=2; ctx.beginPath();
      for(var i=0;i<k;i++){ var px=x0+(order[i][1]-1)*cell, py=y0+(order[i][0]-1)*cell; if(i===0)ctx.moveTo(px,py); else ctx.lineTo(px,py); } ctx.stroke();
      // 번호 매긴 분수에 자연수 번호 표시
      for(var m=0;m<k;m++){ var cxp=x0+(order[m][1]-1)*cell, cyp=y0+(order[m][0]-1)*cell;
        ctx.fillStyle='rgba(255,178,122,0.25)'; ctx.beginPath(); ctx.arc(cxp,cyp,13,0,TAU); ctx.fill();
        ctx.fillStyle='#ffb27a'; ctx.font='15px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(order[m][0]+'/'+order[m][1], cxp, cyp);
        ctx.font='12px sans-serif'; ctx.fillText('#'+(m+1), cxp, cyp-18); }
      ctx.textBaseline='alphabetic';
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('분수 p/q 는 p+q 번째 대각선 위에 있고 각 대각선에는 분수가 유한 개뿐이라, 대각선을 차례로 지나면 어느 분수든 유한 번째에 번호를 받습니다', E.W/2, y0+N*cell+10);
      E.tapHint(E.W/2, y0+N*cell-cell*0.4, '▶ 지그재그 한 칸 (#'+k+', 약분되는 분수는 건너뜀)', true);
      E.big('유리수도 가산무한 (ℵ₀)', '분수를 격자로 늘어놓고 대각선으로 지그재그 세면 → 자연수와 일대일! 중복(2/2=1/1, 2/4=1/2 …)은 건너뜁니다. 분수가 무한히 빽빽해도 셀 수 있습니다'); }
  },

  // ══════════ 24.3 실수는 비가산 (칸토어 대각선) ══════════
  { id:'ch24_04',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, x0=E.W*0.30, y0=E.H*0.28, rh=Math.min(40,E.H*0.07);
      var L=['0. 1 4 2 8 5 …','0. 3 3 3 3 3 …','0. 7 1 8 2 8 …','0. 9 0 0 5 1 …','0. 2 7 1 8 2 …'];
      ctx.font='16px ui-monospace, monospace'; ctx.textAlign='left';
      for(var i=0;i<5;i++){ var y=y0+i*rh; ctx.fillStyle='#8a8893'; ctx.fillText((i+1)+':  '+L[i], x0, y);
        // 대각선 숫자 강조
        var dx=x0+ctx.measureText((i+1)+':  0. ').width + i*ctx.measureText('0 ').width;
        ctx.fillStyle='#ffb27a'; ctx.fillRect(dx-2, y-15, 14, 20); }
      ctx.fillStyle='#8fe3b5'; ctx.font='15px ui-monospace, monospace';
      // 대각선 숫자가 5가 아니면 5로, 5이면 6으로 바꾼다 — 새 수는 5와 6으로만 채워져 0.4999…=0.5000… 같은 이중 표기와 겹치지 않는다
      var nn=[], ok=true; for(var d=0;d<5;d++){ var dig=L[d].replace('0. ','').trim().split(/\s+/), dd=parseInt(dig[d],10), nv=(dd===5?6:5); nn.push(nv); if(nv===dd) ok=false; }
      ctx.fillText('새 수 = 0. '+nn.join(' ')+' …', x0, y0+5*rh+24);
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('(대각선 숫자가 5가 아니면 5로, 5이면 6으로 바꿉니다)', E.W/2, y0+5*rh+46);
      ctx.fillText('0.4999…=0.5000… 처럼 한 수가 두 가지로 적히는 경우를 피하려고 5와 6으로만 채웁니다', E.W/2, y0+5*rh+66);
      ctx.fillText('→ n번째 수와 n번째 자리가 다르므로 목록의 어느 수와도 다릅니다'+(ok?' (위 다섯 줄 모두 확인)':''), E.W/2, y0+5*rh+86);
      ctx.fillText('줄이 몇 개든, 끝없이 이어져도 같은 방법이 통합니다', E.W/2, y0+5*rh+106);
      E.big('실수는 비가산 — 더 큰 무한!', '★칸토어 대각선논법 — 실수를 다 나열해도, 대각선을 바꾼 새 수는 목록에 없습니다. 무한에도 크기가 여러 개!'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
