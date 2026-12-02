/* 물리학 제12장 기체와 열역학 — 상자 속 분자를 직접 굴려 온도·압력·법칙·에너지·엔트로피를 잰다
   단위: 2차원 상자(높이 7). 분자 질량 m=1, 볼츠만 상수 k=1 로 잡은 무차원 단위 — 온도 T = 분자 하나의 평균 운동에너지 ½m⟨v²⟩.
   벽·피스톤은 완전 탄성 반사만 하고(에너지 손실 없음), 압력은 벽에 전달된 충격량을 시간·길이로 나눠 잰다.
   Math.random 금지(결정적 해시). 텍스트=content/phys10.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', TXT='#dfeefb';
  var GH=7;                                             // 상자 높이(고정)
  function hash(i,sd){ var x=Math.sin(i*12.9898+sd*78.233)*43758.5453; return x-Math.floor(x); }
  function speedColor(v,vmax){ var t=Math.min(1,v/vmax); return 'rgb('+Math.round(120+t*135)+','+Math.round(184-t*100)+','+Math.round(255-t*180)+')'; }
  function lnC(n,k){ var s=0,i; for(i=1;i<=k;i++) s+=Math.log((n-k+i)/i); return s; }

  /* ── 기체 상자: 분자(원판) + 오른쪽 벽(피스톤) ──
     피스톤은 두 가지: 지정한 위치로 천천히 따라가거나(구동), 바깥 압력 Pext 가 미는 자유 피스톤(질량 Mp). */
  function Gas(o){ var s=this; s.N=o.N; s.R=o.R; s.xp=o.xp; s.u=0; s.free=!!o.free; s.Pext=o.Pext||0; s.kp=0.3; s.target=o.xp; s.vmax=0.6;
    s.w=PhysLab.world({g:0,rest:1}); s.ring=[]; s.rsum=0; s.work=0; s.qIn=0; s.xmax=13.6; s.xmin=1.6;
    var sp=Math.sqrt(2*o.T), i;   // 처음 방향은 고르게 흩뿌려 어느 쪽으로도 치우치지 않게 한다
    for(i=0;i<s.N;i++){ var a=((i+0.5)/s.N+0.25*(hash(i,1)-0.5)/s.N)*6.2832; s.w.add({x:s.R+hash(i,2)*(o.xp-2*s.R), y:s.R+hash(i,3)*(GH-2*s.R), vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, r:s.R, m:1}); } }
  Gas.prototype.KE=function(){ var B=this.w.bodies,t=0,i; for(i=0;i<B.length;i++) t+=0.5*B[i].m*(B[i].vx*B[i].vx+B[i].vy*B[i].vy); return t; };   // 운동에너지 총합 U
  Gas.prototype.T=function(){ return this.KE()/this.w.bodies.length; };                                                                           // 온도 = 평균 운동에너지
  Gas.prototype.setT=function(T){ var k=Math.sqrt(T/this.T()), B=this.w.bodies,i; for(i=0;i<B.length;i++){ B[i].vx*=k; B[i].vy*=k; } };
  Gas.prototype.heat=function(dE){ var k=Math.sqrt(1+dE/this.KE()), B=this.w.bodies,i; for(i=0;i<B.length;i++){ B[i].vx*=k; B[i].vy*=k; } this.qIn+=dE; };
  Gas.prototype.thermostat=function(Tt,a){ var k=Math.sqrt(1+a*(Tt/this.T()-1)), B=this.w.bodies,i; for(i=0;i<B.length;i++){ B[i].vx*=k; B[i].vy*=k; } };
  Gas.prototype.setPiston=function(x){ this.xp=x; this.target=x; this.u=0; };
  Gas.prototype.step=function(dt){ if(PhysLab.frozen) return; var s=this, B=s.w.bodies, i, b, imp=0;
    s.w.step(dt,6); s.w.collide();
    if(s.free){ var Pm=s.P(); s.u=(s.ring.length<60)?0:Math.max(-s.vmax,Math.min(s.vmax,s.kp*(Pm-s.Pext))); s.xp+=s.u*dt; if(s.xp>s.xmax){ s.xp=s.xmax; if(s.u>0)s.u=0; } if(s.xp<s.xmin){ s.xp=s.xmin; if(s.u<0)s.u=0; } }   // 피스톤 위에 일정한 바깥 압력: 안쪽 압력이 더 크면 밀려 나가고 작으면 눌린다
    else { var d=s.target-s.xp; s.u=Math.max(-s.vmax,Math.min(s.vmax,d*6)); s.xp+=s.u*dt; }
    for(i=0;i<B.length;i++){ b=B[i];
      if(b.x-b.r<0){ b.x=b.r; if(b.vx<0){ imp+=-2*b.m*b.vx; b.vx=-b.vx; } }
      if(b.y-b.r<0){ b.y=b.r; if(b.vy<0){ imp+=-2*b.m*b.vy; b.vy=-b.vy; } }
      if(b.y+b.r>GH){ b.y=GH-b.r; if(b.vy>0){ imp+=2*b.m*b.vy; b.vy=-b.vy; } }
      if(b.x+b.r>s.xp){ b.x=s.xp-b.r;
        if(b.vx>s.u){ var v0=b.vx, v1;
          v1=2*s.u-v0; imp+=b.m*(v0-v1);
          s.work+=0.5*b.m*(v0*v0-v1*v1); b.vx=v1; } } }
    s.ring.push(imp); s.rsum+=imp; if(s.ring.length>300){ s.rsum-=s.ring.shift(); } };
  // 압력(2차원이라 단위 길이당 힘) = 최근 구간에 벽에 전달된 충격량 합 ÷ (시간 × 둘레)
  Gas.prototype.P=function(){ var n=this.ring.length; if(n<30) return 0; return this.rsum/(n/60)/(2*(this.xp+GH)); };
  Gas.prototype.V=function(){ return this.xp*GH; };

  function drawBox(ctx,v,g,x0,vmax,col){
    ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.strokeRect(v.X(0),v.Y(GH),v.X(g.xp)-v.X(0),v.Y(0)-v.Y(GH));
    var B=g.w.bodies,i,b; for(i=0;i<B.length;i++){ b=B[i]; ctx.fillStyle=col||speedColor(Math.hypot(b.vx,b.vy),vmax); ctx.beginPath(); ctx.arc(v.X(b.x),v.Y(b.y),Math.max(2.6,b.r*v.s),0,7); ctx.fill(); } }
  function drawPiston(ctx,v,g,label){ ctx.fillStyle=DIM; ctx.fillRect(v.X(g.xp),v.Y(GH),9,v.Y(0)-v.Y(GH));
    if(label){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(label, v.X(g.xp)+4, v.Y(GH)-8); } }
  function line(ctx,txt,x,y,col,fs,al){ ctx.fillStyle=col; ctx.font=(fs||13)+'px sans-serif'; ctx.textAlign=al||'left'; ctx.fillText(txt,x,y); }

  var scenes=[

  // ══════════ 10.1 온도 = 분자 평균 운동에너지 ══════════
  { id:'phys10_01', hudOff:true,
    enter:function(E){ var self=this; this.s={T:2,hist:[],nb:16,bw:0.5};
      var i; for(i=0;i<this.s.nb;i++) this.s.hist.push(0);
      this.s.g=new Gas({N:30,R:0.16,T:2,xp:10}); E.setOn([]);
      E.controls('<div class="ctrl"><label>온도 T</label><input type="range" id="tt" min="0.5" max="6" step="0.5" value="2"><output id="tto">2.0</output></div>');
      E.bind('#tt','input',function(e){ self.s.T=+e.target.value; self.s.g.setT(self.s.T); document.getElementById('tto').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.T*70,0.07); }); },
    draw:function(E){ var s=this.s, g=s.g, ctx=E.ctx, W=E.W, H=E.H;
      g.step(1/60);
      var ox=W*0.06, sc=Math.min(W*0.045,H*0.10), oy=H*0.80, v=PhysLab.view(ox,oy,sc);
      drawBox(ctx,v,g,0,Math.sqrt(2*6)*1.6);
      line(ctx,'기체 분자 '+g.w.bodies.length+'개 (빠를수록 붉게)',v.X(0.2),v.Y(GH)-8,DIM,12);
      var T=g.T(), U=g.KE();
      line(ctx,'온도 T = 평균 ½m⟨v²⟩ = '+T.toFixed(2),v.X(0.2),v.Y(0)+22,GRN,13);
      line(ctx,'내부에너지 U = 전체 운동에너지 합 = '+U.toFixed(1)+' (= 분자 수 × T)',v.X(0.2),v.Y(0)+42,ORA,13);
      // 속력 분포(최근 값을 부드럽게 누적) + 2차원 이론 곡선
      var bx=v.X(10)+36, bw=W*0.96-bx, by=oy, bh=H*0.42, nb=s.nb, bwid=s.bw, cnt=[], k,sp;
      for(k=0;k<nb;k++) cnt.push(0);
      g.w.bodies.forEach(function(b){ sp=Math.hypot(b.vx,b.vy); k=Math.min(nb-1,Math.floor(sp/bwid)); cnt[k]++; });
      if(!PhysLab.frozen) for(k=0;k<nb;k++) s.hist[k]=s.hist[k]*0.985+cnt[k]*0.015;
      var N=g.w.bodies.length, hmax=1.3*N*bwid*0.6065/Math.sqrt(T);   // 이론 곡선 꼭대기(칸당 개수)에 여유를 둔 눈금
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+bw,by); ctx.stroke();
      for(k=0;k<nb;k++){ var hh=Math.min(1,s.hist[k]/hmax)*bh, x=bx+k*bw/nb; ctx.fillStyle='rgba(122,184,255,0.55)'; ctx.fillRect(x+1,by-hh,bw/nb-2,hh); }
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath();
      for(var q=0;q<=80;q++){ var vv=q/80*nb*bwid, fth=(vv/T)*Math.exp(-vv*vv/(2*T))*N*bwid;   // 2차원 맥스웰(레일리) 분포 × 개수 × 칸 너비
        var X=bx+q/80*bw, Y=by-Math.min(1,fth/hmax)*bh; if(q===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      line(ctx,'속력 분포 (막대=잰 값, 주황선=이론)',bx,by-bh-10,TXT,12);
      line(ctx,'분자 속력 →',bx+bw,by+16,DIM,12,'right');
      E.tapHint(W/2, H*0.90, '온도를 올리면 분자가 빨라지고 속력 분포가 넓어집니다', true);
      E.big('온도 T = 분자 평균 운동에너지 = '+T.toFixed(2), '온도는 분자 하나가 평균 얼마의 운동에너지를 가졌는가로 정해집니다.'); }
  },

  // ══════════ 10.2 기체 압력 — 벽에 전달된 충격량을 잰다 ══════════
  { id:'phys10_02', hudOff:true,
    enter:function(E){ var self=this; this.s={T:2,N:40,trace:[],tt:0};
      this.build(); E.setOn([]);
      E.controls('<div class="ctrl"><label>온도 T</label><input type="range" id="tt" min="0.5" max="6" step="0.5" value="2"><output id="tto">2.0</output>'
        +'<label style="margin-left:14px">분자 수 N</label><input type="range" id="nn" min="16" max="80" step="8" value="40"><output id="nno">40</output></div>');
      E.bind('#tt','input',function(e){ self.s.T=+e.target.value; self.s.g.setT(self.s.T); document.getElementById('tto').textContent=(+e.target.value).toFixed(1); E.blip(320,0.07); });
      E.bind('#nn','input',function(e){ self.s.N=+e.target.value; document.getElementById('nno').textContent=e.target.value; self.build(); E.blip(380,0.07); }); },
    build:function(){ var s=this.s; s.g=new Gas({N:s.N,R:0.06,T:s.T,xp:10}); s.trace=[]; s.tt=0; },
    draw:function(E){ var s=this.s, g=s.g, ctx=E.ctx, W=E.W, H=E.H;
      g.step(1/60);
      var ox=W*0.05, sc=Math.min(W*0.045,H*0.092), oy=H*0.78, v=PhysLab.view(ox,oy,sc);
      drawBox(ctx,v,g,0,Math.sqrt(2*6)*1.6);
      var A=g.V(), Pm=g.P(), Pth=g.w.bodies.length*g.T()/A;
      if(!PhysLab.frozen){ s.tt++; if(s.tt%6===0){ s.trace.push(Pm); if(s.trace.length>150) s.trace.shift(); } }
      // 오른쪽: 압력 막대(잰 값) + 식 값 눈금, 그 오른쪽에 시간에 따른 요동
      var rx=v.X(10)+34, baseY=oy, bh=H*0.52, mx=80*6/A*1.15, bar=44;
      ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(rx,baseY-bh,bar,bh);
      var ph=Math.min(1,Pm/mx)*bh; ctx.fillStyle=ORA; ctx.globalAlpha=0.85; ctx.fillRect(rx,baseY-ph,bar,ph); ctx.globalAlpha=1;
      var th=Math.min(1,Pth/mx)*bh; ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(rx-5,baseY-th); ctx.lineTo(rx+bar+5,baseY-th); ctx.stroke();
      line(ctx,'P = '+Pm.toFixed(2),rx+bar/2,baseY-ph-8,TXT,13,'center');
      line(ctx,'잰 압력 P',rx+bar/2,baseY+16,ORA,12,'center');
      var gx=rx+bar+34, gw=W*0.97-gx, n=s.trace.length, i;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx,baseY); ctx.lineTo(gx+gw,baseY); ctx.moveTo(gx,baseY); ctx.lineTo(gx,baseY-bh); ctx.stroke();
      ctx.strokeStyle=GRN; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(gx,baseY-th); ctx.lineTo(gx+gw,baseY-th); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); for(i=0;i<n;i++){ var X=gx+gw*i/150, Y=baseY-Math.min(1,s.trace[i]/mx)*bh; if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      line(ctx,'시간 →',gx+gw,baseY+16,DIM,12,'right');
      line(ctx,'잰 P (주황) 와 식 N·T/A (초록 점선)',gx,baseY-bh-10,TXT,12);
      line(ctx,'P = (벽에 전달된 충격량 합) ÷ (5초 × 둘레)',ox,oy+24,GRN,13);
      line(ctx,'식 N·T/A = '+g.w.bodies.length+' × '+g.T().toFixed(2)+' ÷ '+A.toFixed(0)+' = '+Pth.toFixed(2),ox,oy+44,DIM,13);
      E.tapHint(W/2, H*0.92, '온도·분자 수를 바꿔 잰 압력이 어떻게 변하는지 보세요', true);
      E.big('압력 = 벽이 받은 충격량 ÷ (시간 × 둘레) = '+Pm.toFixed(2), '압력은 분자들이 벽에 준 충격량을 시간과 벽 길이로 나눈 값입니다.'); }
  },

  // ══════════ 10.3 이상기체 법칙 — 보일·샤를·단열 ══════════
  { id:'phys10_03', hudOff:true,
    enter:function(E){ var self=this; this.s={mode:'iso',Vt:8,T:2,N:80};
      this.build();
      E.controls('<div class="ctrl"><label>상황</label><select id="md"><option value="iso">온도 일정 (항온 조) — 부피를 바꾼다</option><option value="isobar">압력 일정 (추를 얹은 피스톤) — 온도를 바꾼다</option><option value="adia">열이 못 드나듦 (단열) — 피스톤을 민다</option></select>'
        +'<label style="margin-left:14px">부피 V (피스톤 위치)</label><input type="range" id="vv" min="3" max="12" step="0.5" value="8"><output id="vvo">8.0</output>'
        +'<label style="margin-left:14px">온도 T</label><input type="range" id="tt" min="0.8" max="3.2" step="0.4" value="2"><output id="tto">2.0</output></div>');
      E.bind('#md','change',function(e){ self.s.mode=e.target.value; self.build(); self.sync(); E.blip(340,0.07); });
      E.bind('#vv','input',function(e){ self.s.Vt=+e.target.value; document.getElementById('vvo').textContent=(+e.target.value).toFixed(1); if(self.s.mode!=='isobar') self.s.g.target=self.s.Vt; E.blip(360,0.07); });
      E.bind('#tt','input',function(e){ self.s.T=+e.target.value; document.getElementById('tto').textContent=(+e.target.value).toFixed(1);
        if(self.s.mode==='adia') self.s.g.setT(self.s.T); E.blip(320,0.07); });
      this.sync(); E.setOn([]); },
    sync:function(){ var s=this.s, vv=document.getElementById('vv'), tt=document.getElementById('tt'); if(!vv||!tt) return;
      vv.disabled=(s.mode==='isobar'); tt.disabled=(s.mode==='adia');
      if(s.mode==='isobar'){ document.getElementById('vvo').textContent='자유'; } else { document.getElementById('vvo').textContent=(+vv.value).toFixed(1); s.Vt=+vv.value; s.g.target=s.Vt; } },
    build:function(){ var s=this.s, mode=s.mode, x0=8;
      if(mode==='isobar'){ s.g=new Gas({N:s.N,R:0.06,T:2,xp:8,free:true,Pext:s.N*2/(GH*8)}); s.g.setT(s.T); }
      else { s.g=new Gas({N:s.N,R:0.06,T:s.T,xp:8}); s.g.vmax=0.5; s.g.target=s.Vt; if(mode==='adia'){ s.g.setT(s.T); s.T0A=null; } else { s.g.xp=s.Vt; s.g.w.bodies.forEach(function(b){ b.x=Math.min(b.x,s.Vt-b.r); }); } } },
    draw:function(E){ var s=this.s, g=s.g, ctx=E.ctx, W=E.W, H=E.H, N=g.w.bodies.length;
      g.step(1/60);
      if(!PhysLab.frozen && s.mode!=='adia') g.thermostat(s.T,0.03);
      var ox=W*0.04, sc=Math.min(W*0.036,H*0.092), oy=H*0.80, v=PhysLab.view(ox,oy,sc);
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=2; ctx.strokeRect(v.X(0),v.Y(GH),v.X(14)-v.X(0),v.Y(0)-v.Y(GH));
      ctx.fillStyle='rgba(122,184,255,0.07)'; ctx.fillRect(v.X(0),v.Y(GH),v.X(g.xp)-v.X(0),v.Y(0)-v.Y(GH));
      var B=g.w.bodies,i,b; for(i=0;i<B.length;i++){ b=B[i]; ctx.fillStyle=speedColor(Math.hypot(b.vx,b.vy),Math.sqrt(2*5)*1.6); ctx.beginPath(); ctx.arc(v.X(b.x),v.Y(b.y),Math.max(2.6,b.r*sc),0,7); ctx.fill(); }
      drawPiston(ctx,v,g,s.mode==='isobar'?'피스톤 + 추':'피스톤');
      if(s.mode==='isobar'){ var py=v.Y(GH)-22; ctx.strokeStyle=PNK; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(v.X(g.xp)+4,py); ctx.lineTo(v.X(g.xp)+4,v.Y(GH)-12); ctx.stroke(); }
      var V=g.V(), P=g.P(), T=g.T(), PVNT=P*V/(N*T), rx=v.X(14)+22, ly=H*0.12;
      line(ctx,'V = 넓이 = '+V.toFixed(1)+'  (피스톤 위치 '+g.xp.toFixed(1)+' × 높이 7)',rx,ly,GRN,13);
      line(ctx,'P = '+P.toFixed(2)+'  (벽 충돌로 잰 값, 최근 5초)',rx,ly+22,ORA,13);
      line(ctx,'T = '+T.toFixed(2)+'  (잰 평균 운동에너지)',rx,ly+44,BLU,13);
      line(ctx,'P·V ÷ (N·T) = '+PVNT.toFixed(2)+'  (분자 N='+N+')',rx,ly+72,TXT,14);
      line(ctx,'분자 크기와 충돌 횟수의 요동 때문에 1에서 몇 % 어긋납니다',rx,ly+92,DIM,12);
      if(s.mode==='iso') line(ctx,'P·V = '+(P*V).toFixed(0)+'  (T 일정 → P·V 일정: 보일)',rx,ly+120,GRN,13);
      else if(s.mode==='isobar') line(ctx,'V ÷ T = '+(V/T).toFixed(1)+'  (P 일정 → V ÷ T 일정: 샤를)',rx,ly+120,GRN,13);
      else{ if(s.T0A==null){ s.T0A=T; s.V0A=V; }
        var Tmix=s.T0A*s.V0A/V, T1d=s.T0A/2*Math.pow(s.V0A/V,2)+s.T0A/2;
        line(ctx,'압축할수록 T 가 오릅니다 (밖으로 열이 못 나감)',rx,ly+120,GRN,13);
        line(ctx,'1) 방향이 고르게 섞이면 T·V 일정: T = '+Tmix.toFixed(2),rx,ly+142,DIM,12);
        line(ctx,'2) 충돌이 드물어 가로로만 쌓이면: T = '+T1d.toFixed(2),rx,ly+160,DIM,12);
        line(ctx,'잰 T 는 그 사이 (이 기체는 충돌이 드묾)',rx,ly+178,DIM,12);
        line(ctx,'피스톤 속도가 유한해 조금 더 높음',rx,ly+194,DIM,12); }
      line(ctx,'P 는 최근 5초 평균 — 조작 후 약 10초 출렁임',rx,ly+(s.mode==='adia'?220:148),DIM,12);
      E.tapHint(W/2, H*0.93, s.mode==='iso'?'부피를 바꿔 P·V 가 그대로인지 보세요':(s.mode==='isobar'?'온도를 바꿔 피스톤이 얼마나 움직이는지 보세요':'피스톤을 밀어 넣으며 T 를 보세요'), true);
      E.big('P·V = N·k·T — 잰 값으로 확인', '압력·부피·온도를 모두 분자 운동에서 잰 값으로 비교합니다.'); }
  },

  // ══════════ 10.4 열역학 제1법칙 ΔU = Q − W ══════════
  { id:'phys10_04', hudOff:true,
    enter:function(E){ var self=this; this.s={Q:30,mode:'isobar',t0:0,U0:0,T0:0,V0:0,done:false};
      this.build();
      E.controls('<div class="ctrl"><label>상황</label><select id="md"><option value="isobar">압력 일정 (피스톤이 자유롭게 밀려남)</option><option value="isochor">부피 일정 (피스톤을 잠금)</option></select>'
        +'<label style="margin-left:14px">가할 열 Q</label><input type="range" id="qq" min="0" max="40" step="5" value="30"><output id="qqo">30.0</output></div>');
      E.bind('#md','change',function(e){ self.s.mode=e.target.value; self.build(); E.blip(340,0.07); });
      E.bind('#qq','input',function(e){ self.s.Q=+e.target.value; document.getElementById('qqo').textContent=(+e.target.value).toFixed(1); self.build(); E.blip(360,0.07); });
      E.setOn([]); },
    build:function(){ var s=this.s, N=40; s.g=new Gas({N:N,R:0.06,T:2,xp:8,free:s.mode==='isobar',Pext:N*2/(GH*8)}); s.U0=s.g.KE(); s.T0=s.g.T(); s.V0=s.g.V(); s.hold=0; },
    tap:function(E){ this.build(); E.blip(380,0.1); },
    draw:function(E){ var s=this.s, g=s.g, ctx=E.ctx, W=E.W, H=E.H, N=g.w.bodies.length;
      g.step(1/60);
      // 열은 일정한 빠르기(초당 4)로 주입 — 분자 속도를 키워 넣는다
      if(!PhysLab.frozen && g.qIn<s.Q-1e-9){ g.heat(Math.min(4/60,s.Q-g.qIn)); }
      var ox=W*0.04, sc=Math.min(W*0.034,H*0.085), oy=H*0.80, v=PhysLab.view(ox,oy,sc);
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=2; ctx.strokeRect(v.X(0),v.Y(GH),v.X(14)-v.X(0),v.Y(0)-v.Y(GH));
      drawBox(ctx,v,g,0,Math.sqrt(2*3)*1.8);
      drawPiston(ctx,v,g,s.mode==='isobar'?'피스톤(바깥 압력 일정)':'잠긴 피스톤');
      // 불꽃 + 열
      line(ctx,'🔥 열 주입 '+g.qIn.toFixed(1)+' / '+s.Q.toFixed(1),v.X(0),v.Y(0)+24,PNK,13);
      var U=g.KE(), dU=U-s.U0, W_=g.work, Wext=(s.mode==='isobar')?(g.Pext*(g.V()-s.V0)):0, dT=g.T()-s.T0;
      var bx=v.X(14)+26, baseY=oy, bh=H*0.46, mx=Math.max(30,s.Q*1.1), items=[['열 Q',g.qIn,PNK],['일 W',Math.max(0,W_),GRN],['ΔU',Math.max(0,dU),ORA]];
      items.forEach(function(it,i){ var x=bx+i*58, hh=Math.min(1,it[1]/mx)*bh;
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x,baseY-bh,40,bh); ctx.fillStyle=it[2]; ctx.globalAlpha=0.85; ctx.fillRect(x,baseY-hh,40,hh); ctx.globalAlpha=1;
        line(ctx,it[1].toFixed(1),x+20,baseY-hh-6,TXT,12,'center'); line(ctx,it[0],x+20,baseY+16,it[2],12,'center'); });
      var ty=H*0.10;
      line(ctx,'ΔU = Q − W :  '+dU.toFixed(1)+' = '+g.qIn.toFixed(1)+' − '+W_.toFixed(1),bx,ty,TXT,14);
      line(ctx,'온도 '+s.T0.toFixed(2)+' → '+g.T().toFixed(2)+'   (ΔT = '+dT.toFixed(2)+')',bx,ty+22,BLU,13);
      line(ctx,'부피 '+s.V0.toFixed(0)+' → '+g.V().toFixed(0),bx,ty+42,GRN,13);
      if(s.mode==='isobar') line(ctx,'바깥 압력 × 늘어난 부피 = '+Wext.toFixed(1),bx,ty+62,DIM,12);
      E.tapHint(W/2, H*0.93, '열 Q 를 고르고 두 상황을 비교해 보세요 (화면 탭=다시 가열)', true);
      E.big('ΔU = Q − W = '+dU.toFixed(1)+' = '+g.qIn.toFixed(1)+' − '+W_.toFixed(1), '기체에 넣은 열은 내부에너지를 올리거나 피스톤을 밀어 일로 빠져나갑니다.'); }
  },

  // ══════════ 10.5 엔트로피 — 자유팽창 ══════════
  { id:'phys10_05', hudOff:true,
    enter:function(E){ var self=this; this.s={open:false,t:0,trace:[],fr:0};
      this.build(); E.setOn([]); },
    build:function(){ var s=this.s; s.g=new Gas({N:34,R:0.12,T:2.5,xp:5}); s.open=false; s.trace=[]; s.fr=0; },
    tap:function(E){ var s=this.s; if(!s.open){ s.open=true; s.g.setPiston(10); s.trace=[]; s.fr=0; E.blip(220,0.16); } else { this.build(); E.blip(420,0.12); } },
    draw:function(E){ var s=this.s, g=s.g, ctx=E.ctx, W=E.W, H=E.H, N=g.w.bodies.length;
      g.step(1/60);
      var ox=W*0.05, sc=Math.min(W*0.045,H*0.10), oy=H*0.74, v=PhysLab.view(ox,oy,sc);
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.strokeRect(v.X(0),v.Y(GH),v.X(10)-v.X(0),v.Y(0)-v.Y(GH));
      if(!s.open){ ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(v.X(5),v.Y(GH)); ctx.lineTo(v.X(5),v.Y(0)); ctx.stroke(); }
      else { ctx.strokeStyle='rgba(255,178,122,0.2)'; ctx.setLineDash([4,6]); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(v.X(5),v.Y(GH)); ctx.lineTo(v.X(5),v.Y(0)); ctx.stroke(); ctx.setLineDash([]); }
      var nL=0,nR=0; g.w.bodies.forEach(function(b){ if(b.x<5)nL++; else nR++; ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(v.X(b.x),v.Y(b.y),Math.max(3,b.r*sc),0,7); ctx.fill(); });
      line(ctx,'왼쪽 '+nL+'개',v.X(2.5),oy+22,GRN,13,'center'); line(ctx,'오른쪽 '+nR+'개',v.X(7.5),oy+22,GRN,13,'center');
      // 엔트로피 S/k = ln Ω, Ω = (왼쪽에 nL개가 있는 경우의 수) = C(N, nL)
      var S=lnC(N,nL), Smax=lnC(N,N/2), pAll=Math.pow(0.5,N);
      if(!PhysLab.frozen){ s.fr++; if(s.fr%6===0){ s.trace.push(s.open?S:lnC(N,N)); if(s.trace.length>200) s.trace.shift(); } }
      var gx=v.X(10)+44, gw=W*0.97-gx, gb=oy, gh=H*0.46, i, n=s.trace.length;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx,gb); ctx.lineTo(gx+gw,gb); ctx.moveTo(gx,gb); ctx.lineTo(gx,gb-gh); ctx.stroke();
      ctx.strokeStyle='rgba(95,214,168,0.45)'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(gx,gb-gh); ctx.lineTo(gx+gw,gb-gh); ctx.stroke(); ctx.setLineDash([]);
      line(ctx,'가능한 최댓값 '+Smax.toFixed(1),gx+gw,gb-gh-5,GRN,12,'right');
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); for(i=0;i<n;i++){ var X=gx+gw*i/200, Y=gb-Math.max(0,s.trace[i])/Smax*gh; if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      line(ctx,'S/k = ln(경우의 수) = '+S.toFixed(1),gx,gb-gh-24,TXT,13);
      line(ctx,'시간 →',gx+gw,gb+16,DIM,12,'right');
      line(ctx,'전부 한쪽에 모일 확률 = 2^(−'+N+') = '+pAll.toExponential(1),gx,gb+38,DIM,12);
      E.tapHint(W/2, H*0.93, s.open?'화면 탭=다시 가두기(처음 상태에서 다시 시작)':'화면을 눌러 칸막이 제거', true);
      E.big(s.open?'자유팽창 — 분자가 고르게 퍼진다 (엔트로피 S/k = '+S.toFixed(1)+')':'칸막이로 왼쪽에 가둔 기체', '퍼진 상태는 모인 상태보다 경우의 수가 압도적으로 많습니다.'); }
  },

  // ─── 심화: 카르노 열기관 효율 ───
  { id:'phys10_04_carnot', branchOf:'phys10_04', ord:1,
    enter:function(E){ var self=this; this.s={Th:600,Tc:300,t:0};
      E.controls('<div class="ctrl"><label>고온 Th (K)</label><input type="range" id="th" min="400" max="900" step="50" value="600"><output id="tho">600</output>'
        +'<label style="margin-left:14px">저온 Tc (K)</label><input type="range" id="tc" min="200" max="400" step="20" value="300"><output id="tco">300</output></div>');
      E.bind('#th','input',function(e){ self.s.Th=+e.target.value; document.getElementById('tho').textContent=e.target.value; E.blip(380,0.07); });
      E.bind('#tc','input',function(e){ self.s.Tc=+e.target.value; document.getElementById('tco').textContent=e.target.value; E.blip(320,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var eff=1-s.Tc/s.Th, Qh=100, Wk=Qh*eff, Qc=Qh-Wk;
      var cx=W*0.36, cy=H*0.46;
      ctx.fillStyle='rgba(255,107,74,0.25)'; ctx.fillRect(cx-90,H*0.16,180,40); ctx.fillStyle='#ff6b4a'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('고온 '+s.Th+' K', cx, H*0.20+4);
      ctx.fillStyle='rgba(107,168,255,0.25)'; ctx.fillRect(cx-90,H*0.70,180,40); ctx.fillStyle='#6ba8ff'; ctx.fillText('저온 '+s.Tc+' K', cx, H*0.74+4);
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,30,0,7); ctx.stroke(); ctx.fillStyle=GRN; ctx.fillText('열기관', cx, cy+4);
      function arr(x1,y1,x2,y2,wd,col,lab){ ctx.strokeStyle=col; ctx.lineWidth=wd; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText(lab,(x1+x2)/2+12,(y1+y2)/2); }
      arr(cx,H*0.24,cx,cy-30, Math.max(2,Qh*0.08),'#ff6b4a','Qh = '+Qh+' J');
      arr(cx,cy+30,cx,H*0.70, Math.max(2,Qc*0.08),'#6ba8ff','Qc = '+Qc.toFixed(0)+' J');
      arr(cx+30,cy,cx+W*0.22,cy, Math.max(2,Wk*0.12),GRN,'W = '+Wk.toFixed(0)+' J');
      E.tapHint(W/2, H*0.90, '고온을 높이거나 저온을 낮추면 효율이 올라갑니다', true);
      E.big('카르노 효율 η = 1 − Tc/Th = '+(eff*100).toFixed(0)+'%  (W='+Wk.toFixed(0)+' J / Qh=100 J)', '열기관의 최대 효율은 두 열원의 절대온도만으로 정해집니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
