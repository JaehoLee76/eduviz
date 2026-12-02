/* 물리학 「일반상대성과 우주론」 — 중력은 휘어진 시공간. 블랙홀·중력파·빅뱅으로 우주 전체를 본다(대미).
   등가원리·휘어진 시공간·블랙홀·중력파·우주 팽창(허블). 특수상대성(앞)의 시공간을 중력·우주로 확장.
   골든룰: 탈출속도 √(2GM/r)·사건지평선 r_s=2GM/c²·허블 v=H₀d 모두 식에서 실시간 계산.
   동작=이 파일, 텍스트=content/phys28.json. 휘어진 시공간은 phys21에서 옮김. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<3) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-8*Math.cos(a-0.45),y2-8*Math.sin(a-0.45)); ctx.lineTo(x2-8*Math.cos(a+0.45),y2-8*Math.sin(a+0.45)); ctx.fill(); }
  // 3D 투영(x,y=공전평면, z=시간축). yaw:x-z평면 회전, pitch:y축 기울이기.
  // yaw=0,pitch=0 → x-y 평면이 그대로 정면(원운동=완벽한 원, "시간축에서 보기").
  // yaw=PI/2,pitch=0 → z(시간)가 가로축, y가 세로축("측면=파형").
  function proj3(p, yaw, pitch, cx, cy, scale){
    var x=p[0], y=p[1], z=p[2];
    var cyw=Math.cos(yaw), syw=Math.sin(yaw);
    var x1 = x*cyw - z*syw, z1 = x*syw + z*cyw;
    var cp=Math.cos(pitch), sp=Math.sin(pitch);
    var y2 = y*cp - z1*sp;
    return [cx + x1*scale, cy - y2*scale];
  }

  var scenes=[

  // ══════════ 1. 등가원리 — 중력과 가속은 구별할 수 없다 ══════════
  { id:'phys28_01',
    enter:function(E){ var self=this; this.s={a:9.8,t:0};
      E.controls('<div class="ctrl"><label>로켓 가속도 a (m/s²)</label><input type="range" id="aa" min="0" max="20" step="0.2" value="9.8"><output id="aao">9.8</output></div>');
      E.bind('#aa','input',function(e){ self.s.a=+e.target.value; document.getElementById('aao').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.a*15,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, g=9.8; if(!E.frozen)s.t+=1/60;
      var same=Math.abs(s.a-g)<0.3, hRoom=3;   // 방 높이 3 m
      // 왼쪽: 우주의 가속 로켓 / 오른쪽: 지구 위 정지 방
      function room(cx,label,acc,isRocket){ var rw=W*0.16, rh=H*0.34, ry=H*0.24;
        ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2; ctx.strokeRect(cx-rw/2,ry,rw,rh);
        // 떨어지는 공: 높이 hRoom 에서 놓으면 t=√(2h/a) 뒤 바닥. 화면 한 주기를 그 시간에 맞춰 바닥에서 멈춘다
        var tf=acc>0.05?Math.sqrt(2*hRoom/acc):99, ph=Math.min(1,((s.t%2.4))/Math.min(tf,2.2)), by=ry+14+Math.min(1,ph*ph)*(rh-14-22);
        ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(cx,by,7,0,7); ctx.fill();
        // 사람(바닥에 서서 무게 느낌)
        ctx.fillStyle=GRN; ctx.fillRect(cx-rw/2+8,ry+rh-26,10,22);
        // 옆으로 쏜 빛: 가속하는 방에서는 바닥이 올라오며 빛이 아래로 휜 곡선으로 보임(등가원리 → 중력장 안에서도 같음). 휘어짐 정도 ∝ 가속도(크게 과장해 그림)
        var drop=acc*1.8; ctx.strokeStyle='#ffe06a'; ctx.lineWidth=1.6; ctx.setLineDash([4,3]); ctx.beginPath();
        for(var k=0;k<=24;k++){ var u=k/24, lx=cx-rw/2+u*rw, ly=ry+rh*0.30+drop*u*u; if(k===0)ctx.moveTo(lx,ly); else ctx.lineTo(lx,ly); } ctx.stroke(); ctx.setLineDash([]);
        // 가속/중력 화살표
        arrow(E,cx+rw/2+12,ry+rh*0.5,cx+rw/2+12,ry+rh*0.5+acc*2.5,PNK,2);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(label, cx, ry-10);
        ctx.fillStyle=PNK; ctx.font='13px sans-serif'; ctx.fillText((isRocket?'가속 a=':'중력 g=')+acc.toFixed(1), cx+rw/2+30, ry+rh*0.5);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('공이 바닥까지 '+(acc>0.05?tf.toFixed(2)+' 초':'안 떨어짐'), cx, ry+rh+16);
        if(isRocket){ for(var f=0;f<3;f++){ ctx.fillStyle='rgba(255,140,90,0.6)'; ctx.beginPath(); ctx.moveTo(cx-10+f*10,ry+rh+24); ctx.lineTo(cx-6+f*10,ry+rh+40); ctx.lineTo(cx-2+f*10,ry+rh+24); ctx.fill(); } }
      }
      room(W*0.28,'우주의 로켓 (가속 a)',s.a,true);
      room(W*0.66,'지구 위 방 (중력 g)',g,false);
      ctx.fillStyle=same?GRN:'#dfeefb'; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillText(same?'★ a = g → 안에서는 둘을 전혀 구별할 수 없다 (등가원리)':'가속 a='+s.a.toFixed(1)+' vs 중력 g=9.8 — a를 g에 맞춰 보세요', W/2, H*0.76);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('노란 점선 = 옆으로 쏜 빛. 방이 올라오니 아래로 휜 곡선 — 휘어짐은 실제로는 극히 작아 크게 과장해 그렸습니다', W/2, H*0.83);
      E.tapHint(W/2, H*0.93, '로켓 가속을 9.8로 맞추면 지구 중력과 똑같아집니다', true);
      E.big('등가원리 — 중력 = 가속 (구별 불가)', '창문 없는 방에선 중력과 가속을 못 가립니다.'); }
  },

  // ══════════ 2. 휘어진 시공간 — 중력의 정체 ══════════
  { id:'phys28_02',
    enter:function(E){ var self=this; this.s={u:0.15};
      E.controls('<div class="ctrl"><label>중력의 세기 u = 2GM/(rc²)</label><input type="range" id="mm" min="0" max="0.3" step="0.01" value="0.15"><output id="mmo">0.15</output></div>');
      E.bind('#mm','input',function(e){ self.s.u=+e.target.value; document.getElementById('mmo').textContent=(+e.target.value).toFixed(2); E.blip(300+self.s.u*300,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, fr=E.frame;
      // u = 2GM/(rc²): 질량 M 이 거리 r 에서 만드는 중력의 세기(무차원). 시계는 √(1−u) 배로 느려지고, 스쳐 지나는 빛은 약한 장 근사로 총 2u 라디안 꺾인다
      var u=s.u, warp=u/0.3*2.5;
      var cx=W*0.40, cy=H*0.44, gw=Math.min(W*0.30,H*0.42);
      function dip(dx,dy){ var rr=(dx*dx+dy*dy)/(gw*gw*0.08); return warp*(gw*0.6)/(1+rr); }
      function P(a,b){ var bx=a*gw,by=b*gw*0.5,d=dip(bx,by),r=Math.hypot(bx,by)||1,pull=d*0.34; return [cx+bx-(bx/r)*pull, cy+by+d]; }
      var N=13, iy, ix;
      for(iy=0;iy<=N;iy++){ var v=iy/N*2-1; ctx.strokeStyle='rgba(95,214,168,'+(0.09+0.15*(1-Math.abs(v))).toFixed(3)+')'; ctx.lineWidth=1; ctx.beginPath(); for(ix=0;ix<=N;ix++){ var p=P(ix/N*2-1,v); if(ix===0)ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1]); } ctx.stroke(); }
      for(ix=0;ix<=N;ix++){ var uu=ix/N*2-1; ctx.strokeStyle='rgba(122,184,255,'+(0.07+0.12*(1-Math.abs(uu))).toFixed(3)+')'; ctx.lineWidth=1; ctx.beginPath(); for(iy=0;iy<=N;iy++){ var p2=P(uu,iy/N*2-1); if(iy===0)ctx.moveTo(p2[0],p2[1]); else ctx.lineTo(p2[0],p2[1]); } ctx.stroke(); }
      var my=cy+dip(0,0); var grd=ctx.createRadialGradient(cx,my,2,cx,my,18+warp*12); grd.addColorStop(0,'rgba(255,244,210,0.95)'); grd.addColorStop(1,'rgba(255,178,90,0)'); ctx.fillStyle=grd; ctx.beginPath(); ctx.arc(cx,my,18+warp*12,0,7); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(cx,my,3+warp*4,0,7); ctx.fill();
      // 별빛: 질량 쪽(아래)으로 휘며 지나간다. 꺾임각의 변화율 = u·(1+x/√(x²+b²)) 이라 지나간 뒤 총 2u 라디안. 화면 b = 빛이 지나는 거리
      var b=gw*0.42, beamY=cy-b, bx0=cx-gw*1.3, nB=80, xspan=gw*2.6, yy=beamY, slopeEnd=0; ctx.strokeStyle='#ffe06a'; ctx.lineWidth=2; ctx.beginPath();
      for(var k=0;k<=nB;k++){ var X=bx0+k/nB*xspan, rel=X-cx, slope=u*(1+rel/Math.sqrt(rel*rel+b*b)); if(k===0){ ctx.moveTo(X,yy); } else { yy+=slope*(xspan/nB); ctx.lineTo(X,yy); } slopeEnd=slope; } ctx.stroke();
      ctx.fillStyle='#ffe06a'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('별빛(질량 쪽으로 휨)', bx0, beamY-8);
      function clock(px,py,rate,lab){ ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(px,py,12,0,7); ctx.stroke(); var a=-Math.PI/2 + (fr*0.04*rate)%(2*Math.PI); ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px+9*Math.cos(a),py+9*Math.sin(a)); ctx.stroke(); ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(lab,px,py+26); }
      var rateNear=Math.sqrt(1-u);
      clock(cx+gw*0.35, cy+gw*0.34, rateNear, '질량 근처(느림)');
      clock(W*0.88, H*0.30, 1, '먼 곳(빠름)');
      var alpha=2*u, arcsec=alpha*180/Math.PI*3600;
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('시계 속도 √(1−u) = '+rateNear.toFixed(3)+' (먼 곳 시계 1)  ·  빛이 휘는 각 2u = '+alpha.toFixed(2)+' rad = '+(alpha*180/Math.PI).toFixed(1)+'°', W/2, H*0.80);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('태양 가장자리를 스치는 별빛은 u = 4.24×10⁻⁶ 이라 1.75″(2u) 휩니다 — 눈에 보이도록 u를 훨씬 크게 잡은 장면', W/2, H*0.86);
      E.tapHint(W/2, H*0.93, 'u를 키우면 시공간이 더 휘고 빛도 더 꺾이며 질량 근처 시계가 느려집니다(중력렌즈)', true);
      E.big('일반상대성 — 중력은 휘어진 시공간이다', '질량이 시공간을 휘게 하고, 만물은 그 길을 따릅니다.'); }
  },

  // ══════════ 3. 블랙홀 — 빛조차 못 나오는 곳 ══════════
  { id:'phys28_03', hudOff:true,
    enter:function(E){ var self=this; this.s={M:3,R:30};
      E.controls('<div class="ctrl"><label>질량 M (태양 질량)</label><input type="range" id="mm" min="1" max="12" step="0.5" value="3"><output id="mmo">3.0</output>'
        +'<label style="margin-left:14px">반지름 R (km) — 압축</label><input type="range" id="rr" min="3" max="60" step="1" value="30"><output id="rro">30</output></div>');
      E.bind('#mm','input',function(e){ self.s.M=+e.target.value; document.getElementById('mmo').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.M*40,0.06); });
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=e.target.value; E.blip(520-self.s.R*4,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, c=299792.458;   // km/s
      // 탈출속도 v=√(2GM/R) = c·√(r_s/R), 슈바르츠실트 반지름 r_s = 2GM/c² = 2.953 km × (M/태양질량)
      var rs=2.953*s.M, vesc=c*Math.sqrt(rs/s.R), isBH=s.R<=rs;
      var cx=W*0.30, cy=H*0.44, px=1.7;   // 화면 1 km = 1.7 픽셀
      var bodyR=s.R*px, hr=rs*px;
      if(isBH){ ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(cx,cy,hr,0,7); ctx.fill(); ctx.strokeStyle=ORA; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(cx,cy,hr,0,7); ctx.stroke();
        // 강착원반
        ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(cx,cy,hr+24,(hr+24)*0.3,0,0,7); ctx.stroke();
        ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('사건지평선 r_s = '+rs.toFixed(1)+' km', cx, cy+hr+44);
        ctx.fillStyle=DIM; ctx.fillText('(별은 이미 이 안쪽으로 들어가 R = '+s.R+' km)', cx, cy+hr+60);
      } else { var g=ctx.createRadialGradient(cx,cy,4,cx,cy,bodyR); g.addColorStop(0,'#ffe6a0'); g.addColorStop(1,'rgba(255,150,60,0.3)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,bodyR,0,7); ctx.fill();
        ctx.strokeStyle='rgba(255,178,122,0.5)'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(cx,cy,hr,0,7); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('천체 (점선 = 이 질량의 사건지평선 r_s)', cx, cy+bodyR+18); }
      // 탈출 시도하는 빛/물체
      var canEscape=!isBH, edge=isBH?hr:bodyR;
      for(var a=0;a<6;a++){ var th=a/6*6.2832, len=canEscape?60:26; arrow(E,cx+Math.cos(th)*edge,cy+Math.sin(th)*edge,cx+Math.cos(th)*(edge+len),cy+Math.sin(th)*(edge+len),canEscape?GRN:'#ff6a6a',2); }
      // 수치
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('탈출속도 v_esc = √(2GM/R) = '+vesc.toFixed(0)+' km/s ('+(vesc/c*100).toFixed(0)+' % c)', W*0.56, H*0.34);
      ctx.fillStyle=isBH?'#ff6a6a':GRN; ctx.fillText('빛의 속력 c = '+c.toFixed(0)+' km/s', W*0.56, H*0.42);
      ctx.font='600 15px sans-serif'; ctx.fillText(isBH?'R ≤ r_s → v_esc ≥ c → 빛도 못 나옴 = 블랙홀!':'R > r_s → v_esc < c → 빛은 탈출 가능', W*0.56, H*0.51);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('사건지평선 r_s = 2GM/c² = '+rs.toFixed(2)+' km (이 안은 우주와 단절)', W*0.56, H*0.59);
      ctx.fillText('태양(반지름 약 70만 km)을 r_s = 3 km 로 줄여야 블랙홀 — 반지름의 약 24만 분의 1', W*0.56, H*0.66);
      E.tapHint(W/2, H*0.92, '반지름 R을 r_s 아래로 압축하면 탈출속도가 c를 넘어 블랙홀이 됩니다', true);
      E.big(isBH?'블랙홀 — 탈출속도 > 빛의 속력':'천체 — 탈출속도 < 빛', '충분히 압축하면 빛조차 가둡니다.'); }
  },

  // ══════════ 4. 중력파 — 시공간의 출렁임 (3D 나선: x-y=공전, z=시간) ══════════
  { id:'phys28_04',
    enter:function(E){ var self=this; this.s={t:0, yaw:0.55, pitch:0.32, hist:[], ang:0, wave:[], pc:0};
      E.controls('<div class="ctrl"><div style="display:flex;gap:6px;flex-wrap:wrap">'
        +'<button id="vpSpiral" style="background:transparent;border:1px solid #7ab8ff;color:#7ab8ff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">사선=나선(기본)</button>'
        +'<button id="vpTime" style="background:transparent;border:1px solid #7ab8ff;color:#7ab8ff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">시간축에서 보기</button>'
        +'<button id="vpSide" style="background:transparent;border:1px solid #7ab8ff;color:#7ab8ff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">측면(파형)</button>'
        +'</div></div>');
      E.bind('#vpSpiral','click',function(){ self.s.yaw=0.55; self.s.pitch=0.32; });
      E.bind('#vpTime','click',function(){ self.s.yaw=0; self.s.pitch=0; });
      E.bind('#vpSide','click',function(){ self.s.yaw=Math.PI/2; self.s.pitch=0; });
      E.setOn([]); },
    down:function(E,cx,cy){ this.s.drag={x:cx,y:cy}; },
    move:function(E,cx,cy){ var s=this.s; if(!s.drag) return; var dx=cx-s.drag.x, dy=cy-s.drag.y;
      s.yaw += dx*0.01; s.pitch += dy*0.01;
      if(s.pitch>1.4) s.pitch=1.4; if(s.pitch<-1.4) s.pitch=-1.4;
      s.drag={x:cx,y:cy}; },
    up:function(E){ this.s.drag=null; },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      // 중력파를 내며 두 천체가 가까워지는 동안(한 주기 4초): 간격 r ∝ u^(1/4), 공전 각속도 ω ∝ r^(-3/2) = ω₀·u^(-3/8) (u 는 병합까지 남은 정도). 각도는 ω 를 시간에 따라 쌓아(적분) 얻는다
      var cx=W*0.42, cy=H*0.40, cyc=(s.t*0.25)%1;   // 0→1 나선 안쪽으로
      var r0=W*0.13, uEnd=Math.pow(0.2,4), uu=1-(1-uEnd)*cyc, r=r0*Math.pow(uu,0.25), om0=2.0, om=om0*Math.pow(uu,-0.375);
      if(cyc<s.pc){ s.wave=[]; s.hist=[]; } s.pc=cyc;
      if(!E.frozen){ s.ang+=om/60; var amp=Math.pow(om/om0,2/3); s.wave.push([cyc, amp*Math.cos(2*s.ang)]); }
      var ang=s.ang;
      var scl=1, zscale=W*0.11;   // 시간축 화면 스케일
      // 두 천체의 3D 좌표: x=r cosθ, y=r sinθ, z=시간(상대). 화면좌표는 proj3 경유(골든룰: r/ang/cyc는 실계산, 좌표변환만 3D화)
      var zt = s.t*zscale;
      var P1=[r*Math.cos(ang), r*Math.sin(ang), zt], P2=[-r*Math.cos(ang), -r*Math.sin(ang), zt];
      // 궤적 히스토리 누적(상대 z 계산용으로 절대 t를 같이 저장)
      if(!E.frozen){ s.hist.push({t:s.t, p1:P1, p2:P2}); if(s.hist.length>200) s.hist.shift(); }
      var yaw=s.yaw, pitch=s.pitch;
      function toScreen(p3){ var zrel = p3[2] - zt; return proj3([p3[0],p3[1],zrel], yaw, pitch, cx, cy, scl); }
      // 중력파 잔물결(공전평면 위 타원, x-y 평면 기준으로 그린 뒤 3D 투영은 생략하고 근사 타원 유지 — 배경 장식)
      for(var w=0;w<5;w++){ var rr=((s.t*1.2+w*0.5)%2.5); var amp=(1-cyc)*0.3+0.1; ctx.strokeStyle='rgba(122,184,255,'+(amp*(0.6-rr*0.2))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(cx,cy,40+rr*W*0.16,(40+rr*W*0.16)*0.6,0,0,7); ctx.stroke(); }
      // 궤적(나선) — 오래된 점일수록 흐리게, 두 천체 각각 색
      for(var hi=1; hi<s.hist.length; hi++){
        var h0=s.hist[hi-1], h1=s.hist[hi];
        var age = hi/s.hist.length;   // 0(오래됨)→1(최근)
        var a1=toScreen([h0.p1[0],h0.p1[1], h0.t*zscale]), b1=toScreen([h1.p1[0],h1.p1[1], h1.t*zscale]);
        var a2=toScreen([h0.p2[0],h0.p2[1], h0.t*zscale]), b2=toScreen([h1.p2[0],h1.p2[1], h1.t*zscale]);
        ctx.strokeStyle='rgba(255,178,122,'+(age*0.55)+')'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(a1[0],a1[1]); ctx.lineTo(b1[0],b1[1]); ctx.stroke();
        ctx.strokeStyle='rgba(122,184,255,'+(age*0.55)+')'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(a2[0],a2[1]); ctx.lineTo(b2[0],b2[1]); ctx.stroke();
      }
      // 두 천체(현재 위치, z상대=0)
      var s1=toScreen([P1[0],P1[1],zt]), s2=toScreen([P2[0],P2[1],zt]);
      ctx.fillStyle='#000'; ctx.strokeStyle=ORA; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(s1[0],s1[1],9,0,7); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#000'; ctx.strokeStyle=BLU; ctx.beginPath(); ctx.arc(s2[0],s2[1],9,0,7); ctx.fill(); ctx.stroke();
      // 축 라벨(x,y,t) — proj3로 투영, 학습자가 z=시간축임을 알 수 있게
      var axLen=W*0.10;
      var ox=toScreen([0,0,zt]);
      var ax=toScreen([axLen,0,zt]), ay=toScreen([0,axLen,zt]), at=toScreen([0,0,zt-axLen]);
      arrow(E,ox[0],ox[1],ax[0],ax[1],'rgba(223,238,251,0.55)',1.3);
      arrow(E,ox[0],ox[1],ay[0],ay[1],'rgba(223,238,251,0.55)',1.3);
      arrow(E,ox[0],ox[1],at[0],at[1],'rgba(255,214,122,0.75)',1.6);
      ctx.font='13px sans-serif'; ctx.fillStyle='rgba(223,238,251,0.7)'; ctx.textAlign='center';
      ctx.fillText('x', ax[0], ax[1]-4); ctx.fillText('y', ay[0], ay[1]-4);
      ctx.fillStyle='#ffd67a'; ctx.fillText('t(시간)', at[0], at[1]-4);
      // 병합 섬광
      if(cyc>0.92){ var g=ctx.createRadialGradient(s1[0],s1[1],2,s1[0],s1[1],60); g.addColorStop(0,'rgba(255,255,255,0.9)'); g.addColorStop(1,'rgba(122,184,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(s1[0],s1[1],60,0,7); ctx.fill(); }
      // 처프 파형(주파수 상승)
      // 지금까지의 중력파 신호: 위 궤도의 공전 각도에서 만든 값(진폭 ∝ ω^(2/3), 주파수 = 공전 주파수의 2배) — 궤도와 같은 시각에 함께 자란다
      var gx0=W*0.10, gx1=W*0.92, gy=H*0.80;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy); ctx.lineTo(gx1,gy); ctx.stroke();
      ctx.strokeStyle=GRN; ctx.lineWidth=1.8; ctx.beginPath();
      for(var wi=0;wi<s.wave.length;wi++){ var wx=gx0+s.wave[wi][0]*(gx1-gx0), wy=gy-s.wave[wi][1]*9; if(wi===0)ctx.moveTo(wx,wy); else ctx.lineTo(wx,wy); } ctx.stroke();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(gx0+cyc*(gx1-gx0),gy,3,0,7); ctx.fill();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('처프: 두 블랙홀이 나선으로 합쳐지며 주파수·진폭 상승 → 병합 (공전 주파수 '+(om/(2*Math.PI)).toFixed(2)+' 회/초)', W/2, H*0.90);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.fillText('가속하는 질량이 시공간에 잔물결을 — 중력파 (LIGO 2015년 직접 관측)', W/2, H*0.71);
      E.tapHint(W/2, H*0.965, '드래그 = 회전 · 버튼 = 각도 바로가기(원운동+시간=나선)', false);
      E.big('중력파 — 시공간의 잔물결 (LIGO 2015)', '질량이 출렁이면 시공간도 출렁입니다.'); }
  },

  // ══════════ 5. 빅뱅과 우주 팽창 — 허블 법칙 ══════════
  { id:'phys28_05', hudOff:true,
    enter:function(E){ var self=this; this.s={scale:1,obs:0};
      E.controls('<div class="ctrl"><label>팽창 척도 a (지금=1)</label><input type="range" id="ss" min="0.5" max="1.6" step="0.1" value="1"><output id="sso">1.0</output></div>'
        +'<div style="display:flex;align-items:center"><button id="obsBtn" style="background:transparent;border:1px solid #7ab8ff;color:#7ab8ff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">다른 은하에서 보기</button></div>');
      E.bind('#ss','input',function(e){ self.s.scale=+e.target.value; document.getElementById('sso').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.scale*60,0.06); });
      E.bind('#obsBtn','click',function(){ self.s.obs=(self.s.obs+1)%9; E.blip(420,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, H0=70;   // H₀ = 70 km/s/Mpc, 그림의 한 칸 = 100 Mpc (현재, a=1)
      // 관찰자(기본=우리 은하) 기준으로 다른 은하들이 거리 d 에 비례한 속도 v=H₀d 로 멀어짐(허블). 관찰자를 바꿔도 같은 모양 (골든룰)
      var cx=W*0.5, cy=H*0.42, a=s.scale;
      var P=[[0,0],[-3,-1],[-2,1.2],[-1,-1.8],[1,1.5],[2,-1],[3,1],[-1.5,0.5],[2.5,0.3]];
      var O=P[s.obs], farD=0, farV=0;
      P.forEach(function(G,i){ if(i===s.obs) return; var rx=(G[0]-O[0]), ry=(G[1]-O[1]), d0=Math.hypot(rx,ry), x=cx+rx*a*W*0.05, y=cy+ry*a*H*0.07;
        var dMpc=d0*a*100, v=H0*dMpc; if(dMpc>farD){ farD=dMpc; farV=v; }
        ctx.fillStyle=i===0?ORA:BLU; ctx.beginPath(); ctx.arc(x,y,5,0,7); ctx.fill();
        if(i===0){ ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('우리 은하', x, y+16); }
        // 후퇴 속도 화살표(관찰자에서 바깥, 길이 ∝ v=H₀d)
        var ux=(x-cx)/(Math.hypot(x-cx,y-cy)||1), uy=(y-cy)/(Math.hypot(x-cx,y-cy)||1);
        arrow(E,x,y,x+ux*v/H0*0.12,y+uy*v/H0*0.12,'rgba(122,184,255,0.7)',1.6);
      });
      // 관찰자
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(cx,cy,7,0,7); ctx.fill(); ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(s.obs===0?'관찰자 = 우리 은하':'관찰자 = 다른 은하 '+s.obs, cx, cy+22);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('허블 법칙 v = H₀·d — 먼 은하일수록 더 빨리 멀어진다(긴 화살표)', W/2, H*0.78);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('H₀ = 70 km/s/Mpc (1 Mpc ≈ 326만 광년). 가장 먼 은하: d = '+farD.toFixed(0)+' Mpc → v = '+farV.toFixed(0)+' km/s · 1/H₀ ≈ '+(977.8/H0).toFixed(1)+' Gyr (팽창이 늘 같았다면 우주 나이)', W/2, H*0.84);
      ctx.fillText('어느 은하에서도 모두 자기에게서 멀어지는 같은 그림 — 우주에 특별한 중심이 없습니다', W/2, H*0.90);
      E.tapHint(W/2, H*0.945, '팽창 척도를 키우면 모든 은하가 멀어집니다 — 단추로 관찰자를 바꿔 보세요', true);
      E.big('빅뱅과 우주 팽창 — 허블 법칙 v = H₀·d', '우주는 팽창하고 있고, 시작이 있었습니다.'); }
  },

  // ══════════ 심화: 우주의 시작 — 시공간은 함께 태어났는가 (a(t)를 프리드만 방정식으로 실제 수치적분) ══════════
  { id:'phys28_05_origin', branchOf:'phys28_05',
    enter:function(E){ this.s={mode:0}; E.setOn([]); },
    tap:function(E){ this.s.mode=(this.s.mode+1)%3; E.blip(300+this.s.mode*120,0.08); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, mode=s.mode, RED='#ff6a6a', VIO='#c9a6ff';
      var ox=W*0.13, oy=H*0.68, pw=W*0.74, ph=H*0.42;
      function PX(u){ return ox+u*pw; }      // u:0..1 (시간축)
      function PY(a){ return oy - Math.min(a,1)*ph; }  // a:0..1(정규화)
      // 축
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+pw,oy); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy-ph); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('척도인자 a (우주의 크기 눈금)', ox+2, oy-ph-8);
      ctx.textAlign='right'; ctx.fillText('시간 →', ox+pw, oy+18);
      var title, msg, sub, tcol;
      if(mode===0){
        // ① 표준 빅뱅: 물질우세 프리드만 da/dt = k·a^(-1/2). a로 균일 적분해 t(a) 누적(골든룰).
        var Na=400, da=1/Na, k=1.0, t=0, pts=[];
        for(var i=1;i<=Na;i++){ var a=i*da; t += Math.sqrt(a)/k*da; pts.push([t,a]); }
        var tmax=t;
        ctx.strokeStyle=ORA; ctx.lineWidth=2.6; ctx.beginPath();
        for(i=0;i<pts.length;i++){ var X=PX(pts[i][0]/tmax*0.95), Y=PY(pts[i][1]); if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
        ctx.fillStyle=RED; ctx.beginPath(); ctx.arc(PX(0),PY(0),6,0,7); ctx.fill();
        ctx.font='600 13px sans-serif'; ctx.textAlign='left';
        ctx.fillText('특이점: a→0, 밀도·곡률 →∞', PX(0)+12, PY(0)-10);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('일반상대성이 여기서 붕괴 — 답이 아니라 고장 신호', PX(0)+12, PY(0)-26);
        tcol=ORA; title='① 표준 빅뱅 (일반상대성 + 관측)';
        msg='시간을 거꾸로 감으면 a → 0인 한 점. 시간과 공간이 함께 시작한다.';
        sub='펜로즈–호킹 특이점 정리: 우주의 과거는 유한하다 — 시작은 피할 수 없다.';
      } else if(mode===1){
        // ② 루프양자우주론: H² = ρ(1−ρ/ρc), ρ=a⁻³. 밀도 한계 ρc에서 바운스. a_min=(1/ρc)^(1/3). 대칭 적분(골든룰).
        var rhoc=1000, amin=Math.pow(1/rhoc,1/3), Nb=300, tt=0, prevA=amin, seg=[];
        for(var j=0;j<=Nb;j++){ var a2=amin+(1-amin)*j/Nb, rho=Math.pow(a2,-3), Hh=Math.sqrt(Math.max(rho*(1-rho/rhoc),1e-9));
          if(j>0) tt += (a2-prevA)/(a2*Hh); seg.push([tt,a2]); prevA=a2; }
        var tb=tt;
        ctx.lineWidth=2.6;
        ctx.strokeStyle=GRN; ctx.beginPath();   // 팽창(우)
        for(j=0;j<seg.length;j++){ var X=PX(0.5+seg[j][0]/tb*0.45), Y=PY(seg[j][1]); if(j===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
        ctx.strokeStyle=BLU; ctx.beginPath();    // 수축=이전 우주(좌)
        for(j=0;j<seg.length;j++){ var X=PX(0.5-seg[j][0]/tb*0.45), Y=PY(seg[j][1]); if(j===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
        ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(PX(0.5),PY(amin),6,0,7); ctx.fill();
        ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('빅바운스 a_min > 0', PX(0.5), PY(amin)+24);
        ctx.fillStyle=BLU; ctx.font='12px sans-serif'; ctx.fillText('이전 우주 (수축)', PX(0.22), oy-ph*0.55);
        tcol=GRN; title='② 루프양자우주론 (빅바운스)';
        msg='밀도가 한계에 닿으면 수축이 팽창으로 튕긴다 — a가 0이 되지 않는다.';
        sub='빅뱅은 시작이 아니라 이전 우주로부터의 전환 — 바운스를 보이게 하려 한계 밀도를 낮춰 그린 모식도(실제는 플랑크 밀도라 a_min 이 훨씬 작음)';
      } else {
        // ③ 하틀–호킹 무경계: 로런츠 팽창 a=a₀·cosh(t) (실계산) + 매끄러운 둥근 바닥(경계 없음).
        var a0=0.20;
        ctx.strokeStyle=ORA; ctx.lineWidth=2.6; ctx.beginPath();
        var f=true;
        for(var u=0.5; u<=0.96; u+=0.004){ var tl=(u-0.5)*4.3, a3=a0*Math.cosh(tl); var X=PX(u), Y=PY(a3); if(f){ctx.moveTo(X,Y);f=false;} else ctx.lineTo(X,Y); } ctx.stroke();
        // 유클리드 둥근 바닥(반원 캡) — 뾰족한 시작점이 없음
        ctx.strokeStyle=VIO; ctx.lineWidth=2.6; ctx.beginPath();
        ctx.arc(PX(0.5), PY(a0), W*0.05, Math.PI, 2*Math.PI, true); ctx.stroke();
        ctx.setLineDash([4,4]); ctx.strokeStyle='rgba(201,166,255,0.5)'; ctx.beginPath();
        ctx.arc(PX(0.5), PY(a0), W*0.05, 0, Math.PI, false); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=VIO; ctx.font='600 12.5px sans-serif'; ctx.textAlign='center';
        ctx.textAlign='left'; ctx.fillText('매끄러운 바닥 — 뾰족한 시작점도, 경계도 없음', PX(0.5)+W*0.07, PY(a0)+22);
        tcol=VIO; title='③ 하틀–호킹 무경계 (양자중력 후보)';
        msg='시작 근처에서 시간이 공간과 매끈하게 뒤섞인다 — 시작의 경계가 없다.';
        sub='지구 남극점에 ‘더 남쪽’이 없듯, ‘시간의 시작’조차 근사적 개념이 된다.';
      }
      // 하단 설명
      ctx.fillStyle=tcol; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.fillText(title, W/2, H*0.78);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.fillText(msg, W/2, H*0.84);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(sub, W/2, H*0.885);
      E.tapHint(W/2, H*0.94, '화면 탭 = 다음 답 (①빅뱅 → ②빅바운스 → ③무경계)', true);
      E.big('우주의 시작 — 시공간은 함께 태어났는가', '시간과 공간은 하나의 시공간이라, 시작이 있었다면 함께 시작합니다. 그 시작점은 아직 인류가 푸는 중입니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
