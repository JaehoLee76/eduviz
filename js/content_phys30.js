/* 물리학 「상대성이론 — 시공간의 기하학」 — 로렌츠 변환·불변간격·슈바르츠실트 곡률·측지선 세차·프리드만 우주.
   특수상대성(26장)·일반상대성과 우주론(27장)에서 정성적으로 본 그림을, 이번엔 실제 수식을 직접 계산해 다시 본다.
   골든룰: γ·Δs²·r_s·dτ/dt·세차각·a(t)는 전부 슬라이더 값에서 실시간 계산(RK4 궤도·프리드만 수치적분 실행, 닫힌공식 베끼기 아님).
   동작=이 파일, 텍스트=content/phys30.json. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', YLW='#e3d26f', PUR='#c792ea', RED='#ff7a6b', CYA='#58d6ff';

  // ---- 민코프스키 다이어그램 공용 좌표계(30.1·30.2 공유) ----
  // px(x,ct): 시공간 좌표(단위=광초·광초×c) → 화면 픽셀. ray: 한 점을 지나는 방향(dx,dct) 직선을 화면 폭만큼 그림.
  // rows: 아래에 쌓일 텍스트 줄 수 — 캔버스 높이가 작아도(모바일·좁은 창) 다이어그램이 텍스트를 침범하지 않도록 가용 높이를 역산해 배정.
  function minkSetup(E,rows){ var W=E.W,H=E.H,ctx=E.ctx; rows=rows||3;
    var gap=Math.max(18,H*0.075), textH=rows*gap+16, topPad=Math.max(22,H*0.055);
    var availH=Math.max(70,H-textH-topPad);
    var cx=W*0.5, cy=topPad+availH*0.52, HALF=4.6, S=Math.min(W*0.40, availH*0.47)/HALF;
    function px(x,ct){ return [cx+x*S, cy-ct*S]; }
    function seg(x1,y1,x2,y2,col,w,dash){ ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=w||1; if(dash)ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.restore(); }
    function ray(x0,ct0,dx,dct,col,w,dash){ var L=10, p1=px(x0-dx*L,ct0-dct*L), p2=px(x0+dx*L,ct0+dct*L); seg(p1[0],p1[1],p2[0],p2[1],col,w,dash); }
    function axisLabel(dx,dct,lab,col,dy){ var norm=Math.hypot(dx,dct)||1, ux=dx/norm*4.15, uct=dct/norm*4.15, p=px(ux,uct);
      ctx.fillStyle=col; ctx.font='13px ui-monospace,monospace'; ctx.textAlign='left'; ctx.fillText(lab,p[0]+6,p[1]+(dy||0)); }
    function drawGrid(beta,g){
      for(var n=-4;n<=4;n++){ ray(n,0,0,1,'rgba(255,255,255,0.07)',1); ray(0,n,1,0,'rgba(255,255,255,0.07)',1); }
      ray(0,0,1,1,YLW,1.8,[7,5]); ray(0,0,1,-1,YLW,1.8,[7,5]);   // 빛원뿔 ct=±x
      ray(0,0,1,0,BLU,2.2); ray(0,0,0,1,BLU,2.2);                 // 정지 관찰자 축
      if(Math.abs(beta)>0.004){ for(var n2=-5;n2<=5;n2++){ if(!n2) continue;   // 이동 관찰자의 프라임 격자
        ray(g*beta*n2, g*n2, 1, beta, 'rgba(95,214,168,0.30)',1);   // t′=n2 선(방향 (1,β))
        ray(g*n2, g*beta*n2, beta, 1, 'rgba(95,214,168,0.30)',1); } }   // x′=n2 선(방향 (β,1))
      ray(0,0,beta,1,GRN,2.6); ray(0,0,1,beta,GRN,2.6);            // 프라임 축 ct′(방향 β,1)·x′(방향 1,β)
      axisLabel(0,1,'ct',BLU); axisLabel(1,0,'x',BLU); axisLabel(beta,1,"ct′",GRN,-8); axisLabel(1,beta,"x′",GRN,10);
    }
    // 텍스트 줄의 y좌표들(위→아래, 캔버스 하단에 고정 간격으로 정렬 — H가 작아도 겹치지 않음)
    function textY(i){ return H-12-(rows-1-i)*gap; }
    return {px:px,ray:ray,seg:seg,drawGrid:drawGrid,textY:textY,cx:cx,cy:cy,S:S};
  }
  // 캔버스 하단에 고정 간격으로 텍스트 줄을 쌓는 공용 헬퍼(30.3·30.4·30.5) — H가 작아도 줄끼리 겹치지 않도록 최소 간격 보장
  function rowY(H,rows,i){ var gap=Math.max(18,H*0.075); return H-12-(rows-1-i)*gap; }
  // 불변 쌍곡선 (ct)²−x² = ±m² (m=1,2,3) — 어떤 β에서도 절대 움직이지 않는다
  function drawHyperbolas(M,ctx){
    [1,2,3].forEach(function(m){
      ctx.lineWidth=1.3; ctx.strokeStyle='rgba(255,178,122,0.55)';   // 시간꼴 Δs²=+m²
      [1,-1].forEach(function(sg){ ctx.beginPath(); var first=true;
        for(var x=-4.4;x<=4.4;x+=0.06){ var t=sg*Math.sqrt(x*x+m*m); var p=M.px(x,t); if(first){ctx.moveTo(p[0],p[1]);first=false;} else ctx.lineTo(p[0],p[1]); } ctx.stroke(); });
      ctx.strokeStyle='rgba(88,214,255,0.5)';   // 공간꼴 Δs²=−m²
      [1,-1].forEach(function(sg){ ctx.beginPath(); var first2=true;
        for(var t2=-4.4;t2<=4.4;t2+=0.06){ var x2=sg*Math.sqrt(t2*t2+m*m); var p2=M.px(x2,t2); if(first2){ctx.moveTo(p2[0],p2[1]);first2=false;} else ctx.lineTo(p2[0],p2[1]); } ctx.stroke(); });
    });
  }

  var scenes=[

  // ══════════ 30.1 시공간 다이어그램과 로렌츠 부스트 ══════════
  { id:'phys30_01', hudOff:true,
    enter:function(E){ var self=this; this.s={beta:0.5};
      E.controls('<div class="ctrl"><label>관찰자 속도 β = v/c</label><input type="range" id="bt" min="-0.95" max="0.95" step="0.01" value="0.5"><output id="bto">0.50</output></div>');
      E.bind('#bt','input',function(e){ self.s.beta=+e.target.value; document.getElementById('bto').textContent=(+e.target.value).toFixed(2); E.blip(300+Math.abs(self.s.beta)*300,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var beta=s.beta, g=1/Math.sqrt(1-beta*beta);
      var M=minkSetup(E,3); M.drawGrid(beta,g);
      // 움직이는 관찰자의 시계가 1초 가는 점(ct′=1, x′=0)을 정지계 눈금으로 읽으면 ct = γ — 시간 지연을 눈금에서 직접 읽는 곳
      var P1=M.px(g*beta,g), P0=M.px(0,g);
      M.seg(P1[0],P1[1],P0[0],P0[1],'rgba(95,214,168,0.8)',1.4,[4,3]);
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(P1[0],P1[1],5,0,7); ctx.fill();
      ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(P0[0],P0[1],4,0,7); ctx.fill();
      ctx.font='12px ui-monospace,monospace'; ctx.textAlign='right'; ctx.fillStyle=BLU; ctx.fillText('ct = γ', P0[0]-8, P0[1]+4);
      ctx.textAlign='center'; ctx.font='600 14px ui-monospace,monospace'; ctx.fillStyle='#dfeefb';
      ctx.fillText('γ = 1/√(1−β²) = '+g.toFixed(4)+'   (축이 기운 정도는 β = '+beta.toFixed(2)+')', W/2, M.textY(0));
      ctx.font='12px ui-monospace,monospace'; ctx.fillStyle=DIM;
      ctx.fillText('초록 점 = 움직이는 시계의 1초(ct′=1) → 정지계 눈금으론 ct = γ = '+g.toFixed(3)+' (시간 지연) · 길이 수축 1m → '+(1/g).toFixed(4)+' m', W/2, M.textY(1));
      ctx.font='13.5px sans-serif';
      ctx.fillText('β를 올리면 초록 축(ct′,x′)이 빛원뿔 쪽으로 가위처럼 접힙니다 — 시간·공간이 서로 섞이는 것', W/2, M.textY(2));
      E.tapHint(W/2, H*0.965, 'β=0이면 두 축이 겹치고, β→1이면 빛원뿔에 달라붙습니다', true);
      E.big('민코프스키 다이어그램 — 로렌츠 부스트', '시간과 공간은 관찰자마다 다른 그림자입니다.'); }
  },

  // ══════════ 30.2 불변 간격 Δs² ══════════
  { id:'phys30_02', hudOff:true,
    enter:function(E){ var self=this; this.s={beta:0.5, bx:-0.8, bct:0.9};
      E.controls('<div class="ctrl"><label>β = v/c</label><input type="range" id="b2" min="-0.95" max="0.95" step="0.01" value="0.5"><output id="b2o">0.50</output>'
        +'<label style="margin-left:14px">사건 B의 x</label><input type="range" id="bx" min="-4" max="4" step="0.1" value="-0.8"><output id="bxo">-0.8</output>'
        +'<label style="margin-left:14px">사건 B의 ct</label><input type="range" id="bc" min="-4" max="4" step="0.1" value="0.9"><output id="bco">0.9</output></div>');
      E.bind('#b2','input',function(e){ self.s.beta=+e.target.value; document.getElementById('b2o').textContent=(+e.target.value).toFixed(2); E.blip(300,0.05); });
      E.bind('#bx','input',function(e){ self.s.bx=+e.target.value; document.getElementById('bxo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.05); });
      E.bind('#bc','input',function(e){ self.s.bct=+e.target.value; document.getElementById('bco').textContent=(+e.target.value).toFixed(1); E.blip(400,0.05); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var beta=s.beta, g=1/Math.sqrt(1-beta*beta);
      var M=minkSetup(E,4); M.drawGrid(beta,g); drawHyperbolas(M,ctx);
      // 초록 눈금 점(ct′=m, x′=m 자리)을 정지계 좌표로 옮겨 찍는다 — β 가 바뀌어도 항상 같은 쌍곡선 위에 머문다
      for(var mq=1;mq<=3;mq++){ var pt=M.px(g*beta*mq,g*mq), px2=M.px(g*mq,g*beta*mq);
        ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(pt[0],pt[1],3.5,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(px2[0],px2[1],3.5,0,7); ctx.fill(); }
      var A={x:1.4,ct:2.4}, B={x:s.bx,ct:s.bct};
      function toPrime(e){ return {x:g*(e.x-beta*e.ct), ct:g*(e.ct-beta*e.x)}; }
      var Ap=toPrime(A), Bp=toPrime(B);
      function dot(e,col,lab){ var p=M.px(e.x,e.ct); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(p[0],p[1],7,0,7); ctx.fill();
        ctx.fillStyle='#10141a'; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.fillText(lab,p[0],p[1]+3.5); }
      var pa=M.px(A.x,A.ct), pb=M.px(B.x,B.ct);
      ctx.strokeStyle='rgba(223,238,251,0.5)'; ctx.setLineDash([4,4]); ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(pa[0],pa[1]); ctx.lineTo(pb[0],pb[1]); ctx.stroke(); ctx.setLineDash([]);
      dot(A,CYA,'A'); dot(B,RED,'B');
      var dT=A.ct-B.ct, dX=A.x-B.x, dTp=Ap.ct-Bp.ct, dXp=Ap.x-Bp.x;
      var s2=dT*dT-dX*dX, s2p=dTp*dTp-dXp*dXp;
      ctx.textAlign='center'; ctx.font='600 12.5px ui-monospace,monospace';
      ctx.fillStyle='#dfeefb'; ctx.fillText('정지계 S:  cΔt = '+dT.toFixed(3)+'   Δx = '+dX.toFixed(3), W/2, M.textY(0));
      ctx.fillStyle=GRN; ctx.fillText('이동계 S′:  cΔt′ = '+dTp.toFixed(3)+'   Δx′ = '+dXp.toFixed(3), W/2, M.textY(1));
      ctx.fillStyle=YLW; ctx.font='700 13.5px ui-monospace,monospace';
      ctx.fillText('Δs² = (cΔt)²−Δx² = '+s2.toFixed(4)+'  =  '+s2p.toFixed(4)+'  (불변)', W/2, M.textY(2));
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
      var kind=Math.abs(s2)<5e-4?'빛꼴(Δs²=0)':s2>0?'시간꼴(Δs²>0, 원인-결과 가능)':'공간꼴(Δs²<0, 원인-결과 불가)';
      ctx.fillText('A·B 는 '+kind+' · 초록 점(눈금)은 β를 바꿔도 같은 쌍곡선 위를 미끄러집니다', W/2, M.textY(3));
      E.tapHint(W/2, H*0.965, '사건 B를 옮기고 β를 바꿔도 Δs²는 항상 같습니다', true);
      E.big('불변 간격 Δs² — 좌표는 그림자, 결합량이 실체', '시간차·거리차는 달라도 결합량은 불변입니다.'); }
  },

  // ══════════ 30.3 중력 = 시공간의 휨 (슈바르츠실트) ══════════
  { id:'phys30_03', hudOff:true,
    enter:function(E){ var self=this; this.s={M:10, rclk:3, yaw:0.65, gps:false};
      E.controls('<div class="ctrl"><label>질량 M (태양질량)</label><input type="range" id="ms" min="1" max="40" step="0.5" value="10"><output id="mso">10.0</output>'
        +'<label style="margin-left:14px">시계 위치 r (r_s 배수)</label><input type="range" id="rc" min="1.02" max="20" step="0.02" value="3"><output id="rco">3.00</output></div>'
        +'<div style="display:flex;align-items:center"><button id="gpsBtn" style="background:transparent;border:1px solid #7ab8ff;color:#7ab8ff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">지구·GPS 위성 값</button></div>');
      E.bind('#gpsBtn','click',function(){ self.s.gps=!self.s.gps; E.blip(self.s.gps?520:300,0.07); });
      E.bind('#ms','input',function(e){ self.s.M=+e.target.value; document.getElementById('mso').textContent=(+e.target.value).toFixed(1); E.blip(300+self.s.M*8,0.06); });
      E.bind('#rc','input',function(e){ self.s.rclk=+e.target.value; document.getElementById('rco').textContent=(+e.target.value).toFixed(2); E.blip(360,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      if(!E.frozen) s.yaw += 0.0028;   // 느린 자동 회전(일시정지 중엔 정지) — !E.frozen 게이트
      var textTop=rowY(H,3,0)-16;   // 텍스트 3줄이 시작되는 y — 다이어그램이 이보다 아래로 내려오지 않게 상단 여유를 역산
      var Rmax=16, scale=Math.min(W,H)*0.028;
      var rsWorld=1+s.M/9;   // 렌더용 세계단위 r_s(깔때기 형태를 질량에 비례해 시각적으로 조절). 물리적 r_s(km)는 아래 별도 계산
      function zfun(r){ var a=rsWorld; return r>a? 2*Math.sqrt(a*(r-a))-2*Math.sqrt(a*(Rmax-a)) : -2*Math.sqrt(a*(Rmax-a)); }
      var cx=W*0.46, cy=Math.min(H*0.34, textTop*0.56);
      function proj(x,y,z){ var X=x*Math.cos(s.yaw)-y*Math.sin(s.yaw), Y=x*Math.sin(s.yaw)+y*Math.cos(s.yaw);
        var per=760/(760+Y*13); return [cx+X*scale*per, cy+(Y*0.40-z*0.85)*scale*per]; }
      function dilColor(f){ var t=Math.max(0,Math.min(1,f)); var r=Math.round(255*(1-t)+88*t), g2=Math.round(91*(1-t)+214*t), b=Math.round(91*(1-t)+255*t); return 'rgb('+r+','+g2+','+b+')'; }
      var a=rsWorld, NR=20, NP=56, i,j;
      for(i=0;i<=NR;i++){ var r=a*1.001+(Rmax-a)*Math.pow(i/NR,1.6), z=zfun(r);
        var fdil=Math.sqrt(Math.max(0,1-a/r));
        ctx.strokeStyle=dilColor(fdil); ctx.lineWidth=i===0?2.2:1.1; ctx.globalAlpha=0.85; ctx.beginPath();
        for(j=0;j<=NP;j++){ var ph=j/NP*2*Math.PI, P=proj(r*Math.cos(ph),r*Math.sin(ph),z); j?ctx.lineTo(P[0],P[1]):ctx.moveTo(P[0],P[1]); } ctx.stroke(); }
      ctx.globalAlpha=0.35; ctx.strokeStyle='#6f7f95'; ctx.lineWidth=1;
      for(j=0;j<20;j++){ var ph2=j/20*2*Math.PI; ctx.beginPath();
        for(i=0;i<=26;i++){ var r2=a*1.001+(Rmax-a)*Math.pow(i/26,1.6); var P2=proj(r2*Math.cos(ph2),r2*Math.sin(ph2),zfun(r2)); i?ctx.lineTo(P2[0],P2[1]):ctx.moveTo(P2[0],P2[1]); } ctx.stroke(); }
      ctx.globalAlpha=1;
      ctx.fillStyle='rgba(0,0,0,0.85)'; ctx.strokeStyle=RED; ctx.lineWidth=1.6; ctx.beginPath();
      for(j=0;j<=NP;j++){ var ph3=j/NP*2*Math.PI, P3=proj(a*Math.cos(ph3),a*Math.sin(ph3),zfun(a)); j?ctx.lineTo(P3[0],P3[1]):ctx.moveTo(P3[0],P3[1]); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; var evP=proj(a,0,zfun(a)); ctx.fillText('사건지평선', evP[0], evP[1]+16);
      // 시계 위치(고리 위 표식) — 그림은 Rmax로 잘린 시야이므로 위치만 시야 안으로 클램프, 표시 수치는 실제 rclk로 계산
      var rTrue=s.rclk*a, rShow=Math.min(rTrue,Rmax*0.96), zC=zfun(rShow), dilC=Math.sqrt(Math.max(0,1-a/rTrue));
      var Pc=proj(rShow*Math.cos(0.7),rShow*Math.sin(0.7),zC);
      ctx.fillStyle=dilColor(dilC); ctx.beginPath(); ctx.arc(Pc[0],Pc[1],6,0,7); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke();
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('시계', Pc[0], Pc[1]-12);
      var rsKm=2.953*s.M;
      ctx.textAlign='center';
      if(s.gps){
        // 지구(GM=3.986×10¹⁴ m³/s²)와 GPS 위성(r=26,560 km, 속도 √(GM/r))의 시계 — 식 dτ/dt = √(1−r_s/r) 와 특수상대성 속도 효과로 하루 어긋남을 계산
        var GM=3.986004e14, cc=299792458, RE=6.371e6, rG=2.656e7, rsE=2*GM/(cc*cc), vG=Math.sqrt(GM/rG), day=86400;
        var gravUs=(Math.sqrt(1-rsE/rG)-Math.sqrt(1-rsE/RE))*day*1e6, velUs=(Math.sqrt(1-vG*vG/(cc*cc))-1)*day*1e6, netUs=gravUs+velUs, kmErr=cc*netUs*1e-6/1000;
        ctx.font='600 12.5px ui-monospace,monospace'; ctx.fillStyle='#dfeefb';
        ctx.fillText('지구 r_s = '+(rsE*1000).toFixed(2)+' mm · 위성 r = 26,560 km: 약한 중력이라 지상보다 하루 '+(gravUs>=0?'+':'')+gravUs.toFixed(1)+' μs 빠름', W/2, rowY(H,3,0));
        ctx.font='12.5px ui-monospace,monospace'; ctx.fillStyle=ORA;
        ctx.fillText('위성 속도 '+(vG/1000).toFixed(2)+' km/s 때문에 하루 '+velUs.toFixed(1)+' μs (특수상대성) → 합계 '+(netUs>=0?'+':'')+netUs.toFixed(1)+' μs/일', W/2, rowY(H,3,1));
        ctx.fillStyle=DIM; ctx.font='13px sans-serif';
        ctx.fillText('이 시간 동안 빛이 가는 거리 = '+kmErr.toFixed(1)+' km — 보정하지 않으면 위치 오차가 하루에 이만큼 쌓입니다', W/2, rowY(H,3,2));
      } else {
        ctx.font='600 13px ui-monospace,monospace'; ctx.fillStyle='#dfeefb';
        ctx.fillText('r_s = 2GM/c² = '+rsKm.toFixed(1)+' km', W/2, rowY(H,3,0));
        ctx.font='12px ui-monospace,monospace'; ctx.fillStyle=dilColor(dilC);
        ctx.fillText('dτ/dt = √(1−r_s/r) = '+dilC.toFixed(4)+'  → 먼 곳보다 '+((1-dilC)*100).toFixed(1)+'% 느림', W/2, rowY(H,3,1));
        ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
        ctx.fillText('공간의 휨(깔때기): z(r) = 2√(r_s(r−r_s))  ·  고리 색 = 그 위치의 시간 흐름 속도', W/2, rowY(H,3,2));
      }
      E.tapHint(W/2, H*0.965, '질량을 키우면 깔때기가 깊어지고 시계가 더 느려집니다', true);
      E.big('중력 = 시공간의 휨 — 슈바르츠실트 깔때기', '중력은 힘이 아니라 시공간, 특히 시간의 휨입니다.'); }
  },

  // ══════════ 30.4 측지선과 세차 (수성 근일점) ══════════
  { id:'phys30_04', hudOff:true,
    enter:function(E){ var self=this; this.s={p:8, e:0.55};
      this.resetOrbit();
      E.controls('<div class="ctrl"><label>궤도 크기 p (r_s 배수)</label><input type="range" id="ps" min="4" max="20" step="0.5" value="8"><output id="pso">8.0</output>'
        +'<label style="margin-left:14px">이심률 e</label><input type="range" id="ec" min="0" max="0.8" step="0.05" value="0.55"><output id="eco">0.55</output></div>');
      E.bind('#ps','input',function(e){ self.s.p=+e.target.value; document.getElementById('pso').textContent=(+e.target.value).toFixed(1); self.resetOrbit(); E.blip(360,0.06); });
      E.bind('#ec','input',function(e){ self.s.e=+e.target.value; document.getElementById('eco').textContent=(+e.target.value).toFixed(2); self.resetOrbit(); E.blip(360,0.06); });
      E.setOn([]); },
    resetOrbit:function(){ var s=this.s; s.orb={u:(1+s.e)/s.p, du:0, phi:0, trail:[], peri:[], rh:[], captured:false}; },
    tap:function(E){ this.resetOrbit(); E.blip(360,0.12); },
    // 측지선(적도면): d²u/dφ²+u = 1/p + (3/2)·r_s·u²  (u=1/r, 정규화 단위 r_s=1) — φ 에 대해 한 걸음씩 적분.
    // 근일점(r 이 가장 작은 곳)의 각도를 궤도에서 직접 읽어 공전마다 얼마나 돌았는지 잰다.
    orbStep:function(n,dphi){ var s=this.s, orb=s.orb, rs=1;
      function f(u,du){ return [du, 1/s.p + 1.5*rs*u*u - u]; }
      for(var i=0;i<n;i++){
        if(orb.captured) return;
        var u=orb.u, du=orb.du;
        var k1=f(u,du), k2=f(u+dphi/2*k1[0],du+dphi/2*k1[1]), k3=f(u+dphi/2*k2[0],du+dphi/2*k2[1]), k4=f(u+dphi*k3[0],du+dphi*k3[1]);
        orb.u += dphi/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]);
        orb.du += dphi/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]);
        orb.phi += dphi;
        var r=1/orb.u;
        if(r<rs*1.05 || !isFinite(r) || r<=0){ orb.captured=true; return; }
        orb.trail.push([orb.phi,r]); if(orb.trail.length>1200) orb.trail.shift();
        // 근일점 검출: 세 점 r0,r1,r2 중 가운데가 가장 작으면 포물선 꼭짓점으로 각도를 보간
        orb.rh.push([orb.phi,r]); if(orb.rh.length>3) orb.rh.shift();
        if(orb.rh.length===3 && orb.rh[1][1]<orb.rh[0][1] && orb.rh[1][1]<=orb.rh[2][1]){
          var r0=orb.rh[0][1], r1=orb.rh[1][1], r2=orb.rh[2][1], den=r0-2*r1+r2, dl=den>0?0.5*(r0-r2)/den:0;
          orb.peri.push(orb.rh[1][0]+dl*dphi); if(orb.peri.length>6) orb.peri.shift();
        }
      } },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      if(!E.frozen) this.orbStep(3,0.03);
      var textTop=rowY(H,3,0)-16;
      var cx=W*0.5, cy=textTop*0.46;
      var availR=Math.min(W*0.42, textTop*0.44);   // 화면에 확보된 반지름(px)
      var rMaxView=Math.max(4, s.p/(1-Math.min(s.e,0.95)))*1.12;   // 현재 p,e의 대략적 원일점 반경(r_s단위) — 궤도가 항상 화면에 맞도록 자동 축척
      var scale=availR/rMaxView;
      function P(phi,r){ return [cx+r*Math.cos(phi)*scale, cy+r*Math.sin(phi)*scale]; }
      ctx.fillStyle='#000'; ctx.strokeStyle=RED; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(cx,cy,scale,0,7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle=PUR; ctx.lineWidth=1.6; ctx.beginPath();
      var tr=s.orb.trail, i;
      for(i=0;i<tr.length;i++){ var pp=P(tr[i][0],tr[i][1]); i?ctx.lineTo(pp[0],pp[1]):ctx.moveTo(pp[0],pp[1]); } ctx.stroke();
      if(tr.length&&!s.orb.captured){ var cur=P(s.orb.phi,1/s.orb.u); ctx.fillStyle=PUR; ctx.beginPath(); ctx.arc(cur[0],cur[1],5,0,7); ctx.fill(); }
      var weak=3*Math.PI/s.p;   // 약한 장 근사 Δφ = 3π·r_s/p (r_s=1 정규화) — p≫r_s 일 때만 맞는 근사식
      var pe=s.orb.peri, meas=null; if(pe.length>=2) meas=pe[pe.length-1]-pe[pe.length-2]-2*Math.PI;
      ctx.textAlign='center'; ctx.font='600 12.5px ui-monospace,monospace'; ctx.fillStyle='#dfeefb';
      ctx.fillText('측지선: d²u/dφ² + u = 1/p + (3/2)r_s·u²  (u=1/r, r_s=1)', W/2, rowY(H,3,0));
      ctx.font='700 13.5px ui-monospace,monospace';
      if(s.orb.captured){ ctx.fillStyle='#ff8a8a'; ctx.fillText('포획(낙하) — 별이 블랙홀 쪽으로 떨어졌습니다'+(s.p<6?' (p<6 에는 안정한 원궤도가 없습니다)':'. p를 키우거나 e를 줄이면 궤도가 버팁니다'), W/2, rowY(H,3,1)); }
      else if(meas===null){ ctx.fillStyle=DIM; ctx.fillText('궤도에서 근일점 두 개를 지나면 세차를 잽니다…', W/2, rowY(H,3,1)); }
      else { ctx.fillStyle=ORA; ctx.fillText('이 궤도에서 잰 세차 = '+meas.toFixed(3)+' rad = '+(meas*180/Math.PI).toFixed(1)+'°/공전', W/2, rowY(H,3,1)); }
      ctx.fillStyle=DIM; ctx.font='13px sans-serif';
      ctx.fillText('약한 장 근사 3π·r_s/p = '+weak.toFixed(3)+' rad = '+(weak*180/Math.PI).toFixed(1)+'°'+(meas!==null&&!s.orb.captured?'  (실측 ÷ 근사 = '+(meas/weak).toFixed(2)+') — p가 r_s에 비해 아주 클 때만 맞는 식':'  — p가 r_s에 비해 아주 클 때만 맞는 식'), W/2, rowY(H,3,2));
      E.tapHint(W/2, H*0.965, '화면 탭 = 궤도 리셋 · p를 줄일수록(가까울수록) 세차가 커집니다', true);
      E.big('측지선과 세차 — 수성 근일점 이동의 원리', '휘어진 시공간에서는 타원 궤도 자체가 돕니다.'); }
  },

  // ══════════ 30.5 우주의 시작 — 프리드만과 빅바운스 ══════════
  { id:'phys30_05',
    enter:function(E){ var self=this; this.s={om:0.315, ol:0.685, lqc:false};
      E.controls('<div class="ctrl"><label>물질 Ω_m</label><input type="range" id="om" min="0" max="2.5" step="0.005" value="0.315"><output id="omo">0.315</output>'
        +'<label style="margin-left:14px">암흑에너지 Ω_Λ</label><input type="range" id="ol" min="-0.6" max="1.6" step="0.005" value="0.685"><output id="olo">0.685</output></div>'
        +'<div class="ctrl" style="margin-top:4px"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;width:auto"><input type="checkbox" id="lq"> 루프양자우주론 보정 (1−ρ/ρ_c) — 빅뱅을 빅바운스로</label></div>');
      E.bind('#om','input',function(e){ self.s.om=+e.target.value; document.getElementById('omo').textContent=(+e.target.value).toFixed(3); E.blip(320,0.05); });
      E.bind('#ol','input',function(e){ self.s.ol=+e.target.value; document.getElementById('olo').textContent=(+e.target.value).toFixed(3); E.blip(360,0.05); });
      E.bind('#lq','change',function(e){ self.s.lqc=!!e.target.checked; E.blip(self.s.lqc?520:280,0.08); });
      E.setOn([]); },
    // 프리드만 방정식 (ȧ/a)² = H₀²(Ω_m/a³+Ω_r/a⁴+Ω_k/a²+Ω_Λ)·[lqc 시 (1−ρ/ρ_c)] 를 a 의 변화에 맞춰 걸음 폭을 조절하며 과거·미래로 적분.
    // ρ_c 는 현재 임계밀도의 1000배(그래프에서 바운스가 보이도록 낮춘 값) — 지금의 팽창에는 거의 영향이 없고 바운스는 아주 이른 시기에 일어난다. 결과는 슬라이더 값이 바뀔 때만 다시 계산.
    solve:function(){
      var s=this.s, key=[s.om,s.ol,s.lqc].join('_'); if(s._key===key) return s._sol;
      var Om=s.om, OL=s.ol, Or=8.6e-5, H0=67.4, TH=977.8/H0, Ec=1000;
      var Ok=1-Om-OL-Or;
      function E2(a){ return Om/(a*a*a) + Or/(a*a*a*a) + Ok/(a*a) + OL; }
      function F(a,sg){ var e=E2(a), f=s.lqc? e*(1-e/Ec) : e; return sg*a*Math.sqrt(Math.max(f,0))/TH; }
      function run(dir){ var a=1,t=0,sgn=1,pts=[[0,1]],bb=null,bounce=null,bounceA=null;
        for(var i=0;i<26000;i++){
          var e=E2(a), f=s.lqc? e*(1-e/Ec) : e;
          if(f<=0){ if(s.lqc && e/Ec>=1 && bounce==null){ bounce=t; bounceA=a; }   // 반사점(바운스·재수축 전환): 경계 안쪽으로 되돌린 뒤 방향을 뒤집는다
            for(var q=0;q<400&&f<=0;q++){ a*=(1-2e-3*sgn*dir); e=E2(a); f=s.lqc? e*(1-e/Ec) : e; } sgn=-sgn; }
          var dadt=Math.abs(F(a,1))+1e-12, h=dir*Math.min(0.004*TH, 0.02*a/dadt);
          var k1=F(a,sgn), k2=F(a+h/2*k1,sgn), k3=F(a+h/2*k2,sgn), k4=F(a+h*k3,sgn);
          a+=h/6*(k1+2*k2+2*k3+k4); t+=h;
          if(a<=1.5e-3){ bb=t; pts.push([t,0]); break; }
          if(a>3.8 || t>52 || t<-24){ pts.push([t,Math.min(a,3.9)]); break; }
          if(i%6===0) pts.push([t,a]);
        }
        return {pts:pts,bb:bb,bounce:bounce,bounceA:bounceA};
      }
      s._key=key; s._sol={past:run(-1), fut:run(1), Ok:Ok}; return s._sol;
    },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var sol=this.solve();
      var padL=W*0.09, padR=W*0.04, padT=Math.max(46,H*0.24), padB=Math.max(46,H*0.22);
      var Tmin=-22,Tmax=50,Amax=3.6;
      function X(t){ return padL+(t-Tmin)/(Tmax-Tmin)*(W-padL-padR); }
      function Y(a){ return (H-padB)-(a/Amax)*(H-padT-padB); }
      ctx.strokeStyle='rgba(255,255,255,0.10)'; ctx.fillStyle=DIM; ctx.font='13px ui-monospace,monospace'; ctx.textAlign='center';
      var t,a;
      for(t=-20;t<=50;t+=10){ ctx.beginPath(); ctx.moveTo(X(t),padT); ctx.lineTo(X(t),H-padB); ctx.stroke(); ctx.fillText(''+t, X(t), H-padB+16); }
      ctx.textAlign='right';
      for(a=0;a<=3.5;a+=0.5){ ctx.beginPath(); ctx.moveTo(padL,Y(a)); ctx.lineTo(W-padR,Y(a)); ctx.stroke(); ctx.fillText(a.toFixed(1), padL-8, Y(a)+4); }
      ctx.textAlign='center'; ctx.fillText('시간 (Gyr, 0=현재)', (padL+W-padR)/2, H-padB+34);
      ctx.save(); ctx.translate(padL-46,(padT+H-padB)/2); ctx.rotate(-Math.PI/2); ctx.fillText('척도인자 a', 0,0); ctx.restore();
      ctx.strokeStyle=YLW; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(X(0),padT); ctx.lineTo(X(0),H-padB); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=YLW; ctx.textAlign='left'; ctx.fillText('현재', X(0)+4, padT+12);
      var all=sol.past.pts.slice(1).reverse().concat(sol.fut.pts);
      ctx.strokeStyle=BLU; ctx.lineWidth=2.2; ctx.beginPath(); var started=false;
      all.forEach(function(pt){ var tt=pt[0], aa=pt[1]; if(tt<Tmin-1||tt>Tmax+1){ started=false; return; }
        var x=X(tt), y=Y(Math.min(aa,Amax*1.05)); if(started) ctx.lineTo(x,y); else { ctx.moveTo(x,y); started=true; } });
      ctx.stroke();
      var ageTxt='—', fateTxt='';
      if(sol.past.bounce!=null){ var tb=sol.past.bounce; ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(X(tb),Y(sol.past.bounceA),6,0,7); ctx.fill();
        ctx.textAlign='left'; ctx.fillText('빅바운스(특이점 없음)', X(tb)+8, Y(sol.past.bounceA)-12); ageTxt='바운스 후 '+(-tb).toFixed(2)+' Gyr'; }
      else if(sol.past.bb!=null){ ctx.fillStyle=YLW; ctx.beginPath(); ctx.arc(X(sol.past.bb),Y(0),6,0,7); ctx.fill();
        ctx.textAlign='left'; ctx.fillText('빅뱅(a→0, 시공간의 시작)', X(sol.past.bb)+8, Y(0)-10); ageTxt=(-sol.past.bb).toFixed(2)+' Gyr'; }
      var lastFut=sol.fut.pts[sol.fut.pts.length-1];
      if(sol.fut.bb!=null || lastFut[1]<0.5) fateTxt='재수축 → 빅크런치';
      else fateTxt = (s.ol>0? '가속 팽창(영원히)' : '감속 팽창 지속');
      ctx.textAlign='center'; ctx.font='600 12.5px ui-monospace,monospace'; ctx.fillStyle='#dfeefb';
      ctx.fillText('(ȧ/a)² = H₀²(Ω_m/a³+Ω_r/a⁴+Ω_k/a²+Ω_Λ)'+(s.lqc?'·(1−ρ/ρ_c)':''), W/2, 16);
      ctx.font='13.5px ui-monospace,monospace'; ctx.fillStyle=DIM;
      ctx.fillText('Ω_k = 1−ΣΩ = '+sol.Ok.toFixed(3)+' ('+(Math.abs(sol.Ok)<0.01?'평평':sol.Ok<0?'닫힘':'열림')+')   우주 나이: '+ageTxt+'   운명: '+fateTxt, W/2, 36);
      E.tapHint(W/2, H*0.965, 'Ω_Λ를 낮추면 팽창이 느려지고, 체크박스를 켜면 특이점이 사라집니다', true);
      E.big('우주의 시작 — 프리드만 방정식과 빅바운스', '시공간이 한 몸이므로 우주의 시작에서 시간·공간이 함께 시작합니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
