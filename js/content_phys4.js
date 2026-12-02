/* 물리학 제4장 운동량 — PhysLab 충돌 엔진으로 운동량 보존을 '증명'
   p=mv, 충격량 J=Δp, 충돌 전후 운동량 보존(엔진 collide), 탄성/비탄성, 반동.
   골든룰: 표시 수치는 전부 엔진 상태(질량·속도)에서 실시간 계산.
   텍스트=content/phys4.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';

  function ball(E,v,b,label,sc){ sc=sc||1; var ctx=E.ctx, px=v.X(b.x), py=v.Y(b.y), pr=b.r*v.s;
    ctx.fillStyle=b.color; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.arc(px,py,pr,0,7); ctx.fill(); ctx.globalAlpha=1;
    ctx.fillStyle='#10141a'; ctx.font='bold '+(12*sc)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(label, px, py); ctx.textBaseline='alphabetic';
    ctx.fillStyle=b.color; ctx.font=(11*sc)+'px sans-serif'; ctx.fillText(b.m.toFixed(1)+' kg', px, py-pr-7*sc); return {px:px,py:py,pr:pr}; }
  // 부호 있는 수평 화살표(운동량·속도): cx에서 시작, len(px) 방향
  function harrow(E,cx,cy,len,col,label,sc){ sc=sc||1; var ctx=E.ctx; if(Math.abs(len)<3){ ctx.fillStyle=col; ctx.beginPath(); ctx.arc(cx,cy,3,0,7); ctx.fill(); return; }
    var dir=len>0?1:-1; ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+len,cy); ctx.stroke();
    ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(cx+len,cy); ctx.lineTo(cx+len-9*dir,cy-5); ctx.lineTo(cx+len-9*dir,cy+5); ctx.fill();
    if(label){ ctx.font=(11*sc)+'px sans-serif'; ctx.textAlign='center'; ctx.fillText(label, cx+len/2, cy-8*sc); } }

  var scenes=[

  // ══════════ 4.1 운동량 p = mv ══════════
  { id:'phys4_01',
    enter:function(E){ var self=this; this.s={m:2,v:3};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:1,y:0,m:2,r:0.4,vx:3,color:GRN}); this.s.b=b;
      E.controls('<div class="ctrl"><label>질량 m (kg)</label><input type="range" id="mm" min="1" max="5" step="1" value="2"><output id="mmo">2</output>'
        +'<label style="margin-left:14px">속도 v (m/s, 음수 = 왼쪽)</label><input type="range" id="vv" min="-6" max="6" step="0.5" value="3"><output id="vvo">3.0</output></div>');
      E.bind('#mm','input',function(e){ self.s.m=+e.target.value; self.s.b.m=self.s.m; document.getElementById('mmo').textContent=e.target.value; E.blip(300,0.07); });
      E.bind('#vv','input',function(e){ self.s.v=+e.target.value; self.s.b.vx=self.s.v; document.getElementById('vvo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.07); });
      E.setOn([]); },
    tap:function(E){ this.s.b.x=this.s.v<0?10:1; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H;
      b.vx=s.v; w.step(1/60,6); if(b.x>10&&s.v>=0){ b.x=1; } if(b.x<1&&s.v<0){ b.x=10; }
      var v=PhysLab.view(W*0.08, H*0.42, (W*0.84)/11); s.view=v;
      var ctx=E.ctx; ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)+24); ctx.lineTo(v.X(11),v.Y(0)+24); ctx.stroke();
      var bk=ball(E,v,b,'');
      harrow(E, bk.px, bk.py-bk.pr-22, b.vx*14, BLU, 'v='+s.v.toFixed(1));
      var p=s.m*s.v, KE=0.5*s.m*s.v*s.v;
      harrow(E, bk.px, bk.py+bk.pr+22, p*6, ORA, 'p='+p.toFixed(1));
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('마찰 없는 바닥이라 멈추지 않습니다 · 질량을 바꾸는 것은 다른 공으로 바꿔 보는 조작입니다 · 화살표 눈금: 속도 1 m/s = 14 px, 운동량 1 kg·m/s = 6 px', W*0.06, H*0.80);
      ctx.fillStyle=ORA; ctx.fillText('운동량 p = m·v = '+s.m+' × '+s.v.toFixed(1)+' = '+p.toFixed(1)+' kg·m/s (방향 있음)', W*0.06, H*0.80+20);
      ctx.fillStyle=GRN; ctx.fillText('운동에너지 ½mv² = '+KE.toFixed(1)+' J (방향 없음, 속도에 제곱으로 커짐)', W*0.06, H*0.80+38);
      E.tapHint(W/2, H*0.86, '화면 탭 = 처음으로', true);
      E.big('운동량 p = m·v = '+p.toFixed(1)+' kg·m/s', ''); }
  },

  // ══════════ 4.2 충격량 J = FΔt = Δp ══════════
  { id:'phys4_02',
    enter:function(E){ var self=this; this.s={F:6,m:2,J:0};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:1,y:0,m:2,r:0.4,vx:0,color:GRN}); this.s.b=b;
      w.force(function(){ b.fx += self.s.F; });
      E.controls('<div class="ctrl"><label>힘 F (N)</label><input type="range" id="ff" min="2" max="12" step="1" value="6"><output id="ffo">6</output>'
        +'<label style="margin-left:14px">질량 m (kg)</label><input type="range" id="mm" min="1" max="4" step="1" value="2"><output id="mmo">2</output></div>');
      E.bind('#ff','input',function(e){ self.s.F=+e.target.value; self.reset(); document.getElementById('ffo').textContent=e.target.value; E.blip(380,0.07); });
      E.bind('#mm','input',function(e){ self.s.m=+e.target.value; self.reset(); document.getElementById('mmo').textContent=e.target.value; E.blip(300,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.b.m=s.m; s.b.x=1; s.b.vx=0; s.w.t=0; s.J=0; },     // 힘·질량을 바꾸면 정지에서 새로 출발
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H;
      w.step(1/60,60); if(!E.frozen) s.J+=s.F*(1/60);        // 충격량 = 힘 × 작용 시간 (프레임마다 쌓음)
      if(b.x>10) this.reset();
      var v=PhysLab.view(W*0.08, H*0.36, (W*0.50)/11); s.view=v;
      var ctx=E.ctx; ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)+24); ctx.lineTo(v.X(11),v.Y(0)+24); ctx.stroke();
      var bk=ball(E,v,b,'');
      harrow(E, bk.px+bk.pr, bk.py, s.F*7, ORA, 'F='+s.F);
      var J=s.J, dp=b.m*b.vx;     // 충격량 = F·t,  Δp = mΔv  (정지에서 출발)
      // 막대 두 개
      var baseY=H*0.80, bh=H*0.34, mx=Math.max(J,dp,1)*1.15;
      [['충격량 J',J,PNK],['Δ운동량',dp,GRN]].forEach(function(it,i){ var x=W*0.66+i*72, hh=it[1]/mx*bh;
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x,baseY-bh,48,bh); ctx.fillStyle=it[2]; ctx.globalAlpha=0.85; ctx.fillRect(x,baseY-hh,48,hh); ctx.globalAlpha=1;
        ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(it[1].toFixed(1), x+24, baseY-hh-6);
        ctx.fillStyle=it[2]; ctx.fillText(it[0], x+24, baseY+18); });
      // 같은 운동량 변화를 서로 다른 시간에 받으면 평균 힘이 얼마인가
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('마찰 없음 · 정지에서 출발 · 힘이나 질량을 바꾸면 처음부터 다시 출발합니다', W*0.06, H*0.56);
      if(dp>0.1){ ctx.fillStyle='#dfeefb'; ctx.fillText('지금의 운동량 변화 Δp = '+dp.toFixed(1)+' kg·m/s 를 시간 Δt 에 걸쳐 받는다면, 평균 힘 F = Δp/Δt', W*0.06, H*0.56+22);
        [0.05,0.5,2].forEach(function(dt,i){ ctx.fillStyle=i===2?GRN:i===1?BLU:PNK; ctx.fillText('Δt = '+dt+' 초  →  평균 힘 '+(dp/dt).toFixed(1)+' N', W*0.08, H*0.56+44+i*20); }); }
      E.tapHint(W/2, H*0.90, '화면 탭 = 처음으로', true);
      E.big('충격량 J = F·t = '+J.toFixed(1)+' = Δp = mΔv = '+dp.toFixed(1), ''); }
  },

  // ══════════ 4.3 운동량 보존 — 충돌 전후 총 운동량 일정 ══════════
  { id:'phys4_03',
    enter:function(E){ var self=this; this.s={m2:2};
      var w=PhysLab.world({g:0, rest:1}); this.s.w=w;      // rest=1 완전탄성
      var A=w.add({x:2.5,y:0,m:2,r:0.5,vx:2.4,color:GRN});
      var B=w.add({x:8,y:0,m:2,r:0.5,vx:-0.8,color:BLU}); this.s.A=A; this.s.B=B;
      E.controls('<div class="ctrl"><label>파란 공 질량 m₂ (kg)</label><input type="range" id="m2" min="1" max="4" step="1" value="2"><output id="m2o">2</output></div>');
      E.bind('#m2','input',function(e){ self.s.m2=+e.target.value; self.reset(); document.getElementById('m2o').textContent=e.target.value; E.blip(320,0.07); });
      this.reset(); E.setOn([]); },
    reset:function(){ var s=this.s; s.A.x=2.5; s.A.vx=2.4; s.A.m=2; s.A.r=0.5; s.B.x=8; s.B.vx=-0.8; s.B.m=s.m2; s.B.r=0.4+s.m2*0.05; s.hit=false; s.p0=s.A.m*s.A.vx+s.B.m*s.B.vx; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, A=s.A, B=s.B, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6); w.collide();
      if(Math.abs(B.x-A.x)<=A.r+B.r+0.02) s.hit=true;
      if(A.x<0.3||A.x>10.7||B.x<0.3||B.x>10.7) this.reset();
      var v=PhysLab.view(W*0.06, H*0.40, (W*0.88)/11); s.view=v;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)+30); ctx.lineTo(v.X(11),v.Y(0)+30); ctx.stroke();
      var p1=A.m*A.vx, p2=B.m*B.vx, ptot=p1+p2, KE=0.5*A.m*A.vx*A.vx+0.5*B.m*B.vx*B.vx;
      var ka=ball(E,v,A,'A'), kb=ball(E,v,B,'B');
      harrow(E, ka.px, ka.py-ka.pr-16, A.vx*16, ORA, 'p₁='+p1.toFixed(1));
      harrow(E, kb.px, kb.py-kb.pr-16, B.vx*16, ORA, 'p₂='+p2.toFixed(1));
      // 총 운동량 화살표(중앙 하단)
      var cy=H*0.70; ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('총 운동량 Σp', W*0.58, cy+4);
      harrow(E, W*0.60, cy, ptot*12, GRN, '');
      ctx.fillStyle=GRN; ctx.textAlign='left'; ctx.fillText('p₁+p₂ = '+ptot.toFixed(2)+' kg·m/s', W*0.60+Math.abs(ptot*12)+14, cy+4);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText('충돌 전에 기록한 총 운동량 = '+s.p0.toFixed(2)+' kg·m/s  →  지금('+(s.hit?'충돌 뒤':'충돌 전')+') = '+ptot.toFixed(2)+' kg·m/s', W*0.06, H*0.82);
      ctx.fillText('마찰 없는 바닥(밖에서 미는 힘 없음) · 한쪽 벽에 닿으면 처음부터 다시 · 현재 운동E '+KE.toFixed(1)+' J (완전탄성이라 충돌 전과 같음)', W*0.06, H*0.82+20);
      E.tapHint(W/2, H*0.92, '화면 탭 = 다시 충돌', true);
      E.big('충돌 전 총 운동량 '+s.p0.toFixed(2)+' = 지금 '+ptot.toFixed(2)+' kg·m/s', ''); }
  },

  // ══════════ 4.4 탄성 vs 비탄성 충돌 — 운동량은 늘, 운동E는? ══════════
  { id:'phys4_04',
    enter:function(E){ var self=this; this.s={e:1};
      var w=PhysLab.world({g:0, rest:1}); this.s.w=w;
      var A=w.add({x:2.5,y:0,m:2,r:0.45,vx:2.4,color:GRN});
      var B=w.add({x:8,y:0,m:2,r:0.45,vx:-1.2,color:PNK}); this.s.A=A; this.s.B=B;
      this.s.KE0=0.5*2*2.4*2.4+0.5*2*1.2*1.2; this.s.rel0=2.4+1.2; this.s.hit=false; this.s.eMeas=null;
      E.controls('<div class="ctrl"><label>반발계수 e</label><input type="range" id="ee" min="0" max="1" step="0.1" value="1"><output id="eeo">1.0</output></div>');
      E.bind('#ee','input',function(e){ self.s.e=+e.target.value; self.s.w.rest=self.s.e; self.reset(); document.getElementById('eeo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.A.x=2.5; s.A.vx=2.4; s.B.x=8; s.B.vx=-1.2; s.hit=false; s.eMeas=null; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, A=s.A, B=s.B, W=E.W, H=E.H, ctx=E.ctx;
      w.step(1/60,6); w.collide();
      var gap=Math.abs(B.x-A.x)-(A.r+B.r);
      if(gap<=0.02) s.hit=true;
      if(s.hit && gap>0.05 && s.eMeas==null) s.eMeas=(B.vx-A.vx)/s.rel0;            // 충돌 뒤 멀어지는 속도 ÷ 충돌 전 다가온 속도
      if(A.x<0.3||A.x>10.7||B.x<0.3||B.x>10.7||(Math.abs(A.vx)<0.02&&Math.abs(B.vx)<0.02&&A.x>3)) this.reset();
      var v=PhysLab.view(W*0.06, H*0.38, (W*0.50)/11); s.view=v;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)+30); ctx.lineTo(v.X(11),v.Y(0)+30); ctx.stroke();
      var ka=ball(E,v,A,'A'), kb=ball(E,v,B,'B');
      harrow(E, ka.px, ka.py-ka.pr-16, A.vx*16, ORA, 'v='+A.vx.toFixed(1));
      harrow(E, kb.px, kb.py-kb.pr-16, B.vx*16, ORA, 'v='+B.vx.toFixed(1));
      var ptot=A.m*A.vx+B.m*B.vx, KE=0.5*A.m*A.vx*A.vx+0.5*B.m*B.vx*B.vx;
      var baseY=H*0.80, bh=H*0.32, mx=Math.max(Math.abs(ptot),s.KE0,1)*1.15;
      [['Σp (kg·m/s)',Math.abs(ptot),GRN,ptot],['ΣKE (J)',KE,BLU,KE]].forEach(function(it,i){ var x=W*0.64+i*78, hh=it[1]/mx*bh;
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x,baseY-bh,52,bh); ctx.fillStyle=it[2]; ctx.globalAlpha=0.85; ctx.fillRect(x,baseY-hh,52,hh); ctx.globalAlpha=1;
        ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(it[3].toFixed(1), x+26, baseY-hh-6);
        ctx.fillStyle=it[2]; ctx.fillText(it[0], x+26, baseY+18); });
      // KE0 기준선
      ctx.strokeStyle='rgba(122,184,255,0.4)'; ctx.setLineDash([4,3]); var y0=baseY-s.KE0/mx*bh; ctx.beginPath(); ctx.moveTo(W*0.64+78,y0); ctx.lineTo(W*0.64+78+52,y0); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='rgba(122,184,255,0.7)'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('충돌 전 KE₀='+s.KE0.toFixed(1), W*0.64+78+52+8, y0+4);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif';
      ctx.fillText('반발계수 e = 충돌 뒤 멀어지는 속도 ÷ 충돌 전 다가오는 속도 (다가오는 속도 = '+s.rel0.toFixed(1)+' m/s)', W*0.06, H*0.60);
      ctx.fillStyle=ORA; ctx.fillText(s.eMeas==null?'아직 충돌 전 — 측정한 e 는 충돌 뒤에 나타납니다':'측정한 e = '+(B.vx-A.vx).toFixed(2)+' ÷ '+s.rel0.toFixed(1)+' = '+s.eMeas.toFixed(2)+'  (슬라이더 e = '+s.e.toFixed(1)+')', W*0.06, H*0.60+20);
      E.tapHint(W/2, H*0.90, '화면 탭 = 다시 충돌  (e=1 탄성, e=0 완전비탄성)', true);
      var lost=s.KE0-KE;
      E.big('운동량 보존 · 운동E '+(s.e>=1?'보존':'손실 '+lost.toFixed(1)+' J'), ''); }
  },

  // ══════════ 4.5 반동 — 총 운동량 0에서 밀어내기(작용-반작용) ══════════
  { id:'phys4_05',
    enter:function(E){ var self=this; this.s={mA:1,mB:3,fired:false};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var A=w.add({x:5,y:0,m:1,r:0.4,color:GRN});
      var B=w.add({x:5.9,y:0,m:3,r:0.55,color:ORA}); this.s.A=A; this.s.B=B;
      E.controls('<div class="ctrl"><label>왼쪽 질량 mA</label><input type="range" id="ma" min="1" max="4" step="1" value="1"><output id="mao">1</output>'
        +'<label style="margin-left:14px">오른쪽 질량 mB</label><input type="range" id="mb" min="1" max="4" step="1" value="3"><output id="mbo">3</output></div>');
      E.bind('#ma','input',function(e){ self.s.mA=+e.target.value; document.getElementById('mao').textContent=e.target.value; self.fire(); E.blip(320,0.07); });
      E.bind('#mb','input',function(e){ self.s.mB=+e.target.value; document.getElementById('mbo').textContent=e.target.value; self.fire(); E.blip(360,0.07); });
      E.setOn([]); },
    fire:function(){ var s=this.s, I=4; s.A.m=s.mA; s.B.m=s.mB; s.A.r=0.3+s.mA*0.07; s.B.r=0.3+s.mB*0.07;
      s.A.x=4.6; s.B.x=4.6+s.A.r+s.B.r; s.A.vx=-I/s.mA; s.B.vx=I/s.mB; s.fired=true; },   // 둘 사이 용수철이 풀리며 서로 같은 충격량 I 로 밈 → 총 운동량 = −I + I = 0
    tap:function(E){ this.fire(); E.blip(420,0.14); },
    draw:function(E){ var s=this.s, w=s.w, A=s.A, B=s.B, W=E.W, H=E.H, ctx=E.ctx;
      if(!s.fired){ this.fire(); }
      w.step(1/60,6);
      if(A.x<0.2||B.x>10.8){ this.fire(); }                    // 한쪽이 벽 끝에 닿으면 처음 자리에서 다시 발사
      var v=PhysLab.view(W*0.06, H*0.42, (W*0.88)/11); s.view=v;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)+30); ctx.lineTo(v.X(11),v.Y(0)+30); ctx.stroke();
      // 폭발 지점 표시
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.setLineDash([3,5]); ctx.beginPath(); ctx.moveTo(v.X(5),v.Y(0)+78); ctx.lineTo(v.X(5),v.Y(0)-58); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='20px sans-serif'; ctx.textAlign='center'; ctx.fillText('출발점 (Σp=0)', v.X(5), H*0.60+40);
      var ka=ball(E,v,A,'',2), kb=ball(E,v,B,'',2);
      harrow(E, ka.px, ka.py-ka.pr-44, A.vx*16, BLU, 'v='+A.vx.toFixed(1), 2);
      harrow(E, kb.px, kb.py-kb.pr-44, B.vx*16, BLU, 'v='+B.vx.toFixed(1), 2);
      var pA=A.m*A.vx, pB=B.m*B.vx, ptot=pA+pB;
      // 운동량 화살표(공통점에서 반대 방향, 크기 같음) — 라벨은 양 끝으로 분리(겹침 방지)
      var cy=H*0.60, mc=W*0.50; harrow(E, mc, cy, pA*16, GRN, '', 2); harrow(E, mc, cy, pB*16, ORA, '', 2);
      ctx.font='22px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle=GRN; ctx.fillText('pA = '+pA.toFixed(1), mc+pA*16-46, cy-12);
      ctx.fillStyle=ORA; ctx.fillText('pB = '+pB.toFixed(1), mc+pB*16+46, cy-12);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('둘 사이에 눌러 둔 용수철이 풀리며 서로를 같은 충격량 I = 4 N·s 로 밉니다(충격량은 힘 × 작용 시간, 4.2) · 마찰 없음 · 한쪽이 끝에 닿으면 처음 자리에서 다시 발사', W*0.06, H*0.90);
      E.tapHint(W/2, H*0.88, '화면 탭 = 다시 발사  (질량 바꾸면 즉시 발사)', true);
      E.big('총 운동량 = pA + pB = '+ptot.toFixed(2)+' ≈ 0  (반동)', ''); }
  },

  // ─── 심화: 2차원 충돌 (당구, 엔진 collide) ───
  { id:'phys4_03_2d', branchOf:'phys4_03', ord:1,
    enter:function(E){ var self=this; this.s={off:0.3};
      var w=PhysLab.world({g:0, rest:1}); this.s.w=w;
      this.reset(); E.controls('<div class="ctrl"><label>충돌 엇갈림 b (m, 두 중심선이 비껴난 거리)</label><input type="range" id="of" min="0" max="0.8" step="0.1" value="0.3"><output id="ofo">0.3</output></div>');
      E.bind('#of','input',function(e){ self.s.off=+e.target.value; self.reset(); document.getElementById('ofo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s, w=s.w; w.reset();
      s.A=w.add({x:1,y:5,m:1,r:0.45,vx:3,vy:0,color:GRN});
      s.B=w.add({x:6,y:5+s.off,m:1,r:0.45,vx:0,vy:0,color:ORA}); s.tA=[]; s.tB=[]; s.hit=false; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, A=s.A, B=s.B, ctx=E.ctx, W=E.W, H=E.H;
      w.step(1/60,6); w.collide();
      if(Math.hypot(A.x-B.x,A.y-B.y)<=A.r+B.r+0.02) s.hit=true;
      if(A.x>11||B.x>11||A.x<-1||B.x<-1) this.reset();
      var ox=W*0.08, sc=Math.min(W*0.075,H*0.075), oy=H*0.84, v=PhysLab.view(ox,oy,sc); s.view=v;
      if(!E.frozen){ s.tA.push([A.x,A.y]); s.tB.push([B.x,B.y]); if(s.tA.length>120){s.tA.shift();s.tB.shift();} }
      [['rgba(95,214,168,0.4)',s.tA],['rgba(255,178,122,0.4)',s.tB]].forEach(function(t){ ctx.strokeStyle=t[0]; ctx.lineWidth=1.5; ctx.beginPath(); t[1].forEach(function(p,i){ if(i===0)ctx.moveTo(v.X(p[0]),v.Y(p[1])); else ctx.lineTo(v.X(p[0]),v.Y(p[1])); }); ctx.stroke(); });
      // 엇갈림 b: A 가 달려오는 직선과 B 중심의 높이 차
      if(s.off>0){ ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(v.X(0.2),v.Y(5)); ctx.lineTo(v.X(6.8),v.Y(5)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle='rgba(255,178,122,0.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(6.8),v.Y(5)); ctx.lineTo(v.X(6.8),v.Y(5+s.off)); ctx.stroke();
        ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('b = '+s.off.toFixed(1)+' m', v.X(6.8)+6, v.Y(5+s.off/2)+4); }
      [[A,'A'],[B,'B']].forEach(function(bl){ var b=bl[0]; ctx.fillStyle=b.color; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.arc(v.X(b.x),v.Y(b.y),b.r*sc,0,7); ctx.fill(); ctx.globalAlpha=1;
        ctx.fillStyle='#10141a'; ctx.font='bold 13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(bl[1],v.X(b.x),v.Y(b.y)); ctx.textBaseline='alphabetic';
        ctx.strokeStyle=b.color; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(b.x),v.Y(b.y)); ctx.lineTo(v.X(b.x)+b.vx*sc*0.4,v.Y(b.y)-b.vy*sc*0.4); ctx.stroke();
        var sp=Math.hypot(b.vx,b.vy); if(sp>0.05){ ctx.fillStyle=b.color; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('v='+sp.toFixed(1), v.X(b.x)+b.vx*sc*0.4+4, v.Y(b.y)-b.vy*sc*0.4); } });
      var px=A.m*A.vx+B.m*B.vx, py=A.m*A.vy+B.m*B.vy;
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('총 운동량 p=(Σpₓ, Σpᵧ)=('+px.toFixed(2)+', '+py.toFixed(2)+') kg·m/s — 벡터로 보존', W*0.1, H*0.16);
      // 충돌 뒤 두 속도가 이루는 각
      var sa=Math.hypot(A.vx,A.vy), sb=Math.hypot(B.vx,B.vy), msg;
      if(!s.hit) msg='충돌 전입니다. 공 지름 0.9 m 보다 b 가 작아야 부딪힙니다.';
      else if(sa>0.05&&sb>0.05&&Math.hypot(A.x-B.x,A.y-B.y)>A.r+B.r+0.05){ var ang=Math.acos((A.vx*B.vx+A.vy*B.vy)/(sa*sb))*180/Math.PI; msg='충돌 뒤 두 공의 속도가 이루는 각 = '+ang.toFixed(1)+'°'; }
      else if(sa<=0.05||sb<=0.05) msg='한 공이 멈췄습니다 — 정면 충돌이라 두 속도의 각이 정해지지 않습니다.';
      else msg='부딪히는 중입니다.';
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.fillText(msg, W*0.1, H*0.16+20);
      E.tapHint(W/2, H*0.93, '엇갈림을 바꿔 — 빗맞으면 V자로 갈라집니다', true);
      E.big('2차원 충돌 — 운동량은 벡터로 보존', ''); }
  },

  // ─── 심화: 로켓 추진 (변질량) ───
  { id:'phys4_05_rocket', branchOf:'phys4_05', ord:1,
    enter:function(E){ var self=this; this.s={ve:3,t:0,m:5,v:0,y:0,hist:[],tc:0};
      E.controls('<div class="ctrl"><label>분사 속도 ve (m/s)</label><input type="range" id="ve" min="1" max="6" step="0.5" value="3"><output id="veo">3.0</output></div>');
      E.bind('#ve','input',function(e){ self.s.ve=+e.target.value; self.reset(); document.getElementById('veo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      this.reset(); E.setOn([]); },
    reset:function(){ var s=this.s; s.t=0; s.m=5; s.v=0; s.y=0; s.hist=[]; s.tc=0; },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, burn=1.4, m0=5, mdry=1.5, YM=24, NH=300, TC=2.5;
      // 연료를 dm 만큼 뒤로 ve 로 내보낼 때의 운동량 보존: m·v = (m−dm)(v+dv) + dm(v−ve)  →  dv = ve·dm/(m−dm)
      if(!E.frozen){
        if(s.m>mdry+1e-9){ for(var q=0;q<20&&s.m>mdry+1e-9;q++){ var dm=Math.min(burn/1200,s.m-mdry); s.v+=s.ve*dm/(s.m-dm); s.m-=dm; } } else s.tc+=1/60;
        s.y+=s.v/60; s.t+=1/60; s.hist.push(s.v);
        if(s.y>YM || s.tc>TC || s.hist.length>NH) this.reset(); }
      var cx=W*0.26, botY=H*0.84, topY=H*0.14, py=botY-(s.y/YM)*(botY-topY);
      // 로켓
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.moveTo(cx,py-22); ctx.lineTo(cx-9,py+10); ctx.lineTo(cx+9,py+10); ctx.closePath(); ctx.fill();
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v='+s.v.toFixed(2)+' m/s', cx+14, py-6);
      ctx.fillStyle=DIM; ctx.fillText('m='+s.m.toFixed(2)+' kg', cx+14, py+8);
      // 분사 화염(연료 남았을 때)
      if(s.m>mdry+1e-9){ ctx.fillStyle=ORA; ctx.beginPath(); ctx.moveTo(cx-6,py+10); ctx.lineTo(cx+6,py+10); ctx.lineTo(cx,py+10+12+s.ve*3); ctx.closePath(); ctx.fill(); }
      // 연료 게이지
      var frac=(s.m-mdry)/(m0-mdry); ctx.fillStyle='rgba(255,255,255,0.1)'; ctx.fillRect(W*0.42,topY,24,botY-topY);
      ctx.fillStyle=PNK; ctx.fillRect(W*0.42,botY-frac*(botY-topY),24,frac*(botY-topY)); ctx.fillStyle=PNK; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('연료', W*0.42+12, botY+16);
      // v-t 그래프 (가로 = 출발 뒤 흐른 시간 0~5초)
      var gx0=W*0.56, gx1=W*0.93, gy0=H*0.78, gh=H*0.5, vmax=6*Math.log(m0/mdry)*1.1;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v',gx0+3,gy0-gh+4); ctx.fillText('t (0~'+(NH/60)+'초)',gx1-62,gy0+14);
      var dvmax=s.ve*Math.log(m0/mdry);
      // Δv_max 점근선(치올코프스키 최종 속도)
      var yMax=gy0-(dvmax/vmax)*gh; ctx.strokeStyle='rgba(244,160,192,0.5)'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(gx0,yMax); ctx.lineTo(gx1,yMax); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=PNK; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('Δv_max='+dvmax.toFixed(2), gx0+22, yMax-4);
      var tb=(m0-mdry)/burn, xb=gx0+(gx1-gx0)*tb/(NH/60); ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(xb,gy0); ctx.lineTo(xb,gy0-gh*0.35); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.textAlign='center'; ctx.fillText('연료 소진 '+tb.toFixed(1)+'초', xb, gy0-gh*0.35-6);
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.beginPath(); s.hist.forEach(function(vv,i){ var x=gx0+(gx1-gx0)*i/NH, y=gy0-(vv/vmax)*gh; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
      var formula=s.ve*Math.log(m0/s.m);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='right';
      ctx.fillText('로켓 m₀ = 5 kg(연료 포함) · 빈 로켓 1.5 kg · 연료 소모 1.4 kg/s · 중력이 없는 우주', W*0.97, H*0.10);
      ctx.fillText('공식 Δv = ve·ln(m₀/m) = '+formula.toFixed(2)+' m/s,  계산한 속도 v = '+s.v.toFixed(2)+' m/s', W*0.97, H*0.10+18);
      E.tapHint(W/2, H*0.88, '분사 속도를 바꿔 최종 속도를 보세요', true);
      E.big('로켓 — 현재 v = '+s.v.toFixed(2)+', 최대 '+dvmax.toFixed(2)+' m/s', ''); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
