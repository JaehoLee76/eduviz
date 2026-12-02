/* 물리학 「교류 회로」 — 출렁이는 전기. 실효값·리액턴스·임피던스·공명·LC진동.
   전자기유도(앞)의 인덕터·축전기가 교류에서 어떻게 어울리나 → 라디오 동조의 원리.
   골든룰: V_rms 는 파형을 제곱·평균·제곱근해 직접 구해 V₀/√2 와 견주고, X_C=1/ωC, X_L=ωL, Z=√(R²+(X_L−X_C)²), 공명 곡선·Q 는 식에서 계산,
   LC 진동은 L·dI/dt=−q/C−RI 를 수치 적분(측정 주기와 2π√(LC) 를 견줌).
   동작=이 파일, 텍스트=content/phys24.json. 수동적분 장면은 E.frozen 가드. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', RED='#ff7a6b';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<3) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-8*Math.cos(a-0.45),y2-8*Math.sin(a-0.45)); ctx.lineTo(x2-8*Math.cos(a+0.45),y2-8*Math.sin(a+0.45)); ctx.fill(); }

  var scenes=[

  // ══════════ 1. 교류와 실효값(RMS) ══════════
  { id:'phys24_01',
    enter:function(E){ var self=this; this.s={V0:4,t:0};
      E.controls('<div class="ctrl"><label>최대 전압 V₀ (V)</label><input type="range" id="vv" min="2" max="6" step="0.5" value="4"><output id="vvo">4.0</output></div>');
      E.bind('#vv','input',function(e){ self.s.V0=+e.target.value; document.getElementById('vvo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      // 실효값 = 제곱(square)해서 평균(mean) 낸 뒤 제곱근(root): 한 주기를 720조각으로 쪼개 실제로 계산
      var N=720, acc=0; for(var j=0;j<N;j++){ var v=s.V0*Math.sin(2*Math.PI*(j+0.5)/N); acc+=v*v; }
      var meanSq=acc/N, Vrms=Math.sqrt(meanSq);
      var gx0=W*0.10, gx1=W*0.90, cy=H*0.42, amp=H*0.22;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,cy); ctx.lineTo(gx1,cy); ctx.stroke();
      ctx.strokeStyle=ORA; ctx.lineWidth=2.6; ctx.beginPath();
      for(var x=gx0;x<=gx1;x+=2){ var ph=(x-gx0)/40 - s.t*3, vv=Math.sin(ph)*s.V0; var y=cy-vv/6*amp; if(x===gx0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      ctx.setLineDash([5,4]);
      [['V₀',s.V0,'#fff'],['Vrms',Vrms,GRN],['−V₀',-s.V0,'#fff']].forEach(function(L){ var y=cy-L[1]/6*amp; ctx.strokeStyle=L[2]; ctx.beginPath(); ctx.moveTo(gx0,y); ctx.lineTo(gx1,y); ctx.stroke(); ctx.fillStyle=L[2]; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText(L[0], gx1+2, y+3); });
      ctx.setLineDash([]);
      ctx.fillStyle='#dfeefb'; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillText('전압을 제곱해 평균한 값 = '+meanSq.toFixed(3)+' → Vrms = √'+meanSq.toFixed(3)+' = '+Vrms.toFixed(3)+' V  (V₀/√2 = '+(s.V0/Math.SQRT2).toFixed(3)+' V)', W/2, H*0.78);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('저항에서 전력은 V²/R 이므로, 제곱해 평균한 뒤 제곱근을 취한 값이 같은 일을 하는 직류 전압입니다 · 콘센트 220 V 는 이 실효값 (최대 ≈ 311 V)', W/2, H*0.86);
      E.tapHint(W/2, H*0.93, '교류 전압의 실효값은 최대값의 1/√2 (≈0.707배)입니다', true);
      E.big('교류 — 실효값 Vrms = V₀/√2', '출렁이는 전압의 \'유효한\' 크기.'); }
  },

  // ══════════ 2. 리액턴스 — R·C·L의 교류 응답 ══════════
  { id:'phys24_02',
    enter:function(E){ var self=this; this.s={w:3};
      E.controls('<div class="ctrl"><label>각진동수 ω (rad/s)</label><input type="range" id="ww" min="0.5" max="6" step="0.25" value="3"><output id="wwo">3.0</output></div>');
      E.bind('#ww','input',function(e){ self.s.w=+e.target.value; document.getElementById('wwo').textContent=(+e.target.value).toFixed(1); E.blip(200+self.s.w*90,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, R=3, C=0.5, L=0.5;   // R=3 Ω, C=0.5 F, L=0.5 H
      var Xc=1/(s.w*C), Xl=s.w*L;   // 용량 리액턴스 1/ωC, 유도 리액턴스 ωL (Ω)
      var gx0=W*0.10, gx1=W*0.58, gy0=H*0.70, gh=H*0.48;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('방해 정도 (Ω)', gx0+4,gy0-gh+2); ctx.textAlign='right'; ctx.fillText('진동수 ω →', gx1, gy0+16);
      var mxv=8;
      ctx.strokeStyle=DIM; ctx.lineWidth=2; ctx.beginPath(); var yR=gy0-R/mxv*gh; ctx.moveTo(gx0,yR); ctx.lineTo(gx1,yR); ctx.stroke(); ctx.fillStyle=DIM; ctx.fillText('R (일정)', gx1-4, yR-4);
      ctx.strokeStyle=BLU; ctx.lineWidth=2.4; ctx.beginPath(); for(var w=0.5;w<=6;w+=0.05){ var xc=1/(w*C), x=gx0+(w-0.5)/5.5*(gx1-gx0), y=gy0-Math.min(gh,xc/mxv*gh); if(w<=0.5)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      ctx.strokeStyle=ORA; ctx.lineWidth=2.4; ctx.beginPath(); for(var w2=0.5;w2<=6;w2+=0.05){ var xl=w2*L, x2=gx0+(w2-0.5)/5.5*(gx1-gx0), y2=gy0-Math.min(gh,xl/mxv*gh); if(w2<=0.5)ctx.moveTo(x2,y2); else ctx.lineTo(x2,y2); } ctx.stroke();
      // 두 곡선의 교차점 ω = 1/√(LC) 표시
      var wx=1/Math.sqrt(L*C), cxp=gx0+(wx-0.5)/5.5*(gx1-gx0), cyp=gy0-(wx*L)/mxv*gh; ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(cxp,cyp,5,0,7); ctx.fill();
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('Xc=Xl (ω=1/√(LC)='+wx.toFixed(1)+')', cxp+8, cyp-8);
      var mx=gx0+(s.w-0.5)/5.5*(gx1-gx0); ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(mx,gy0); ctx.lineTo(mx,gy0-gh); ctx.stroke(); ctx.setLineDash([]);
      // 위상 상자: 전압(흰색)을 기준으로 한 전류 — 축전기는 전류가 앞서고, 인덕터는 전류가 뒤진다
      var px0=W*0.66, px1=W*0.93, py=H*0.30, ph=H*0.12;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(px0,py); ctx.lineTo(px1,py); ctx.stroke();
      [['rgba(255,255,255,0.85)',0],[BLU,Math.PI/2],[ORA,-Math.PI/2]].forEach(function(c){ ctx.strokeStyle=c[0]; ctx.lineWidth=2; ctx.beginPath(); for(var x3=px0;x3<=px1;x3+=2){ var t=(x3-px0)/(px1-px0)*4*Math.PI; var y3=py-Math.sin(t+c[1])*ph; if(x3===px0)ctx.moveTo(x3,y3); else ctx.lineTo(x3,y3); } ctx.stroke(); });
      ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.fillText('흰색 전압', px0, py-ph-18); ctx.fillStyle=BLU; ctx.fillText('파랑 축전기 전류(앞섬)', px0+70, py-ph-18); ctx.fillStyle=ORA; ctx.fillText('주황 인덕터 전류(뒤짐)', px0, py+ph+22);
      ctx.font='12px sans-serif'; ctx.fillStyle=BLU; ctx.textAlign='left'; ctx.fillText('축전기 Xc = 1/ωC = '+Xc.toFixed(2)+' Ω', W*0.10, H*0.80);
      ctx.fillStyle=ORA; ctx.fillText('인덕터 Xl = ωL = '+Xl.toFixed(2)+' Ω', W*0.10, H*0.87);
      ctx.fillStyle=DIM; ctx.fillText('R=3 Ω, C=0.5 F, L=0.5 H', W*0.46, H*0.84);
      E.tapHint(W/2, H*0.93, 'ω↑: 축전기는 잘 통하고(Xc↓), 인덕터는 막습니다(Xl↑)', true);
      E.big('리액턴스 — Xc=1/ωC (감소) · Xl=ωL (증가)', '주파수에 따라 다르게 반응합니다.'); }
  },

  // ══════════ 3. RLC 임피던스 Z ══════════
  { id:'phys24_03',
    enter:function(E){ var self=this; this.s={w:3,R:3};
      E.controls('<div class="ctrl"><label>각진동수 ω (rad/s)</label><input type="range" id="ww" min="0.5" max="6" step="0.25" value="3"><output id="wwo">3.0</output>'
        +'<label style="margin-left:14px">저항 R (Ω)</label><input type="range" id="rr" min="1" max="6" step="0.5" value="3"><output id="rro">3.0</output></div>');
      E.bind('#ww','input',function(e){ self.s.w=+e.target.value; document.getElementById('wwo').textContent=(+e.target.value).toFixed(1); E.blip(200+self.s.w*90,0.06); });
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, C=0.5, L=0.5, V=6;   // 전원 전압(실효값) 6 V
      var Xc=1/(s.w*C), Xl=s.w*L, X=Xl-Xc, Z=Math.sqrt(s.R*s.R+X*X), I=V/Z;
      var ox=W*0.22, oy=H*0.62, sc=18;
      arrow(E,ox,oy,ox+s.R*sc,oy,DIM,2.5); ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('R='+s.R.toFixed(1)+' Ω', ox+s.R*sc/2, oy+18);
      var vy=oy-X*sc; arrow(E,ox+s.R*sc,oy,ox+s.R*sc,vy,X>=0?ORA:BLU,2.5);
      ctx.fillStyle=X>=0?ORA:BLU; ctx.fillText('Xl−Xc='+X.toFixed(1)+' Ω', ox+s.R*sc+54, (oy+vy)/2);
      arrow(E,ox,oy,ox+s.R*sc,vy,GRN,2.8); ctx.fillStyle=GRN; ctx.fillText('Z='+Z.toFixed(2)+' Ω', ox+s.R*sc/2-34, (oy+vy)/2-6);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('Xc=1/ωC='+Xc.toFixed(2)+' Ω   Xl=ωL='+Xl.toFixed(2)+' Ω', W*0.58, H*0.38);
      ctx.fillStyle=GRN; ctx.font='600 15px sans-serif'; ctx.fillText('임피던스 Z = √(R²+(Xl−Xc)²) = '+Z.toFixed(2)+' Ω', W*0.58, H*0.48);
      ctx.fillStyle=ORA; ctx.fillText('전류(실효값) I = V/Z = 6 V ÷ '+Z.toFixed(2)+' Ω = '+I.toFixed(2)+' A', W*0.58, H*0.56);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(Math.abs(X)<0.3?'Xl≈Xc → 임피던스 최소 = 공명!':(X>0?'Xl>Xc → 인덕터 성격: 전류가 전압보다 뒤짐':'Xl<Xc → 축전기 성격: 전류가 전압보다 앞섬')+' · 전원 V=6 V (실효값)', W*0.58, H*0.64);
      E.tapHint(W/2, H*0.92, 'ω를 바꾸면 Z가 변합니다 — Xl=Xc일 때 Z 최소(전류 최대)', true);
      E.big('RLC 임피던스 Z = √(R²+(Xl−Xc)²) = '+Z.toFixed(2), '교류의 \'총 저항\'은 벡터 합입니다.'); }
  },

  // ══════════ 4. 공명 — 라디오가 한 방송을 고르는 법 ══════════
  { id:'phys24_04',
    enter:function(E){ var self=this; this.s={w:2.5,R:0.4};
      E.controls('<div class="ctrl"><label>입력 신호 ω (rad/s)</label><input type="range" id="ww" min="0.5" max="6" step="0.1" value="2.5"><output id="wwo">2.5</output>'
        +'<label style="margin-left:14px">저항 R (Ω)</label><input type="range" id="rr" min="0.2" max="2" step="0.2" value="0.4"><output id="rro">0.4</output></div>');
      E.bind('#ww','input',function(e){ self.s.w=+e.target.value; document.getElementById('wwo').textContent=(+e.target.value).toFixed(1); E.blip(200+self.s.w*100,0.06); });
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, R=s.R, C=0.5, L=0.5, V=6;
      var w0=1/Math.sqrt(L*C), Q=w0*L/R;   // 공명 ω₀=1/√(LC), 선택도 Q=ω₀L/R
      function curI(w){ var X=w*L-1/(w*C); return V/Math.sqrt(R*R+X*X); }
      var Imax=V/R;
      // 곡선을 훑어 반전력 폭(I ≥ Imax/√2 인 구간)을 직접 잰다
      var lo=null, hi=null; for(var ww=0.5;ww<=6;ww+=0.01){ if(curI(ww)>=Imax/Math.SQRT2){ if(lo===null)lo=ww; hi=ww; } }
      var width=(lo!==null)?hi-lo:0;
      var gx0=W*0.12, gx1=W*0.90, gy0=H*0.74, gh=H*0.50;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('전류 I / 공명 때의 전류', gx0+4,gy0-gh+2); ctx.textAlign='right'; ctx.fillText('입력 신호 ω →', gx1, gy0+16);
      ctx.strokeStyle=GRN; ctx.lineWidth=2.6; ctx.beginPath(); for(var w=0.5;w<=6;w+=0.03){ var x=gx0+(w-0.5)/5.5*(gx1-gx0), y=gy0-curI(w)/Imax*gh; if(w<=0.5)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      var w0x=gx0+(w0-0.5)/5.5*(gx1-gx0); ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(w0x,gy0); ctx.lineTo(w0x,gy0-gh); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('ω₀='+w0.toFixed(2), w0x, gy0-gh-2);
      if(lo!==null){ var hy=gy0-gh/Math.SQRT2; ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(gx0+(lo-0.5)/5.5*(gx1-gx0),hy); ctx.lineTo(gx0+(hi-0.5)/5.5*(gx1-gx0),hy); ctx.stroke(); }
      var mx=gx0+(s.w-0.5)/5.5*(gx1-gx0), my=gy0-curI(s.w)/Imax*gh; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(mx,my,5,0,7); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(mx,gy0); ctx.lineTo(mx,my); ctx.stroke(); ctx.setLineDash([]);
      var onRes=Math.abs(s.w-w0)<0.2;
      ctx.fillStyle=onRes?GRN:'#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText((onRes?'★ 공명! ω≈ω₀ → 전류 최대 ':'ω₀에서 벗어남 → 전류 작음 ')+'(I = '+curI(s.w).toFixed(2)+' A, 공명 때의 '+(curI(s.w)/Imax*100).toFixed(0)+'%)', W/2, H*0.84);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('Q = ω₀L/R = '+Q.toFixed(1)+' · 봉우리 폭(전류가 공명 때의 70.7% 이상인 구간) = '+width.toFixed(2)+' rad/s ≈ ω₀/Q = '+(w0/Q).toFixed(2)+' → R이 작을수록 Q가 커져 봉우리가 날카롭습니다', W/2, H*0.90);
      E.tapHint(W/2, H*0.95, '다이얼(ω)을 ω₀에 맞추고, R을 줄여 봉우리가 날카로워지는 것을 보세요', true);
      E.big('공명 ω₀ = 1/√(LC) — 한 주파수만 크게 (라디오 동조)', 'LC가 고른 주파수에서 크게 울립니다.'); }
  },

  // ══════════ 5. LC 진동 — 전기의 진자 ══════════
  { id:'phys24_05',
    enter:function(E){ var self=this; this.s={L:1,C:1,R:0,q:1,I:0,t:0,hist:[],prevQ:1,lastUp:null,period:null};
      E.controls('<div class="ctrl"><label>인덕턴스 L (H)</label><input type="range" id="ll" min="0.5" max="3" step="0.5" value="1"><output id="llo">1.0</output>'
        +'<label style="margin-left:10px">전기용량 C (F)</label><input type="range" id="cc" min="0.5" max="3" step="0.5" value="1"><output id="cco">1.0</output>'
        +'<label style="margin-left:10px">저항 R (Ω)</label><input type="range" id="rr" min="0" max="1" step="0.1" value="0"><output id="rro">0.0</output></div>');
      function rst(){ var s=self.s; s.q=1; s.I=0; s.t=0; s.prevQ=1; s.lastUp=null; s.period=null; s.hist=[]; }
      E.bind('#ll','input',function(e){ self.s.L=+e.target.value; document.getElementById('llo').textContent=(+e.target.value).toFixed(1); rst(); E.blip(360,0.06); });
      E.bind('#cc','input',function(e){ self.s.C=+e.target.value; document.getElementById('cco').textContent=(+e.target.value).toFixed(1); rst(); E.blip(340,0.06); });
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); rst(); E.blip(320,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, dt=1/60;
      var w0=1/Math.sqrt(s.L*s.C), f=w0/(2*Math.PI), E0=0.5/s.C;   // 처음 q₀=1 C 가 가진 에너지 E₀ = q₀²/2C
      // L·dI/dt = −q/C − R·I,  dq/dt = I  (수치 적분, 일시정지 가드)
      if(!E.frozen){ for(var k=0;k<8;k++){ var h=dt/8, a=(-s.q/s.C-s.R*s.I)/s.L; s.I+=a*h; s.q+=s.I*h; } s.t+=dt;
        if(s.prevQ<0&&s.q>=0){ if(s.lastUp!==null) s.period=s.t-s.lastUp; s.lastUp=s.t; } s.prevQ=s.q;
        s.hist.push(s.q); if(s.hist.length>300) s.hist.shift();
        if(0.5*s.q*s.q/s.C+0.5*s.L*s.I*s.I<0.02*E0){ s.q=1; s.I=0; s.prevQ=1; s.lastUp=null; s.period=null; s.hist=[]; } }
      var q=s.q, I=s.I, Uc=0.5*q*q/s.C, Ul=0.5*s.L*I*I;
      var cx=W*0.24, cy=H*0.40;
      ctx.strokeStyle=RED; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx-30,cy-50); ctx.lineTo(cx+30,cy-50); ctx.moveTo(cx-30,cy-38); ctx.lineTo(cx+30,cy-38); ctx.stroke();
      ctx.font='12px sans-serif'; ctx.textAlign='center';
      var nq=Math.round(Math.abs(q)*6); for(var i=0;i<nq;i++){ var x=cx-25+i*50/Math.max(1,nq); ctx.fillStyle=q>0?RED:BLU; ctx.fillText(q>0?'+':'−',x,cy-54); ctx.fillStyle=q>0?BLU:RED; ctx.fillText(q>0?'−':'+',x,cy-30); }
      ctx.fillStyle=DIM; ctx.fillText('축전기 (전기장 에너지)', cx, cy-66);
      ctx.strokeStyle=ORA; ctx.lineWidth=Math.max(1.5,Math.abs(I)*3); for(var kk=0;kk<5;kk++){ ctx.beginPath(); ctx.arc(cx-40+kk*20,cy+40,10,Math.PI,0,true); ctx.stroke(); }
      ctx.fillStyle=DIM; ctx.fillText('인덕터 (자기장 에너지)', cx, cy+66);
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(cx-30,cy-44); ctx.lineTo(cx-55,cy-44); ctx.lineTo(cx-55,cy+40); ctx.lineTo(cx-40,cy+40); ctx.moveTo(cx+30,cy-44); ctx.lineTo(cx+55,cy-44); ctx.lineTo(cx+55,cy+40); ctx.lineTo(cx+40,cy+40); ctx.stroke();
      if(Math.abs(I)>0.05){ var dir=I>0?1:-1; arrow(E,cx+55,cy,cx+55,cy+dir*16,GRN,2); }
      // 에너지 막대 (처음 총에너지 E₀ 를 1로)
      var bx=W*0.52, by=H*0.22, bw=W*0.38;
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('전기장 에너지 q²/2C = '+Uc.toFixed(2)+' J', bx, by-6); ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.strokeRect(bx,by,bw,16); ctx.fillStyle=RED; ctx.fillRect(bx,by,bw*Math.min(1,Uc/E0),16);
      ctx.fillStyle=DIM; ctx.fillText('자기장 에너지 ½LI² = '+Ul.toFixed(2)+' J', bx, by+38); ctx.strokeRect(bx,by+44,bw,16); ctx.fillStyle=ORA; ctx.fillRect(bx,by+44,bw*Math.min(1,Ul/E0),16);
      ctx.fillStyle=GRN; ctx.fillText('합 = '+(Uc+Ul).toFixed(2)+' J (처음 '+E0.toFixed(2)+' J)'+(s.R===0?' — 저항이 없으니 그대로':' — 저항에서 열로 줄어듭니다'), bx, by+80);
      // q(t) 파형
      var gx0=bx, gx1=bx+bw, gy=H*0.62, gh=H*0.12;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy); ctx.lineTo(gx1,gy); ctx.stroke();
      ctx.strokeStyle=RED; ctx.lineWidth=2; ctx.beginPath(); s.hist.forEach(function(v,i){ var x=gx0+(gx1-gx0)*i/300, y=gy-v*gh; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
      ctx.fillStyle=DIM; ctx.textAlign='left'; ctx.fillText('전하 q(t) (5초 폭)', gx0, gy-gh-6);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      var disc=w0*w0-Math.pow(s.R/(2*s.L),2), wd=disc>0?Math.sqrt(disc):0;   // 감쇠 각진동수 ω_d = √(ω₀²−(R/2L)²)
      ctx.fillText('f₀ = 1/(2π√(LC)) = '+f.toFixed(3)+' Hz (R=0 일 때 주기 '+(1/f).toFixed(2)+' s)'+(s.R>0?(wd>0?' · 저항이 있으면 ω_d = √(ω₀²−(R/2L)²) 로 돌아 주기 '+(2*Math.PI/wd).toFixed(2)+' s':' · R/2L ≥ ω₀ 라 진동하지 못하고 서서히 식음 (과감쇠)'):'')+(s.period?' · 화면에서 잰 주기 '+s.period.toFixed(2)+' s':(wd>0?' · 주기 측정 중':'')), W/2, H*0.84);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('L·C 를 키우면 느려지고, R 을 주면 진폭이 줄어듭니다 (실제 회로는 훨씬 작은 L·C 로 초당 수만~수억 번 진동)', W/2, H*0.90);
      E.tapHint(W/2, H*0.94, '에너지가 축전기↔인덕터를 오갑니다 — 진자처럼(전기 진동)', true);
      E.big('LC 진동 — 전기의 진자  f = 1/(2π√(LC))', '에너지가 두 소자 사이를 출렁입니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
