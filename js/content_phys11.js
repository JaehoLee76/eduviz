/* 물리학 제11장 전기장 — 쿨롱 법칙, 전기장 E, 균일장 속 운동(PhysLab uniformE), 전위, 축전기
   전하 운동은 PhysLab 쿨롱 힘·uniformE(qE)로 매 프레임 적분 — 진짜 엔진 시뮬.
   단위: k=9×10⁹ N·m²/C² 를 그대로 쓰고, 전하는 μC(쿨롱 장면)·nC(시험전하), 거리는 m, 힘은 mN·μN 으로 표시한다.
   골든룰: 표시 수치는 전부 현재 상태/전기식에서 실시간 계산.
   텍스트=content/phys11.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  var POS='#ff8a6b', NEG='#6ba8ff';   // +전하 붉음, −전하 푸름
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }
  function charge(E,x,y,r,q,label){ var ctx=E.ctx; ctx.fillStyle=q>=0?POS:NEG; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=2; ctx.beginPath();
    ctx.moveTo(x-r*0.5,y); ctx.lineTo(x+r*0.5,y); if(q>=0){ ctx.moveTo(x,y-r*0.5); ctx.lineTo(x,y+r*0.5); } ctx.stroke(); }

  var scenes=[

  // ══════════ 11.1 쿨롱 법칙 F = kq₁q₂/r² ══════════
  { id:'phys11_01',
    enter:function(E){ var self=this; this.s={r:3,q2:1};
      E.controls('<div class="ctrl"><label>거리 r (m)</label><input type="range" id="rr" min="1" max="6" step="0.25" value="3"><output id="rro">3.00</output>'
        +'<label style="margin-left:14px">전하2 q₂ (μC)</label><input type="range" id="qq" min="-2" max="2" step="1" value="1"><output id="qqo">+1</output></div>');
      E.bind('#rr','input',function(e){ self.s.r=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(2); E.blip(500-self.s.r*40,0.07); });
      E.bind('#qq','input',function(e){ self.s.q2=+e.target.value; document.getElementById('qqo').textContent=(self.s.q2>0?'+':'')+self.s.q2; E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, k=9e9, q1=1;           // k = 9×10⁹ N·m²/C², 전하는 μC 단위
      var Fn=k*(q1*1e-6)*(s.q2*1e-6)/(s.r*s.r), F=Fn*1e3;                          // F[N] → mN
      var repel=(q1*s.q2)>0, cy=H*0.40, x0=W*0.22, scale=(W*0.5)/6, x1=x0+s.r*scale;
      charge(E,x0,cy,18,q1,'q1'); if(s.q2!==0) charge(E,x1,cy,12,s.q2,'q2');
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('q₁=+1 μC (고정)', x0, cy-26); if(s.q2!==0) ctx.fillText('q₂='+(s.q2>0?'+':'')+s.q2+' μC', x1, cy-22);
      // 거리선
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.setLineDash([4,4]); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0,cy+34); ctx.lineTo(x1,cy+34); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('r = '+s.r.toFixed(2)+' m', (x0+x1)/2, cy+50);
      // 힘 화살표(척력=바깥, 인력=안쪽)
      if(s.q2!==0){ var al=Math.min(70,Math.abs(F)*14), d=repel?1:-1;
        arrow(E,x1- (repel?-12:12),cy, x1 + d*al,cy, repel?ORA:GRN, 3);
        arrow(E,x0+ (repel?18:-18),cy, x0 - d*al,cy, repel?ORA:GRN, 3); }
      // |F|(r) 곡선 — 현재 전하2 값으로 그린 쿨롱 힘, 현재 거리에 점
      var gx0=W*0.62, gx1=W*0.93, gy0=H*0.84, gh=H*0.42, fmax=18;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('|F| (mN)',gx0+3,gy0-gh+4); ctx.fillText('r (m)',gx1-26,gy0+14);
      ctx.strokeStyle=BLU; ctx.lineWidth=2; ctx.beginPath();
      for(var kk=0;kk<=60;kk++){ var rr=1+kk/60*5, ff=k*q1*1e-6*Math.abs(s.q2)*1e-6/(rr*rr)*1e3, x=gx0+(rr-1)/5*(gx1-gx0), y=gy0-Math.min(gh,ff/fmax*gh); if(kk===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      var dx=gx0+(s.r-1)/5*(gx1-gx0), dy=gy0-Math.min(gh,Math.abs(F)/fmax*gh); ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(dx,dy,5,0,7); ctx.fill();
      E.tapHint(W/2, H*0.93, '거리·전하2 부호를 바꿔 보세요 (같으면 밀고, 다르면 당김)', true);
      E.big('쿨롱 힘 F = k·q₁q₂/r² = '+Math.abs(F).toFixed(2)+' mN  ('+(s.q2===0?'전하 없음 → 힘 없음':(repel?'척력':'인력'))+')', '이 화면의 숫자는 실제 단위입니다: k=9×10⁹ N·m²/C², 전하는 μC, 거리는 m.'); }
  },

  // ══════════ 11.2 전기장 — 공간에 새겨진 힘 (드래그 시험전하) ══════════
  { id:'phys11_02',
    enter:function(E){ var self=this; this.s={Q:1,grab:false};
      var w=PhysLab.world({g:0}); this.s.w=w;
      // 중심전하 Q=±1 μC(고정), 시험전하 q=+1 nC·질량 2 mg — 쿨롱 힘 F = k·Q·q/r² (N)
      var src=w.add({x:0,y:0,m:1,r:0.3,q:1e-6,fixed:true,color:POS}); this.s.src=src;
      var t=w.add({x:3,y:1.5,m:2e-6,r:0.18,q:1e-9,color:GRN}); this.s.t=t;
      w.force(function(){ var dx=t.x-src.x, dy=t.y-src.y, r2=dx*dx+dy*dy, r=Math.sqrt(r2)||0.3; var F=9e9*src.q*t.q/Math.max(0.09,r2); t.fx+=F*dx/r; t.fy+=F*dy/r; });
      E.controls('<div class="ctrl"><label>중심전하 Q 부호 (크기 1 μC)</label><input type="range" id="qq" min="-1" max="1" step="2" value="1"><output id="qqo">+</output>'
        +'<button id="rb" style="margin-left:14px;background:transparent;border:1px solid #7ab8ff;color:#7ab8ff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">시험전하 처음 자리로</button></div>');
      E.bind('#qq','input',function(e){ self.s.Q=+e.target.value; self.s.src.q=self.s.Q*1e-6; document.getElementById('qqo').textContent=(self.s.Q>0?'+':'−'); self.reset(); E.blip(360,0.07); });
      E.bind('#rb','click',function(){ self.reset(); E.blip(300,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.t.x=3; s.t.y=1.5; s.t.vx=0; s.t.vy=0; },
    down:function(E,cx,cy){ var s=this.s,v=s.view; if(!v)return; var wx=v.wx(cx),wy=v.wy(cy);
      if(Math.hypot(s.t.x-wx,s.t.y-wy)<0.6){ s.t.held=true; s.grab=true; } else { s.t.x=wx; s.t.y=wy; s.t.vx=0; s.t.vy=0; } },
    move:function(E,cx,cy){ var s=this.s; if(s.grab&&s.view){ s.t.x=s.view.wx(cx); s.t.y=s.view.wy(cy); s.t.vx=0; s.t.vy=0; } },
    up:function(E){ var s=this.s; if(s.grab){ s.t.held=false; s.grab=false; } },
    draw:function(E){ var s=this.s, w=s.w, ctx=E.ctx, W=E.W, H=E.H;
      if(!s.grab) w.step(1/60,6);
      // 화면 밖으로 나가거나 중심전하에 붙으면 처음 자리에서 다시 시작
      if(!s.grab && (Math.abs(s.t.x)>8 || Math.abs(s.t.y)>5.2 || Math.hypot(s.t.x,s.t.y)<0.4)) this.reset();
      var ox=W*0.42, sc=Math.min(W*0.06,H*0.085), oy=H*0.46, v=PhysLab.view(ox,oy,sc); s.view=v;
      var sg=s.Q>=0?1:-1;
      // 전기장 화살표(격자) — +전하는 바깥, −전하는 안쪽. 길이는 장의 세기에 비례(1/r², 상한 16px)
      for(var gx=-5;gx<=5;gx+=1.4){ for(var gy=-4;gy<=4;gy+=1.4){ var r=Math.hypot(gx,gy); if(r<0.6)continue;
        var len=Math.min(16,60/(r*r)); if(len<3)continue; var ux=gx/r*sg, uy=gy/r*sg, px=v.X(gx), py=v.Y(gy);
        arrow(E,px,py,px+ux*len,py-uy*len,'rgba(122,184,255,0.55)',1.2); } }
      // 중심전하
      charge(E,v.X(0),v.Y(0),16,s.Q,'Q');
      ctx.fillStyle=s.Q>=0?POS:NEG; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('Q = '+(s.Q>0?'+':'−')+'1 μC', v.X(0), v.Y(0)-24);
      // 시험전하 + 받는 힘 (E = kQ/r², F = qE — 같은 자리에서 실계산)
      var t=s.t, px2=v.X(t.x), py2=v.Y(t.y), r1=Math.max(0.3,Math.hypot(t.x,t.y));
      var Ef=9e9*s.src.q/(r1*r1), Fq=t.q*Ef;                                   // 부호 있는 E(N/C, 바깥 +), F(N)
      var fl=Math.min(44,Math.abs(Fq)*1e6*10)*Math.sign(Fq), dx2=t.x/r1, dy2=t.y/r1;
      arrow(E,px2,py2,px2+dx2*fl,py2-dy2*fl,ORA,2.5);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('F = qE = '+(Math.abs(Fq)*1e6).toFixed(1)+' μN', px2+10, py2-10);
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(px2,py2,7,0,7); ctx.fill();
      ctx.fillStyle=GRN; ctx.textAlign='center'; ctx.fillText('시험전하 q=+1 nC', px2, py2+22);
      ctx.fillStyle='rgba(122,184,255,0.9)'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('그 자리의 E = kQ/r² = '+(Math.abs(Ef)/1000).toFixed(2)+' kN/C  (r = '+r1.toFixed(2)+' m)', v.X(-5), v.Y(-3.6));
      E.tapHint(W/2, H*0.92, '시험전하(초록)를 끌어 놓으면 지도를 따라 움직입니다 · 빈 곳을 누르면 그 자리로 옮겨 놓습니다', true);
      E.big('전기장 E — 시험전하가 받는 힘 F = qE', '파란 화살표가 길수록 센 장입니다(1/r²).'); }
  },

  // ══════════ 11.3 균일 전기장 속 운동 — 전기적 포물선(uniformE) ══════════
  { id:'phys11_03',
    enter:function(E){ var self=this; this.s={Efield:3,q:1,trail:[],stat:0,wait:0};    // E: kN/C, q: nC
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:0.5,y:5,m:1e-6,r:0.2,q:1e-9,vx:3.5,color:POS}); this.s.b=b;       // 질량 1 mg
      this.refield();
      E.controls('<div class="ctrl"><label>전기장 세기 E (kN/C)</label><input type="range" id="ee" min="0" max="8" step="0.5" value="3"><output id="eeo">3.0</output>'
        +'<label style="margin-left:14px">전하 q (nC)</label><input type="range" id="qq" min="-2" max="2" step="1" value="1"><output id="qqo">+1</output></div>');
      E.bind('#ee','input',function(e){ self.s.Efield=+e.target.value; self.refield(); document.getElementById('eeo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#qq','input',function(e){ self.s.q=+e.target.value; document.getElementById('qqo').textContent=(self.s.q>0?'+':'')+self.s.q; self.relaunch(); E.blip(320,0.07); });
      E.setOn([]); },
    refield:function(){ var s=this.s; s.w.clearForces(); s.w.force(PhysLab.F.uniformE(0,-s.Efield*1000)); },   // 아래로 향하는 균일장 (N/C)
    relaunch:function(){ var s=this.s, b=s.b; b.fixed=false; b.q=s.q*1e-9; b.x=0.5; b.y=5; b.vx=3.5; b.vy=0; s.trail=[]; s.stat=0; s.wait=0; },
    tap:function(E){ this.relaunch(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H;
      if(!s.stat){ w.step(1/60,6);
        if(b.y-b.r<=1.5){ s.stat=1; b.fixed=true; b.vx=0; b.vy=0; } else if(b.y+b.r>=8.5){ s.stat=2; b.fixed=true; b.vx=0; b.vy=0; } else if(b.x>10){ s.stat=3; b.fixed=true; } }
      else if(!E.frozen){ s.wait++; if(s.wait>110) this.relaunch(); }
      var ox=W*0.08, sc=Math.min(W*0.08,H*0.085), oy=H*0.92, v=PhysLab.view(ox,oy,sc); s.view=v;
      // 평행판(축전기) + 균일장 화살표
      ctx.strokeStyle=POS; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(8.5)); ctx.lineTo(v.X(10),v.Y(8.5)); ctx.stroke();
      ctx.strokeStyle=NEG; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(1.5)); ctx.lineTo(v.X(10),v.Y(1.5)); ctx.stroke();
      ctx.fillStyle=POS; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('+ + + +', v.X(0.3),v.Y(8.5)-6);
      ctx.fillStyle=NEG; ctx.fillText('− − − −', v.X(0.3),v.Y(1.5)+16);
      for(var gx=1;gx<10;gx+=1.5){ arrow(E,v.X(gx),v.Y(8.3),v.X(gx),v.Y(1.7),'rgba(122,184,255,'+(s.Efield>0?0.35:0.08)+')',1); }
      ctx.fillStyle='rgba(122,184,255,0.8)'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('E = '+s.Efield.toFixed(1)+' kN/C', v.X(8.0), v.Y(5));
      // 자취
      if(!s.stat && !E.frozen){ s.trail.push([b.x,b.y]); if(s.trail.length>200) s.trail.shift(); }
      ctx.strokeStyle='rgba(255,138,107,0.5)'; ctx.lineWidth=1.5; ctx.beginPath();
      s.trail.forEach(function(p,i){ if(i===0)ctx.moveTo(v.X(p[0]),v.Y(p[1])); else ctx.lineTo(v.X(p[0]),v.Y(p[1])); }); ctx.stroke();
      charge(E,v.X(b.x),v.Y(b.y),9,s.q,'');
      var ay=-(b.q*s.Efield*1000)/b.m;                                          // 아래가 −: a = qE/m
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('전하 q = '+(s.q>0?'+':'')+s.q+' nC · 질량 m = 1 mg · 처음 속도 3.5 m/s(오른쪽)', v.X(0.3), v.Y(9.4));
      if(s.stat===1||s.stat===2){ ctx.fillStyle=ORA; ctx.fillText((s.stat===1?'−판':'+판')+'에 닿았습니다 — 전하가 판으로 흘러듭니다. 곧 다시 쏩니다', v.X(2.6), v.Y(3.2)); }
      else if(s.stat===3){ ctx.fillStyle=ORA; ctx.fillText('판 사이를 빠져나갔습니다'+(ay===0?' (힘이 0이라 곧게 직진)':'')+' — 곧 다시 쏩니다', v.X(2.6), v.Y(3.2)); }
      E.tapHint(W/2, H*0.96, '화면 탭 = 다시 쏘기', true);
      E.big('전기력 F = qE → 포물선 운동 (a = qE/m = '+ay.toFixed(2)+' m/s²)', '균일한 전기장 속의 전하는 포물선을 그립니다.'); }
  },

  // ─── 심화: 전기 쌍극자 ───
  { id:'phys11_01_dipole', branchOf:'phys11_01', ord:1,
    enter:function(E){ var self=this; this.s={th:0.5,Ef:2,om:0};
      E.controls('<div class="ctrl"><label>외부 전기장 E</label><input type="range" id="ef" min="0" max="5" step="0.5" value="2"><output id="efo">2.0</output></div>');
      E.bind('#ef','input',function(e){ self.s.Ef=+e.target.value; document.getElementById('efo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 쌍극자가 외부장에서 받는 토크 τ = pE sinθ → 정렬 진동(감쇠)
      var p=1, I=0.5, tau=-p*s.Ef*Math.sin(s.th); if(!E.frozen){ s.om += (tau/I)*(1/60); s.om*=0.985; s.th += s.om*(1/60); }
      var cx=W*0.42, cy=H*0.44, d=Math.min(W*0.09,H*0.13);
      // 외부 균일장 화살표(가로)
      for(var gx=-3;gx<=3;gx++){ for(var gy=-2;gy<=2;gy++){ if(s.Ef<0.2)continue; arrow(E,cx+gx*48-12,cy+gy*44,cx+gx*48+12,cy+gy*44,'rgba(122,184,255,0.25)',1); } }
      if(s.Ef>=0.2){ ctx.fillStyle='rgba(122,184,255,0.85)'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('E = '+s.Ef.toFixed(1), cx+3*48-30, cy-2*44-8); }
      // 쌍극자(+ 와 − 를 막대 양끝)
      var ux=Math.cos(s.th), uy=Math.sin(s.th);
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-ux*d,cy-uy*d); ctx.lineTo(cx+ux*d,cy+uy*d); ctx.stroke();
      charge(E,cx+ux*d,cy+uy*d,13,1,''); charge(E,cx-ux*d,cy-uy*d,13,-1,'');
      ctx.fillStyle=POS; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('+q', cx+ux*d+ (ux>=0?16:-16), cy+uy*d-12); ctx.fillStyle=NEG; ctx.fillText('−q', cx-ux*d- (ux>=0?16:-16), cy-uy*d+16);
      // 쌍극자모멘트 화살표 p (−→+)
      arrow(E,cx-ux*d,cy-uy*d,cx+ux*d,cy+uy*d,ORA,2);
      ctx.fillStyle=ORA; ctx.fillText('p', cx+ux*d*0.5+8, cy+uy*d*0.5-8);
      var th_deg=((s.th*180/Math.PI)%360+360)%360, tauMag=p*s.Ef*Math.abs(Math.sin(s.th));
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('θ = '+th_deg.toFixed(0)+'°   τ = pE·sinθ = '+tauMag.toFixed(2)+'   (p = 1, 회전 관성 I = 0.5: 이 화면의 단위)', W*0.10, H*0.80);
      ctx.fillText(s.Ef<0.2?'외부 전기장이 0이면 토크도 0 — 쌍극자는 돌려지지 않습니다':'주변과 부딪혀 진동이 점점 줄어드는 마찰(감쇠)이 있어 장 방향(θ=0°)에서 멈춥니다', W*0.10, H*0.87);
      E.tapHint(W/2, H*0.94, '외부 전기장을 키우면 쌍극자가 장 방향으로 정렬합니다 (E=0이면 그대로)', true);
      E.big('전기 쌍극자 — 외부장에서 토크 τ = pE·sinθ로 정렬', '쌍극자는 장 방향으로 돌아가 정렬합니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
