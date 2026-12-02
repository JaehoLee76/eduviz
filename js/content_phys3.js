/* 물리학 제3장 일·에너지 — PhysLab 엔진 위에서 에너지를 실시간 계산
   일 W=∫F·dx, 운동E ½mv², 위치E mgh 를 매 프레임 시뮬 상태에서 산출(공식 베끼기 X).
   일-에너지 정리(W=ΔKE)·역학적 에너지 보존·마찰 소산·일률을 엔진으로 '증명'.
   텍스트=content/phys3.json. 엔진=js/physlab.js, js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', GREF=9.8;

  // ── 에너지 막대 헬퍼: items=[{label,val,color}] 를 maxv 기준으로 세로 막대 ──
  function ebars(E, x0, items, maxv, signed){ var ctx=E.ctx, H=E.H, baseY=H*0.74, bh=H*0.42, bw=46, gap=26;
    var zeroY=signed?baseY-bh/2:baseY, unit=signed?bh/2:bh;           // 부호 있는 막대면 영점이 가운데
    ctx.textAlign='center';
    ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.fillText('에너지 (J)', x0+((items.length*(bw+gap))-gap)/2, baseY-bh-22);
    items.forEach(function(it,i){ var x=x0+i*(bw+gap), r=Math.max(-1,Math.min(1,it.val/maxv)); if(!signed) r=Math.max(0,r); var h=r*unit;
      ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x,baseY-bh,bw,bh);
      ctx.fillStyle=it.color; ctx.globalAlpha=0.85; if(h>=0) ctx.fillRect(x,zeroY-h,bw,h); else ctx.fillRect(x,zeroY,bw,-h); ctx.globalAlpha=1;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.strokeRect(x,baseY-bh,bw,bh);
      if(signed){ ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(x-6,zeroY); ctx.lineTo(x+bw+6,zeroY); ctx.stroke(); }
      ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.fillText(it.val.toFixed(1), x+bw/2, h>=0?zeroY-h-6:zeroY-h+16);
      ctx.fillStyle=it.color; ctx.font='12px sans-serif'; ctx.fillText(it.label, x+bw/2, baseY+18);
    });
  }
  function track(E,v,x0,x1){ var ctx=E.ctx; ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(v.X(x0),v.Y(0)+20); ctx.lineTo(v.X(x1),v.Y(0)+20); ctx.stroke(); }
  function block(E,v,b,m,col){ var ctx=E.ctx, px=v.X(b.x), base=v.Y(0)+20, sz=14+m*4;
    ctx.fillStyle=col; ctx.globalAlpha=0.25; ctx.fillRect(px-sz/2,base-sz,sz,sz); ctx.globalAlpha=1;
    ctx.strokeStyle=col; ctx.lineWidth=2; ctx.strokeRect(px-sz/2,base-sz,sz,sz);
    ctx.fillStyle=col; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(m+' kg', px, base-sz/2+4);
    return {px:px, top:base-sz/2, sz:sz}; }
  function farrow(E,fromX,y,len,col,label){ var ctx=E.ctx; if(Math.abs(len)<2)return;
    var dir=len>0?1:-1, L=Math.abs(len); ctx.strokeStyle=col; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(fromX,y); ctx.lineTo(fromX+len,y); ctx.stroke();
    ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(fromX+len,y); ctx.lineTo(fromX+len-9*dir,y-5); ctx.lineTo(fromX+len-9*dir,y+5); ctx.fill();
    ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(label, fromX+len/2, y-10); }

  var scenes=[

  // ══════════ 3.1 일 W = F·d — 힘과 이동이 만나야 일이 된다 ══════════
  { id:'phys3_01',
    enter:function(E){ var self=this; this.s={F:8,v0:2};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:0,y:0,m:2,r:0.3,vx:2,color:GRN}); this.s.b=b;
      w.force(function(){ b.fx += self.s.F; });
      E.controls('<div class="ctrl"><label>힘 F (N, 음수 = 뒤로 미는 힘)</label><input type="range" id="ff" min="-8" max="16" step="1" value="8"><output id="ffo">8</output></div>');
      E.bind('#ff','input',function(e){ self.s.F=+e.target.value; self.reset(); document.getElementById('ffo').textContent=e.target.value; E.blip(380,0.07); });
      E.setOn([]); },
    reset:function(){ var b=this.s.b; b.x=0; b.vx=this.s.v0; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H;
      w.step(1/60,60); if(b.x>10||b.x<0) this.reset();
      var v=PhysLab.view(W*0.16, H*0.50, (W*0.46)/10); s.view=v;
      track(E,v,0,10); var bk=block(E,v,b,2,GRN);
      if(s.F!==0) farrow(E, bk.px+(s.F>0?bk.sz/2:-bk.sz/2), bk.top, s.F*6, s.F>0?ORA:PNK, 'F='+s.F+' N');
      // 변위 표시(출발선→현재)
      var ctx=E.ctx; ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]);
      ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)+38); ctx.lineTo(v.X(b.x),v.Y(0)+38); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('d = '+b.x.toFixed(2)+' m', (v.X(0)+v.X(b.x))/2, v.Y(0)+54);
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillText('블록 2 kg · 출발 속도 '+s.v0+' m/s · 마찰 없음 · 10 m 끝(또는 뒤로 밀려 출발선)을 넘으면 처음부터', v.X(0), v.Y(0)+76);
      var Wk=s.F*b.x;   // 일 = 힘 × 이동한 거리(부호 포함)
      ebars(E, W*0.72, [{label:'일 W',val:Wk,color:s.F>=0?ORA:PNK}], 160, true);
      E.tapHint(W/2, H*0.90, '화면 탭 = 처음으로', true);
      E.big('일 W = F·d = '+s.F+' × '+b.x.toFixed(2)+' = '+Wk.toFixed(1)+' J', ''); }
  },

  // ══════════ 3.2 일-에너지 정리 W = ΔKE — 엔진으로 수치 증명 ══════════
  { id:'phys3_02',
    enter:function(E){ var self=this; this.s={F:8,m:2};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:0,y:0,m:2,r:0.3,color:GRN}); this.s.b=b;
      w.force(function(){ b.fx += self.s.F; });
      E.controls('<div class="ctrl"><label>힘 F (N)</label><input type="range" id="ff" min="2" max="16" step="1" value="8"><output id="ffo">8</output>'
        +'<label style="margin-left:14px">질량 m (kg)</label><input type="range" id="mm" min="1" max="5" step="1" value="2"><output id="mmo">2</output></div>');
      E.bind('#ff','input',function(e){ self.s.F=+e.target.value; self.reset(); document.getElementById('ffo').textContent=e.target.value; E.blip(380,0.07); });
      E.bind('#mm','input',function(e){ self.s.m=+e.target.value; self.reset(); document.getElementById('mmo').textContent=e.target.value; E.blip(300,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.b.m=s.m; s.b.x=0; s.b.vx=0; },       // 힘·질량을 바꾸면 그 조건으로 정지 상태에서 새로 출발
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, W=E.W, H=E.H;
      w.step(1/60,600); if(b.x>10) this.reset();
      var v=PhysLab.view(W*0.10, H*0.50, (W*0.50)/10); s.view=v;
      track(E,v,0,10); var bk=block(E,v,b,s.m,GRN);
      farrow(E, bk.px+bk.sz/2, bk.top, s.F*7, ORA, 'F = '+s.F+' N');
      var Wk=s.F*b.x, KE=0.5*b.m*b.vx*b.vx;   // 일은 힘×이동거리, 운동에너지는 질량과 속도로 따로 계산
      ebars(E, W*0.66, [{label:'일 W',val:Wk,color:ORA},{label:'운동E',val:KE,color:GRN}], 160);
      E.ctx.fillStyle=DIM; E.ctx.font='13px sans-serif'; E.ctx.textAlign='left'; E.ctx.fillText('정지에서 출발 · 마찰 없음 · 힘이나 질량을 바꾸면 처음부터 다시 출발합니다', v.X(0), v.Y(0)+60);
      E.tapHint(W/2, H*0.90, '화면 탭 = 처음으로', true);
      E.big('W = '+Wk.toFixed(1)+' J  =  ΔKE = ½mv² = '+KE.toFixed(1)+' J', ''); }
  },

  // ══════════ 3.3 역학적 에너지 보존 — 떨어지는 공의 PE↔KE (드래그) ══════════
  { id:'phys3_03',
    enter:function(E){ var self=this; this.s={grab:false,E0:null};
      var w=PhysLab.world({g:9.8, floor:0, floorFriction:0, rest:1, linDrag:0}); this.s.w=w;   // rest=1 완전탄성(보존), 바닥면 y=0
      var b=w.add({x:5,y:6,m:1,r:0.35,color:GRN}); this.s.b=b;
      E.setOn([]); },
    down:function(E,cx,cy){ var s=this.s, v=s.view; if(!v)return; var b=s.b, wy=v.wy(cy), wx=v.wx(cx);
      if(Math.hypot(b.x-wx,b.y-wy)<b.r+0.6){ b.held=true; b.vx=0; b.vy=0; s.grab=true; }   // 공 근처=잡기
      else { b.x=5; b.y=6; b.vx=0; b.vy=0; s.E0=null; E.blip(360,0.12); } },                // 빈 곳=초기화
    move:function(E,cx,cy){ var s=this.s; if(s.grab&&s.view){ var b=s.b, wy=s.view.wy(cy); b.y=Math.max(b.r+0.05,Math.min(9,wy)); b.vy=0; b.vx=0; } },
    up:function(E){ var s=this.s; if(s.grab){ s.b.held=false; s.grab=false; s.E0=null; } },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H;
      var v=PhysLab.view(W*0.12, H*0.82, (H*0.62)/10); s.view=v;
      if(!s.grab) w.step(1/60,240);
      var h=b.y-b.r;                                   // 공의 맨 아래에서 바닥까지의 높이(위치E 0 기준 = 바닥에 닿은 때)
      var PE=b.m*GREF*h, KE=0.5*b.m*(b.vx*b.vx+b.vy*b.vy), tot=PE+KE;
      if(s.E0==null) s.E0=tot;
      // 바닥
      ctx.strokeStyle='rgba(255,255,255,0.22)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(v.X(2),v.Y(0)); ctx.lineTo(v.X(8),v.Y(0)); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('바닥 (h = 0)', v.X(5), v.Y(0)+16);
      // 높이 표시선
      ctx.strokeStyle='rgba(122,184,255,0.4)'; ctx.lineWidth=1; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(v.X(b.x),v.Y(0)); ctx.lineTo(v.X(b.x),v.Y(b.y-b.r)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=BLU; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('h='+h.toFixed(2)+' m', v.X(b.x)+8, (v.Y(0)+v.Y(b.y-b.r))/2);
      // 공
      var px=v.X(b.x), py=v.Y(b.y), pr=b.r*v.s;
      ctx.fillStyle=GRN; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.arc(px,py,pr,0,7); ctx.fill(); ctx.globalAlpha=1;
      if(b.held){ ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(px,py,pr+3,0,7); ctx.stroke(); }
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('공 1 kg · 높이 h 는 공의 맨 아래 기준 · 위치E 0 은 공이 바닥에 닿은 때로 약속합니다', v.X(2), v.Y(0)+36);
      ebars(E, W*0.60, [{label:'위치E',val:PE,color:BLU},{label:'운동E',val:KE,color:GRN},{label:'합계',val:tot,color:ORA}], Math.max(s.E0*1.15,1));
      E.tapHint(W/2, H*0.93, '공을 끌어 높이 조절 → 놓으면 낙하 · 빈 곳 탭=초기화', true);
      E.big('PE + KE = '+tot.toFixed(1)+' J  (일정)', ''); }
  },

  // ══════════ 3.4 마찰과 에너지 소산 — KE → 열(비보존력) ══════════
  { id:'phys3_04',
    enter:function(E){ var self=this; this.s={mu:0.3,heat:0,v0:4};
      var w=PhysLab.world({g:0}); this.s.w=w;            // 수평면: 수직운동 없음
      var b=w.add({x:0.5,y:0,m:2,r:0.3,vx:4,color:ORA}); this.s.b=b;
      w.force(function(){ var sp=Math.abs(b.vx); if(sp>1e-4){ b.fx -= self.s.mu*b.m*GREF*(b.vx>0?1:-1); } });
      E.controls('<div class="ctrl"><label>마찰계수 μ</label><input type="range" id="mu" min="0.1" max="0.8" step="0.05" value="0.3"><output id="muo">0.30</output></div>');
      E.bind('#mu','input',function(e){ self.s.mu=+e.target.value; self.reset(); document.getElementById('muo').textContent=(+e.target.value).toFixed(2); E.blip(360,0.07); });
      E.setOn([]); },
    reset:function(){ var b=this.s.b; b.x=0.5; b.vx=this.s.v0; this.s.heat=0; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H;
      var px0=b.x; w.step(1/60,6);
      if(Math.abs(b.vx)<0.04){ b.vx=0; } else { s.heat += s.mu*b.m*GREF*Math.abs(b.x-px0); }  // 열 = 마찰력 × 거리
      var v=PhysLab.view(W*0.10, H*0.52, (W*0.52)/10); s.view=v;
      // 거친 바닥(빗금)
      track(E,v,0,10); ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=1;
      for(var gx=0;gx<=10;gx+=0.5){ ctx.beginPath(); ctx.moveTo(v.X(gx),v.Y(0)+20); ctx.lineTo(v.X(gx)-6,v.Y(0)+28); ctx.stroke(); }
      var bk=block(E,v,b,2,ORA);
      var ffric=s.mu*b.m*GREF;
      if(Math.abs(b.vx)>0.04) farrow(E, bk.px-bk.sz/2, bk.top, -ffric*2.2, PNK, 'f = μmg = '+ffric.toFixed(1)+' N');
      var KE0=0.5*b.m*s.v0*s.v0;
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('거친 바닥 (μ = '+s.mu.toFixed(2)+') · 블록 2 kg가 '+s.v0+' m/s로 출발 · 처음 운동에너지 '+KE0.toFixed(1)+' J', v.X(0), v.Y(0)+40);
      var KE=0.5*b.m*b.vx*b.vx, tot=KE+s.heat;
      ebars(E, W*0.66, [{label:'운동E',val:KE,color:GRN},{label:'열',val:s.heat,color:PNK},{label:'합계',val:tot,color:ORA}], KE0*1.1);
      E.tapHint(W/2, H*0.90, '화면 탭 = 다시 밀기', true);
      E.big('운동E '+KE.toFixed(1)+' J  →  열 '+s.heat.toFixed(1)+' J', ''); }
  },

  // ══════════ 3.5 일률(Power) P = F·v — 엔진 속도로 실시간 ══════════
  { id:'phys3_05',
    enter:function(E){ var self=this; this.s={F:8,hist:[]};
      var w=PhysLab.world({g:0}); this.s.w=w;
      var b=w.add({x:0,y:0,m:2,r:0.3,color:GRN}); this.s.b=b;
      w.force(function(){ b.fx += self.s.F; });
      E.controls('<div class="ctrl"><label>힘 F (N)</label><input type="range" id="ff" min="2" max="16" step="1" value="8"><output id="ffo">8</output></div>');
      E.bind('#ff','input',function(e){ self.s.F=+e.target.value; self.reset(); document.getElementById('ffo').textContent=e.target.value; E.blip(380,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.b.x=0; s.b.vx=0; s.w.t=0; s.hist=[]; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H;
      w.step(1/60,6); if(b.x>10) this.reset();
      var P=s.F*b.vx, avg=w.t>0.05?(s.F*b.x)/w.t:0;       // 순간일률 F·v, 평균 W/t
      var acc=s.F/2, tEnd=Math.sqrt(2*10/acc), Pmax=s.F*acc*tEnd*1.05;   // 10 m 끝에 닿을 때까지의 시간·최대 일률(축 눈금용)
      if(!E.frozen && w.t>0) s.hist.push([w.t,P]);
      var v=PhysLab.view(W*0.10, H*0.34, (W*0.50)/10); s.view=v;
      track(E,v,0,10); var bk=block(E,v,b,2,GRN);
      farrow(E, bk.px+bk.sz/2, bk.top, s.F*7, ORA, 'F = '+s.F+' N');
      farrow(E, bk.px, bk.top+44, b.vx*9, BLU, 'v = '+b.vx.toFixed(1)+' m/s');
      // P-t 그래프(아래): 가로 = 출발 뒤 흐른 시간, 세로 = 일률
      var gx0=W*0.14, gx1=W*0.88, gy0=H*0.84, gh=H*0.32;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right';
      var ps=Math.max(1,Math.round(Pmax/3/10)*10); for(var pv=0;pv<=Pmax;pv+=ps){ var yy=gy0-pv/Pmax*gh; ctx.fillText(pv+' W', gx0-6, yy+4); ctx.strokeStyle='rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(gx0,yy); ctx.lineTo(gx1,yy); ctx.stroke(); }
      ctx.textAlign='center'; [0,0.5,1].forEach(function(f){ ctx.fillText((tEnd*f).toFixed(1)+' s', gx0+(gx1-gx0)*f, gy0+14); });
      ctx.textAlign='left'; ctx.fillText('일률 P', gx0+4, gy0-gh+4);
      ctx.strokeStyle=PNK; ctx.lineWidth=2; ctx.beginPath();
      s.hist.forEach(function(p,i){ var x=gx0+(gx1-gx0)*Math.min(1,p[0]/tEnd), y=gy0-Math.min(1,p[1]/Pmax)*gh; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
      if(avg>0){ var ay=gy0-Math.min(1,avg/Pmax)*gh; ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(gx0,ay); ctx.lineTo(gx1,ay); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=ORA; ctx.textAlign='right'; ctx.fillText('평균 일률 W/t = '+avg.toFixed(1)+' W', gx1, ay-5); }
      ctx.fillStyle=PNK; ctx.textAlign='right'; ctx.fillText('순간 일률 P = F·v', gx1, gy0-gh+4);
      E.tapHint(W/2, H*0.955, '화면 탭 = 처음으로', true);
      E.big('순간 일률 P = F·v = '+P.toFixed(1)+' W (평균 '+avg.toFixed(1)+' W)', ''); }
  },

  // ─── 심화: 용수철 발사 (탄성PE→운동E→포물선) ───
  { id:'phys3_01_spring', branchOf:'phys3_01', ord:1,
    enter:function(E){ var self=this; this.s={x:0.3,ang:45};
      var w=PhysLab.world({g:9.8,floor:0,rest:0}); this.s.w=w; this.s.b=null; this.s.trail=[]; this.s.k=200; this.s.m=0.5;
      E.controls('<div class="ctrl"><label>압축량 x (m)</label><input type="range" id="xx" min="0.1" max="0.5" step="0.05" value="0.3"><output id="xxo">0.30</output>'
        +'<label style="margin-left:14px">발사각 (도)</label><input type="range" id="ag" min="20" max="80" step="5" value="45"><output id="ago">45</output></div>');
      E.bind('#xx','input',function(e){ self.s.x=+e.target.value; self.launch(); document.getElementById('xxo').textContent=(+e.target.value).toFixed(2); E.blip(360,0.07); });
      E.bind('#ag','input',function(e){ self.s.ang=+e.target.value; self.launch(); document.getElementById('ago').textContent=e.target.value; E.blip(380,0.07); });
      this.launch(); E.setOn([]); },
    launch:function(){ var s=this.s; var v=Math.sqrt(s.k*s.x*s.x/s.m), th=s.ang*Math.PI/180;   // ½kx²=½mv² → v=x·√(k/m)
      s.w.reset(); var b=s.w.add({x:0.5,y:0.2,m:s.m,r:0.2,vx:v*Math.cos(th),vy:v*Math.sin(th),color:GRN}); s.b=b; s.trail=[]; s.v0=v; s.landed=false; s.x0=0.5; },   // 발사 높이 = 착지 높이(바닥에 닿은 공의 중심 높이)
    tap:function(E){ this.launch(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H;
      if(!s.landed){ for(var i=0;i<60;i++){ w.step(1/3600,1); if(w.t>0.05 && b.y<=b.r+1e-9 && b.vy<=0){ s.landed=true; b.vx=0; b.vy=0; break; } } }   // 바닥에 닿는 순간 멈춘다
      var ox=W*0.10, oy=H*0.84, sc=Math.min((W*0.80)/12,(H*0.60)/5.5), v=PhysLab.view(ox,oy,sc); s.view=v;
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(0)); ctx.lineTo(v.X(12),v.Y(0)); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText('지면', v.X(12), v.Y(0)+15);
      // 용수철(왼쪽 아래)
      ctx.strokeStyle=DIM; ctx.lineWidth=2; var sx=v.X(0); for(var i2=0;i2<6;i2++){ ctx.beginPath(); ctx.moveTo(sx+i2*4,v.Y(0)-4); ctx.lineTo(sx+i2*4+2,v.Y(0)-12); ctx.stroke(); }
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v₀ = '+s.v0.toFixed(1)+' m/s, θ = '+s.ang+'°', sx, v.Y(0)-20);
      s.trail.push([b.x,b.y]); if(s.trail.length>400)s.trail.shift();
      ctx.strokeStyle='rgba(95,214,168,0.45)'; ctx.lineWidth=1.5; ctx.beginPath(); s.trail.forEach(function(p,i){ if(i===0)ctx.moveTo(v.X(p[0]),v.Y(p[1])); else ctx.lineTo(v.X(p[0]),v.Y(p[1])); }); ctx.stroke();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(v.X(b.x),v.Y(b.y),7,0,7); ctx.fill();
      var PEs=0.5*s.k*s.x*s.x, KEs=0.5*s.m*s.v0*s.v0, range=s.v0*s.v0*Math.sin(2*s.ang*Math.PI/180)/9.8, real=b.x-s.x0;
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('용수철 k = '+s.k+' N/m · 공 m = '+s.m+' kg · 압축량 x = '+s.x.toFixed(2)+' m · 탄성E ½kx² = '+PEs.toFixed(1)+' J = 운동E ½mv² = '+KEs.toFixed(1)+' J → v = x√(k/m) = '+s.v0.toFixed(1)+' m/s', W*0.06, H*0.10);
      ctx.fillText('사거리: 식 R = v²sin2θ/g = '+range.toFixed(2)+' m,  실제 날아간 거리 = '+real.toFixed(2)+' m (쏜 높이와 떨어지는 높이가 같을 때만 쓰는 식)', W*0.06, H*0.10+18);
      E.tapHint(W/2, H*0.93, '압축량·발사각을 바꿔 사거리를 보세요', true);
      E.big('탄성PE ½kx² = '+PEs.toFixed(1)+' J → 운동E → 사거리 '+range.toFixed(2)+' m', ''); }
  },

  // ─── 심화: 롤러코스터 (언덕을 넘을 수 있는가 = 에너지 보존) ───
  { id:'phys3_03_coaster', branchOf:'phys3_03', ord:1,
    enter:function(E){ this.s={H0:5,x:0.2,vx:0}; E.setOn([]);
      var self=this; E.controls('<div class="ctrl"><label>출발 높이 H₀ (m)</label><input type="range" id="hh" min="3" max="7" step="0.5" value="5"><output id="hho">5.0</output></div>');
      E.bind('#hh','input',function(e){ self.s.H0=+e.target.value; self.reset(); document.getElementById('hho').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); }); },
    reset:function(){ this.s.x=0.2; this.s.vx=0; },
    // 출발 비탈(0~2.5 m)에서 내려와 점점 높아지는 언덕 세 개(정상 2.5·4.0·5.5 m)가 이어지는 트랙
    track:function(x,H0){ var y; if(x<2.5){ y=0.5+(H0-0.5)*0.5*(1+Math.cos(Math.PI*x/2.5)); } else y=0.5;
      [[5.5,2],[9,3.5],[12.5,5]].forEach(function(h){ y+=h[1]*Math.exp(-Math.pow((x-h[0])/1.0,2)); }); return y; },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, g=9.8, self=this, H0=s.H0, d=1e-3;
      // 곡선 위의 운동 방정식 (1+y'²)ẍ + y'y''ẋ² = −g y' 을 한 칸씩 적분(마찰 없음)
      function acc(x,v){ var y0=self.track(x,H0), yp=self.track(x+d,H0), ym=self.track(x-d,H0), sl=(yp-ym)/(2*d), cv=(yp-2*y0+ym)/(d*d); return -(g*sl+sl*cv*v*v)/(1+sl*sl); }
      if(!E.frozen){ for(var i=0;i<4;i++){ var h=1/240, x=s.x, v=s.vx;
          var k1x=v,k1v=acc(x,v), k2x=v+0.5*h*k1v,k2v=acc(x+0.5*h*k1x,v+0.5*h*k1v), k3x=v+0.5*h*k2v,k3v=acc(x+0.5*h*k2x,v+0.5*h*k2v), k4x=v+h*k3v,k4v=acc(x+h*k3x,v+h*k3v);
          s.x+=h/6*(k1x+2*k2x+2*k3x+k4x); s.vx+=h/6*(k1v+2*k2v+2*k3v+k4v); }
        if(s.x>14.6) this.reset(); }
      var y=this.track(s.x,H0), sl=(this.track(s.x+d,H0)-this.track(s.x-d,H0))/(2*d), speed=Math.abs(s.vx)*Math.sqrt(1+sl*sl);
      var yStart=this.track(0.2,H0);
      var sc=Math.min(W*0.54/15,H*0.60/7.5), ox=W*0.08, oy=H*0.84, v=PhysLab.view(ox,oy,sc);
      // 트랙
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2.5; ctx.beginPath();
      for(var q=0;q<=150;q++){ var xu=q/150*15, X=v.X(xu), Y=v.Y(this.track(xu,H0)); if(q===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      // 출발 높이선
      ctx.strokeStyle='rgba(255,178,122,0.4)'; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(v.X(0),v.Y(yStart)); ctx.lineTo(v.X(15),v.Y(yStart)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('출발 높이 '+yStart.toFixed(1)+' m (에너지 한계선)', v.X(3.2), v.Y(yStart)-6);
      // 언덕 정상 높이(트랙에서 직접 읽는다): 한계선보다 높으면 넘지 못한다
      [5.5,9,12.5].forEach(function(c){ var top=0, tx=c; for(var xx=c-1.5;xx<=c+1.5;xx+=0.01){ var yy=self.track(xx,H0); if(yy>top){ top=yy; tx=xx; } }
        var blocked=top>yStart; ctx.fillStyle=blocked?'#f4a0c0':'#8fe3b5'; ctx.font='12px sans-serif'; ctx.textAlign='center';
        ctx.fillText(top.toFixed(1)+' m'+(blocked?' 넘지 못함':''), v.X(tx), v.Y(top)-8); });
      // 차
      var cx=v.X(s.x), cy=v.Y(y); ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(cx,cy-6,7,0,7); ctx.fill();
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('v = '+speed.toFixed(1)+' m/s', cx, cy+22);
      // 에너지 막대(질량 1 kg 기준)
      var PE=g*y, KE=0.5*speed*speed, tot=PE+KE;
      var bx=W*0.70, baseY=H*0.74, bh=H*0.4, mx=g*7*1.1;
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('1 kg당 에너지 (J)', bx+78, baseY-bh-12);
      [['위치E',PE,BLU],['운동E',KE,GRN],['합',tot,ORA]].forEach(function(it,i){ var x=bx+i*52, hh=Math.min(1,it[1]/mx)*bh;
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x,baseY-bh,38,bh); ctx.fillStyle=it[2]; ctx.globalAlpha=0.85; ctx.fillRect(x,baseY-hh,38,hh); ctx.globalAlpha=1;
        ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(it[1].toFixed(1),x+19,baseY-hh-5); ctx.fillStyle=it[2]; ctx.fillText(it[0],x+19,baseY+16); });
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('마찰 없음 · 높이 0 은 지면 · 한계선보다 높은 언덕은 올라가다 멈추고 도로 내려옵니다', W*0.06, H*0.94);
      E.tapHint(W/2, H*0.90, '출발 높이를 바꿔 보세요 — 더 높은 언덕은 못 넘음', true);
      E.big('높이 '+y.toFixed(1)+' m 에서 속력 v = '+speed.toFixed(1)+' m/s', ''); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
