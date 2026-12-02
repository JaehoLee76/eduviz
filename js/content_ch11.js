/* 제11장 공간도형 — 11.1 공간좌표 · 11.2 공간벡터 · 11.3 구와 평면
   동작(behavior)만. 텍스트는 content/ch11.json
   ※ 3D는 등각투영(isometric)으로 2D 캔버스에 그림 */
(function(){
  var COSP=0.866, SINP=0.5, TAU=Math.PI*2;
  function view(E){ return { cx:E.W/2, cy:E.H*0.50, S:Math.min(E.H,E.W)*0.052 }; }
  // 3D(x: 좌앞, y: 우앞, z: 위 — 오른손 좌표계) → 화면
  function p3(v,x,y,z){ return [ v.cx+(y-x)*v.S*COSP, v.cy+(x+y)*v.S*SINP - z*v.S ]; }
  function line(ctx,a,b,col,w,dash){ ctx.strokeStyle=col; ctx.lineWidth=w||2; if(dash)ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); if(dash)ctx.setLineDash([]); }
  function axes(ctx,v,L){
    var o=p3(v,0,0,0);
    line(ctx,o,p3(v,L,0,0),'rgba(122,184,255,0.7)',2); // x
    line(ctx,o,p3(v,0,L,0),'rgba(143,227,181,0.7)',2); // y
    line(ctx,o,p3(v,0,0,L),'rgba(255,178,122,0.7)',2); // z
    ctx.font='600 14px sans-serif'; ctx.textAlign='center';
    ctx.fillStyle='#7ab8ff'; var px=p3(v,L+0.4,0,0); ctx.fillText('x',px[0],px[1]);
    ctx.fillStyle='#8fe3b5'; var py=p3(v,0,L+0.4,0); ctx.fillText('y',py[0],py[1]);
    ctx.fillStyle='#ffb27a'; var pz=p3(v,0,0,L+0.4); ctx.fillText('z',pz[0],pz[1]);
  }
  function arrow3(ctx,v,x,y,z,col){ var o=p3(v,0,0,0), p=p3(v,x,y,z);
    line(ctx,o,p,col,3); var ang=Math.atan2(p[1]-o[1],p[0]-o[0]);
    ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(p[0],p[1]);
    ctx.lineTo(p[0]-13*Math.cos(ang-0.4),p[1]-13*Math.sin(ang-0.4));
    ctx.lineTo(p[0]-13*Math.cos(ang+0.4),p[1]-13*Math.sin(ang+0.4)); ctx.fill(); }

  var scenes=[

  // ══════════ 11.1 공간좌표 ══════════
  { id:'ch11_01',
    enter:function(E){ this.s={z:3}; E.setOn([]);
      E.controls('<div class="ctrl"><label>높이 z</label><input type="range" id="pz" min="0" max="4" step="1" value="3"><output id="pzo">3</output></div>');
      var self=this; E.bind('#pz','input',function(e){ self.s.z=+e.target.value; document.getElementById('pzo').textContent=e.target.value; E.blip(440,0.1); }); },
    draw:function(E){ var ctx=E.ctx, v=view(E), x=3,y=2,z=this.s.z; axes(ctx,v,5);
      var base=p3(v,x,y,0), top=p3(v,x,y,z), o=p3(v,0,0,0);
      // 바닥 투영 경로
      line(ctx,o,p3(v,x,0,0),'rgba(244,160,192,0.5)',1.5,[4,4]);
      line(ctx,p3(v,x,0,0),base,'rgba(244,160,192,0.5)',1.5,[4,4]);
      line(ctx,base,top,'rgba(244,160,192,0.7)',2,[4,4]);
      ctx.fillStyle='rgba(244,160,192,0.8)'; ctx.beginPath(); ctx.arc(base[0],base[1],4,0,TAU); ctx.fill();
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(top[0],top[1],6,0,TAU); ctx.fill();
      ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(top[0],top[1],6,0,TAU); ctx.stroke();
      ctx.fillStyle='#f4f3ee'; ctx.font='600 15px sans-serif'; ctx.textAlign='left'; ctx.fillText('P('+x+', '+y+', '+z+')', top[0]+10, top[1]-6);
      // 원점에서 P 까지의 거리: 바닥 대각선(피타고라스 한 번) 위에 높이 z 를 얹어 한 번 더
      var dg=Math.sqrt(x*x+y*y), dist=Math.sqrt(dg*dg+z*z);
      line(ctx,o,base,'rgba(122,184,255,0.55)',1.5,[2,4]);
      line(ctx,o,top,'#8fe3b5',2.5);
      ctx.fillStyle='#8fe3b5'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('거리 OP: 바닥 대각선 √('+x+'² + '+y+'²) = '+dg.toFixed(2)+', 거기에 높이 '+z+'를 얹어 √('+dg.toFixed(2)+'² + '+z+'²) = '+dist.toFixed(2), 14, 26);
      E.big('P = (3, 2, '+z+')', '공간의 점은 좌표 3개 (x, y, z) — 평면(2개)에 높이가 하나 더'); }
  },

  // ══════════ 11.2 공간벡터 ══════════
  { id:'ch11_02',
    enter:function(E){ this.s={z:2}; E.setOn([]);
      E.controls('<div class="ctrl"><label>z 성분</label><input type="range" id="vz" min="0" max="4" step="1" value="2"><output id="vzo">2</output></div>');
      var self=this; E.bind('#vz','input',function(e){ self.s.z=+e.target.value; document.getElementById('vzo').textContent=e.target.value; E.blip(440,0.1); }); },
    draw:function(E){ var ctx=E.ctx, v=view(E), x=3,y=2,z=this.s.z, mag=Math.sqrt(x*x+y*y+z*z); axes(ctx,v,5);
      // 바닥 그림자 벡터
      line(ctx,p3(v,0,0,0),p3(v,x,y,0),'rgba(255,255,255,0.25)',2,[4,4]);
      line(ctx,p3(v,x,y,0),p3(v,x,y,z),'rgba(255,255,255,0.25)',1.5,[4,4]);
      arrow3(ctx,v,x,y,z,'#7ab8ff');
      var p=p3(v,x,y,z); ctx.fillStyle='#7ab8ff'; ctx.font='600 15px sans-serif'; ctx.textAlign='left'; ctx.fillText('v = (3, 2, '+z+')', p[0]+8, p[1]-8);
      E.big('v = (3, 2, '+z+'),  |v| = √(9+4+'+(z*z)+') = '+mag.toFixed(2), '공간벡터 — 9장의 모든 것이 z 하나 추가로 그대로! |v|=√(x²+y²+z²)'); }
  },

  // 11.2b 공간벡터 내적 — a=(1,2,2) 고정, b 는 a 와 (2,0,−1) 이 펼치는 평면 안에서 사이각 φ 로 돌림(|b|=√5)
  // φ=90° 에서 b=(2,0,−1) 이 되어 a·b=0 이 정확히 만들어진다.
  { id:'ch11_03',
    enter:function(E){ this.s={deg:45}; E.setOn([]);
      E.controls('<div class="ctrl"><label>a 와 b 의 사이각 φ</label><input type="range" id="bth" min="0" max="180" step="15" value="45"><output id="btho">45°</output></div>');
      var self=this; E.bind('#bth','input',function(e){ self.s.deg=+e.target.value; document.getElementById('btho').textContent=e.target.value+'°'; E.blip(440,0.1); }); },
    draw:function(E){ var ctx=E.ctx, v=view(E); axes(ctx,v,4);
      var ax=1, ay=2, az=2, phi=(this.s.deg||0)*Math.PI/180, k=Math.sqrt(5)/3;
      var bx=k*Math.cos(phi)*1 + Math.sin(phi)*2, by=k*Math.cos(phi)*2, bz=k*Math.cos(phi)*2 - Math.sin(phi)*1;
      var dot = ax*bx + ay*by + az*bz; if(Math.abs(dot)<1e-9) dot=0;     // 성분곱의 합 실계산
      function z0(t){ return Math.abs(t)<1e-9?0:t; }
      var bxs=z0(bx).toFixed(3), bys=z0(by).toFixed(3), bzs=z0(bz).toFixed(3);
      arrow3(ctx,v,ax,ay,az,'#7ab8ff'); arrow3(ctx,v,bx,by,bz,'#8fe3b5');
      var pa=p3(v,ax,ay,az), pb=p3(v,bx,by,bz);
      ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle='#7ab8ff'; ctx.fillText('a=(1, 2, 2)', pa[0]+8, pa[1]); ctx.fillStyle='#8fe3b5'; ctx.fillText('b', pb[0]+8, pb[1]);
      var perp = (dot===0);
      if(perp){ ctx.fillStyle='#ffb27a'; ctx.font='700 18px sans-serif'; ctx.textAlign='center';
        ctx.fillText('⟂ 수직!', v.cx+v.S*2.2, v.cy - v.S*4.4); }
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('b = ('+bxs+', '+bys+', '+bzs+'),  |b| = √5 = 2.236,  |a| = 3', 14, 26);
      var expr = 'a·b = 1·('+bxs+') + 2·('+bys+') + 2·('+bzs+') = '+dot.toFixed(2);
      E.big(expr, '내적도 성분 하나 추가 (9장 그대로) · b를 돌려 a·b가 0을 지날 때 두 벡터가 수직'+(perp?' — 지금 수직입니다 (b = (2, 0, −1))':'')); }
  },

  // ══════════ 11.3 구의 방정식 ══════════
  { id:'ch11_04',
    enter:function(E){ this.s={r:2.5}; E.setOn([]);
      E.controls('<div class="ctrl"><label>반지름 r</label><input type="range" id="sr" min="1" max="3" step="0.5" value="2.5"><output id="sro">2.5</output></div>');
      var self=this; E.bind('#sr','input',function(e){ self.s.r=+e.target.value; document.getElementById('sro').textContent=(+e.target.value); E.blip(440,0.1); }); },
    draw:function(E){ var ctx=E.ctx, v=view(E), r=this.s.r; axes(ctx,v,4);
      var o=p3(v,0,0,0);
      // 윤곽(구의 정투영 = 원)
      ctx.strokeStyle='rgba(122,184,255,0.6)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(o[0],o[1], r*v.S*Math.sqrt(2*COSP*COSP), 0, TAU); ctx.stroke();   // 정투영된 구의 윤곽 반지름 = r·√(투영행렬 행 크기²) = r·S·√1.5
      // 적도(z=0 원) → 타원
      ctx.strokeStyle='rgba(143,227,181,0.7)'; ctx.lineWidth=1.5; ctx.beginPath();
      for(var i=0;i<=60;i++){ var th=TAU*i/60, p=p3(v,r*Math.cos(th),r*Math.sin(th),0); if(i===0)ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1]); } ctx.stroke();
      // 자오선(x-z 평면 원)
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.lineWidth=1.5; ctx.beginPath();
      for(var j=0;j<=60;j++){ var ph=TAU*j/60, q=p3(v,r*Math.cos(ph),0,r*Math.sin(ph)); if(j===0)ctx.moveTo(q[0],q[1]); else ctx.lineTo(q[0],q[1]); } ctx.stroke();
      // 반지름선
      line(ctx,o,p3(v,r,0,0),'rgba(255,255,255,0.6)',1.5);
      var pr=p3(v,r,0,0); ctx.fillStyle='#dfeefb'; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('r = '+r, (o[0]+pr[0])/2, (o[1]+pr[1])/2-8);
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(o[0],o[1],3,0,TAU); ctx.fill();
      E.big('x² + y² + z² = '+(r*r), '구 = 중심에서 거리 r인 점들 (6장 원의 3차원판, 거리공식 z 추가)'); }
  },

  // 11.3b 평면과 법선
  { id:'ch11_05',
    enter:function(E){ this.s={th:25, ph:35}; E.setOn([]);
      E.controls(
        '<div class="ctrl"><label>법선 기울기 θ</label><input type="range" id="nth" min="0" max="70" step="1" value="25"><output id="ntho">25°</output></div>'+
        '<div class="ctrl"><label>법선 방위 φ</label><input type="range" id="nph" min="0" max="180" step="1" value="35"><output id="npho">35°</output></div>');
      var self=this;
      E.bind('#nth','input',function(e){ self.s.th=+e.target.value; document.getElementById('ntho').textContent=e.target.value+'°'; E.blip(440,0.1); });
      E.bind('#nph','input',function(e){ self.s.ph=+e.target.value; document.getElementById('npho').textContent=e.target.value+'°'; E.blip(420,0.1); }); },
    draw:function(E){ var ctx=E.ctx, v=view(E); axes(ctx,v,4);
      // 법선벡터 n = 단위벡터(구면좌표: θ=z로부터 기울기, φ=방위) → (a,b,c)
      var th=(this.s.th||0)*Math.PI/180, ph=(this.s.ph||0)*Math.PI/180;
      var a = Math.sin(th)*Math.cos(ph);
      var b = Math.sin(th)*Math.sin(ph);
      var c = Math.cos(th);
      // 평면이 점 P0=(0,0,h0)를 지나도록 → d = n·P0 = c*h0 (실계산)
      var h0 = 1.5, d = c*h0;
      // 평면 위 직교기저 u,w (n에 수직) 구성 (실계산)
      var hx, hy, hz; // n과 평행하지 않은 보조벡터
      if(Math.abs(c) < 0.9){ hx=0; hy=0; hz=1; } else { hx=1; hy=0; hz=0; }
      // u = normalize(h × n)
      var ux = hy*c - hz*b, uy = hz*a - hx*c, uz = hx*b - hy*a;
      var ul = Math.sqrt(ux*ux+uy*uy+uz*uz)||1; ux/=ul; uy/=ul; uz/=ul;
      // w = n × u  (n,u 모두에 수직, 단위)
      var wx = b*uz - c*uy, wy = c*ux - a*uz, wz = a*uy - b*ux;
      // 평면 중심 P0
      var P0x=0, P0y=0, P0z=h0;
      // 사각형 패치 4모서리 = P0 + s*u + t*w, s,t ∈ {-2,2}
      var sg=[[-2,-2],[2,-2],[2,2],[-2,2]];
      var corners = sg.map(function(g){
        var x=P0x+g[0]*ux+g[1]*wx, y=P0y+g[0]*uy+g[1]*wy, z=P0z+g[0]*uz+g[1]*wz;
        return p3(v,x,y,z); });
      ctx.fillStyle='rgba(122,184,255,0.16)'; ctx.strokeStyle='rgba(122,184,255,0.6)'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(corners[0][0],corners[0][1]); for(var i=1;i<4;i++)ctx.lineTo(corners[i][0],corners[i][1]); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 법선 벡터 (평면 중심에서 n 방향으로, 길이 2)
      var L=2;
      var ctr=p3(v,P0x,P0y,P0z), ntop=p3(v,P0x+a*L,P0y+b*L,P0z+c*L);
      line(ctx,ctr,ntop,'#ffb27a',3);
      var ang=Math.atan2(ntop[1]-ctr[1],ntop[0]-ctr[0]); ctx.fillStyle='#ffb27a';
      ctx.beginPath(); ctx.moveTo(ntop[0],ntop[1]); ctx.lineTo(ntop[0]-12*Math.cos(ang-0.4),ntop[1]-12*Math.sin(ang-0.4)); ctx.lineTo(ntop[0]-12*Math.cos(ang+0.4),ntop[1]-12*Math.sin(ang+0.4)); ctx.fill();
      ctx.fillStyle='#ffb27a'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('법선 n', ntop[0]+8, ntop[1]);
      ctx.fillStyle='#7ab8ff'; ctx.fillText('평면', corners[2][0]-30, corners[2][1]+4);
      // 평면이 지나는 고정점 P0 와 d = n·P0
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(ctr[0],ctr[1],4,0,TAU); ctx.fill();
      ctx.fillStyle='#fff'; ctx.font='600 13px sans-serif'; ctx.textAlign='right'; ctx.fillText('P₀(0, 0, 1.5)', ctr[0]-10, ctr[1]+18);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif';
      ctx.fillText('n = ('+a.toFixed(2)+', '+b.toFixed(2)+', '+c.toFixed(2)+') (길이 1로 맞춘 법선),  d = n·P₀ = '+a.toFixed(2)+'·0 + '+b.toFixed(2)+'·0 + '+c.toFixed(2)+'·1.5 = '+d.toFixed(2), 14, 26);
      var eq = a.toFixed(2)+'x + '+b.toFixed(2)+'y + '+c.toFixed(2)+'z = '+d.toFixed(2);
      E.big(eq, '계수 (a,b,c)='+'('+a.toFixed(2)+', '+b.toFixed(2)+', '+c.toFixed(2)+') 가 곧 법선 n — 법선을 돌리면 평면이 그에 수직으로 기웁니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
