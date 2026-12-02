/* 물리학 제9장 유체 — 압력 P=F/A, 깊이압력 P=ρgh, 부력(아르키메데스), 연속방정식, 베르누이
   부력은 블록 윗면·아랫면이 받는 압력의 차이로 직접 계산해 PhysLab 로 적분한다. 단위는 SI(m, kg, N, Pa).
   텍스트=content/phys9.json. js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', TXT='#dfeefb', WAT='rgba(122,184,255,0.20)';
  var SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'};
  function sci(x,d){ var e=x.toExponential(d==null?1:d).split('e'), ex=String(parseInt(e[1],10)).split('').map(function(c){return SUP[c]||c;}).join(''); return e[0]+'×10'+ex; }
  function txt(ctx,s,x,y,col,fs,al){ ctx.fillStyle=col; ctx.font=(fs||13)+'px sans-serif'; ctx.textAlign=al||'center'; ctx.fillText(s,x,y); }

  var scenes=[

  // ══════════ 10.1 압력 P = F/A ══════════
  { id:'phys9_01',
    enter:function(E){ var self=this; this.s={A:0.04,F:600};
      E.controls('<div class="ctrl"><label>접촉 면적 A (m²)</label><input type="range" id="aa" min="0.01" max="0.4" step="0.01" value="0.04"><output id="aao">0.04</output></div>');
      E.bind('#aa','input',function(e){ self.s.A=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(2); E.blip(520-self.s.A*400,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var P=s.F/s.A;   // 압력 = 힘 ÷ 면적
      var groundY=H*0.60, cx=W*0.34;
      var footW=Math.sqrt(s.A)*340, sink=90*P/(P+20000);   // 자국 깊이는 압력이 커질수록 계속 깊어지게 그림(눈금 맞춤)
      ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.fillRect(W*0.08,groundY,W*0.52,H*0.3);
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(W*0.08,groundY); ctx.lineTo(W*0.60,groundY); ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(cx-footW/2, groundY, footW, sink);
      ctx.fillStyle=ORA; ctx.globalAlpha=0.3; ctx.fillRect(cx-footW/2, groundY+sink-50, footW, 50); ctx.globalAlpha=1;
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.strokeRect(cx-footW/2, groundY+sink-50, footW, 50);
      ctx.strokeStyle=PNK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx,groundY+sink-90); ctx.lineTo(cx,groundY+sink-54); ctx.stroke();
      ctx.fillStyle=PNK; ctx.beginPath(); ctx.moveTo(cx,groundY+sink-54); ctx.lineTo(cx-5,groundY+sink-64); ctx.lineTo(cx+5,groundY+sink-64); ctx.fill();
      txt(ctx,'F = '+s.F+' N (몸무게 약 61 kg)',cx,groundY+sink-98,PNK,12);
      txt(ctx,'면적 A = '+s.A.toFixed(2)+' m²',cx,groundY+sink+18,DIM,12);
      // 비교: 엄지로 누르는 압정 끝
      var tF=10, tA=1e-7, tP=tF/tA, rx=W*0.64;
      txt(ctx,'지금 압력 P = F/A = '+s.F+' ÷ '+s.A.toFixed(2)+' = '+Math.round(P)+' Pa',rx,H*0.20,TXT,13,'left');
      txt(ctx,'참고: 엄지로 누르는 압정 끝',rx,H*0.34,DIM,13,'left');
      txt(ctx,'F = '+tF+' N, A = '+sci(tA,0)+' m² (0.1 mm²)',rx,H*0.40,DIM,13,'left');
      txt(ctx,'P = '+sci(tP,1)+' Pa',rx,H*0.47,ORA,14,'left');
      txt(ctx,'→ 지금 압력의 '+Math.round(tP/P).toLocaleString('en-US')+'배',rx,H*0.54,GRN,14,'left');
      E.tapHint(W/2, H*0.92, '접촉 면적이 좁을수록 압력이 커져 깊이 박힙니다', true);
      E.big('압력 P = F/A = '+Math.round(P)+' Pa', '같은 힘이라도 좁은 면적에 몰리면 압력이 커집니다.'); }
  },

  // ══════════ 10.2 깊이 압력 P = ρgh ══════════
  { id:'phys9_02',
    enter:function(E){ var self=this; this.s={rho:1000,t:0};
      E.controls('<div class="ctrl"><label>액체 밀도 ρ (kg/m³, 물=1000)</label><input type="range" id="rr" min="600" max="1400" step="50" value="1000"><output id="rro">1000</output></div>');
      E.bind('#rr','input',function(e){ self.s.rho=+e.target.value; document.getElementById('rro').textContent=e.target.value; E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, g=9.8, Ahole=2e-4; if(!E.frozen)s.t+=1/60;
      var tankX=W*0.10, tankW=W*0.26, topY=H*0.14, botY=H*0.72, Hm=3;
      var scaleY=(botY-topY)/Hm, scaleX=(W*0.5)/8;
      ctx.fillStyle=WAT; ctx.fillRect(tankX,topY,tankW,botY-topY);
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(tankX,topY); ctx.lineTo(tankX,botY); ctx.lineTo(tankX+tankW,botY); ctx.lineTo(tankX+tankW,topY); ctx.stroke();
      [0.8,1.6,2.5].forEach(function(h){ var hy=topY+h*scaleY, v=Math.sqrt(2*g*h), P=s.rho*g*h, F=P*Ahole;
        ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(tankX+tankW,hy,4,0,7); ctx.fill();
        ctx.strokeStyle='rgba(122,184,255,0.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(tankX+tankW,hy);
        for(var k=0;k<=30;k++){ var tt=k/30*0.9, x=tankX+tankW+v*tt*scaleX, y=hy+0.5*g*tt*tt*scaleY; if(y>botY)break; ctx.lineTo(x,y); } ctx.stroke();
        // 구멍을 안쪽에서 미는 압력(마개를 미는 힘) 화살표: 길이는 힘에 비례
        var al=Math.min(60,F*8); ctx.strokeStyle=PNK; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(tankX+tankW-al-6,hy); ctx.lineTo(tankX+tankW-6,hy); ctx.stroke();
        ctx.fillStyle=PNK; ctx.beginPath(); ctx.moveTo(tankX+tankW-6,hy); ctx.lineTo(tankX+tankW-14,hy-4); ctx.lineTo(tankX+tankW-14,hy+4); ctx.fill();
        txt(ctx,'깊이 '+h+' m   압력 P = '+(P/1000).toFixed(1)+' kPa',tankX+tankW+10,hy-14,TXT,12,'left');
        txt(ctx,'분출 v = '+v.toFixed(1)+' m/s   마개 미는 힘 '+F.toFixed(1)+' N',tankX+tankW+10,hy+2,DIM,12,'left'); });
      txt(ctx,'수면',tankX-6,topY+4,DIM,12,'right'); txt(ctx,'바닥',tankX-6,botY,DIM,12,'right');
      var Pbot=s.rho*g*Hm;
      txt(ctx,'밀도 ρ = '+s.rho+' kg/m³ (부피 1 m³ 안에 든 질량)',tankX,H*0.84,TXT,13,'left');
      txt(ctx,'ρ가 커지면 압력(분홍 화살표)은 커지지만 물줄기는 그대로입니다: 밀어 줄 물도 그만큼 무겁기 때문',tankX,H*0.90,GRN,12,'left');
      E.tapHint(W/2, H*0.96, '깊은 구멍일수록 물이 세게 분출됩니다', true);
      E.big('P = ρgh — 바닥 압력 '+(Pbot/1000).toFixed(1)+' kPa', '깊이가 깊을수록, 액체가 무거울수록 압력이 큽니다.'); }
  },

  // ══════════ 10.3 부력 — 아르키메데스 ══════════
  { id:'phys9_03',
    enter:function(E){ var self=this; this.s={ro:600,rf:1000,grab:false,surf:5,L:1};
      var w=PhysLab.world({g:9.8, floor:0}); this.s.w=w;
      var S=this.s; var b=w.add({x:5,y:6.5,m:S.ro*S.L*S.L*S.L,r:0.5,color:ORA}); this.s.b=b;
      // 블록 윗면·아랫면이 받는 압력(깊이에 따른 ρ_액체·g·깊이)이 만드는 힘: 위로 (아랫면 압력−윗면 압력)×면적
      w.force(function(){ var half=S.L/2, yb=b.y-half, yt=b.y+half;
        var Pb=(yb<S.surf)?S.rf*9.8*(S.surf-yb):0, Pt=(yt<S.surf)?S.rf*9.8*(S.surf-yt):0;
        S.Fup=Pb*S.L*S.L; S.Fdn=Pt*S.L*S.L; b.fy+=S.Fup-S.Fdn;
        if(yb<S.surf) b.fy-=2200*b.vy; });   // 물의 점성 저항
      E.controls('<div class="ctrl"><label>물체 밀도 (kg/m³)</label><input type="range" id="dd" min="200" max="1600" step="100" value="600"><output id="ddo">600</output>'
        +'<label style="margin-left:14px">액체 밀도 (kg/m³, 물=1000)</label><input type="range" id="df" min="800" max="1400" step="100" value="1000"><output id="dfo">1000</output></div>');
      E.bind('#dd','input',function(e){ S.ro=+e.target.value; b.m=S.ro*S.L*S.L*S.L; document.getElementById('ddo').textContent=e.target.value; E.blip(380,0.07); });
      E.bind('#df','input',function(e){ S.rf=+e.target.value; document.getElementById('dfo').textContent=e.target.value; E.blip(340,0.07); });
      E.setOn([]); },
    down:function(E,cx,cy){ var s=this.s, v=s.view; if(!v)return; var b=s.b, wx=v.wx(cx), wy=v.wy(cy);
      if(Math.abs(b.x-wx)<0.7 && Math.abs(b.y-wy)<0.7){ b.held=true; s.grab=true; } },
    move:function(E,cx,cy){ var s=this.s; if(s.grab&&s.view){ var b=s.b, wy=s.view.wy(cy); b.y=Math.max(0.5,Math.min(8,wy)); b.vy=0; } },
    up:function(E){ var s=this.s; if(s.grab){ s.b.held=false; s.grab=false; } },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H, L=s.L;
      if(!s.grab) w.step(1/60,6); else { /* 잡고 있는 동안에도 압력 힘은 갱신 */ w.forces.forEach(function(f){ f(w,0); }); }
      var ox=W*0.05, sc=Math.min(W*0.05,H*0.085), oy=H*0.88, view=PhysLab.view(ox,oy,sc); s.view=view;
      function X(x){return view.X(x);} function Y(y){return view.Y(y);}
      ctx.fillStyle=WAT; ctx.fillRect(X(0),Y(s.surf),X(10)-X(0),Y(0)-Y(s.surf));
      ctx.strokeStyle='rgba(122,184,255,0.5)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(X(0),Y(s.surf)); ctx.lineTo(X(10),Y(s.surf)); ctx.stroke();
      txt(ctx,'수면',X(10)+6,Y(s.surf)+4,BLU,13,'left');
      var half=L/2, px=X(b.x), pyTop=Y(b.y+half), Lpx=L*sc, sub=Math.max(0,Math.min(L,s.surf-(b.y-half)));
      ctx.fillStyle=ORA; ctx.globalAlpha=0.25; ctx.fillRect(px-Lpx/2,pyTop,Lpx,Lpx); ctx.globalAlpha=1;
      if(sub>0){ ctx.fillStyle='rgba(255,178,122,0.5)'; var subTop=Y(Math.min(s.surf,b.y+half)); ctx.fillRect(px-Lpx/2, subTop, Lpx, sub*sc); }
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.strokeRect(px-Lpx/2,pyTop,Lpx,Lpx);
      if(b.held){ ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.strokeRect(px-Lpx/2-3,pyTop-3,Lpx+6,Lpx+6); }
      var Wt=b.m*9.8, Fb=(s.Fup||0)-(s.Fdn||0), cy0=pyTop+Lpx/2, aS=1/220;
      ctx.strokeStyle=PNK; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(px+Lpx/2+8,cy0); ctx.lineTo(px+Lpx/2+8,cy0+Math.min(60,Wt*aS*4)); ctx.stroke();
      txt(ctx,'무게',px+Lpx/2+12,cy0+Math.min(60,Wt*aS*4)+14,PNK,12,'left');
      ctx.strokeStyle=GRN; ctx.beginPath(); ctx.moveTo(px-Lpx/2-8,cy0); ctx.lineTo(px-Lpx/2-8,cy0-Math.min(60,Fb*aS*4)); ctx.stroke();
      txt(ctx,'부력',px-Lpx/2-12,cy0-Math.min(60,Fb*aS*4)-6,GRN,12,'right');
      var frac=Math.round(sub/L*100), state=s.ro<s.rf?'뜸(부분 잠김)':(s.ro>s.rf?'가라앉음':'중성부력'), Wdisp=s.rf*9.8*L*L*sub;
      var rx=Math.max(X(10)+44,W*0.56), ly=H*0.12;
      txt(ctx,'블록: 한 변 1 m 정육면체 (부피 1 m³)',rx,ly,DIM,12,'left');
      txt(ctx,'무게 = ρ_물체·g·V = '+s.ro+' × 9.8 × 1 = '+Math.round(Wt)+' N',rx,ly+22,PNK,13,'left');
      txt(ctx,'아랫면이 받는 압력 × 면적 = 위로 '+Math.round(s.Fup||0)+' N',rx,ly+48,TXT,13,'left');
      txt(ctx,'윗면이 받는 압력 × 면적 = 아래로 '+Math.round(s.Fdn||0)+' N',rx,ly+70,TXT,13,'left');
      txt(ctx,'두 힘의 차이 = 부력 '+Math.round(Fb)+' N',rx,ly+92,GRN,14,'left');
      txt(ctx,'밀어낸 액체의 무게 ρ_액체·g·V_잠김 = '+Math.round(Wdisp)+' N (같음)',rx,ly+114,GRN,13,'left');
      txt(ctx,state+', 잠김 '+frac+'%  (ρ_물체 ÷ ρ_액체 = '+(s.ro/s.rf).toFixed(2)+')',rx,ly+140,ORA,13,'left');
      E.tapHint(W/2, H*0.95, '블록을 끌어 물속으로 눌러 보세요', true);
      E.big('부력 = 밀어낸 액체의 무게  ('+state+', 잠김 '+frac+'%)', '부력은 아랫면과 윗면의 압력 차이가 만든 힘입니다.'); }
  },

  // ══════════ 10.4 연속 방정식 A₁v₁ = A₂v₂ ══════════
  { id:'phys9_04',
    enter:function(E){ var self=this; this.s={A2:3,t:0,parts:[]};
      for(var i=0;i<22;i++) this.s.parts.push(i/22*10);
      E.controls('<div class="ctrl"><label>좁은 곳 단면적 A₂ (cm²)</label><input type="range" id="aa" min="1.5" max="9" step="0.5" value="3"><output id="aao">3.0</output></div>');
      E.bind('#aa','input',function(e){ self.s.A2=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var x0=W*0.10, x1=W*0.90, midY=H*0.40, A1=9, v1=2;   // 단면적 cm², 유속 m/s (다음 장면 10.5 와 같은 파이프)
      function area(xu){ var t=xu/10, nar=Math.exp(-Math.pow((t-0.5)/0.16,2)); return A1-(A1-s.A2)*nar; }
      function rad(xu){ return Math.sqrt(area(xu)/A1)*64; }   // 원형 관: 반지름은 √A 에 비례
      function vel(xu){ return v1*A1/area(xu); }
      ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2;
      ctx.beginPath(); for(var i=0;i<=100;i++){ var xu=i/100*10, X=x0+(x1-x0)*i/100; if(i===0)ctx.moveTo(X,midY-rad(xu)); else ctx.lineTo(X,midY-rad(xu)); } ctx.stroke();
      ctx.beginPath(); for(i=0;i<=100;i++){ var xu2=i/100*10, X2=x0+(x1-x0)*i/100; if(i===0)ctx.moveTo(X2,midY+rad(xu2)); else ctx.lineTo(X2,midY+rad(xu2)); } ctx.stroke();
      ctx.fillStyle=WAT; ctx.beginPath();
      for(i=0;i<=100;i++){ var xu3=i/100*10, X3=x0+(x1-x0)*i/100; ctx.lineTo(X3,midY-rad(xu3)); }
      for(i=100;i>=0;i--){ var xu4=i/100*10, X4=x0+(x1-x0)*i/100; ctx.lineTo(X4,midY+rad(xu4)); } ctx.fill();
      s.parts.forEach(function(p,idx){ if(!E.frozen){ s.parts[idx]+=vel(p)*(1/60)*0.7; if(s.parts[idx]>10) s.parts[idx]-=10; }
        var xu=s.parts[idx], X=x0+(x1-x0)*xu/10, r=rad(xu); var yoff=((idx*37)%100/100-0.5)*1.4*r;
        ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(X, midY+yoff, 3, 0, 7); ctx.fill(); });
      var v2=v1*A1/s.A2;
      txt(ctx,'넓은 곳: A₁ = '+A1+' cm², v₁ = '+v1.toFixed(1)+' m/s',x0+W*0.10,midY+78,GRN,13);
      txt(ctx,'좁은 곳: A₂ = '+s.A2.toFixed(1)+' cm², v₂ = '+v2.toFixed(1)+' m/s',W*0.5,midY-80,ORA,13);
      var Q=A1*1e-4*v1*1000;   // L/s
      txt(ctx,'1초에 지나가는 부피(유량) Q = A × v: 넓은 곳 '+(A1*1e-4*v1*1000).toFixed(2)+' L/s = 좁은 곳 '+(s.A2*1e-4*v2*1000).toFixed(2)+' L/s',W/2,H*0.74,TXT,13);
      txt(ctx,'길이 v·Δt 만큼의 물기둥이 단면을 지나가므로, 그 부피는 A·v·Δt 입니다',W/2,H*0.81,DIM,12);
      E.tapHint(W/2, H*0.92, '좁은 곳일수록 유속이 빨라집니다', true);
      E.big('연속방정식 A₁v₁ = A₂v₂  →  v₂ = '+v2.toFixed(2)+' m/s', '같은 양이 흘러 지나가야 하므로 단면이 좁은 곳에서는 더 빨라야 합니다.'); }
  },

  // ══════════ 10.5 베르누이 — 빠른 흐름은 낮은 압력 ══════════
  { id:'phys9_05',
    enter:function(E){ var self=this; this.s={A2:3,t:0,parts:[]};
      for(var i=0;i<22;i++) this.s.parts.push(i/22*10);
      E.controls('<div class="ctrl"><label>좁은 곳 단면적 A₂ (cm²)</label><input type="range" id="aa" min="1.5" max="9" step="0.5" value="3"><output id="aao">3.0</output></div>');
      E.bind('#aa','input',function(e){ self.s.A2=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, rho=1000, P0=150; if(!E.frozen)s.t+=1/60;   // 물 ρ=1000 kg/m³, 넓은 곳 압력 150 kPa
      var x0=W*0.10, x1=W*0.90, midY=H*0.52, A1=9, v1=2;
      function area(xu){ var t=xu/10, nar=Math.exp(-Math.pow((t-0.5)/0.16,2)); return A1-(A1-s.A2)*nar; }
      function rad(xu){ return Math.sqrt(area(xu)/A1)*52; }
      function vel(xu){ return v1*A1/area(xu); }
      function pres(xu){ var v=vel(xu); return P0 + 0.5*rho*(v1*v1-v*v)/1000; }   // 베르누이: P+½ρv² 일정 (kPa)
      ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2;
      ctx.beginPath(); for(var i=0;i<=100;i++){ var xu=i/100*10, X=x0+(x1-x0)*i/100; if(i===0)ctx.moveTo(X,midY-rad(xu)); else ctx.lineTo(X,midY-rad(xu)); } ctx.stroke();
      ctx.beginPath(); for(i=0;i<=100;i++){ var xu2=i/100*10, X2=x0+(x1-x0)*i/100; if(i===0)ctx.moveTo(X2,midY+rad(xu2)); else ctx.lineTo(X2,midY+rad(xu2)); } ctx.stroke();
      ctx.fillStyle=WAT; ctx.beginPath();
      for(i=0;i<=100;i++){ var a=i/100*10, X3=x0+(x1-x0)*i/100; ctx.lineTo(X3,midY-rad(a)); }
      for(i=100;i>=0;i--){ var b2=i/100*10, X4=x0+(x1-x0)*i/100; ctx.lineTo(X4,midY+rad(b2)); } ctx.fill();
      [1.5,5,8.5].forEach(function(xu){ var X=x0+(x1-x0)*xu/10, r=rad(xu), P=pres(xu), colh=Math.max(4,P*0.4);
        ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.strokeRect(X-7, midY-r-colh-26, 14, colh+26);
        ctx.fillStyle=(xu===5?ORA:BLU); ctx.globalAlpha=0.7; ctx.fillRect(X-7, midY-r-colh, 14, colh); ctx.globalAlpha=1;
        txt(ctx,'P = '+P.toFixed(0)+' kPa',X,midY-r-colh-32,(xu===5?ORA:BLU),13); });
      txt(ctx,'압력 게이지 (관 높이 ∝ 압력, 0 kPa 에서 시작)   v = '+vel(1.5).toFixed(1)+' → '+vel(5).toFixed(1)+' → '+vel(8.5).toFixed(1)+' m/s',W*0.5,H*0.07,DIM,13);
      s.parts.forEach(function(p,idx){ if(!E.frozen){ s.parts[idx]+=vel(p)*(1/60)*0.7; if(s.parts[idx]>10) s.parts[idx]-=10; }
        var xu=s.parts[idx], X=x0+(x1-x0)*xu/10, r=rad(xu), yoff=((idx*37)%100/100-0.5)*1.4*r;
        ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(X, midY+yoff, 3, 0, 7); ctx.fill(); });
      var Pn=pres(5), Pw=pres(1.5);
      txt(ctx,'P + ½ρv² = '+(Pn+0.5*rho*vel(5)*vel(5)/1000).toFixed(0)+' kPa (어디서나 같음)   ρ = 1000 kg/m³ (물)',W/2,H*0.84,TXT,13);
      E.tapHint(W/2, H*0.93, '빠른 곳(주황)일수록 압력이 낮아집니다', true);
      E.big('베르누이: 빠른 흐름 = 낮은 압력  (좁은 곳 P='+Pn.toFixed(0)+' kPa < 넓은 곳 '+Pw.toFixed(0)+' kPa)', '빨라진 곳에서는 압력이 낮아집니다.'); }
  },

  // ─── 심화: 파스칼 원리(유압잭) ───
  { id:'phys9_01_pascal', branchOf:'phys9_01', ord:1,
    enter:function(E){ var self=this; this.s={ratio:40,F1:200,t:0};
      E.controls('<div class="ctrl"><label>면적비 A₂/A₁</label><input type="range" id="rt" min="1" max="100" step="1" value="40"><output id="rto">40</output>'
        +'<label style="margin-left:14px">가한 힘 F₁ (N)</label><input type="range" id="ff" min="100" max="500" step="50" value="200"><output id="ffo">200</output></div>');
      E.bind('#rt','input',function(e){ self.s.ratio=+e.target.value; document.getElementById('rto').textContent=e.target.value; E.blip(360,0.07); });
      E.bind('#ff','input',function(e){ self.s.F1=+e.target.value; document.getElementById('ffo').textContent=e.target.value; E.blip(380,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      var A1=5e-4, A2=A1*s.ratio, P=s.F1/A1, F2=P*A2, car=1500*9.8;   // A₁ = 5 cm²
      var ph=(s.t/2.4)%1, f=Math.min(1,ph/0.7), sm=f*f*(3-2*f), d1=0.10*sm, d2=d1*A1/A2;   // 한 번 누를 때: 작은 쪽 0.10 m 내려감 → 큰 쪽은 부피 보존으로 d1·A₁/A₂
      var pxm=360, lx=W*0.17, rx=W*0.56, tubeTop=H*0.46, w1=30, w2=Math.min(300,w1*Math.sqrt(s.ratio));
      // 좌우 실린더와 아래 연결관
      ctx.fillStyle=WAT; ctx.fillRect(lx-w1/2,tubeTop+10,w1,H*0.22); ctx.fillRect(rx-w2/2,tubeTop+10,w2,H*0.22); ctx.fillRect(lx,tubeTop+H*0.22-14,rx-lx,14);
      ctx.strokeStyle='rgba(122,184,255,0.5)'; ctx.lineWidth=2; ctx.strokeRect(lx-w1/2,tubeTop-4,w1,H*0.22+14); ctx.strokeRect(rx-w2/2,tubeTop-4,w2,H*0.22+14);
      // 피스톤: 작은 쪽은 d1 만큼 내려가고 큰 쪽은 d2 만큼 올라감 (그림 눈금 1 m = 360 px)
      var MAG=Math.max(1,Math.ceil(s.ratio*0.22)), y1=tubeTop+d1*pxm, y2=tubeTop-d2*pxm*MAG;   // 큰 쪽은 너무 작아 MAG 배로 키워 그림
      ctx.fillStyle=DIM; ctx.fillRect(lx-w1/2,y1,w1,8); ctx.fillRect(rx-w2/2,y2,w2,8);
      ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.setLineDash([4,3]); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(rx-w2/2-6,tubeTop); ctx.lineTo(rx+w2/2+6,tubeTop); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=(F2>=car)?'rgba(95,214,168,0.55)':'rgba(255,178,122,0.35)'; ctx.fillRect(rx-w2/2+10,y2-30,w2-20,30);
      txt(ctx,'자동차 '+Math.round(car)+' N',rx,y2-11,TXT,12);
      function arr(x,y,len,col){ ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+len); ctx.stroke(); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y+len); ctx.lineTo(x-5,y+len-Math.sign(len)*10); ctx.lineTo(x+5,y+len-Math.sign(len)*10); ctx.fill(); }
      arr(lx,y1-40,30,PNK); txt(ctx,'F₁ = '+s.F1+' N',lx,y1-46,PNK,12);
      var rxL=W*0.60; var L1=H*0.06;
      txt(ctx,'작은 피스톤 A₁ = 5 cm²,  큰 피스톤 A₂ = 5×'+s.ratio+' = '+(5*s.ratio)+' cm²',W*0.04,H*0.06,DIM,13,'left');
      txt(ctx,'압력 P = F₁/A₁ = '+s.F1+' ÷ 0.0005 = '+Math.round(P/1000)+' kPa  (양쪽 같음)',W*0.04,H*0.12,TXT,13,'left');
      txt(ctx,'큰 피스톤이 미는 힘 F₂ = P·A₂ = '+Math.round(F2)+' N  (= F₁ × '+s.ratio+')',W*0.04,H*0.18,GRN,14,'left');
      txt(ctx,(F2>=car)?'자동차 1500 kg 의 무게 '+Math.round(car)+' N 을 들 수 있습니다':'자동차 1500 kg 의 무게 '+Math.round(car)+' N 은 아직 못 듭니다 — 면적비나 힘을 키우세요',W*0.04,H*0.24,(F2>=car)?GRN:ORA,13,'left');
      var tx=rx+w2/2+16, tx2=Math.max(tx,W*0.70);
      txt(ctx,'한 번 누를 때 (큰 쪽 이동은 그림에서 ×'+MAG+' 확대)',tx2,H*0.40,DIM,12,'left');
      txt(ctx,'작은 쪽 '+(d1*100).toFixed(1)+' cm 내려감',tx2,H*0.47,PNK,12,'left');
      txt(ctx,'큰 쪽 '+(d2*1000).toFixed(2)+' mm 올라감',tx2,H*0.53,GRN,12,'left');
      txt(ctx,'일 F₁·d₁ = '+(s.F1*d1).toFixed(1)+' J',tx2,H*0.62,PNK,13,'left');
      txt(ctx,'일 F₂·d₂ = '+(F2*d2).toFixed(1)+' J',tx2,H*0.69,GRN,13,'left');
      E.tapHint(W/2, H*0.93, '면적비를 키우면 작은 힘이 큰 힘으로(대신 조금만 올라감)', true);
      E.big('파스칼 유압: F₂ = F₁·(A₂/A₁) = '+s.F1+'×'+s.ratio+' = '+Math.round(F2)+' N', '작은 피스톤에 가한 압력이 큰 피스톤에 그대로 전해져 힘이 면적비만큼 커집니다.'); }
  },

  // ─── 심화: 모세관 현상(표면장력) ───
  { id:'phys9_02_capillary', branchOf:'phys9_02', ord:1,
    enter:function(E){ var self=this; this.s={r:0.6};
      E.controls('<div class="ctrl"><label>관 반지름 r (mm)</label><input type="range" id="rr" min="0.2" max="2" step="0.1" value="0.6"><output id="rro">0.6</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(420-self.s.r*100,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, gam=0.073, rho=1000, g=9.8, r=s.r/1000;
      var h=2*gam/(rho*g*r), hmm=h*1000;   // 상승 높이(θ=0 가정), mm
      var pull=gam*2*Math.PI*r, weight=rho*g*Math.PI*r*r*h;   // 끌어올리는 힘(둘레 × γ), 물기둥 무게
      var pxmm=(H*0.46)/80, poolY=H*0.74, tx=W*0.26, tw=Math.max(5,2*s.r*pxmm), tubeH=H*0.50;   // 높이와 지름을 같은 눈금(1 mm = pxmm)으로 그림
      ctx.fillStyle=WAT; ctx.fillRect(W*0.06,poolY,W*0.40,H*0.14);
      ctx.strokeStyle='rgba(122,184,255,0.5)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(W*0.06,poolY); ctx.lineTo(W*0.46,poolY); ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; ctx.strokeRect(tx-tw/2, poolY-tubeH, tw, tubeH+H*0.08);
      var riseP=Math.min(tubeH, hmm*pxmm);
      ctx.fillStyle='rgba(122,184,255,0.45)'; ctx.fillRect(tx-tw/2+1, poolY-riseP, tw-2, riseP+H*0.08);
      ctx.strokeStyle=ORA; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(tx+tw/2+6,poolY); ctx.lineTo(tx+tw/2+6,poolY-riseP); ctx.stroke();
      txt(ctx,'h = '+hmm.toFixed(0)+' mm',tx+tw/2+12,poolY-riseP/2,ORA,13,'left');
      txt(ctx,'물',W*0.06+6,poolY+18,BLU,13,'left');
      txt(ctx,'관 지름 '+(2*s.r).toFixed(1)+' mm (높이와 같은 눈금)',tx,poolY+H*0.08+24,DIM,12);
      var rx=W*0.54;
      txt(ctx,'표면장력 γ = 0.073 N/m : 물 표면 1 m 길이마다 0.073 N 의 힘으로 서로 당긴다',rx,H*0.12,DIM,12,'left');
      txt(ctx,'유리에 완전히 젖는다고 가정 (접촉각 0°)',rx,H*0.18,DIM,12,'left');
      txt(ctx,'끌어올리는 힘 = γ × 관 둘레 2πr = '+sci(pull,2)+' N',rx,H*0.30,GRN,13,'left');
      txt(ctx,'물기둥 무게 = ρ·g·πr²·h = '+sci(weight,2)+' N',rx,H*0.37,PNK,13,'left');
      txt(ctx,'둘이 같아지는 높이: h = 2γ/(ρ g r)',rx,H*0.46,TXT,14,'left');
      txt(ctx,'둘레는 r 에, 무게는 r² 에 비례하므로 가는 관일수록 올라갑니다',rx,H*0.53,DIM,12,'left');
      E.tapHint(W/2, H*0.94, '관이 가늘수록 물이 더 높이 올라갑니다(h ∝ 1/r)', true);
      E.big('모세관 상승 h = 2γ/(ρgr) = '+hmm.toFixed(0)+' mm', '물이 유리벽을 타고 올라가며 표면장력이 물기둥을 끌어올립니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
