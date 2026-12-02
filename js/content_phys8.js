/* 물리학 제8장 파동 — 진행파·v=fλ(줄 시뮬)·중첩·정상파(유한차분 파동방정식)·도플러
   줄(매질)을 점들로 나눠 파동방정식 ∂²y/∂t²=(T/μ)∂²y/∂x²를 매 프레임 적분한다(9.2 진행파·9.4 정상파).
   9.2 의 파장·속력·진동수는 시뮬 결과에서 측정한다. 중첩·도플러는 파동함수와 파면 기하에서 계산.
   텍스트=content/phys8.json. 엔진=js/physlab.js(공유), js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', TXT='#dfeefb';
  var SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'};
  function sci(x,d){ var e=x.toExponential(d==null?1:d).split('e'), ex=String(parseInt(e[1],10)).split('').map(function(c){return SUP[c]||c;}).join(''); return e[0]+'×10'+ex; }
  function txt(ctx,s,x,y,col,fs,al){ ctx.fillStyle=col; ctx.font=(fs||13)+'px sans-serif'; ctx.textAlign=al||'center'; ctx.fillText(s,x,y); }

  var scenes=[

  // ══════════ 9.1 파동이란 — 매질은 제자리, 패턴만 전파 ══════════
  { id:'phys8_01',
    enter:function(E){ var self=this; this.s={t:0,f:0.6,A:1};
      E.controls('<div class="ctrl"><label>진동수 f (Hz)</label><input type="range" id="ff" min="0.3" max="1.4" step="0.1" value="0.6"><output id="ffo">0.6</output>'
        +'<label style="margin-left:14px">진폭 A (m)</label><input type="range" id="aa" min="0.4" max="1.4" step="0.1" value="1.0"><output id="aao">1.0</output></div>');
      E.bind('#ff','input',function(e){ self.s.f=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.f*200,0.07); });
      E.bind('#aa','input',function(e){ self.s.A=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(1); E.blip(380,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var c=3, lam=c/s.f, k=2*Math.PI/lam, w=2*Math.PI*s.f, midY=H*0.30, x0=W*0.08, x1=W*0.92, sc=H*0.12;
      function Y(xx){ return midY - s.A*sc*Math.sin(k*xx - w*s.t); }
      txt(ctx,'횡파: 줄·물결·빛 (진동 방향이 진행 방향과 수직)',x0,H*0.08,TXT,13,'left');
      ctx.fillStyle='rgba(122,184,255,0.5)';
      for(var px=x0; px<=x1; px+=14){ var xu=(px-x0)/(x1-x0)*10; ctx.beginPath(); ctx.arc(px, Y(xu), 2.5, 0, 7); ctx.fill(); }
      ctx.strokeStyle=BLU; ctx.lineWidth=2; ctx.beginPath();
      for(var i=0;i<=200;i++){ var xu2=i/200*10, X=x0+(x1-x0)*i/200, y=Y(xu2); if(i===0)ctx.moveTo(X,y); else ctx.lineTo(X,y); } ctx.stroke();
      var mxu=5, mX=x0+(x1-x0)*0.5, mY=Y(mxu);
      ctx.strokeStyle='rgba(255,178,122,0.4)'; ctx.lineWidth=1; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(mX,midY-sc*1.4-6); ctx.lineTo(mX,midY+sc*1.4+6); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(mX,mY,8,0,7); ctx.fill();
      txt(ctx,'이 점은 위아래로만!',mX,midY+sc*1.4+24,ORA,13);
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(mX+14,midY); ctx.lineTo(mX+14,midY-s.A*sc); ctx.stroke();
      txt(ctx,'진폭 A = '+s.A.toFixed(1)+' m',mX+20,midY-s.A*sc/2,ORA,13,'left');
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(W*0.62,midY-sc*1.4-14); ctx.lineTo(W*0.78,midY-sc*1.4-14); ctx.stroke();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.moveTo(W*0.78,midY-sc*1.4-14); ctx.lineTo(W*0.78-9,midY-sc*1.4-19); ctx.lineTo(W*0.78-9,midY-sc*1.4-9); ctx.fill();
      txt(ctx,'파동 진행 (속력 '+c.toFixed(0)+' m/s)',W*0.70,midY-sc*1.4-22,GRN,13);
      // 종파: 같은 파동을 점들이 진행 방향으로 앞뒤로 움직이는 모양으로 그림
      var yL=H*0.74, dm=0.32*s.A*((x1-x0)/10*lam)/(2*Math.PI);
      txt(ctx,'종파: 소리 (진동 방향이 진행 방향과 나란함) — 점이 몰린 곳이 압축',x0,H*0.58,TXT,13,'left');
      for(var px2=x0; px2<=x1; px2+=14){ var xu3=(px2-x0)/(x1-x0)*10, disp=Math.sin(k*xu3 - w*s.t), cx=px2+dm*disp, dens=Math.cos(k*xu3 - w*s.t);
        ctx.fillStyle='rgba(143,227,181,'+(0.45+0.4*Math.max(0,-dens))+')'; ctx.beginPath(); ctx.arc(cx,yL-12,3,0,7); ctx.fill();
        ctx.fillStyle='rgba(143,227,181,'+(0.45+0.4*Math.max(0,-dens))+')'; ctx.beginPath(); ctx.arc(cx,yL,3,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(cx,yL+12,3,0,7); ctx.fill(); }
      txt(ctx,'진동수 f = '+s.f.toFixed(1)+' Hz   파장 λ = v/f = '+lam.toFixed(1)+' m',W/2,H*0.90,DIM,13);
      E.tapHint(W/2, H*0.94, '패턴은 흘러가도 입자(주황)는 제자리에서 진동', true);
      E.big('파동 = 패턴(에너지)의 전파, 매질은 제자리 진동', '파동은 매질을 실어 나르지 않고 패턴과 에너지만 전달합니다.'); }
  },

  // ══════════ 9.2 파동의 요소 v = fλ — 줄 시뮬레이션에서 잰다 ══════════
  { id:'phys8_02',
    enter:function(E){ var self=this; this.s={f:0.6,T:0.9,mu:0.1,A:0.5,N:301,L:24,t:0};
      this.s.dx=this.s.L/(this.s.N-1);
      this.initW();
      E.controls('<div class="ctrl"><label>진동수 f (Hz)</label><input type="range" id="ff" min="0.4" max="1.5" step="0.1" value="0.6"><output id="ffo">0.6</output>'
        +'<label style="margin-left:14px">줄의 장력 T (N)</label><input type="range" id="tn" min="0.4" max="2.5" step="0.1" value="0.9"><output id="tno">0.9</output></div>');
      E.bind('#ff','input',function(e){ self.s.f=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); self.initW(); E.blip(300+self.s.f*200,0.07); });
      E.bind('#tn','input',function(e){ self.s.T=+e.target.value; document.getElementById('tno').textContent=(+e.target.value).toFixed(1); self.initW(); E.blip(280+self.s.T*60,0.07); });
      E.setOn([]); },
    initW:function(){ var s=this.s, i, c=Math.sqrt(s.T/s.mu), k=2*Math.PI*s.f/c, w=2*Math.PI*s.f; s.y=[]; s.vy=[];
      for(i=0;i<s.N;i++){ var x=i*s.dx; s.y[i]=-s.A*Math.sin(k*x); s.vy[i]=s.A*w*Math.cos(k*x); }
      s.ts=0; s.trk=null; s.v=null; s.lam=null; },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, N=s.N, dx=s.dx, c=Math.sqrt(s.T/s.mu), w=2*Math.PI*s.f, i;
      // 왼쪽 끝을 진동수 f 로 흔들면서 줄(장력 T, 선밀도 μ)의 파동방정식을 적분. 오른쪽은 파동을 서서히 흡수
      if(!E.frozen){ var sub=3, h=1/60/sub, c2=c*c/(dx*dx), st;
        for(st=0;st<sub;st++){
          for(i=1;i<N-1;i++){ var xm=i*dx, g=xm>19?8*Math.pow((xm-19)/5,2):0; s.vy[i]+=(c2*(s.y[i-1]-2*s.y[i]+s.y[i+1]) - g*s.vy[i])*h; }
          for(i=1;i<N-1;i++) s.y[i]+=s.vy[i]*h;
          s.ts+=h; s.y[0]=s.A*Math.sin(w*s.ts); s.y[N-1]=0; }
        s.t+=1/60; }
      var x0=W*0.06, x1=W*0.94, midY=H*0.36, sc=H*0.26;
      function X(j){ return x0+(x1-x0)*j/(N-1); } function Yp(j){ return midY - s.y[j]*sc; }
      ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0,midY); ctx.lineTo(x1,midY); ctx.stroke();
      ctx.strokeStyle=BLU; ctx.lineWidth=2.5; ctx.beginPath(); for(i=0;i<N;i++){ if(i===0)ctx.moveTo(X(i),Yp(i)); else ctx.lineTo(X(i),Yp(i)); } ctx.stroke();
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(X(0),Yp(0),6,0,7); ctx.fill();
      txt(ctx,'흔드는 손 (진동수 f)',X(0)+8,midY+sc*0.5+22,ORA,12,'left');
      // 측정 1) 마루 위치 추적으로 속력, 2) 영점 통과 간격으로 파장
      var peaks=[], z=[], lo=Math.round(0.5/dx), hi=Math.round(17.5/dx);
      for(i=lo;i<hi;i++){ var isPk=s.y[i]>0.5*s.A; for(var q=i-6;isPk&&q<=i+6;q++){ if(s.y[q]>s.y[i]||(s.y[q]===s.y[i]&&q<i)) isPk=false; }
        if(isPk){ var d=s.y[i-1]-2*s.y[i]+s.y[i+1]; peaks.push((i+(d!==0?0.5*(s.y[i-1]-s.y[i+1])/d:0))*dx); }
        if((s.y[i-1]<0)!==(s.y[i]<0)){ z.push((i-1+(0-s.y[i-1])/(s.y[i]-s.y[i-1]))*dx); } }
      if(!E.frozen){
        if(s.trk){ var best=null,bd=0.25,j; for(j=0;j<peaks.length;j++){ var dd=Math.abs(peaks[j]-s.trk.x); if(dd<bd){ bd=dd; best=peaks[j]; } }
          if(best==null||best>17){ s.trk=null; } else { s.trk.x=best; if(s.t-s.trk.t0>0.7) s.v=(best-s.trk.x0)/(s.t-s.trk.t0); } }
        if(!s.trk){ for(i=0;i<peaks.length;i++){ if(peaks[i]>1.0){ s.trk={x:peaks[i],x0:peaks[i],t0:s.t}; break; } } }
        if(z.length>=2){ var sp=0; for(i=1;i<z.length;i++) sp+=z[i]-z[i-1]; var lam=2*sp/(z.length-1); s.lam=(s.lam==null)?lam:s.lam*0.9+lam*0.1; } }
      if(s.trk){ var tx=x0+(x1-x0)*s.trk.x/s.L; ctx.strokeStyle=ORA; ctx.lineWidth=1.5; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(tx,midY-sc*0.62); ctx.lineTo(tx,midY+sc*0.4); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(tx,midY-s.A*sc,5,0,7); ctx.fill(); txt(ctx,'따라가는 마루',tx,midY+sc*0.4+16,ORA,12); }
      if(peaks.length>=2){ var X1=x0+(x1-x0)*peaks[0]/s.L, X2=x0+(x1-x0)*peaks[1]/s.L, topY=midY-s.A*sc-18;
        ctx.strokeStyle=GRN; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(X1,topY); ctx.lineTo(X2,topY); ctx.moveTo(X1,topY-5); ctx.lineTo(X1,midY-s.A*sc); ctx.moveTo(X2,topY-5); ctx.lineTo(X2,midY-s.A*sc); ctx.stroke();
        txt(ctx,'λ = '+(peaks[1]-peaks[0]).toFixed(2)+' m',(X1+X2)/2,topY-8,GRN,13); }
      var vm=s.v, lm=s.lam, ok=(vm!=null&&lm!=null);
      txt(ctx,'장력 T = '+s.T.toFixed(1)+' N, 선밀도 μ = '+s.mu.toFixed(2)+' kg/m  →  장력과 밀도가 정하는 속력 √(T/μ) = '+c.toFixed(2)+' m/s',W/2,H*0.62,DIM,13);
      txt(ctx,'잰 값 —  진동수 f = '+s.f.toFixed(1)+' Hz (손이 정함),   파장 λ = '+(lm==null?'…':lm.toFixed(2))+' m (영점 간격)',W/2,H*0.70,TXT,13);
      txt(ctx,'속력 v = '+(vm==null?'…':vm.toFixed(2))+' m/s (마루가 나아간 거리 ÷ 걸린 시간)',W/2,H*0.77,TXT,13);
      txt(ctx,ok?(('f × λ = '+s.f.toFixed(1)+' × '+lm.toFixed(2)+' = '+(s.f*lm).toFixed(2)+' m/s   '+(Math.abs(s.f*lm-vm)<=0.08*vm?'(잰 속력 '+vm.toFixed(2)+' m/s 와 같음)':'(잰 속력 '+vm.toFixed(2)+' m/s, 차이 '+(Math.abs(s.f*lm-vm)/vm*100).toFixed(0)+'% — 파장이 길어 측정이 거칩니다)'))):'측정 중…',W/2,H*0.85,GRN,15);
      E.tapHint(W/2, H*0.92, '진동수를 바꾸면 λ만 달라지고, 장력을 바꾸면 v가 달라집니다', true);
      E.big(ok?('v = f·λ = '+s.f.toFixed(1)+' × '+lm.toFixed(2)+' = '+(s.f*lm).toFixed(2)+' m/s'):'v = f·λ — 측정 중', '속력은 매질이 정하고, 진동수는 흔드는 쪽이 정하며, 파장은 그 둘의 비로 따라옵니다.'); }
  },

  // ══════════ 9.3 중첩과 간섭 — 보강과 상쇄 ══════════
  { id:'phys8_03',
    enter:function(E){ var self=this; this.s={t:0,sign:1};
      E.controls('<div class="ctrl"><label>오른쪽 펄스 (+1 위로 솟음 / −1 아래로 꺼짐)</label><input type="range" id="sg" min="-1" max="1" step="2" value="1"><output id="sgo">+1</output></div>');
      E.bind('#sg','input',function(e){ self.s.sign=+e.target.value; document.getElementById('sgo').textContent=(self.s.sign>0?'+1':'−1'); E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var midY=H*0.46, x0=W*0.08, x1=W*0.92, sc=H*0.18, span=10, c=2.2;
      var period=(span+3)/c, tt=(s.t%period);   // 두 펄스가 양쪽에서 들어와 서로 지나 반대편으로 나가면 다시 시작
      var p1c=-1.5+c*tt, p2c=11.5-c*tt;
      function pulse(xu,center,amp){ var d=(xu-center)/0.7; return amp*Math.exp(-d*d); }
      function Y(xu){ return pulse(xu,p1c,1) + pulse(xu,p2c,s.sign); }
      [[p1c,1,'rgba(95,214,168,0.35)'],[p2c,s.sign,'rgba(244,160,192,0.35)']].forEach(function(p){
        ctx.strokeStyle=p[2]; ctx.lineWidth=1.5; ctx.beginPath();
        for(var i=0;i<=200;i++){ var xu=i/200*span, X=x0+(x1-x0)*i/200, y=midY-pulse(xu,p[0],p[1])*sc; if(i===0)ctx.moveTo(X,y); else ctx.lineTo(X,y); } ctx.stroke(); });
      ctx.strokeStyle=BLU; ctx.lineWidth=2.5; ctx.beginPath(); var ymax=0;
      for(var j=0;j<=200;j++){ var xu2=j/200*span, X2=x0+(x1-x0)*j/200, yy=Y(xu2), y2=midY-yy*sc; if(Math.abs(yy)>ymax)ymax=Math.abs(yy); if(j===0)ctx.moveTo(X2,y2); else ctx.lineTo(X2,y2); } ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0,midY); ctx.lineTo(x1,midY); ctx.stroke();
      ctx.font='13px sans-serif'; ctx.textAlign='center';
      if(p1c>=0&&p1c<=span){ txt(ctx,'펄스 1',x0+(x1-x0)*p1c/span,midY-sc-8,GRN,13); }
      if(p2c>=0&&p2c<=span){ txt(ctx,'펄스 2',x0+(x1-x0)*p2c/span,(s.sign>0?midY-sc-8:midY+sc+18),PNK,13); }
      txt(ctx,'합(중첩) y = y₁ + y₂   (파랑)',x0,H*0.80,BLU,13,'left');
      txt(ctx,'지금 합의 가장 큰 변위 = '+ymax.toFixed(2)+'   (펄스 하나의 높이는 1)',x0,H*0.86,TXT,13,'left');
      E.tapHint(W/2, H*0.93, '두 펄스가 만나는 순간 보강(+)·상쇄(−)', true);
      E.big(s.sign>0?'보강 간섭 — 만나면 더 커진다':'상쇄 간섭 — 만나면 사라진다', '두 파동이 겹치면 변위가 그대로 더해집니다.'); }
  },

  // ══════════ 9.4 정상파 — 줄(매질) 파동방정식 시뮬 + 배음 ══════════
  { id:'phys8_04',
    enter:function(E){ var self=this; this.s={n:2,N:64,c:2,L:2};   // 줄 길이 2 m, 줄 위 파동 속력 2 m/s
      this.initMode(); E.setOn([]);
      E.controls('<div class="ctrl"><label>배음 번호 n (정상파 모양)</label><input type="range" id="nn" min="1" max="5" step="1" value="2"><output id="nno">2</output></div>');
      E.bind('#nn','input',function(e){ self.s.n=+e.target.value; document.getElementById('nno').textContent=e.target.value; self.initMode(); E.blip(200+self.s.n*120,0.08); }); },
    initMode:function(){ var s=this.s, N=s.N; s.y=[]; s.vy=[]; s.tt=0; s.zc=[]; s.fm=null; s.prev=0;
      for(var i=0;i<N;i++){ s.y[i]=Math.sin(s.n*Math.PI*i/(N-1)); s.vy[i]=0; } },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, N=s.N, c=s.c, dx=s.L/(N-1);
      // 파동방정식 유한차분 적분(양끝 고정): ∂²y/∂t² = c² ∂²y/∂x²
      var sub=10, h=1/60/sub;
      if(!E.frozen){ for(var t=0;t<sub;t++){ for(var i=1;i<N-1;i++){ var a=c*c*(s.y[i-1]-2*s.y[i]+s.y[i+1])/(dx*dx); s.vy[i]+=a*h; }
          for(i=1;i<N-1;i++) s.y[i]+=s.vy[i]*h; s.y[0]=0; s.y[N-1]=0; }
        s.tt+=1/60;
        // 첫 번째 배의 변위가 위로 영점을 지나는 시각의 간격 = 주기 → 진동수 측정
        var ai=Math.round((N-1)/(2*s.n)), cur=s.y[ai];
        if(s.prev<0 && cur>=0){ s.zc.push(s.tt); if(s.zc.length>4)s.zc.shift(); if(s.zc.length>=2) s.fm=1/(s.zc[s.zc.length-1]-s.zc[s.zc.length-2]); }
        s.prev=cur; }
      var x0=W*0.10, x1=W*0.90, midY=H*0.36, sc=H*0.16;
      function X(i){ return x0+(x1-x0)*i/(N-1); } function Y(i){ return midY - s.y[i]*sc; }
      ctx.fillStyle=DIM; ctx.beginPath(); ctx.arc(X(0),midY,6,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(X(N-1),midY,6,0,7); ctx.fill();
      ctx.strokeStyle=BLU; ctx.lineWidth=2.5; ctx.beginPath();
      for(var k=0;k<N;k++){ if(k===0)ctx.moveTo(X(k),Y(k)); else ctx.lineTo(X(k),Y(k)); } ctx.stroke();
      ctx.fillStyle=PNK;
      for(var m=0;m<=s.n;m++){ var xi=Math.round(m/s.n*(N-1)); ctx.beginPath(); ctx.arc(X(xi),midY,3.5,0,7); ctx.fill(); }
      ctx.fillStyle=ORA;
      for(var an=0;an<s.n;an++){ var ai2=Math.round((an+0.5)/s.n*(N-1)); ctx.beginPath(); ctx.arc(X(ai2),Y(ai2),4,0,7); ctx.fill(); }
      txt(ctx,'● 마디(node) — 움직이지 않는 점 (양끝 포함 '+(s.n+1)+'개)',W*0.30,H*0.58,PNK,12);
      txt(ctx,'● 배(antinode) — 가장 크게 진동 ('+s.n+'개)',W*0.72,H*0.58,ORA,12);
      var lam=2*s.L/s.n, fth=s.n*c/(2*s.L);
      txt(ctx,'줄 길이 L = '+s.L.toFixed(1)+' m, 줄 위 파동 속력 v = '+c.toFixed(1)+' m/s',W/2,H*0.68,DIM,13);
      txt(ctx,'정상파 조건 L = n·λ/2  →  λ = 2L/n = '+lam.toFixed(2)+' m,   f = v/λ = n·v/(2L) = '+fth.toFixed(2)+' Hz',W/2,H*0.75,TXT,13);
      txt(ctx,'잰 진동수 (배가 위로 영점을 지나는 간격에서) = '+(s.fm==null?'…':s.fm.toFixed(2)+' Hz'),W/2,H*0.82,GRN,14);
      var name=['기본 진동(1배음)','2배음','3배음','4배음','5배음'][s.n-1];
      E.tapHint(W/2, H*0.92, '배음 번호 n을 바꿔 마디·배 패턴과 진동수를 보세요 (양끝 고정)', true);
      E.big('정상파 '+name+' — 마디 '+(s.n+1)+'개, 배 '+s.n+'개', '양끝이 묶인 줄은 L = n·λ/2 를 만족하는 모양만 정상파로 섭니다.'); }
  },

  // ══════════ 9.5 도플러 효과 — 다가오면 높고, 멀어지면 낮다 ══════════
  { id:'phys8_05',
    enter:function(E){ var self=this; this.s={vs:1.2,X0:-5.5,T:0,nextE:0,ev:[]};
      E.controls('<div class="ctrl"><label>음원 속력 vs (소리 속력 c = 3)</label><input type="range" id="vv" min="0" max="4.5" step="0.1" value="1.2"><output id="vvo">1.2</output></div>');
      E.bind('#vv','input',function(e){ self.s.vs=+e.target.value; document.getElementById('vvo').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.vs*120,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, i;
      var c=3, dtE=1.0, f=1;   // 음속 c=3(길이/초), 음원은 1초마다 파면 하나(진동수 f=1 Hz)를 내보낸다
      if(!E.frozen){ s.T+=1/60; s.X0+=s.vs/60;
        if(s.T>=s.nextE){ s.ev.push({x:s.X0,t:s.T}); s.nextE+=dtE; }
        if(s.X0>5.5){ s.X0=-5.5; s.T=0; s.nextE=0; s.ev=[]; } }
      var cy=H*0.46, ox=W*0.5, sc=Math.min(W,H)*0.058;
      function SX(x){ return ox+x*sc; }
      var M=7, recent=s.ev.slice(-M);
      for(i=0;i<recent.length;i++){ var e1=recent[i], age=s.T-e1.t, rad=c*age*sc, al=Math.max(0.12,0.6-age*0.06);
        ctx.strokeStyle='rgba(122,184,255,'+al.toFixed(2)+')'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(SX(e1.x),cy,rad,0,7); ctx.stroke(); }
      // 마하 원뿔(음원이 소리보다 빠를 때): 가장 오래된 파면의 접선 — 파면 반지름과 음원까지 거리에서 각도를 잰다
      var M1=vsOver(s.vs,c), theta=null;
      if(M1 && recent.length>=2){ var o=recent[0], ao=s.T-o.t, r0=c*ao, d0=s.X0-o.x; if(d0>r0){ theta=Math.asin(r0/d0);
        ctx.strokeStyle=ORA; ctx.lineWidth=2; var L=Math.min(W,H)*0.9; [-1,1].forEach(function(sg){ ctx.beginPath(); ctx.moveTo(SX(s.X0),cy); ctx.lineTo(SX(s.X0)-L*Math.cos(theta),cy+sg*L*Math.sin(theta)); ctx.stroke(); }); } }
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(SX(s.X0), cy, 8, 0, 7); ctx.fill();
      if(s.vs>0.05){ ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(SX(s.X0)+12,cy); ctx.lineTo(SX(s.X0)+12+24,cy); ctx.stroke();
        ctx.fillStyle=ORA; ctx.beginPath(); ctx.moveTo(SX(s.X0)+12+24,cy); ctx.lineTo(SX(s.X0)+12+16,cy-5); ctx.lineTo(SX(s.X0)+12+16,cy+5); ctx.fill(); }
      // 듣는 사람(길 앞과 뒤에 서 있음)
      [[6.4,'앞쪽 듣는 사람',GRN],[-6.4,'뒤쪽 듣는 사람',PNK]].forEach(function(P){ ctx.fillStyle=P[2]; ctx.beginPath(); ctx.arc(SX(P[0]),cy+sc*0.9,6,0,7); ctx.fill(); txt(ctx,P[1],SX(P[0]),cy+sc*0.9+22,P[2],12); });
      // 파면 간격을 직접 잰다: 가장 최근 두 파면의 앞쪽 가장자리 / 뒤쪽 가장자리 사이
      var ff=null, fb=null, lf=null, lb=null;
      if(recent.length>=2){ var a=recent[recent.length-1], b=recent[recent.length-2], ra=c*(s.T-a.t), rb=c*(s.T-b.t);
        lf=(b.x+rb)-(a.x+ra); lb=(a.x-ra)-(b.x-rb); if(lf>0.02) ff=c/lf; if(lb>0.02) fb=c/lb; }
      if(ff!=null){ s.kf=ff; s.klf=lf; } else if(s.kf&&s.vs<=c){ ff=s.kf; lf=s.klf; }
      if(fb!=null){ s.kb=fb; s.klb=lb; } else if(s.kb){ fb=s.kb; lb=s.klb; }
      var near=Math.abs(s.vs-c)<0.05;
      var txF=near?'앞쪽: 음원이 자기 파면과 함께 달려 파면이 한곳에 쌓입니다 (f′ → 무한대)':
              (s.vs>c?'앞쪽: 음원이 소리보다 빨라 소리가 먼저 닿지 못합니다 (소닉붐 전까지 조용)':
              (ff==null?'앞쪽: 측정 중…':'앞쪽 파면 간격 λ′ = '+lf.toFixed(2)+'  →  f′ = c/λ′ = '+ff.toFixed(2)+' Hz  (원래 f = 1 Hz, 높은 음)'));
      var txB=fb==null?'뒤쪽: 측정 중…':'뒤쪽 파면 간격 λ′ = '+lb.toFixed(2)+'  →  f′ = c/λ′ = '+fb.toFixed(2)+' Hz  (낮은 음)';
      txt(ctx,txF,W*0.97,H*0.12,GRN,13,'right'); txt(ctx,txB,W*0.03,H*0.22,PNK,13,'left');
      txt(ctx,'마하수 M = vs/c = '+(s.vs/c).toFixed(2),W*0.03,H*0.12,TXT,13,'left');
      if(theta!=null) txt(ctx,'★ 음속 돌파 — 충격파(소닉붐)! 마하각 θ = '+(theta*180/Math.PI).toFixed(0)+'° (sin θ = c/vs)',W/2,H*0.90,ORA,14);
      E.tapHint(W/2, H*0.95, '음원이 빠를수록 앞은 촘촘(고음)·뒤는 성김(저음), 소리보다 빠르면 원뿔 충격파', true);
      E.big(theta!=null?('음속 돌파 — 충격파, 마하각 θ = '+(theta*180/Math.PI).toFixed(0)+'°'):(near?'음원 속력 = 음속 — 앞쪽 f\' → 무한대':('도플러: 앞 f\' '+(ff==null?'…':ff.toFixed(2))+' ↑,  뒤 f\' '+(fb==null?'…':fb.toFixed(2))+' ↓')), '움직이는 음원 앞쪽 파면은 촘촘해지고 뒤쪽은 성겨집니다.');
      function vsOver(v,cc){ return v>cc+0.05; } }
  },

  // ─── 심화: 음의 세기와 데시벨 ───
  { id:'phys8_02_db', branchOf:'phys8_02', ord:1,
    enter:function(E){ var self=this; this.s={r:2,t:0};
      E.controls('<div class="ctrl"><label>음원에서 거리 r (m)</label><input type="range" id="rr" min="1" max="10" step="0.5" value="2"><output id="rro">2.0</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(420-self.s.r*30,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var P=0.001, I=P/(4*Math.PI*s.r*s.r), I0=1e-12, db=10*Math.log(I/I0)/Math.LN10;   // 음원 출력 1 mW, 가청 문턱 I₀=10⁻¹² W/m²
      var cx=W*0.20, cy=H*0.40, sc=Math.min(W*0.04,H*0.06);
      for(var k=1;k<10;k++){ var rr=((s.t*1.2+k*0.5)%9); var al=0.5/(rr*rr*0.3+1); ctx.strokeStyle='rgba(122,184,255,'+al.toFixed(3)+')'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,rr*sc,0,7); ctx.stroke(); }
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(cx,cy,9,0,7); ctx.fill();
      var lx=cx+s.r*sc; ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(lx,cy,7,0,7); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(lx,cy); ctx.stroke(); ctx.setLineDash([]);
      txt(ctx,'r = '+s.r.toFixed(1)+' m',(cx+lx)/2,cy-12,DIM,12);
      txt(ctx,'음원 출력 P = 0.001 W',cx,cy+sc*1.4+22,ORA,13);
      // 세기(선형)와 소리 크기(로그) 두 막대
      var bx=W*0.62, baseY=H*0.74, bh=H*0.46, Imax=P/(4*Math.PI);
      ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx,baseY-bh,46,bh); ctx.fillStyle=ORA; ctx.globalAlpha=0.85; ctx.fillRect(bx,baseY-Math.min(1,I/Imax)*bh,46,Math.min(1,I/Imax)*bh); ctx.globalAlpha=1;
      txt(ctx,'세기 I (r=1 m 일 때가 꼭대기)',bx+23,baseY+16,ORA,12);
      var bx2=W*0.80; ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx2,baseY-bh,46,bh); ctx.fillStyle=BLU; ctx.globalAlpha=0.85; ctx.fillRect(bx2,baseY-Math.max(0,Math.min(1,db/100))*bh,46,Math.max(0,Math.min(1,db/100))*bh); ctx.globalAlpha=1;
      txt(ctx,'소리 크기 β (0~100 dB)',bx2+23,baseY+16,BLU,12);
      [[30,'속삭임'],[60,'대화']].forEach(function(t){ var y=baseY-t[0]/100*bh; ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(bx2-6,y); ctx.lineTo(bx2+52,y); ctx.stroke(); txt(ctx,t[0]+' dB '+t[1],bx2+58,y+4,DIM,12,'left'); });
      txt(ctx,'세기 I = P/(4πr²) = '+sci(I,2)+' W/m²',W*0.04,H*0.74,TXT,13,'left');
      txt(ctx,'소리 크기 β = 10·log₁₀(I/I₀) = '+db.toFixed(0)+' dB   (I₀ = 10⁻¹² W/m²)',W*0.04,H*0.82,GRN,14,'left');
      E.tapHint(W/2, H*0.92, '멀어지면 세기는 1/r²로 급감(거리 2배=¼, 약 −6 dB)', true);
      E.big('음의 세기 I = P/4πr² ∝ 1/r²  (소리크기 '+db.toFixed(0)+' dB)', '거리가 2배가 되면 세기는 ¼, 소리 크기는 약 6 dB 줄어듭니다.'); }
  },

  // ─── 심화: 맥놀이 (beats) ───
  { id:'phys8_03_beats', branchOf:'phys8_03', ord:1,
    enter:function(E){ var self=this; this.s={f2:5.5,t:8};
      E.controls('<div class="ctrl"><label>둘째 진동수 f₂ (Hz) — 첫째 f₁ = 5 Hz</label><input type="range" id="ff" min="4" max="6" step="0.1" value="5.5"><output id="ffo">5.5</output></div>');
      E.bind('#ff','input',function(e){ self.s.f2=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.f2*40,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      // 귀 한 곳에서 시간에 따라 변하는 소리: y(t) = sin(2π f₁ t) + sin(2π f₂ t). 최근 8초를 보여 준다
      var f1=5, f2=s.f2, x0=W*0.06, x1=W*0.96, midY=H*0.42, A=H*0.17, win=8, ns=800, ts=[], y=[], i;
      function w1(t){ return Math.sin(2*Math.PI*f1*t); } function w2(t){ return Math.sin(2*Math.PI*f2*t); }
      for(i=0;i<=ns;i++){ var t=s.t-win+win*i/ns; ts.push(t); y.push((w1(t)+w2(t))/2); }
      function XX(j){ return x0+(x1-x0)*j/ns; }
      [['rgba(95,214,168,0.35)',w1],['rgba(244,160,192,0.35)',w2]].forEach(function(p){ ctx.strokeStyle=p[0]; ctx.lineWidth=1.2; ctx.beginPath();
        for(var j=0;j<=ns;j++){ var yy=midY-A*0.5*p[1](ts[j]); if(j===0)ctx.moveTo(XX(j),yy); else ctx.lineTo(XX(j),yy); } ctx.stroke(); });
      ctx.strokeStyle=BLU; ctx.lineWidth=2; ctx.beginPath(); for(i=0;i<=ns;i++){ var y2=midY-A*y[i]; if(i===0)ctx.moveTo(XX(i),y2); else ctx.lineTo(XX(i),y2); } ctx.stroke();
      ctx.strokeStyle='rgba(255,178,122,0.55)'; ctx.lineWidth=1; ctx.setLineDash([4,3]);
      [1,-1].forEach(function(sg){ ctx.beginPath(); for(var j=0;j<=ns;j++){ var env=Math.abs(Math.cos(Math.PI*(f1-f2)*ts[j])), yy2=midY-sg*A*env; if(j===0)ctx.moveTo(XX(j),yy2); else ctx.lineTo(XX(j),yy2); } ctx.stroke(); }); ctx.setLineDash([]);
      // 맥놀이 진동수를 합성 신호에서 직접 센다: 약 0.2초 구간의 최대 진폭이 커지는 순간들의 간격
      var env2=[], r=10, j2, mxv; for(j2=0;j2<=ns;j2++){ mxv=0; for(var q=Math.max(0,j2-r);q<=Math.min(ns,j2+r);q++){ var a=Math.abs(y[q]); if(a>mxv)mxv=a; } env2.push(mxv); }
      var pk=[]; for(j2=25;j2<ns-25;j2++){ var isMax=env2[j2]>0.8; if(isMax){ for(var q2=j2-25;q2<=j2+25;q2++){ if(env2[q2]>env2[j2]+1e-9||(env2[q2]===env2[j2]&&q2<j2)){ isMax=false; break; } } } if(isMax) pk.push(ts[j2]); }
      var fm=null; if(Math.abs(f1-f2)>=0.05 && pk.length>=2){ fm=(pk.length-1)/(pk[pk.length-1]-pk[0]); }
      for(i=0;i<pk.length;i++){ var px=x0+(x1-x0)*(pk[i]-(s.t-win))/win; ctx.strokeStyle='rgba(255,178,122,0.8)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(px,midY+A+6); ctx.lineTo(px,midY+A+22); ctx.stroke(); }
      txt(ctx,'귀 한 곳에서 들리는 소리 (시간에 따른 변화) — 주황 점선 = 소리 크기의 오르내림(포락선)',x0,midY-A-10,ORA,13,'left');
      txt(ctx,'← 과거',x0,midY+A+40,DIM,12,'left'); txt(ctx,'지금 →',x1,midY+A+40,DIM,12,'right');
      ctx.strokeStyle=DIM; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(W*0.42,midY+A+34); ctx.lineTo(W*0.42+(x1-x0)/win,midY+A+34); ctx.stroke(); txt(ctx,'1초',W*0.42+(x1-x0)/win/2,midY+A+52,DIM,12);
      txt(ctx,'f₁ = 5 Hz',x0,H*0.86,GRN,13,'left'); txt(ctx,'f₂ = '+f2.toFixed(1)+' Hz',x0+90,H*0.86,PNK,13,'left');
      txt(ctx,Math.abs(f1-f2)<0.05?'두 소리의 진동수가 같아 맥놀이가 없습니다 (|f₁−f₂| = 0)':fm==null?'맥놀이: 최근 8초 안에 큰 소리가 두 번 이상 없음 (진동수 차이 |f₁−f₂| = '+Math.abs(f1-f2).toFixed(1)+' Hz — 아주 느리거나 0)':'소리가 커지는 순간을 센 맥놀이 진동수 = '+fm.toFixed(2)+' Hz   (|f₁−f₂| = '+Math.abs(f1-f2).toFixed(1)+' Hz)',x0,H*0.93,TXT,13,'left');
      E.tapHint(W/2, H*0.97, 'f₂를 f₁에 가까이 — 맥놀이가 느려짐', true);
      E.big('맥놀이 진동수 = |f₁−f₂| = '+Math.abs(f1-f2).toFixed(1)+' Hz', '비슷한 두 소리가 겹치면 크기가 주기적으로 커졌다 작아집니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
