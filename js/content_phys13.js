/* 물리학 제13장 자기·전자기유도 — 자기장, 로런츠 힘(PhysLab lorentzB), 전류의 자기장, 패러데이 유도, 발전기
   로런츠 힘 장면은 lorentzB(qv×B)를 적분해 원운동을 '생성', 발전기는 회전 적분으로 EMF 생성 — 엔진 시뮬.
   골든룰: 표시 수치는 전부 현재 상태/전자기식에서 실시간 계산.
   텍스트=content/phys13.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', NRED='#ff7a6b', SBLU='#6ba8ff';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }

  var scenes=[

  // ══════════ 17.1 자기장 — 자석과 나침반 ══════════
  { id:'phys13_01',
    enter:function(E){ var self=this; this.s={pol:1};
      E.controls('<div class="ctrl"><label>자석 방향 (1 = N극이 오른쪽, −1 = N극이 왼쪽)</label><input type="range" id="pp" min="-1" max="1" step="2" value="1"><output id="ppo">N극이 오른쪽</output></div>');
      E.bind('#pp','input',function(e){ self.s.pol=+e.target.value; document.getElementById('ppo').textContent=self.s.pol>0?'N극이 오른쪽':'N극이 왼쪽'; E.blip(360,0.08); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, p=s.pol;
      var cx=W*0.42, cy=H*0.44, sc=Math.min(W*0.05,H*0.08);
      function X(x){return cx+x*sc;} function Y(y){return cy-y*sc;}
      // 막대자석 = 자기 쌍극자. 자석 바깥의 장 B ∝ (3(m·r̂)r̂ − m)/r³ (m = S→N 방향) — 선이 N에서 나와 S로 들어가며 자석 속으로 이어져 닫힌 고리가 된다
      function field(x,y){ var r=Math.hypot(x,y)||0.3, rx=x/r, ry=y/r, md=p*rx; return [3*md*rx-p, 3*md*ry]; }
      // 자기력선(닫힌 고리의 바깥 반): N극 끝 근처에서 출발해 장 방향을 따라가 S극 쪽에서 끝난다
      ctx.strokeStyle='rgba(122,184,255,0.3)'; ctx.lineWidth=1.3;
      [0.35,0.8,1.4,2.1,2.9].forEach(function(y0){ [1,-1].forEach(function(sg){ var x=p*1.5, y=sg*y0, n=0; ctx.beginPath(); ctx.moveTo(X(x),Y(y));
        while(n<500){ var f=field(x,y), m=Math.hypot(f[0],f[1])||1, ux=f[0]/m, uy=f[1]/m, x2=x+ux*0.04, y2=y+uy*0.04, f2=field(x2,y2), m2=Math.hypot(f2[0],f2[1])||1; x+=f2[0]/m2*0.08; y+=f2[1]/m2*0.08; n++;
          if(Math.abs(x)>6.2||Math.abs(y)>4.4) break; ctx.lineTo(X(x),Y(y)); if(x*p<-1.0 && Math.abs(y)<0.45) break; } ctx.stroke(); }); });
      // 나침반 바늘(격자): 화살표 = 그 자리 자기장 방향 = 나침반 N극이 가리키는 쪽, 진할수록 센 장
      for(var gx=-5;gx<=5;gx+=1.5){ for(var gy=-3.5;gy<=3.5;gy+=1.5){ if(Math.abs(gx)<1.9&&Math.abs(gy)<1.0)continue;
        var f=field(gx,gy), fm=Math.hypot(f[0],f[1])||1, ux=f[0]/fm, uy=f[1]/fm, px=X(gx),py=Y(gy), rr=Math.hypot(gx,gy), al=Math.min(0.9,0.28+2.2/(rr*rr*rr));
        arrow(E,px-ux*9,py+uy*9,px+ux*9,py-uy*9,'rgba(122,184,255,'+al+')',1.4); } }
      // 막대자석 (N 빨강·S 파랑) + 자석 속의 장(S → N)
      var nx=X(p*1.2), sx=X(-p*1.2);
      ctx.fillStyle=p>0?NRED:SBLU; ctx.fillRect(Math.min(nx,X(0)),Y(0)-16, Math.abs(nx-X(0)),32);
      ctx.fillStyle=p>0?SBLU:NRED; ctx.fillRect(Math.min(sx,X(0)),Y(0)-16, Math.abs(sx-X(0)),32);
      ctx.fillStyle='#fff'; ctx.font='bold 14px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('N', X(p*1.0), Y(0)); ctx.fillText('S', X(-p*1.0), Y(0)); ctx.textBaseline='alphabetic';
      arrow(E,X(-p*0.55),Y(0)+0,X(p*0.55),Y(0),'rgba(255,255,255,0.9)',2);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('자석 속에서는 장이 S에서 N으로 이어집니다', cx, Y(0)+36);
      E.tapHint(W/2, H*0.90, '자석 방향을 뒤집으면 나침반 화살표가 모두 따라 돕니다', true);
      E.big('자기장 B — N에서 나와 S로, 자석 속에서는 S에서 N으로', '자기장은 끊기지 않고 닫힌 고리를 이룹니다.'); }
  },

  // ══════════ 17.2 로런츠 힘 — 자기장 속 원운동(lorentzB) ══════════
  { id:'phys13_02',
    enter:function(E){ var self=this; this.s={B:2,q:1,trail:[],v0:2};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:0,y:0,m:1,r:0.18,q:1,vx:2,vy:0,color:GRN}); this.s.b=b;       // 이 화면의 단위계: 질량 m=1, 처음 속력 2
      w.force(PhysLab.F.lorentzB(self.s.B));
      E.controls('<div class="ctrl"><label>자기장 B</label><input type="range" id="bb" min="1" max="5" step="0.5" value="2"><output id="bbo">2.0</output>'
        +'<label style="margin-left:14px">전하 q</label><input type="range" id="qq" min="-2" max="2" step="1" value="1"><output id="qqo">+1</output></div>');
      E.bind('#bb','input',function(e){ self.s.B=+e.target.value; self.refield(); document.getElementById('bbo').textContent=(+e.target.value).toFixed(1); self.relaunch(); E.blip(360,0.07); });
      E.bind('#qq','input',function(e){ self.s.q=+e.target.value; self.s.b.q=self.s.q; document.getElementById('qqo').textContent=(self.s.q>0?'+':'')+self.s.q; self.relaunch(); E.blip(320,0.07); });
      E.setOn([]); },
    refield:function(){ this.s.w.clearForces(); this.s.w.force(PhysLab.F.lorentzB(this.s.B)); },
    relaunch:function(){ var s=this.s, b=s.b; b.x=0; b.y=0; b.vx=s.v0; b.vy=0; s.trail=[]; },
    tap:function(E){ this.relaunch(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H;
      w.step(1/60,6);
      if(Math.abs(b.x)>6.6||Math.abs(b.y)>4.6) this.relaunch();                   // 화면 밖으로 나가면(q=0 직진 등) 처음부터
      var cx=W*0.40, cy=H*0.46, sc=Math.min(W*0.07,H*0.10), v=PhysLab.view(cx,cy,sc); s.view=v;
      for(var gx=-4;gx<=4;gx+=2){ for(var gy=-3;gy<=3;gy+=2){ ctx.strokeStyle='rgba(122,184,255,0.3)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(v.X(gx),v.Y(gy),4,0,7); ctx.stroke(); ctx.fillStyle='rgba(122,184,255,0.5)'; ctx.beginPath(); ctx.arc(v.X(gx),v.Y(gy),1.3,0,7); ctx.fill(); } }
      if(!E.frozen){ s.trail.push([b.x,b.y]); if(s.trail.length>500) s.trail.shift(); }
      ctx.strokeStyle='rgba(95,214,168,0.5)'; ctx.lineWidth=1.5; ctx.beginPath();
      s.trail.forEach(function(p,i){ if(i===0)ctx.moveTo(v.X(p[0]),v.Y(p[1])); else ctx.lineTo(v.X(p[0]),v.Y(p[1])); }); ctx.stroke();
      var sp=Math.hypot(b.vx,b.vy), px=v.X(b.x), py=v.Y(b.y);
      arrow(E,px,py,px+b.vx*sc*0.4,py-b.vy*sc*0.4,GRN,2);
      var Fx=b.q*b.vy*s.B, Fy=-b.q*b.vx*s.B, Fm=Math.hypot(Fx,Fy);
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=GRN; ctx.fillText('v', px+b.vx*sc*0.4+4, py-b.vy*sc*0.4);
      if(Fm>1e-9){ arrow(E,px,py,px+Fx/Fm*30,py-Fy/Fm*30,ORA,2.5); ctx.fillStyle=ORA; ctx.fillText('F=qv×B', px+Fx/Fm*30+4, py-Fy/Fm*30); }
      ctx.fillStyle='rgba(122,184,255,0.7)'; ctx.fillText('B (⊙ 화면 밖으로)', v.X(-4), v.Y(3)+4);
      ctx.fillStyle=b.q>0?NRED:(b.q<0?SBLU:DIM); ctx.beginPath(); ctx.arc(px,py,7,0,7); ctx.fill();
      var r=s.q===0?null:b.m*sp/(Math.abs(s.q)*s.B), T=s.q===0?null:2*Math.PI*b.m/(Math.abs(s.q)*s.B);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('지금 속력 |v| = '+sp.toFixed(3)+'  (처음 '+s.v0.toFixed(3)+')  ·  m = 1, 처음 속력 2 (이 화면의 단위)', v.X(-4), v.Y(-3.9));
      ctx.fillText(s.q===0?'전하가 0이면 자기력도 0 — 속도가 변하지 않고 곧게 날아갑니다':'주기 T = 2πm/(|q|B) = '+T.toFixed(2)+'  (속력과 무관)', v.X(-4), v.Y(-4.4));
      E.tapHint(W/2, H*0.94, '화면 탭 = 처음부터 다시', true);
      E.big('로런츠 힘 F = qv×B → 원운동 (반지름 r = mv/|q|B = '+(r===null?'∞ (직진)':r.toFixed(2))+')', '자기력이 곧 구심력이라 원을 그립니다.'); }
  },

  // ══════════ 17.3 전류가 만드는 자기장 ══════════
  { id:'phys13_03',
    enter:function(E){ var self=this; this.s={I:4,r:2,ph:0};
      E.controls('<div class="ctrl"><label>전류 I (A)</label><input type="range" id="ii" min="1" max="8" step="1" value="4"><output id="iio">4</output>'
        +'<label style="margin-left:14px">전선에서 거리 r (cm)</label><input type="range" id="rr" min="1" max="4" step="0.5" value="2"><output id="rro">2.0</output></div>');
      E.bind('#ii','input',function(e){ self.s.I=+e.target.value; document.getElementById('iio').textContent=e.target.value; E.blip(320,0.07); });
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); E.blip(300,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.ph+=s.I*0.004;
      var cx=W*0.36, cy=H*0.46, u=Math.min(W*0.05,H*0.07), mu0=4*Math.PI*1e-7;
      var B=mu0*s.I/(2*Math.PI*s.r*0.01);                                        // B = μ₀I/2πr (T), r 는 cm → m
      // 전선을 '끝에서' 바라본 단면: 전류는 화면에서 이쪽(보는 사람 쪽)으로 나옴(⊙). 자기장은 전선을 둘러싼 같은 평면의 원, 오른손 법칙으로 반시계 방향
      [1,2,3,4].forEach(function(rr){ var R=rr*u, n=Math.max(3,Math.round(s.I*0.8/rr*4));
        ctx.strokeStyle='rgba(122,184,255,'+(0.55-rr*0.08)+')'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke();
        for(var k=0;k<n;k++){ var a=-(s.ph/rr)-k/n*6.2832, ax=cx+R*Math.cos(a), ay=cy+R*Math.sin(a), ta=a-Math.PI/2;
          arrow(E,ax-Math.cos(ta)*6,ay-Math.sin(ta)*6,ax+Math.cos(ta)*6,ay+Math.sin(ta)*6,'rgba(122,184,255,0.7)',1.2); }
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='right'; ctx.fillText(rr+' cm', cx-R*0.72-2, cy+R*0.72+12); });
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(cx,cy,9,0,7); ctx.fill(); ctx.fillStyle='#10141a'; ctx.beginPath(); ctx.arc(cx,cy,3,0,7); ctx.fill();
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('전선 단면 I='+s.I+' A (화면 밖으로 ⊙)', cx+12, cy+22);
      // 살펴볼 자리(오른쪽, 거리 r)의 B 벡터: 반시계이므로 이 자리에서는 위쪽
      var px=cx+s.r*u, ln=Math.min(80,B*1e6*0.9);
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(px,cy,5,0,7); ctx.fill(); arrow(E,px,cy,px,cy-ln,GRN,3);
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('B = '+(B*1e6).toFixed(1)+' μT', px+8, cy-ln/2);
      // 옆에서 본 모습(작은 그림): 세로 전선과 그 둘레를 감는 자기장 고리
      var sx=W*0.82, sy=H*0.40;
      ctx.strokeStyle=ORA; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(sx,sy-50); ctx.lineTo(sx,sy+50); ctx.stroke(); arrow(E,sx,sy-30,sx,sy-52,ORA,3);
      ctx.strokeStyle='rgba(122,184,255,0.8)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.ellipse(sx,sy+6,34,11,0,0,7); ctx.stroke();
      arrow(E,sx-6,sy+17,sx+8,sy+17,'rgba(122,184,255,1)',1.6);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('옆에서 본 모습', sx, sy+66); ctx.fillText('(전류 ↑, 자기장은 전선을 감아 돕니다)', sx, sy+82);
      ctx.fillStyle='#dfeefb'; ctx.font='600 13px sans-serif'; ctx.fillText('B = μ₀I/2πr = '+(B*1e6).toFixed(1)+' μT  (μ₀ = 4π×10⁻⁷ T·m/A)   —   지구 자기장 약 50 μT 의 '+(B*1e6/50).toFixed(2)+'배', W*0.40, H*0.86);
      E.tapHint(W/2, H*0.93, '전류를 키우거나 전선에 가까이 가면 자기장이 강해집니다', true);
      E.big('전류는 자기장을 만든다 (B ∝ I/r, 오른손 법칙)', '직선 전류 둘레의 자기장은 전선을 감아 도는 원입니다.'); }
  },

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
