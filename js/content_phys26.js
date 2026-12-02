/* 물리학 「정적 평형과 탄성」 — 멈춰 있는 물체에 작용하는 힘들의 균형. 다리·건물·뼈대가 안 무너지는 이유.
   평형 두 조건(ΣF=0, Στ=0)·무게중심·들보 반력·사다리·탄성(영률). 회전(앞)의 토크를 정지 구조에 적용.
   골든룰: 토크 균형·반력·필요 마찰·ΔL=FL/AY 모두 식에서 실시간 계산.
   동작=이 파일, 텍스트=content/phys26.json. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', RED='#ff7a6b';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<3) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }

  var scenes=[

  // ══════════ 1. 평형의 두 조건 — ΣF=0 그리고 Στ=0 ══════════
  { id:'phys26_01',
    enter:function(E){ var self=this; this.s={W1:3,d1:3,W2:2,d2:3};
      E.controls('<div class="ctrl"><label>오른쪽 추 무게 W₂ (N)</label><input type="range" id="ww" min="1" max="5" step="0.5" value="2"><output id="wwo">2.0</output>'
        +'<label style="margin-left:14px">오른쪽 거리 d₂ (m)</label><input type="range" id="dd" min="1" max="5" step="0.5" value="3"><output id="ddo">3.0</output></div>');
      E.bind('#ww','input',function(e){ self.s.W2=+e.target.value; document.getElementById('wwo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.bind('#dd','input',function(e){ self.s.d2=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value).toFixed(1); E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 시계 방향 토크를 +로. 오른쪽 W₂d₂ 가 크면 +, 왼쪽 W₁d₁ 이 크면 −.
      var t1=s.W1*s.d1, t2=s.W2*s.d2, net=t2-t1, N=s.W1+s.W2;   // N: ΣF=0 으로 정해지는 받침 반력
      var bal=Math.abs(net)<0.05, tilt=Math.max(-0.3,Math.min(0.3,net*0.04));
      var cx=W*0.42, cy=H*0.30, sc=Math.min(W*0.06,H*0.085);
      var c=Math.cos(tilt), sn=Math.sin(tilt);
      function P(d){ return [cx+d*sc*c, cy+d*sc*sn]; }
      // 받침대(삼각형 피벗)
      ctx.fillStyle=DIM; ctx.beginPath(); ctx.moveTo(cx,cy+6); ctx.lineTo(cx-14,cy+34); ctx.lineTo(cx+14,cy+34); ctx.fill();
      // 막대(무게는 무시)
      var lp=P(-s.d1-0.6), rp=P(5.4); ctx.strokeStyle=ORA; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(lp[0],lp[1]); ctx.lineTo(rp[0],rp[1]); ctx.stroke();
      // 추: 중력은 언제나 연직 아래
      var pl=P(-s.d1), pr=P(s.d2);
      ctx.fillStyle=BLU; ctx.fillRect(pl[0]-12, pl[1]+2, 24, s.W1*7); ctx.fillStyle='#fff'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('W₁='+s.W1+' N', pl[0], pl[1]+s.W1*7+16);
      ctx.fillStyle=PNK; ctx.fillRect(pr[0]-12, pr[1]+2, 24, s.W2*7); ctx.fillStyle='#fff'; ctx.fillText('W₂='+s.W2+' N', pr[0], pr[1]+s.W2*7+16);
      // 받침점이 떠받치는 힘 N (위쪽)
      var tipY=cy+36, tailY=tipY+N*7;
      arrow(E,cx,tailY,cx,tipY,GRN,3); ctx.fillStyle=GRN; ctx.textAlign='center'; ctx.fillText('N = '+N.toFixed(1)+' N (받침이 떠받침)', cx, tailY+16);
      // 읽기판
      var x0=W*0.06, y0=H*0.66, dy=H*0.065;
      ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle=bal?GRN:'#ff7a6b'; ctx.font='600 14px sans-serif';
      ctx.fillText(bal?'평형! 힘의 합도, 토크의 합도 0':'평형이 아님 — 토크의 합이 0이 아니어서 '+(net>0?'오른쪽':'왼쪽')+'으로 돕니다', x0, y0);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif';
      ctx.fillText('ΣF = N − W₁ − W₂ = 0  →  N = '+s.W1+' + '+s.W2.toFixed(1)+' = '+N.toFixed(1)+' N', x0, y0+dy);
      ctx.fillStyle=PNK; ctx.fillText('받침점 기준  Στ = W₂d₂ − W₁d₁ = '+t2.toFixed(1)+' − '+t1.toFixed(1)+' = '+net.toFixed(1)+' N·m', x0, y0+2*dy);
      ctx.fillStyle=BLU; ctx.fillText('왼쪽 추 자리 기준  Στ = W₂(d₁+d₂) − N·d₁ = '+(s.W2*(s.d1+s.d2)).toFixed(1)+' − '+(N*s.d1).toFixed(1)+' = '+(s.W2*(s.d1+s.d2)-N*s.d1).toFixed(1)+' N·m', x0, y0+3*dy);
      E.tapHint(W/2, H*0.95, '두 기준점에서 계산한 Στ 가 늘 같은 값인지 확인하며 W₂·d₂ 를 바꿔 보세요', true);
      E.big('정적 평형 — ΣF=0 그리고 Στ=0', '힘의 합도, 돌림힘의 합도 0이어야 멈춰 있습니다.'); }
  },

  // ══════════ 2. 무게중심 — 기울이면 언제 넘어질까 ══════════
  { id:'phys26_02',
    enter:function(E){ var self=this; this.s={lean:10,bw:1.0,bh:2.0};
      E.controls('<div class="ctrl"><label>기울기 각 (도)</label><input type="range" id="aa" min="0" max="45" step="1" value="10"><output id="aao">10</output>'
        +'<label style="margin-left:14px">밑변 폭 (m)</label><input type="range" id="bw" min="0.5" max="2" step="0.1" value="1.0"><output id="bwo">1.0</output>'
        +'<label style="margin-left:14px">높이 (m)</label><input type="range" id="bh" min="0.5" max="3" step="0.1" value="2.0"><output id="bho">2.0</output></div>');
      E.bind('#aa','input',function(e){ self.s.lean=+e.target.value; document.getElementById('aao').textContent=e.target.value; E.blip(300+self.s.lean*4,0.06); });
      E.bind('#bw','input',function(e){ self.s.bw=+e.target.value; document.getElementById('bwo').textContent=(+e.target.value).toFixed(1); E.blip(320,0.06); });
      E.bind('#bh','input',function(e){ self.s.bh=+e.target.value; document.getElementById('bho').textContent=(+e.target.value).toFixed(1); E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 실제 크기(m)로 계산: 폭 bw, 높이 bh 인 균일한 직육면체를 오른쪽 아래 모서리를 축으로 th 만큼 기울인다.
      var th=s.lean*Math.PI/180, pm=Math.min(W*0.12,H*0.17);     // 1 m 의 화면 길이
      var bw=s.bw*pm, bh=s.bh*pm, floorY=H*0.72, pivotX=W*0.46, pivotY=floorY;
      // 기울이기 전 받침면(밑변)을 얇은 선으로 표시
      ctx.strokeStyle='rgba(95,214,168,0.45)'; ctx.setLineDash([4,3]); ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(pivotX-bw,floorY); ctx.lineTo(pivotX,floorY); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(pivotX,pivotY); ctx.rotate(th);
      ctx.fillStyle='rgba(122,184,255,0.25)'; ctx.fillRect(-bw,-bh,bw,bh); ctx.strokeStyle=BLU; ctx.lineWidth=2; ctx.strokeRect(-bw,-bh,bw,bh);
      var cgx=-bw/2, cgy=-bh/2; ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(cgx,cgy,6,0,7); ctx.fill();
      ctx.restore();
      // 무게중심의 지금 위치: 모서리(축)에서 가로로 얼마나 떨어졌나(왼쪽이 −)
      var offX=(-s.bw/2)*Math.cos(th)-(-s.bh/2)*Math.sin(th);     // m
      var CGx=pivotX+offX*pm, CGy=pivotY+((-s.bw/2)*Math.sin(th)+(-s.bh/2)*Math.cos(th))*pm;
      ctx.strokeStyle=ORA; ctx.setLineDash([4,3]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(CGx,CGy); ctx.lineTo(CGx,floorY+14); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('무게중심', CGx, CGy-12);
      // 바닥과 실제로 닿은 곳(받침): 오른쪽 아래 모서리
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(W*0.08,floorY); ctx.lineTo(W*0.80,floorY); ctx.stroke();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(pivotX,floorY,5,0,7); ctx.fill();
      ctx.font='12px sans-serif'; ctx.fillStyle=GRN; ctx.textAlign='left'; ctx.fillText('닿은 모서리', pivotX+8, floorY+18);
      var stable = offX<=0, thc=Math.atan(s.bw/s.bh)*180/Math.PI;
      // 읽기판
      var x0=W*0.06, y0=H*0.84, dy=H*0.06;
      ctx.textAlign='left'; ctx.font='600 14px sans-serif'; ctx.fillStyle=stable?GRN:'#ff7a6b';
      ctx.fillText(stable?'손을 떼면 → 되돌아옵니다 (무게중심의 연직선이 닿은 모서리보다 안쪽, '+(-offX).toFixed(2)+' m)':'손을 떼면 → 넘어집니다 (연직선이 닿은 모서리를 '+offX.toFixed(2)+' m 넘었음)', x0, y0);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif';
      ctx.fillText('임계각 θc = atan(폭/높이) = atan('+s.bw.toFixed(1)+'/'+s.bh.toFixed(1)+') = '+thc.toFixed(1)+'°   (지금 기울기 '+s.lean+'°)', x0, y0+dy);
      E.tapHint(W/2, H*0.96, '손으로 기울여 붙잡았다가 놓는다고 생각하세요 — 폭을 넓히거나 높이를 낮추면 임계각이 커집니다', true);
      E.big('무게중심 — 연직선이 받침면 안이면 안 넘어진다', '안정성은 무게중심과 받침면이 정합니다.'); }
  },

  // ══════════ 3. 들보의 받침 반력 — 어느 기둥이 더 받치나 ══════════
  { id:'phys26_03',
    enter:function(E){ var self=this; this.s={x:2.0,Wl:300,L:4.0};
      E.controls('<div class="ctrl"><label>하중 위치 x (m, 왼쪽 기둥부터)</label><input type="range" id="xx" min="0.4" max="3.6" step="0.2" value="2.0"><output id="xxo">2.0</output>'
        +'<label style="margin-left:14px">하중 W (N)</label><input type="range" id="ww" min="100" max="500" step="50" value="300"><output id="wwo">300</output></div>');
      E.bind('#xx','input',function(e){ self.s.x=+e.target.value; document.getElementById('xxo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.06); });
      E.bind('#ww','input',function(e){ self.s.Wl=+e.target.value; document.getElementById('wwo').textContent=e.target.value; E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var R2=s.Wl*s.x/s.L, R1=s.Wl-R2;   // Στ(왼쪽 기둥 기준): R₂·L = W·x → R₂ = W·x/L.  ΣF=0 → R₁ = W − R₂  (들보 자체의 무게는 무시)
      var bx0=W*0.16, bx1=W*0.80, by=H*0.40, Lpx=bx1-bx0, ps=0.11;   // ps: 힘 1 N 의 화살표 길이(px)
      // 들보
      ctx.strokeStyle=ORA; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(bx0,by); ctx.lineTo(bx1,by); ctx.stroke();
      // 받침(양끝 삼각형)
      [bx0,bx1].forEach(function(x){ ctx.fillStyle=DIM; ctx.beginPath(); ctx.moveTo(x,by+5); ctx.lineTo(x-12,by+30); ctx.lineTo(x+12,by+30); ctx.fill(); });
      // 하중
      var lx=bx0+s.x/s.L*Lpx; arrow(E,lx,by-6-s.Wl*ps,lx,by-6,RED,3); ctx.fillStyle=RED; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('하중 W='+s.Wl+' N', lx, by-12-s.Wl*ps);
      // 반력 화살표(받침이 위로 떠받침): 받침 아래에서 위를 향함
      arrow(E,bx0,by+30+R1*ps,bx0,by+30,GRN,3); ctx.fillStyle=GRN; ctx.fillText('R₁='+R1.toFixed(0)+' N', bx0, by+44+R1*ps);
      arrow(E,bx1,by+30+R2*ps,bx1,by+30,GRN,3); ctx.fillText('R₂='+R2.toFixed(0)+' N', bx1, by+44+R2*ps);
      // 거리 표시: x 와 L
      ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=1; ctx.setLineDash([3,3]);
      ctx.beginPath(); ctx.moveTo(bx0,by+22); ctx.lineTo(lx,by+22); ctx.stroke(); ctx.beginPath(); ctx.moveTo(lx,by-4); ctx.lineTo(lx,by+22); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('x = '+s.x.toFixed(1)+' m', (bx0+lx)/2+16, by+18);
      ctx.fillText('기둥 간격 L = '+s.L.toFixed(1)+' m', (bx0+bx1)/2, by+54);
      // 읽기판
      var x0=W*0.06, y0=H*0.74, dy=H*0.065;
      ctx.textAlign='left'; ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif';
      ctx.fillText('Στ=0 (왼쪽 기둥 기준):  R₂·L = W·x  →  R₂ = '+s.Wl+' × '+s.x.toFixed(1)+' / '+s.L.toFixed(1)+' = '+R2.toFixed(0)+' N', x0, y0);
      ctx.fillText('ΣF=0:  R₁ + R₂ = W  →  R₁ = '+s.Wl+' − '+R2.toFixed(0)+' = '+R1.toFixed(0)+' N', x0, y0+dy);
      ctx.fillStyle=DIM; ctx.fillText('들보 자체의 무게는 무시합니다. 하중에 가까운 기둥이 더 많이 받칩니다.', x0, y0+2*dy);
      E.tapHint(W/2, H*0.95, '하중을 한쪽으로 옮기면 그쪽 기둥의 반력이 커집니다', true);
      E.big('들보 반력 — R₁+R₂=W, R₂=W·x/L', '두 평형 조건이 각 기둥의 부담을 정합니다.'); }
  },

  // ══════════ 4. 사다리 — 미끄러지지 않으려면 ══════════
  { id:'phys26_04',
    enter:function(E){ var self=this; this.s={ang:60,mu:0.4,slip:0};
      E.controls('<div class="ctrl"><label>사다리 각도 (도)</label><input type="range" id="aa" min="30" max="80" step="2" value="60"><output id="aao">60</output>'
        +'<label style="margin-left:14px">바닥 마찰계수 μ</label><input type="range" id="mm" min="0.1" max="0.8" step="0.05" value="0.4"><output id="mmo">0.40</output></div>');
      E.bind('#aa','input',function(e){ self.s.ang=+e.target.value; self.s.slip=0; document.getElementById('aao').textContent=e.target.value; E.blip(300+self.s.ang*4,0.06); });
      E.bind('#mm','input',function(e){ self.s.mu=+e.target.value; self.s.slip=0; document.getElementById('mmo').textContent=(+e.target.value).toFixed(2); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var th=s.ang*Math.PI/180, mg=1;
      // 평형: 바닥 수직항력 Nf=mg, 벽 수직항력 Nw(벽은 매끈), 필요 마찰 f=Nw=mg/(2 tanθ). 힘은 mg 의 몇 배로 잰다.
      var fReq=mg/(2*Math.tan(th)), fMax=s.mu*mg, safe=fReq<=fMax, thMin=Math.atan(1/(2*s.mu))*180/Math.PI;
      if(!safe&&!E.frozen){ s.slip++; if(s.slip>150) s.slip=0; } else if(safe){ s.slip=0; }
      var floorY=H*0.70, Llen=Math.min(W*0.34,H*0.44), wallX=W*0.30+Llen*Math.cos(th);
      // 미끄러지는 중이면 같은 길이의 사다리가 점점 눕는다(방향만 보이는 그림)
      var thA=safe?th:Math.max(0.2,th-s.slip*0.006*Math.max(0.5,fReq/fMax));
      var footX=wallX-Llen*Math.cos(thA), topX=wallX, topY=floorY-Llen*Math.sin(thA);
      // 벽·바닥
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(W*0.10,floorY); ctx.lineTo(W*0.80,floorY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wallX,floorY); ctx.lineTo(wallX,floorY-Llen*0.95-20); ctx.stroke();
      // 사다리
      ctx.strokeStyle=safe?ORA:RED; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(footX,floorY); ctx.lineTo(topX,topY); ctx.stroke();
      var U=60;   // 힘 mg 하나의 화살표 길이(px): 모든 화살표가 같은 눈금
      var mx=(footX+topX)/2, my=(floorY+topY)/2; arrow(E,mx,my,mx,my+U,ORA,2.5); ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('무게 mg', mx+8, my-10);
      arrow(E,topX,topY,topX-fReq*U,topY,BLU,2); ctx.fillStyle=BLU; ctx.textAlign='right'; ctx.fillText('벽이 미는 힘 Nw', topX-fReq*U-4, topY-6);
      arrow(E,footX,floorY,footX,floorY-U,GRN,2); ctx.fillStyle=GRN; ctx.textAlign='right'; ctx.fillText('바닥이 떠받침 Nf=mg', footX-8, floorY-U*0.5);
      var fAct=Math.min(fReq,fMax);
      arrow(E,footX,floorY+10,footX+fAct*U,floorY+10,safe?GRN:RED,2.5); ctx.fillStyle=safe?GRN:RED; ctx.textAlign='left'; ctx.fillText('마찰 f'+(safe?'':' (한계)'), footX+fAct*U+6, floorY+14);
      // 판정과 읽기판
      var x0=W*0.06, y0=H*0.82, dy=H*0.06;
      ctx.textAlign='left'; ctx.fillStyle=safe?GRN:RED; ctx.font='600 14px sans-serif';
      ctx.fillText(safe?'안 미끄러짐 (필요한 마찰 ≤ 낼 수 있는 최대 마찰)':'미끄러진다! (필요한 마찰 > 낼 수 있는 최대 마찰 μ·mg)', x0, y0);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif';
      ctx.fillText('필요한 마찰 f = mg/(2tanθ) = '+fReq.toFixed(2)+' mg   ·   최대 마찰 μ·mg = '+fMax.toFixed(2)+' mg', x0, y0+dy);
      ctx.fillStyle=DIM; ctx.fillText('μ = '+s.mu.toFixed(2)+' 이면 θ ≥ atan(1/2μ) = '+thMin.toFixed(1)+'° 라야 안전   (벽은 매끈, 사다리는 균일, 힘은 mg 의 배수로 표시)', x0, y0+2*dy);
      E.tapHint(W/2, H*0.96, '사다리를 눕힐수록(각↓) 필요 마찰이 커져 미끄러집니다', true);
      E.big('사다리 정역학 — 필요 마찰 f = mg/(2 tanθ)', '세 힘의 균형이 미끄럼을 결정합니다.'); }
  },

  // ══════════ 5. 탄성 — 늘어남과 영률 (ΔL = FL/AY) ══════════
  { id:'phys26_05',
    enter:function(E){ var self=this; this.s={F:3,sigMax:0,broken:false};
      E.controls('<div class="ctrl"><label>잡아당기는 힘 F (kN)</label><input type="range" id="ff" min="0" max="45" step="1" value="3"><output id="ffo">3</output></div>');
      E.bind('#ff','input',function(e){ self.s.F=+e.target.value; document.getElementById('ffo').textContent=e.target.value; E.blip(300+self.s.F*8,0.06); });
      E.setOn([]); },
    tap:function(E){ this.s.sigMax=0; this.s.broken=false; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 강철 막대: 길이 L₀=2 m, 단면적 A=100 mm², 영률 Y=200 GPa. 탄성한계 250 MPa, 인장강도 400 MPa, 한계 너머의 기울기 Y/4.
      var Y=200000, A=100, L0=2000, sigY=250, sigU=400, Eh=50000;   // MPa, mm², mm, MPa, MPa, MPa
      function epsLoad(g){ return g<=sigY ? g/Y : sigY/Y+(g-sigY)/Eh; }
      var sig=s.F*1000/A;                                           // σ = F/A (MPa)
      if(!s.broken){ if(sig>s.sigMax) s.sigMax=sig; if(sig>=sigU) s.broken=true; }
      var epsP=epsLoad(s.sigMax)-s.sigMax/Y;                         // 한 번 넘은 뒤 힘을 빼도 남는 변형(영구 변형)
      var showSig=s.broken?sigU:sig;
      var eps=(showSig<s.sigMax)?(epsP+showSig/Y):epsLoad(showSig);
      var dL=eps*L0;                                                // mm
      var plastic=s.sigMax>sigY;
      var cx=W*0.20, topY=H*0.14, L0px=H*0.34, mag=100, dLpx=eps*mag*L0px;
      // 천장
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-40,topY); ctx.lineTo(cx+40,topY); ctx.stroke();
      var col=(plastic||s.broken)?RED:ORA;
      if(!s.broken){
        ctx.strokeStyle=col; ctx.lineWidth=10; ctx.beginPath(); ctx.moveTo(cx,topY); ctx.lineTo(cx,topY+L0px+dLpx); ctx.stroke();
        var yb=topY+L0px+dLpx;
        arrow(E,cx,yb,cx,yb+14+s.F*0.9,RED,Math.max(2,s.F/8)); ctx.fillStyle=RED; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('F='+s.F+' kN', cx, yb+34+s.F*0.9);
      } else {
        ctx.strokeStyle=RED; ctx.lineWidth=10; ctx.beginPath(); ctx.moveTo(cx,topY); ctx.lineTo(cx,topY+L0px*0.55); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx,topY+L0px*0.85+30); ctx.lineTo(cx,topY+L0px*1.3+30); ctx.stroke();
        ctx.fillStyle=RED; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('파단!', cx+16, topY+L0px*0.7);
      }
      // 원래 길이 기준선
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(cx+14,topY+L0px); ctx.lineTo(cx+64,topY+L0px); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('원래 길이 L₀ = 2 m', cx+68, topY+L0px+4);
      ctx.fillText('늘어남은 100배 확대해 그렸습니다', cx-40, topY-8);
      // 응력-변형 곡선(눈금 있음): 가로 ε(%), 세로 σ(MPa)
      var gx0=W*0.52, gx1=W*0.93, gy0=H*0.62, gh=H*0.40, EM=0.006, SM=450;
      function GX(e){ return gx0+e/EM*(gx1-gx0); } function GY(g){ return gy0-g/SM*gh; }
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh-6); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='center';
      [0,0.2,0.4,0.6].forEach(function(p){ ctx.fillText(p.toFixed(1), GX(p/100), gy0+14); });
      ctx.textAlign='right'; [0,100,200,300,400].forEach(function(g){ ctx.fillText(g, gx0-4, GY(g)+4); ctx.strokeStyle='rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(gx0,GY(g)); ctx.lineTo(gx1,GY(g)); ctx.stroke(); });
      ctx.textAlign='left'; ctx.fillText('응력 σ (MPa)', gx0+4, gy0-gh-8); ctx.textAlign='right'; ctx.fillText('변형 ε (%)', gx1, gy0+28);
      // 늘리는 길(탄성: 초록, 한계 너머: 빨강)
      ctx.lineWidth=2.4; var prev=null;
      for(var g=0; g<=sigU; g+=5){ var px=GX(epsLoad(g)), py=GY(g); if(prev){ ctx.strokeStyle=g<=sigY?GRN:RED; ctx.beginPath(); ctx.moveTo(prev[0],prev[1]); ctx.lineTo(px,py); ctx.stroke(); } prev=[px,py]; }
      ctx.fillStyle=RED; ctx.font='bold 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('×', GX(epsLoad(sigU)), GY(sigU)+4);
      ctx.font='11px sans-serif'; ctx.fillStyle=GRN; ctx.textAlign='left'; ctx.fillText('탄성 (기울기 = Y)', GX(0.0004), GY(120));
      ctx.fillStyle=RED; ctx.fillText('탄성한계 250 MPa 너머', GX(epsLoad(sigY))+8, GY(sigY)+16);
      // 힘을 뺄 때 돌아오는 길(영구 변형이 있으면 기울기 Y 로 평행 이동)
      if(plastic){ ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(GX(epsLoad(s.sigMax)),GY(s.sigMax)); ctx.lineTo(GX(epsP),GY(0)); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(GX(eps),GY(showSig),5,0,7); ctx.fill();
      // 읽기판
      var x0=W*0.52, y0=H*0.76, dy=H*0.055;
      ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle='#dfeefb';
      ctx.fillText('σ = F/A = '+s.F+' kN / 100 mm² = '+sig.toFixed(0)+' MPa', x0, y0);
      ctx.fillText('ε = ΔL/L₀ = '+dL.toFixed(2)+' mm / 2000 mm = '+(eps*100).toFixed(3)+' %', x0, y0+dy);
      var el=(!plastic&&!s.broken);
      ctx.fillStyle=GRN; ctx.fillText(el&&sig>0?'σ/ε = '+(sig/eps/1000).toFixed(0)+' GPa = 영률 Y   ·   ΔL = F·L₀/(A·Y) = '+(s.F*1000*L0/(A*Y)).toFixed(2)+' mm':'(탄성 영역을 벗어나면 σ/ε 는 Y 가 아닙니다)', x0, y0+2*dy);
      ctx.fillStyle=(el)?GRN:RED; ctx.font='600 13px sans-serif';
      var st=s.broken?'파단! 화면을 누르면 새 막대로 바꿉니다':(sig>sigY?'탄성한계를 넘음 — 같은 힘 증가에 훨씬 크게 늘어납니다':(plastic?'힘을 빼도 '+(epsP*L0).toFixed(1)+' mm 는 남습니다 (영구 변형)':'탄성 영역: 힘을 빼면 원래 길이로 돌아옵니다'));
      ctx.fillText(st, x0, y0+3*dy);
      E.tapHint(W/2, H*0.95, '힘을 25 kN 넘게 키웠다가 줄여 보세요 — 화면을 누르면 새 막대로 바뀝니다', true);
      E.big('탄성 — ΔL = F·L₀/(A·Y), 응력 σ = Y·변형 ε', '재료가 늘어나고 버티고 끊어집니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
