/* 제13장 수열 — 13.1 수열과 그 합 · 13.2 수학적 귀납법
   동작(behavior)만. 텍스트는 content/ch13.json */
(function(){
  var TAU=Math.PI*2;
  var SUB=['₁','₂','₃','₄','₅','₆','₇','₈','₉'];
  // 부호 있는 막대수열 배치: 0 기준선을 항들의 최댓값·최솟값에 맞춰 잡아 어떤 값에서도 화면 밖으로 안 나가게
  function barLayout(E,terms){ var vmax=0,vmin=0; terms.forEach(function(v){ if(v>vmax)vmax=v; if(v<vmin)vmin=v; });
    var span=(vmax-vmin)||1, top=E.H*0.16, bot=E.H*0.70, unit=(bot-top)/span;
    return { baseY:top+vmax*unit, unit:unit, x0:E.W*0.18, N:terms.length, gap:(E.W*0.64)/terms.length }; }
  function fmt(v){ return (v%1===0)?String(v):(Math.abs(v)<0.1?v.toFixed(3):v.toFixed(2)); }
  // 같은 규칙으로 막대 하나 그리기(양수는 위, 음수는 아래) + 값 라벨
  function drawBar(ctx,L,n,v,fill,stroke){ var h=v*L.unit, x=L.x0+n*L.gap;
    ctx.fillStyle=fill; ctx.fillRect(x, h>=0?L.baseY-h:L.baseY, L.gap*0.6, Math.abs(h));
    ctx.strokeStyle=stroke; ctx.lineWidth=1.5; ctx.strokeRect(x, h>=0?L.baseY-h:L.baseY, L.gap*0.6, Math.abs(h));
    ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center';
    ctx.fillText(fmt(v), x+L.gap*0.3, h>=0?L.baseY-h-8:L.baseY-h+18); }

  var scenes=[

  // ══════════ 13.1 수열과 그 합 ══════════
  // 13.1a 등차수열 — 첫째항 a₁ = 2, 공차 d (음수면 막대가 0 아래로 내려감)
  { id:'ch13_01',
    enter:function(E){ this.s={d:2}; E.setOn([]);
      E.controls('<div class="ctrl"><label>공차 d</label><input type="range" id="dd" min="-2" max="3" step="1" value="2"><output id="ddo">2</output></div>');
      var self=this; E.bind('#dd','input',function(e){ self.s.d=+e.target.value; document.getElementById('ddo').textContent=e.target.value; E.blip(360+self.s.d*60,0.1); }); },
    draw:function(E){ var ctx=E.ctx, d=this.s.d, a1=2, N=8, terms=[];
      for(var n=0;n<N;n++) terms.push(a1+n*d);
      var L=barLayout(E,terms);
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(L.x0-20,L.baseY); ctx.lineTo(L.x0+L.gap*N,L.baseY); ctx.stroke();
      for(var m=0;m<N;m++){ drawBar(ctx,L,m,terms[m],'rgba(122,184,255,0.3)','#7ab8ff');
        ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('a'+SUB[m], L.x0+m*L.gap+L.gap*0.3, E.H*0.77);
        if(m>0){ var yMid=L.baseY-(terms[m-1]+terms[m])/2*L.unit; ctx.fillStyle='#ffb27a'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText((d>=0?'+':'')+d, L.x0+m*L.gap-L.gap*0.2, yMid-4); } }
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('첫째항 a₁ = 2 (고정),  공차 d = '+d+',  a₈ = 2 + 7·('+d+') = '+terms[N-1], 14, E.H*0.09);
      E.big('aₙ = 2 + (n−1)·('+d+')', '등차수열 — 일정한 양 d씩 더해 갑니다 (계단처럼 일정한 기울기)'); }
  },

  // 13.1b 등비수열 (7장 지수 회수) — 첫째항 1, 공비 r (r<0 이면 부호가 번갈아 바뀜)
  { id:'ch13_02',
    enter:function(E){ this.s={r:2}; E.setOn([]);
      E.controls('<div class="ctrl"><label>공비 r</label><input type="range" id="rr" min="-1" max="2" step="0.5" value="2"><output id="rro">2</output></div>');
      var self=this; E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value); E.blip(360+self.s.r*120,0.1); }); },
    draw:function(E){ var ctx=E.ctx, r=this.s.r, a1=1, N=8, terms=[];
      for(var n=0;n<N;n++) terms.push(a1*Math.pow(r,n));
      var L=barLayout(E,terms);
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(L.x0-20,L.baseY); ctx.lineTo(L.x0+L.gap*N,L.baseY); ctx.stroke();
      for(var m=0;m<N;m++){ drawBar(ctx,L,m,terms[m],'rgba(143,227,181,0.3)','#8fe3b5');
        ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('a'+SUB[m], L.x0+m*L.gap+L.gap*0.3, E.H*0.77); }
      var kind = r>1?'r>1: 곱할 때마다 커집니다 (폭발 성장)' : r===1?'r=1: 모든 항이 같습니다 (상수수열)' : r>0?'0<r<1: 점점 작아집니다 (감쇠)' : r===0?'r=0: 둘째 항부터 모두 0' : '음수 r: 부호가 번갈아 바뀝니다'+(r===-1?' (−1, 1, −1, … 로 맴돌 뿐 작아지지 않음)':' (진동하며 작아집니다)');
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('첫째항 a₁ = 1 (고정),  공비 r = '+r+'  →  '+kind, 14, E.H*0.09);
      E.big('aₙ = 1 · ('+r+')ⁿ⁻¹', r>1?'등비수열 — 일정 배율 r씩 곱해 폭발 성장 (7장 지수함수!)':'r<1이면 점점 작아집니다 (지수 감쇠)'); }
  },

  // 13.1c 등차수열의 합 — 가우스 짝짓기 (첫째항 1, 공차 d 일반화: 짝의 합이 모두 a₁+aₙ)
  { id:'ch13_03',
    enter:function(E){ this.s={n:6,d:1}; E.setOn([]);
      E.controls('<div class="ctrl"><label>n 까지 합</label><input type="range" id="nn" min="3" max="9" step="1" value="6"><output id="nno">6</output><label style="margin-left:14px">공차 d</label><input type="range" id="nd" min="1" max="3" step="1" value="1"><output id="ndo">1</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#nd','input',function(e){ self.s.d=+e.target.value; document.getElementById('ndo').textContent=e.target.value; E.blip(400,0.1); }); },
    draw:function(E){ var ctx=E.ctx, n=this.s.n, d=this.s.d, a1=1, an=a1+(n-1)*d, pair=a1+an;
      var cellW=Math.min(48,(E.W*0.56)/n), x0=E.W/2-(n*cellW)/2, bot=E.H*0.72, unit=(E.H*0.50)/pair;
      // 아래 막대 = a_i(파랑), 그 위에 거꾸로 쓴 a_(n+1−i)(주황)를 쌓으면 모든 열의 높이가 a₁+aₙ 로 같아진다
      var total=0;
      for(var i=0;i<n;i++){ var lo=a1+i*d, hi=a1+(n-1-i)*d; total+=lo;
        ctx.fillStyle='rgba(122,184,255,0.45)'; ctx.fillRect(x0+i*cellW, bot-lo*unit, cellW-3, lo*unit);
        ctx.fillStyle='rgba(255,178,122,0.4)'; ctx.fillRect(x0+i*cellW, bot-(lo+hi)*unit, cellW-3, hi*unit);
        ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center';
        if(lo*unit>16) ctx.fillText(lo, x0+i*cellW+cellW/2-1, bot-lo*unit/2+4);
        if(hi*unit>16) ctx.fillText(hi, x0+i*cellW+cellW/2-1, bot-lo*unit-hi*unit/2+4); }
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; ctx.strokeRect(x0, bot-pair*unit, n*cellW-3, pair*unit);
      ctx.fillStyle='#cfcdc6'; ctx.font='600 13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('가로 n = '+n+'  (항의 개수)', x0+n*cellW/2, bot+18);
      ctx.save(); ctx.translate(x0-14, bot-pair*unit/2); ctx.rotate(-Math.PI/2); ctx.fillText('세로 a₁+aₙ = '+a1+'+'+an+' = '+pair, 0, 0); ctx.restore();
      var sum=n*pair/2;
      ctx.fillStyle='#8fe3b5'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('직접 더한 값 = '+total+'   (공식 n(a₁+aₙ)/2 = '+n+'·'+pair+'/2 = '+sum+')', 14, E.H*0.09);
      E.big('a₁+…+aₙ = n(a₁+aₙ)/2 = '+n+'·'+pair+'/2 = '+sum, '오름+내림 계단 = 직사각형 n×(a₁+aₙ) → 합은 그 절반 (가우스!)'); }
  },

  // 13.1d 무한등비급수 — 14장 극한 예고
  { id:'ch13_04',
    enter:function(E){ this.s={k:1}; E.setOn([]); },
    tap:function(E){ if(this.s.k<10) this.s.k++; else this.s.k=1; E.blip(500+this.s.k*40,0.12); },
    draw:function(E){ var ctx=E.ctx, k=this.s.k, L=E.W*0.64, x0=E.W*0.18, y=E.H*0.46, hh=46;
      // 전체 길이 1 (목표)
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5; ctx.strokeRect(x0,y,L,hh);
      var sum=0, cur=0.5, px=x0, cols=['#7ab8ff','#8fe3b5','#ffb27a','#f4a0c0'];
      for(var i=0;i<k;i++){ var w=cur*L;
        ctx.globalAlpha=0.45; ctx.fillStyle=cols[i%4]; ctx.fillRect(px,y,w,hh); ctx.globalAlpha=1;
        ctx.strokeStyle=cols[i%4]; ctx.lineWidth=1; ctx.strokeRect(px,y,w,hh);
        if(w>26){ ctx.fillStyle='#fff'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('1/'+Math.pow(2,i+1), px+w/2, y+hh/2+4); }
        sum+=cur; px+=w; cur/=2; }
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('항 '+k+'개의 합 S = '+sum.toFixed(4)+',  남은 빈칸 = 1 − S = '+(1-sum).toFixed(4)+' (= 마지막 항 크기)', 14, E.H*0.20);
      ctx.fillText('공식으로: 첫째항 a = 1/2, 공비 r = 1/2 → a/(1−r) = (1/2)/(1 − 1/2) = '+((0.5)/(1-0.5)), 14, E.H*0.26);
      E.tapHint(E.W/2, y+hh+44, '▶ 항 더하기 ('+k+'개)', true);
      E.big('1/2 + 1/4 + … = '+sum.toFixed(4)+' → 1', '무한히 더해도 1을 넘지 않고 다가갑니다 — 합이 수렴! (14장 극한 예고)'); }
  },

  // ══════════ 13.2 수학적 귀납법 ══════════
  // 도미노
  { id:'ch13_05',
    enter:function(E){ this.s={fall:0,tgt:0,auto:false}; E.setOn([]); },
    tap:function(E){ var s=this.s, N=8;   // 설명 단위: 도미노 한 개씩 P(k)
      if(s.fall>=N){ s.fall=0; s.tgt=0; s.auto=false; E.blip(340,0.12); return; }
      s.tgt=Math.min(N, Math.floor(Math.max(s.fall,s.tgt||0)+1e-6)+1); s.auto=false; E.blip(560,0.14); },
    draw:function(E){ var s=this.s, ctx=E.ctx, N=8, baseY=E.H*0.62, x0=E.W*0.18, gap=(E.W*0.64)/N, dw=14, dh=64;
      var tgt=s.auto?N:(s.tgt||0); if(s.fall<tgt) s.fall=Math.min(tgt,s.fall+0.08); if(s.auto&&s.fall>=N)s.auto=false;
      for(var i=0;i<N;i++){ var x=x0+i*gap+gap/2;
        var lean=Math.max(0,Math.min(1, s.fall-i)); var ang=lean*Math.PI*0.42;
        ctx.save(); ctx.translate(x,baseY); ctx.rotate(-ang);
        ctx.fillStyle = (i===0)?'#ffb27a':(lean>=1?'rgba(143,227,181,0.85)':'rgba(122,184,255,0.8)');
        ctx.fillRect(-dw/2,-dh,dw,dh);
        ctx.restore();
        ctx.fillStyle='#6f6e7a'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('P('+(i+1)+')', x, baseY+16); }
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0,baseY); ctx.lineTo(x0+gap*N,baseY); ctx.stroke();
      if(s.fall<=0) E.tapHint(E.W/2, baseY+50, '▶ 첫 도미노 D · 자동 S', true);
      else if(s.fall>=N) E.tapHint(E.W/2, baseY+50, '↻ 다시 세우기 (D)', false);
      else if(!s.auto) E.tapHint(E.W/2, baseY+50, '▶ 다음 도미노 (D)', false);
      // 명제 P(n): 1+2+…+n = n(n+1)/2 — 지금까지 넘어간 도미노마다 실제로 확인
      var kf=Math.floor(s.fall+1e-9); if(kf>N)kf=N;
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('명제 P(n):  1 + 2 + … + n = n(n+1)/2', 14, E.H*0.09);
      if(kf>=1){ var sm=0; for(var q=1;q<=kf;q++) sm+=q; ctx.fillStyle='#8fe3b5';
        ctx.fillText('P('+kf+') 확인: 1+…+'+kf+' = '+sm+',  '+kf+'·'+(kf+1)+'/2 = '+(kf*(kf+1)/2)+'  → 참', 14, E.H*0.15); }
      if(kf>=2){ var k=kf-1, lhs=k*(k+1)/2+(k+1), rhs=(k+1)*(k+2)/2; ctx.fillStyle='#ffb27a';
        ctx.fillText('귀납 단계 (k='+k+'): P('+k+')의 우변 '+(k*(k+1)/2)+'에 다음 항 '+(k+1)+'을 더하면 '+lhs+' = (k+1)(k+2)/2 = '+rhs+'  → P('+(k+1)+')의 우변과 같음', 14, E.H*0.21); }
      E.big('P(1) 참 + [P(k) → P(k+1)] ⟹ 모든 n 에서 참', '수학적 귀납법 = 도미노! 첫 개를 넘기고, 다음을 넘긴다는 규칙이면 전부 넘어갑니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
