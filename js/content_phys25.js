/* 물리학 「온도와 열」 — 열의 거시적 성질. 열평형·열팽창·비열·잠열(상변화)·열전달.
   기체와 열역학(뒤 장)의 미시적 분자 그림에 앞서, 일상에서 만나는 열을 다룬다.
   열평형은 열 흐름 방정식을 매 프레임 적분해 얻고, 열팽창 ΔL=αLΔT·비열 ΔT=Q/(mc)·상변화 잠열·열전달률은 실제 물질 상수로 계산한다.
   동작=이 파일, 텍스트=content/phys25.json. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', HOT='#ff6b4a', COLD='#6ba8ff', TXT='#dfeefb';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }
  function tcol(T,Tm){ var t=Math.max(0,Math.min(1,T/(Tm||100))); return 'rgb('+Math.round(100+t*155)+','+Math.round(120-t*50)+','+Math.round(255-t*200)+')'; }
  function txt(ctx,s,x,y,col,fs,al){ ctx.fillStyle=col; ctx.font=(fs||13)+'px sans-serif'; ctx.textAlign=al||'center'; ctx.fillText(s,x,y); }

  var scenes=[

  // ══════════ 1. 온도와 열평형 (열역학 제0법칙) ══════════
  { id:'phys25_01',
    enter:function(E){ var self=this; this.s={TA0:90,TB0:10,r:1,t:0}; this.reset();
      E.controls('<div class="ctrl"><label>A 처음 온도 (°C)</label><input type="range" id="ta" min="50" max="100" step="5" value="90"><output id="tao">90</output>'
        +'<label style="margin-left:14px">B 처음 온도 (°C)</label><input type="range" id="tb" min="0" max="50" step="5" value="10"><output id="tbo">10</output>'
        +'<label style="margin-left:14px">B의 질량 (A의 몇 배)</label><input type="range" id="mr" min="0.5" max="3" step="0.5" value="1"><output id="mro">1.0</output></div>');
      E.bind('#ta','input',function(e){ self.s.TA0=+e.target.value; document.getElementById('tao').textContent=e.target.value; self.reset(); E.blip(360,0.06); });
      E.bind('#tb','input',function(e){ self.s.TB0=+e.target.value; document.getElementById('tbo').textContent=e.target.value; self.reset(); E.blip(320,0.06); });
      E.bind('#mr','input',function(e){ self.s.r=+e.target.value; document.getElementById('mro').textContent=(+e.target.value).toFixed(1); self.reset(); E.blip(340,0.06); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.t=0; s.TA=s.TA0; s.TB=s.TB0; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    // 열 흐름: 두 쇠 막대가 닿은 면으로 q = κ(T_A−T_B) 만큼 흐르고, 같은 재질이라 온도 변화는 질량에 반비례
    adv:function(s,dt){ var kap=0.25, q=kap*(s.TA-s.TB); s.TA-=q/1*dt; s.TB+=q/s.r*dt; },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, i;
      if(!E.frozen){ for(i=0;i<6;i++) this.adv(s,1/360); s.t+=1/60; }
      var Teq=(s.TA0*1+s.TB0*s.r)/(1+s.r);   // 잃은 열 = 얻은 열(에너지 보존)에서 구한 평형 온도
      var cy=H*0.42, bw=W*0.10, bh=H*0.26, bwB=bw*s.r, ax=W*0.14+bw;
      ctx.fillStyle=tcol(s.TA); ctx.fillRect(ax-bw,cy-bh/2,bw,bh); ctx.fillStyle=tcol(s.TB); ctx.fillRect(ax,cy-bh/2,bwB,bh);
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; ctx.strokeRect(ax-bw,cy-bh/2,bw+bwB,bh);
      ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(ax,cy-bh/2); ctx.lineTo(ax,cy+bh/2); ctx.stroke();
      txt(ctx,'A '+s.TA.toFixed(0)+'°C',ax-bw/2,cy-4,'#fff',14); txt(ctx,'질량 1',ax-bw/2,cy+16,'#fff',12);
      txt(ctx,'B '+s.TB.toFixed(0)+'°C',ax+bwB/2,cy-4,'#fff',14); txt(ctx,'질량 '+s.r.toFixed(1),ax+bwB/2,cy+16,'#fff',12);
      if(Math.abs(s.TA-s.TB)>1){ var dir=s.TA>s.TB?1:-1; arrow(E,ax-dir*14,cy-bh/2-14,ax+dir*14,cy-bh/2-14,HOT,2.5); txt(ctx,'열 흐름 (고온→저온)',ax,cy-bh/2-24,HOT,12); }
      else txt(ctx,'열평형 도달 (같은 온도)',ax,cy-bh/2-24,GRN,13);
      txt(ctx,'같은 재질의 쇠 막대 두 개를 맞대어 놓았습니다',ax,cy+bh/2+24,DIM,12);
      txt(ctx,'식으로 구한 평형 온도 = '+Teq.toFixed(1)+'°C',ax,cy+bh/2+44,GRN,13);
      // 온도 그래프(같은 방정식을 처음부터 다시 적분해 곡선을 그린다)
      var gx0=W*0.58, gx1=W*0.94, gy0=H*0.70, gh=H*0.46, tmax=6;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      var yeq=gy0-Teq/100*gh; ctx.strokeStyle='rgba(143,227,181,0.5)'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(gx0,yeq); ctx.lineTo(gx1,yeq); ctx.stroke(); ctx.setLineDash([]);
      txt(ctx,'평형 '+Teq.toFixed(0)+'°',gx1-4,yeq-5,GRN,12,'right');
      var sim={TA:s.TA0,TB:s.TB0,r:s.r}, pa=[],pb=[]; for(var k=0;k<=tmax*20;k++){ pa.push(sim.TA); pb.push(sim.TB); for(i=0;i<3;i++) this.adv(sim,0.05/3); }
      [[pa,HOT],[pb,COLD]].forEach(function(L){ ctx.strokeStyle=L[1]; ctx.lineWidth=2; ctx.beginPath(); for(var j=0;j<L[0].length;j++){ var x=gx0+j/(tmax*20)*(gx1-gx0), y=gy0-L[0][j]/100*gh; if(j===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke(); });
      var mxp=gx0+Math.min(1,s.t/tmax)*(gx1-gx0); ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(mxp,gy0); ctx.lineTo(mxp,gy0-gh); ctx.stroke();
      for(var tk=0;tk<=tmax;tk+=2){ var tx=gx0+tk/tmax*(gx1-gx0); txt(ctx,String(tk),tx,gy0+14,DIM,12); }
      txt(ctx,'시간 (초)',gx1,gy0+30,DIM,12,'right'); txt(ctx,'온도 (°C)',gx0+4,gy0-gh-6,DIM,12,'left');
      txt(ctx,'A (붉은 선)',gx0+6,gy0-gh+14,HOT,12,'left'); txt(ctx,'B (푸른 선)',gx0+6,gy0-gh+30,COLD,12,'left');
      E.tapHint(W/2, H*0.92, '접촉한 두 물체는 열을 주고받아 같은 온도가 됩니다 (화면 탭=다시)', true);
      E.big('열평형 — 접촉하면 같은 온도로 (열은 고온→저온)', '온도가 다른 물체를 맞대면 열이 흘러 같은 온도가 됩니다.'); }
  },

  // ══════════ 2. 열팽창 — 데우면 늘어난다 (ΔL = αLΔT) ══════════
  { id:'phys25_02', hudOff:true,
    enter:function(E){ var self=this; this.s={dT:50};
      E.controls('<div class="ctrl"><label>온도 변화 ΔT (°C)</label><input type="range" id="dt" min="0" max="100" step="5" value="50"><output id="dto">50</output></div>');
      E.bind('#dt','input',function(e){ self.s.dT=+e.target.value; document.getElementById('dto').textContent=e.target.value; E.blip(300+self.s.dT*3,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 실제 값: 황동 α=19×10⁻⁶ /°C, 철 α=12×10⁻⁶ /°C. 1 m 막대
      var aB=19e-6, aS=12e-6, L=1.0, dLB=aB*L*s.dT, dLS=aS*L*s.dT, MAG=100;
      var Lpx=W*0.42, bx=W*0.10, cy=H*0.26, th=14;
      ctx.fillStyle=tcol(s.dT); ctx.fillRect(bx,cy-th,Lpx+dLB/L*Lpx*MAG,th);
      ctx.fillStyle='rgba(150,180,220,0.7)'; ctx.fillRect(bx,cy,Lpx+dLS/L*Lpx*MAG,th);
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=1.5; ctx.strokeRect(bx,cy-th,Lpx+dLB/L*Lpx*MAG,th); ctx.strokeRect(bx,cy,Lpx+dLS/L*Lpx*MAG,th);
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(bx+Lpx,cy-th-10); ctx.lineTo(bx+Lpx,cy+th+10); ctx.stroke(); ctx.setLineDash([]);
      txt(ctx,'원래 길이 1 m',bx+Lpx,cy+th+26,DIM,12);
      txt(ctx,'황동 막대 (α = 19×10⁻⁶ /°C):  늘어남 ΔL = '+(dLB*1000).toFixed(2)+' mm',bx,cy-th-10,HOT,13,'left');
      txt(ctx,'철 막대 (α = 12×10⁻⁶ /°C):  늘어남 ΔL = '+(dLS*1000).toFixed(2)+' mm',bx,cy+th+46,BLU,13,'left');
      txt(ctx,'그림은 늘어난 길이를 100배로 키워 그렸습니다 (실제로는 1 m 가 1~2 mm 늘어납니다)',bx,cy+th+66,DIM,12,'left');
      // 바이메탈: 두께 2 mm, 길이 0.3 m, 곡률 κ = 1.5·Δα·ΔT/h (두 금속 같은 두께·같은 탄성) — 한쪽 끝 고정
      var Lb=0.3, h=0.002, kap=1.5*(aB-aS)*s.dT/h, dm=kap*Lb*Lb/2;
      var bcx=W*0.12, bcy=H*0.68, Lbpx=W*0.36, pxm=Lbpx/Lb, k2;
      ctx.lineCap='round';
      [[HOT,-4],[BLU,4]].forEach(function(P){ ctx.strokeStyle=P[0]; ctx.lineWidth=8; ctx.beginPath(); for(k2=0;k2<=20;k2++){ var xm=k2/20*Lb, x=bcx+xm*pxm, y=bcy+(kap*xm*xm/2)*pxm+P[1]; if(k2===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke(); });
      ctx.lineCap='butt';
      ctx.fillStyle=DIM; ctx.fillRect(bcx-10,bcy-16,10,32);
      txt(ctx,'바이메탈 (위 황동 · 아래 철, 길이 0.3 m) — 끝이 '+(dm*1000).toFixed(1)+' mm 아래로 처집니다',bcx,bcy+Math.max(40,dm*pxm+34),TXT,13,'left');
      txt(ctx,'ΔL = α·L·ΔT   (ΔT = '+s.dT+'°C)',W*0.62,H*0.40,TXT,15,'left');
      E.tapHint(W/2, H*0.92, '데우면 늘어나고, 금속마다 팽창 정도(α)가 다릅니다', true);
      E.big('열팽창 ΔL = α·L·ΔT — 데우면 늘어난다', '온도가 오르면 물체가 늘어납니다.'); }
  },

  // ══════════ 3. 비열 — 데우기 어려운 정도 (Q = mcΔT) ══════════
  { id:'phys25_03',
    enter:function(E){ var self=this; this.s={Q:20,m:1};
      E.controls('<div class="ctrl"><label>가한 열 Q (kJ)</label><input type="range" id="qq" min="0" max="40" step="2.5" value="20"><output id="qqo">20.0</output>'
        +'<label style="margin-left:14px">질량 m (kg)</label><input type="range" id="mm" min="0.5" max="2" step="0.5" value="1"><output id="mmo">1.0</output></div>');
      E.bind('#qq','input',function(e){ self.s.Q=+e.target.value; document.getElementById('qqo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.bind('#mm','input',function(e){ self.s.m=+e.target.value; document.getElementById('mmo').textContent=(+e.target.value).toFixed(1); E.blip(300,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // ΔT = Q/(mc). 물 c=4.18 kJ/(kg·K), 철 c=0.45 kJ/(kg·K). 시작 온도 20°C
      var mats=[['물',4.18,BLU],['철',0.45,'#c98a5a']];
      mats.forEach(function(M,i){ var dT=s.Q/(s.m*M[1]), T=20+dT;
        var x=W*(0.26+i*0.34), beakerY=H*0.62, bw=W*0.12, bhh=H*0.30;
        ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2; ctx.strokeRect(x-bw/2,beakerY-bhh,bw,bhh);
        ctx.fillStyle=tcol(T,200); ctx.fillRect(x-bw/2+2,beakerY-bhh+2,bw-4,bhh-4);
        txt(ctx,T.toFixed(0)+'°C',x,beakerY+20,'#fff',14);
        txt(ctx,M[0]+' '+s.m.toFixed(1)+' kg (c = '+M[1]+' kJ/kg·K)',x,beakerY-bhh-10,M[2],13);
        txt(ctx,'ΔT = Q/(m·c) = '+s.Q.toFixed(1)+'/('+s.m.toFixed(1)+'×'+M[1]+') = '+dT.toFixed(1)+' °C',x,beakerY+42,TXT,12);
        ctx.fillStyle=HOT; ctx.font='16px sans-serif'; ctx.textAlign='left'; for(var f=0;f<Math.round(s.Q/5);f++){ ctx.fillText('🔥', x-bw/2+4+f*13, beakerY+66); } });
      txt(ctx,'같은 열 Q를 줘도 — 물(비열 큼)은 천천히, 철(비열 작음)은 빨리 데워집니다 (처음 20°C)',W/2,H*0.86,TXT,13);
      E.tapHint(W/2, H*0.93, '같은 열에도 비열이 작은 철이 훨씬 뜨거워집니다', true);
      E.big('비열 — Q = m·c·ΔT (데우기 어려운 정도)', '물질마다 온도를 1도 올리는 데 드는 열이 다릅니다.'); }
  },

  // ══════════ 4. 잠열·상변화 — 끓는 동안 온도가 안 오른다 ══════════
  { id:'phys25_04', hudOff:true,
    enter:function(E){ var self=this; this.s={Q:700};
      E.controls('<div class="ctrl"><label>가한 열 Q (kJ, 누적)</label><input type="range" id="qq" min="0" max="3200" step="20" value="700"><output id="qqo">700</output></div>');
      E.bind('#qq','input',function(e){ self.s.Q=+e.target.value; document.getElementById('qqo').textContent=e.target.value; E.blip(300+self.s.Q*0.05,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 얼음 1 kg, −20°C 에서 시작. 비열 얼음 2.1·물 4.18·수증기 2.0 kJ/(kg·K), 융해열 334·기화열 2260 kJ/kg
      var cI=2.1, cW=4.18, cS=2.0, Lf=334, Lv=2260, m=1;
      var q1=cI*m*20, q2=q1+Lf*m, q3=q2+cW*m*100, q4=q3+Lv*m, QM=3200;
      function temp(Q){ if(Q<q1) return -20+Q/(cI*m); if(Q<q2) return 0; if(Q<q3) return (Q-q2)/(cW*m); if(Q<q4) return 100; return 100+(Q-q4)/(cS*m); }
      var T=temp(s.Q), phase=s.Q<q1?'얼음':s.Q<q2?'녹는 중(얼음+물)':s.Q<q3?'물':s.Q<q4?'끓는 중(물+수증기)':'수증기';
      var gx0=W*0.12, gx1=W*0.92, gy0=H*0.70, gh=H*0.50;
      function Qx(Q){ return gx0+Q/QM*(gx1-gx0); } function Ty(t){ return gy0-(t+20)/200*gh; }
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      txt(ctx,'온도 (°C)',gx0+4,gy0-gh-6,DIM,12,'left'); txt(ctx,'가한 열 Q (kJ) →',gx1,gy0+32,DIM,12,'right');
      for(var qt=0;qt<=3000;qt+=500) txt(ctx,String(qt),Qx(qt),gy0+14,DIM,12);
      [0,100].forEach(function(v){ var y=Ty(v); ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(gx0,y); ctx.lineTo(gx1,y); ctx.stroke(); txt(ctx,v+'°',gx0-4,y+4,DIM,12,'right'); });
      ctx.strokeStyle=ORA; ctx.lineWidth=2.6; ctx.beginPath();
      for(var Q=0;Q<=QM;Q+=8){ var x=Qx(Q), y=Ty(temp(Q)); if(Q===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      ctx.strokeStyle='rgba(122,184,255,0.7)'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(Qx(q1),Ty(0)); ctx.lineTo(Qx(q2),Ty(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(Qx(q3),Ty(100)); ctx.lineTo(Qx(q4),Ty(100)); ctx.stroke();
      txt(ctx,'융해 '+Lf+' kJ',(Qx(q1)+Qx(q2))/2,Ty(0)+18,BLU,12); txt(ctx,'기화 '+Lv+' kJ',(Qx(q3)+Qx(q4))/2,Ty(100)-8,BLU,12);
      txt(ctx,'물 데우기 '+Math.round(cW*m*100)+' kJ',(Qx(q2)+Qx(q3))/2-30,Ty(50)+6,DIM,12);
      var mx=Qx(s.Q), my=Ty(T); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(mx,my,5,0,7); ctx.fill();
      txt(ctx,'얼음 1 kg, −20°C 에서 출발   현재: '+T.toFixed(0)+'°C — '+phase,W/2,H*0.86,TXT,14);
      txt(ctx,'상변화 중에는 열을 줘도 온도가 안 오릅니다 — 그 열(잠열)이 분자 결합을 끊는 데 쓰입니다',W/2,H*0.92,DIM,12);
      E.tapHint(W/2, H*0.97, '0°C·100°C 평탄구간: 열을 줘도 온도가 멈춥니다', true);
      E.big('잠열·상변화 — 끓는 동안 온도가 멈춘다', '얼음이 녹고 물이 끓는 동안에는 온도가 오르지 않습니다.'); }
  },

  // ══════════ 5. 열전달 — 전도·대류·복사 ══════════
  { id:'phys25_05', hudOff:true,
    enter:function(E){ var self=this; this.s={dT:60,t:0};
      E.controls('<div class="ctrl"><label>온도차 ΔT (°C)</label><input type="range" id="dt" min="10" max="100" step="10" value="60"><output id="dto">60</output></div>');
      E.bind('#dt','input',function(e){ self.s.dT=+e.target.value; document.getElementById('dto').textContent=e.target.value; E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var cols=W/3, k=50, A=0.001, L=0.5, hc=10, Ac=1.0, sig=5.67e-8, T0=300;
      function Pcond(d){ return k*A*d/L; } function Pconv(d){ return hc*Ac*d; } function Prad(d){ var T=T0+d; return sig*Ac*(Math.pow(T,4)-Math.pow(T0,4)); }
      var d=s.dT, x0=W*0.06;
      txt(ctx,'전도 (고체)',x0+cols*0.4,H*0.14,DIM,13);
      var grd=ctx.createLinearGradient(x0,0,x0+cols*0.8,0); grd.addColorStop(0,'#ff6b4a'); grd.addColorStop(1,'#6ba8ff');
      ctx.fillStyle=grd; ctx.fillRect(x0,H*0.34,cols*0.8,30);
      txt(ctx,'고온',x0,H*0.34-6,'#ff6b4a',13,'left'); txt(ctx,'저온',x0+cols*0.8,H*0.34-6,'#6ba8ff',13,'right');
      for(var kk=0;kk<6;kk++){ var px=x0+10+kk*(cols*0.8-20)/5, jit=Math.sin(s.t*8+kk)*3*(d/60); ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(px+jit,H*0.34+15,3,0,7); ctx.fill(); }
      var x1=W*0.40; txt(ctx,'대류 (유체)',x1+cols*0.4,H*0.14,DIM,13);
      ctx.strokeStyle='rgba(255,107,74,0.3)'; ctx.lineWidth=2; ctx.strokeRect(x1,H*0.26,cols*0.8,H*0.28);
      for(var c=0;c<4;c++){ var cy=H*0.52-((s.t*0.5*(d/60)+c*0.25)%1)*H*0.22, cx=x1+cols*0.2+c*cols*0.15; ctx.fillStyle='rgba(255,140,90,0.7)'; ctx.beginPath(); ctx.arc(cx,cy,4,0,7); ctx.fill(); }
      ctx.fillStyle='#ff6b4a'; ctx.fillRect(x1,H*0.54,cols*0.8,4);
      var x2=W*0.74; txt(ctx,'복사 (빛)',x2+cols*0.3,H*0.14,DIM,13);
      ctx.fillStyle='#ff6b4a'; ctx.beginPath(); ctx.arc(x2+10,H*0.40,14,0,7); ctx.fill();
      for(var w=0;w<3;w++){ var rr=((s.t*1.5*(d/60)+w*0.6)%2.2); ctx.strokeStyle='rgba(255,178,122,'+(0.6-rr*0.2)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x2+10,H*0.40,18+rr*30,-0.9,0.9); ctx.stroke(); }
      // 실제로 흐르는 열(W) — 각 방식의 식에 ΔT 를 넣어 계산
      txt(ctx,'P = k·A·ΔT / L',x0+cols*0.4,H*0.66,TXT,12);
      txt(ctx,'강철 막대 k=50 W/m·K, A=10 cm², L=0.5 m',x0+cols*0.4,H*0.71,DIM,11);
      txt(ctx,Pcond(d).toFixed(1)+' W',x0+cols*0.4,H*0.79,GRN,15);
      txt(ctx,'P = h·A·ΔT',x1+cols*0.4,H*0.66,TXT,12);
      txt(ctx,'공기 h=10 W/m²·K, 표면 A=1 m²',x1+cols*0.4,H*0.71,DIM,11);
      txt(ctx,Pconv(d).toFixed(0)+' W',x1+cols*0.4,H*0.79,GRN,15);
      txt(ctx,'P = σ·A·(T⁴ − T₀⁴)',x2+cols*0.3,H*0.66,TXT,12);
      txt(ctx,'표면 A=1 m², 주위 T₀=300 K',x2+cols*0.3,H*0.71,DIM,11);
      txt(ctx,Prad(d).toFixed(0)+' W',x2+cols*0.3,H*0.79,GRN,15);
      var rc=Pcond(2*d)/Pcond(d), rv=Pconv(2*d)/Pconv(d), rr2=Prad(2*d)/Prad(d);
      txt(ctx,'ΔT를 2배로 하면 열전달률은 — 전도 ×'+rc.toFixed(1)+', 대류 ×'+rv.toFixed(1)+', 복사 ×'+rr2.toFixed(1)+'  (복사만 온도차보다 가파르게 늘어납니다)',W/2,H*0.89,TXT,12);
      E.tapHint(W/2, H*0.95, '온도차를 키워 세 방식의 열전달률(W)이 어떻게 변하는지 보세요', true);
      E.big('열전달 — 전도·대류·복사', '열이 흐르는 세 가지 길입니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
