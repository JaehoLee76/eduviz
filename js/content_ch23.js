/* 제23장 수론 — 23.1 산술의 기본정리 · 23.2 합동식
   동작(behavior)만. 텍스트는 content/ch23.json */
(function(){
  var TAU=Math.PI*2;
  function primeFactors(n){ var f=[], d=2; while(d*d<=n){ while(n%d===0){ f.push(d); n/=d; } d++; } if(n>1)f.push(n); return f; }
  function gcd(a,b){ return b?gcd(b,a%b):a; }

  var scenes=[

  // ══════════ 23.1 소인수분해 = 산술의 기본정리 ══════════
  { id:'ch23_01',
    enter:function(E){ this.s={n:60}; E.setOn([]);
      E.controls('<div class="ctrl"><label>수 n</label><input type="range" id="nn" min="12" max="96" step="1" value="60"><output id="nno">60</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(420+self.s.n,0.08); }); },
    draw:function(E){ var ctx=E.ctx, n=this.s.n, fs=primeFactors(n), cx=E.W/2, y=E.H*0.28;
      ctx.fillStyle='#cfcdc6'; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.fillText('n = '+n+'  의 소수 블록', cx, y-26);
      // 소수 블록
      var bw=52, gap=14, total=fs.length*bw+(fs.length-1)*gap, x0=cx-total/2;
      for(var i=0;i<fs.length;i++){ var x=x0+i*(bw+gap);
        ctx.fillStyle='rgba(143,227,181,0.22)'; ctx.strokeStyle='#8fe3b5'; ctx.lineWidth=2;
        if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,bw,bw,10);ctx.fill();ctx.stroke();}else{ctx.fillRect(x,y,bw,bw);ctx.strokeRect(x,y,bw,bw);}
        ctx.fillStyle='#8fe3b5'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(fs[i], x+bw/2, y+bw/2); ctx.textBaseline='alphabetic';
        if(i<fs.length-1){ ctx.fillStyle='#9b99a3'; ctx.font='600 20px sans-serif'; ctx.fillText('×', x+bw+gap/2, y+bw/2+7); } }
      // 소수가 아닌 블록으로 먼저 나누어 보아도, 끝까지 쪼개면 같은 소수 블록이 나오는지 실계산으로 확인
      var ly=y+bw+34, shown=0;
      ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      for(var a=2;a*a<=n&&shown<3;a++){ if(n%a!==0) continue; var b=n/a;
        var pf=primeFactors(a).concat(primeFactors(b)).sort(function(u,v){return u-v;}), same=(pf.join('×')===fs.join('×'));
        ctx.fillStyle=same?'#8fe3b5':'#f0888a';
        ctx.fillText(n+' = '+a+' × '+b+'  →  끝까지 쪼개면 '+pf.join(' × ')+(same?'  (같은 소수 블록)':'  (다름!)'), cx, ly+shown*26); shown++; }
      if(shown===0){ ctx.fillStyle='#9b99a3'; ctx.fillText(n+'은 소수라 1×'+n+' 말고는 곱으로 쪼갤 방법이 없습니다', cx, ly); }
      // 지수 표기
      var counts={}; fs.forEach(function(p){counts[p]=(counts[p]||0)+1;});
      var expr=Object.keys(counts).map(function(p){return counts[p]>1?p+'^'+counts[p]:p;}).join(' × ');
      E.big(n+' = '+expr, '산술의 기본정리 — 모든 자연수는 소수의 곱으로 단 한 가지로! (1장 소수 #10, 소수=수의 원자)'); }
  },

  // ══════════ 23.2 유클리드 호제법 ══════════
  { id:'ch23_02',
    enter:function(E){ this.s={a:48,b:36}; E.setOn([]);
      // 큰 수에서의 단계 수: 호제법 나눗셈 횟수를 미리 세어 둔다(고정 입력)
      var A=1234567890123, B=987654321987, x=A, y=B, st=0; while(y>0){ var r=x%y; x=y; y=r; st++; }
      this.s.big={A:A,B:B,g:x,steps:st,root:Math.floor(Math.sqrt(Math.min(A,B)))};
      E.controls('<div class="ctrl"><label>수 a</label><input type="range" id="ea" min="2" max="120" step="1" value="48"><output id="eao">48</output><label style="margin-left:14px">수 b</label><input type="range" id="eb" min="2" max="120" step="1" value="36"><output id="ebo">36</output></div>');
      var self=this;
      E.bind('#ea','input',function(e){ self.s.a=+e.target.value; document.getElementById('eao').textContent=e.target.value; E.blip(420,0.08); });
      E.bind('#eb','input',function(e){ self.s.b=+e.target.value; document.getElementById('ebo').textContent=e.target.value; E.blip(440,0.08); }); },
    draw:function(E){ var ctx=E.ctx, a=this.s.a, b=this.s.b, cx=E.W/2, y=E.H*0.20;
      // 큰 수가 위로 오도록 정렬(나눗셈 a=bq+r 표준형)
      var x=Math.max(a,b), yv=Math.min(a,b);
      ctx.font='600 17px sans-serif'; ctx.textAlign='center';
      var steps=[]; while(yv>0){ var q=Math.floor(x/yv), r=x%yv; steps.push(x+' = '+q+'×'+yv+' + '+r); x=yv; yv=r; }
      for(var i=0;i<steps.length;i++){ ctx.fillStyle=i===steps.length-1?'#ffb27a':'#cfcdc6'; ctx.fillText(steps[i], cx, y+i*30); }
      var g=gcd(a,b);
      ctx.fillStyle='#8fe3b5'; ctx.font='600 15px sans-serif'; ctx.fillText('나머지가 0이 되기 직전에 나눈 수 = 최대공약수', cx, y+steps.length*30+22);
      // 큰 수에서의 비교
      var B=this.s.big; ctx.fillStyle='#ffd27a'; ctx.font='13px sans-serif';
      ctx.fillText('큰 수 예) gcd('+B.A+', '+B.B+') = '+B.g+' : 호제법은 나눗셈 '+B.steps+'번이면 끝, 소인수분해로 하려면 약 '+B.root+'까지 나눠 보아야 합니다', cx, y+steps.length*30+50);
      E.big('gcd('+a+', '+b+') = '+g, '유클리드 호제법 — 큰 수를 작은 수로 나눈 나머지로 계속 바꿉니다. 가장 오래된 알고리즘!'); }
  },

  // ══════════ 23.2 합동식 (시계 산술) ══════════
  { id:'ch23_03',
    enter:function(E){ this.s={n:17}; E.setOn([]);
      E.controls('<div class="ctrl"><label>수 (mod 12)</label><input type="range" id="nn" min="-24" max="36" step="1" value="17"><output id="nno">17</output></div>');
      var self=this; E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(440,0.1); }); },
    draw:function(E){ var ctx=E.ctx, n=this.s.n, m=12, r=((n%m)+m)%m, cx=E.W/2, cy=E.H*0.36, R=Math.min(E.H*0.22,E.W*0.18);
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,R,0,TAU); ctx.stroke();
      for(var i=0;i<m;i++){ var t=-Math.PI/2 + i*TAU/m, x=cx+R*Math.cos(t), y=cy+R*Math.sin(t), on=(i===r);
        ctx.fillStyle=on?'#ffb27a':'#6f6e7a'; ctx.font=on?'600 16px sans-serif':'13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(i===0?'0(=12)':i, x, y); ctx.textBaseline='alphabetic';
        if(on){ ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,14,0,TAU); ctx.stroke(); } }
      // 바늘
      var tt=-Math.PI/2 + r*TAU/m; ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+R*0.7*Math.cos(tt),cy+R*0.7*Math.sin(tt)); ctx.stroke();
      ctx.fillStyle='#ffb27a'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText(n+' mod 12 = '+r, cx, cy+R+30);
      // 합동은 곱셈과 어울린다: n×5 를 바로 12로 나눈 나머지 = (n의 나머지)×5 를 12로 나눈 나머지
      var full=n*5, fr=((full%m)+m)%m, part=r*5, pr=((part%m)+m)%m;
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif';
      ctx.fillText(n+' × 5 = '+full+' → 12로 나눈 나머지 '+fr+'    |    ('+n+'의 나머지 '+r+') × 5 = '+part+' → 12로 나눈 나머지 '+pr+(fr===pr?'   같습니다':'   다릅니다'), cx, cy+R+56);
      E.big(n+' ≡ '+r+'  (mod 12)', '합동식 = 시계 산술! 12로 나눈 나머지가 같으면 합동. '+n+'시는 '+r+'시와 같습니다'); }
  },

  // ══════════ 23.2 합동의 응용 (거듭제곱 주기) ══════════
  { id:'ch23_04',
    enter:function(E){ this.s={k:1,b:3}; E.setOn([]);
      E.controls('<div class="ctrl"><label>지수 k</label><input type="range" id="kk" min="1" max="20" step="1" value="1"><output id="kko">1</output><label style="margin-left:14px">밑 b</label><input type="range" id="bb" min="2" max="9" step="1" value="3"><output id="bbo">3</output></div>');
      var self=this; E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#bb','input',function(e){ self.s.b=+e.target.value; document.getElementById('bbo').textContent=e.target.value; E.blip(480,0.1); }); },
    draw:function(E){ var ctx=E.ctx, k=this.s.k, b=this.s.b, cx=E.W/2, y=E.H*0.26;
      // b^i 의 일의 자리(= mod 10)를 되풀이될 때까지 직접 계산: 다음 값은 직전 값에 b 를 곱해 10으로 나눈 나머지
      var cyc=[], v=1; for(var q=0;q<10;q++){ v=(v*b)%10; if(cyc.length&&v===cyc[0])break; cyc.push(v); }
      var per=cyc.length, bw=56, gap=12, total=per*bw+(per-1)*gap, x0=cx-total/2;
      for(var i=0;i<per;i++){ var on=((k-1)%per===i), x=x0+i*(bw+gap);
        ctx.fillStyle=on?'rgba(255,178,122,0.25)':'rgba(122,184,255,0.12)'; ctx.strokeStyle=on?'#ffb27a':'#7ab8ff'; ctx.lineWidth=2;
        if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,bw,bw,10);ctx.fill();ctx.stroke();}else{ctx.fillRect(x,y,bw,bw);ctx.strokeRect(x,y,bw,bw);}
        ctx.fillStyle=on?'#ffb27a':'#cfcdc6'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(cyc[i], x+bw/2, y+bw/2); ctx.textBaseline='alphabetic';
        ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif'; ctx.fillText(b+'^'+(i+1), x+bw/2, y+bw+16); }
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('↻ '+per+'개마다 반복 (주기 '+per+')', cx, y+bw+44);
      // b^k 를 정확히 계산(큰 정수)해 일의 자리를 직접 읽는다
      var exact=(BigInt(b)**BigInt(k)), digit=Number(exact%10n), last=cyc[(k-1)%per];
      ctx.fillStyle='#cfcdc6'; ctx.font='14px sans-serif'; ctx.fillText(b+'^'+k+' = '+exact.toString()+'   →  일의 자리 '+digit+'   (주기 표에서 '+(((k-1)%per)+1)+'번째 칸 = '+last+')', cx, y+bw+72);
      // 지수 100: 100번 곱하면서 매번 10으로 나눈 나머지만 남긴 값 vs 주기로 읽은 값
      var w=1; for(var z=0;z<100;z++) w=(w*b)%10;
      ctx.fillStyle='#8fe3b5'; ctx.font='600 14px sans-serif';
      ctx.fillText(b+'^100 : 100 ÷ '+per+' 의 나머지 '+(100%per)+(100%per===0?' → 주기의 '+per+'번째 칸':' → 주기의 '+(100%per)+'번째 칸')+' = '+cyc[(100-1)%per]+',  100번 곱해 나머지만 남기면 '+w+(w===cyc[(100-1)%per]?'  (일치)':'  (불일치)'), cx, y+bw+100);
      E.big(b+'^'+k+' 의 일의 자리 = '+digit, '합동 응용 — '+b+'의 거듭제곱 일의 자리는 '+cyc.join(', ')+' 주기 '+per+'로 반복. '+b+'^100의 일의자리도 즉시! (암호·RSA의 토대)'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
