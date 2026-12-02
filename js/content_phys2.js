/* 물리학 제2장 뉴턴의 운동 법칙 — PhysLab 엔진 위에서 실시간 시뮬레이션
   F=ma를 매 프레임 적분(닫힌 공식 베끼기 X). 학습자가 슬라이더·드래그로 조작.
   텍스트=content/phys2.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';

  var scenes=[

  // ══════════ 2.1 힘과 뉴턴의 세 법칙 — 제1법칙(관성)·제2법칙 a=F/m·제3법칙(반작용) ══════════
  { id:'phys2_01',
    enter:function(E){ var self=this; this.s={F:6,m:2,v0:0};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:0,y:0,m:2,r:0.3,color:GRN}); this.s.b=b;
      w.force(function(){ b.fx += self.s.F; });           // 일정한 힘 F(오른쪽) — 엔진이 이걸 적분
      E.controls('<div class="ctrl"><label>힘 F (N)</label><input type="range" id="ff" min="0" max="16" step="1" value="6"><output id="ffo">6</output>'
        +'<label style="margin-left:14px">질량 m (kg)</label><input type="range" id="mm" min="1" max="6" step="1" value="2"><output id="mmo">2</output>'
        +'<label style="margin-left:14px">처음 속도 v₀ (m/s)</label><input type="range" id="vz" min="0" max="4" step="1" value="0"><output id="vzo">0</output></div>');
      E.bind('#ff','input',function(e){ self.s.F=+e.target.value; document.getElementById('ffo').textContent=e.target.value; E.blip(380,0.07); });
      E.bind('#mm','input',function(e){ self.s.m=+e.target.value; document.getElementById('mmo').textContent=e.target.value; self.reset(); E.blip(300,0.07); });
      E.bind('#vz','input',function(e){ self.s.v0=+e.target.value; document.getElementById('vzo').textContent=e.target.value; self.reset(); E.blip(340,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.b.x=0; s.b.vx=s.v0; s.b.m=s.m; },     // 질량·처음 속도를 바꾸면 그 조건으로 새로 출발
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H;
      w.step(1/60,6);
      if(b.x>10) this.reset();                              // 끝에 닿으면 처음 조건으로 다시 출발
      var v=PhysLab.view(W*0.22, H*0.50, (W*0.68)/10); s.view=v;
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)+20); ctx.lineTo(v.X(10),v.Y(0)+20); ctx.stroke();
      var px=v.X(b.x), base=v.Y(0)+20, sz=12+s.m*5, ay=base-sz/2;
      ctx.fillStyle='rgba(95,214,168,0.25)'; ctx.fillRect(px-sz/2, base-sz, sz, sz);
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.strokeRect(px-sz/2, base-sz, sz, sz);
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(s.m+' kg', px, base-sz/2+4);
      // 미는 힘(주황, 뒤에서 밈)과 반작용(분홍, 손이 받는 힘): 크기가 같고 방향이 반대 — 제3법칙
      var aL=s.F*6, tx=px-sz/2;
      if(s.F>0){ ctx.strokeStyle=ORA; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(tx-aL, ay); ctx.lineTo(tx, ay); ctx.stroke();
        ctx.fillStyle=ORA; ctx.beginPath(); ctx.moveTo(tx,ay); ctx.lineTo(tx-9,ay-5); ctx.lineTo(tx-9,ay+5); ctx.fill();
        ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('손이 상자를 미는 힘 F = '+s.F+' N', tx-aL/2-20, ay-24);
        var hx=tx-aL-8; ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(hx,ay,7,0,7); ctx.fill();
        ctx.strokeStyle=PNK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(hx-8, ay+16); ctx.lineTo(hx-8-aL, ay+16); ctx.stroke();
        ctx.fillStyle=PNK; ctx.beginPath(); ctx.moveTo(hx-8-aL,ay+16); ctx.lineTo(hx-8-aL+9,ay+11); ctx.lineTo(hx-8-aL+9,ay+21); ctx.fill();
        ctx.fillText('반작용: 상자가 손을 미는 힘 '+s.F+' N', hx-8-aL/2, ay+36); }
      // 속도 v 화살표(파랑) — 가속으로 쌓인 속도
      if(b.vx>0.05){ var vL=Math.min(b.vx*8,W*0.2), vy=base-sz-10;
        ctx.strokeStyle=BLU; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(px, vy); ctx.lineTo(px+vL, vy); ctx.stroke();
        ctx.fillStyle=BLU; ctx.beginPath(); ctx.moveTo(px+vL,vy); ctx.lineTo(px+vL-8,vy-4); ctx.lineTo(px+vL-8,vy+4); ctx.fill();
        ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('v = '+b.vx.toFixed(1)+' m/s', px+vL/2, vy-7); }
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('지면 (마찰 없음) · 10 m 끝에 닿으면 처음 조건으로 다시 출발합니다', v.X(0), base+60);
      if(s.F===0){ ctx.fillStyle='#dfeefb'; ctx.fillText(s.v0>0?'힘이 0 이면 가속도도 0 — 처음 속도 '+s.v0+' m/s 그대로 계속 갑니다 (제1법칙)':'힘이 0 이고 처음 속도도 0 이면 계속 멈춰 있습니다 (제1법칙)', v.X(0), base+80); }
      E.tapHint(W/2, H*0.76, '화면 탭 = 처음으로', true);
      E.big('a = F/m = '+s.F+'/'+s.m+' = '+(s.F/s.m).toFixed(2)+' m/s²    v = '+b.vx.toFixed(2)+' m/s', ''); }
  },

  // ══════════ 2.2 힘의 놀이터 — 질량이 달라도 같은 g (드래그) ══════════
  { id:'phys2_02',
    enter:function(E){ var self=this; this.s={grab:null,spawn:0};
      var w=PhysLab.world({g:9.8, rest:0.72, floor:0, floorFriction:0, bounds:[0,10]}); this.s.w=w;
      [[3,6,GRN,0.5],[5,8,ORA,1],[7,6,BLU,3]].forEach(function(p){ w.add({x:p[0],y:p[1],r:0.3+0.15*Math.sqrt(p[3]),m:p[3],color:p[2]}); });
      E.controls('<div class="ctrl"><label>중력 g</label><input type="range" id="gg" min="0" max="20" step="0.5" value="9.8"><output id="ggo">9.8</output>'
        +'<label style="margin-left:14px">반발 e</label><input type="range" id="ee" min="0" max="0.95" step="0.05" value="0.7"><output id="eeo">0.70</output></div>');
      E.bind('#gg','input',function(e){ w.g=+e.target.value; document.getElementById('ggo').textContent=(+e.target.value).toFixed(1); });
      E.bind('#ee','input',function(e){ w.rest=+e.target.value; document.getElementById('eeo').textContent=(+e.target.value).toFixed(2); });
      E.setOn([]); },
    down:function(E,cx,cy){ var s=this.s, v=s.view, w=s.w; if(!v)return; var wx=v.wx(cx), wy=v.wy(cy), best=null, bd=1e9;
      w.bodies.forEach(function(b){ var d=Math.hypot(b.x-wx,b.y-wy); if(d<b.r+0.5 && d<bd){ bd=d; best=b; } });
      if(best){ best.held=true; best.vx=0; best.vy=0; s.grab=best; }                          // 공 근처=잡기
      else if(w.bodies.length<9){ var cols=[GRN,ORA,BLU,PNK];                                  // 빈 곳=그 자리에 공 추가(1 kg)
        wx=Math.max(0.5,Math.min(9.5,wx)); wy=Math.max(0.5,Math.min(9,wy)); s.spawn++;
        w.add({x:wx,y:wy,r:0.45,m:1,color:cols[w.bodies.length%4]}); E.blip(520,0.12); } },
    move:function(E,cx,cy){ var s=this.s; if(s.grab && s.view){ var v=s.view, wx=v.wx(cx), wy=v.wy(cy); s.grab.vx=(wx-s.grab.x)*12; s.grab.vy=(wy-s.grab.y)*12; s.grab.x=wx; s.grab.y=wy; } },
    up:function(E){ var s=this.s; if(s.grab){ s.grab.held=false; s.grab=null; } },
    draw:function(E){ var s=this.s, w=s.w, ctx=E.ctx, W=E.W, H=E.H;
      var sc2=Math.min((W*0.74)/10,(H*0.70)/9.2), v=PhysLab.view((W-10*sc2)/2, H*0.82, sc2); s.view=v;
      w.step(1/60,6); w.collide();
      ctx.strokeStyle='rgba(255,255,255,0.22)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)); ctx.lineTo(v.X(10),v.Y(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)); ctx.lineTo(v.X(0),v.Y(9)); ctx.moveTo(v.X(10),v.Y(0)); ctx.lineTo(v.X(10),v.Y(9)); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('바닥', v.X(5), v.Y(0)+16);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('g = '+w.g.toFixed(1)+' m/s²  ·  e = '+w.rest.toFixed(2), W*0.97, H*0.10);
      w.bodies.forEach(function(b){ var px=v.X(b.x), py=v.Y(b.y), pr=b.r*v.s;
        ctx.fillStyle=b.color; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.arc(px,py,pr,0,7); ctx.fill(); ctx.globalAlpha=1;
        ctx.fillStyle=b.color; ctx.font='11px sans-serif'; ctx.textAlign='center'; ctx.fillText(b.m+' kg', px, py-pr-5);
        if(b.held){ ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(px,py,pr+3,0,7); ctx.stroke(); } });
      // 가장 가벼운 공과 가장 무거운 공: 중력이 만드는 가속도 a = F/m
      var bs=w.bodies.slice().sort(function(p,q){ return p.m-q.m; }), lo=bs[0], hi=bs[bs.length-1];
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      [lo,hi].forEach(function(b,i){ ctx.fillText((i?'가장 무거운 공 ':'가장 가벼운 공 ')+b.m+' kg: 중력 mg = '+(b.m*w.g).toFixed(1)+' N ÷ '+b.m+' kg = '+(b.m*w.g/b.m).toFixed(1)+' m/s²', W*0.06, H*0.10+i*18); });
      E.tapHint(W/2, H*0.92, '공을 끌어 던지기 · 빈 곳을 탭하면 1 kg 공 추가', true);
      E.big('질량이 달라도 가속도는 똑같이 g = '+w.g.toFixed(1)+' m/s²', ''); }
  },

  // ─── 심화: 경사면과 마찰 ───
  { id:'phys2_01_incline', branchOf:'phys2_01', ord:1,
    enter:function(E){ var self=this; this.s={ang:25,mu:0.3,d:0,v:0};
      E.controls('<div class="ctrl"><label>경사각 θ (도)</label><input type="range" id="ag" min="5" max="60" step="5" value="25"><output id="ago">25</output>'
        +'<label style="margin-left:14px">마찰계수 μ</label><input type="range" id="mu" min="0" max="1" step="0.05" value="0.3"><output id="muo">0.30</output></div>');
      E.bind('#ag','input',function(e){ self.s.ang=+e.target.value; self.s.d=0; self.s.v=0; document.getElementById('ago').textContent=e.target.value; E.blip(360,0.07); });
      E.bind('#mu','input',function(e){ self.s.mu=+e.target.value; self.s.d=0; self.s.v=0; document.getElementById('muo').textContent=(+e.target.value).toFixed(2); E.blip(340,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, g=9.8, M=2, th=s.ang*Math.PI/180, sn=Math.sin(th), cs=Math.cos(th);
      var Fdown=M*g*sn, N=M*g*cs, sliding=Fdown>s.mu*N;                      // 끌어내리는 성분 vs 최대 마찰
      var f=sliding? s.mu*N : Fdown;                                           // 미끄러지면 운동마찰 μN, 멈춰 있으면 끌어내리는 힘과 같은 크기
      var a=sliding? (Fdown-f)/M : 0;
      if(!E.frozen){ s.v += a*(1/60); s.d += s.v*(1/60); if(s.d>5){ s.d=0; s.v=0; } }
      // 경사면 삼각형(오른쪽이 높다): 블록은 꼭대기 쪽에서 출발해 왼쪽 아래로 미끄러진다
      var L=Math.min(W*0.42,H*0.62), ox=W*0.40, oy=H*0.76, ex=ox+L*cs, ey=oy-L*sn;
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ex,ey); ctx.lineTo(ex,oy); ctx.closePath(); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('θ = '+s.ang+'°', ox+30, oy-6);
      ctx.save(); ctx.translate((ox+ex)/2,(oy+ey)/2); ctx.rotate(-th); ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('경사면 (μ = '+s.mu.toFixed(2)+')', 0, 20); ctx.restore();
      var pos=0.85-0.7*(s.d/5), bx=ox+(ex-ox)*pos, by=oy-(oy-ey)*pos;
      ctx.save(); ctx.translate(bx,by); ctx.rotate(-th); ctx.fillStyle=ORA; ctx.globalAlpha=0.3; ctx.fillRect(-16,-28,32,28); ctx.globalAlpha=1; ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.strokeRect(-16,-28,32,28); ctx.restore();
      var cx0=bx-14*sn, cy0=by-14*cs, k=3;                                      // 블록 중심에서 힘 화살표(1 N = 3 px)
      function arr(dx,dy,col,lab,la){ ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx0,cy0); ctx.lineTo(cx0+dx,cy0+dy); ctx.stroke(); var a2=Math.atan2(dy,dx); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(cx0+dx,cy0+dy); ctx.lineTo(cx0+dx-8*Math.cos(a2-0.4),cy0+dy-8*Math.sin(a2-0.4)); ctx.lineTo(cx0+dx-8*Math.cos(a2+0.4),cy0+dy-8*Math.sin(a2+0.4)); ctx.fill();
        ctx.font='12px sans-serif'; ctx.textAlign=la; ctx.fillText(lab, cx0+dx+(la==='left'?5:la==='right'?-5:0), cy0+dy+(la==='center'?16:4)); }
      arr(0, M*g*k, PNK, 'mg = '+(M*g).toFixed(1)+' N', 'center');                          // 중력(아래)
      arr(-cs*Fdown*k, sn*Fdown*k, GRN, 'mg sinθ = '+Fdown.toFixed(1)+' N', 'right');       // 경사 방향 성분(아래쪽)
      arr(sn*N*k, cs*N*k, BLU, 'mg cosθ = '+N.toFixed(1)+' N', 'left');                     // 면을 누르는 성분
      arr(cs*f*k, -sn*f*k, ORA, 'f = '+f.toFixed(1)+' N', 'left');                          // 마찰(경사 위쪽으로 막음)
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('블록 M = 2 kg · 정지·운동 마찰계수는 같은 μ', W*0.04, H*0.10);
      ctx.fillText('미끄러진 거리 d = '+s.d.toFixed(2)+' m · 속도 v = '+s.v.toFixed(2)+' m/s', W*0.04, H*0.10+20);
      E.tapHint(W/2, H*0.90, '각도·마찰을 바꿔 미끄러지는 조건을 보세요', true);
      E.big((sliding?'미끄러짐: a = ('+Fdown.toFixed(1)+' − '+f.toFixed(1)+')/'+M+' = '+a.toFixed(2)+' m/s²':'정지: 마찰 f = '+f.toFixed(1)+' N 이 끌어내리는 힘과 같음'), ''); }
  },

  // ─── 심화: 도르래 (애트우드 기계) ───
  { id:'phys2_02_pulley', branchOf:'phys2_02', ord:1,
    enter:function(E){ var self=this; this.s={m1:1,m2:2,y:0,v:0};
      E.controls('<div class="ctrl"><label>왼쪽 질량 m₁</label><input type="range" id="m1" min="1" max="5" step="1" value="1"><output id="m1o">1</output>'
        +'<label style="margin-left:14px">오른쪽 질량 m₂</label><input type="range" id="m2" min="1" max="5" step="1" value="2"><output id="m2o">2</output></div>');
      E.bind('#m1','input',function(e){ self.s.m1=+e.target.value; self.s.y=0; self.s.v=0; document.getElementById('m1o').textContent=e.target.value; E.blip(360,0.07); });
      E.bind('#m2','input',function(e){ self.s.m2=+e.target.value; self.s.y=0; self.s.v=0; document.getElementById('m2o').textContent=e.target.value; E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, g=9.8;
      var a=(s.m2-s.m1)*g/(s.m1+s.m2), T=2*s.m1*s.m2*g/(s.m1+s.m2);
      if(!E.frozen){ s.v += a*(1/60); s.y += s.v*(1/60); if(Math.abs(s.y)>2.5){ s.y=0; s.v=0; } }   // m2 양수=내려감
      var cx=W*0.40, topY=H*0.22, sc=Math.min(W*0.05,H*0.07);
      // 도르래
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,topY,16,0,7); ctx.stroke();
      var lx=cx-40, rx=cx+40;
      var y1=topY+ (3 - s.y)*sc, y2=topY + (3 + s.y)*sc;   // m1 올라가고 m2 내려감(y>0)
      ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(lx,topY); ctx.lineTo(lx,y1); ctx.moveTo(rx,topY); ctx.lineTo(rx,y2); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText('도르래', cx-20, topY-18);
      // 장력 라벨(양쪽 줄 — 한 줄이라 장력 T는 어디서나 같음)
      ctx.fillStyle=BLU; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText('T = '+T.toFixed(1)+' N', lx-4, (topY+y1)/2);
      ctx.textAlign='left'; ctx.fillText('T = '+T.toFixed(1)+' N', rx+4, (topY+y2)/2);
      // 추
      function box(x,y,m,col){ var sz=14+m*4; ctx.fillStyle=col; ctx.globalAlpha=0.3; ctx.fillRect(x-sz/2,y,sz,sz); ctx.globalAlpha=1; ctx.strokeStyle=col; ctx.lineWidth=2; ctx.strokeRect(x-sz/2,y,sz,sz); ctx.fillStyle=col; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(m+'kg',x,y+sz/2+4);
        ctx.fillStyle=DIM; ctx.fillText('mg = '+(m*g).toFixed(1)+' N', x, y+sz+16); }
      box(lx,y1,s.m1,GRN); box(rx,y2,s.m2,ORA);
      var lo=Math.min(s.m1,s.m2)*g, hi=Math.max(s.m1,s.m2)*g;
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('줄과 도르래의 질량은 0, 마찰은 0, 줄은 늘어나지 않는다고 둡니다 · 장력 T 는 두 무게 사이: '+lo.toFixed(1)+' N ≤ T = '+T.toFixed(1)+' N ≤ '+hi.toFixed(1)+' N', W*0.06, H*0.94);
      E.tapHint(W/2, H*0.90, '두 질량을 바꿔 가속도·장력을 보세요', true);
      E.big('가속도 a = '+a.toFixed(2)+' m/s²,  장력 T = '+T.toFixed(1)+' N', ''); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
