/* 물리학 제1장 운동학 — 위치·속도·가속도·등가속도·자유낙하·포물선
   동작(behavior)만. 텍스트는 content/phys1.json. 엔진(js/engine.js) 공유.
   골든룰: 화면 표시 수치는 전부 실제 운동학 식으로 계산. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', G=9.8;

  var scenes=[

  // ══════════ 1.1 위치·변위·거리 ══════════
  { id:'phys1_01',
    enter:function(E){ this.s={p:0.5}; E.NL.range(0,10);
      E.controls('<div class="ctrl"><label>시간의 흐름 (출발→도착)</label><input type="range" id="pp" min="0" max="1" step="0.02" value="0.5"><output id="ppo">0.50</output></div>');
      var self=this; E.bind('#pp','input',function(e){ self.s.p=+e.target.value; document.getElementById('ppo').textContent=(+e.target.value).toFixed(2); E.blip(360+self.s.p*200,0.08); }); E.setOn([]); },
    back:function(E){ if(!E.frozen) E.NL.step(); E.NL.draw({integers:true}); },
    draw:function(E){ var p=this.s.p, ctx=E.ctx, y=E.NL.yy(); var OUT=8, BACK=3;
      // 실제 경로: 0→8(전반) → 8→3(후반). 거리=걸은 총길이, 변위=시작→현재 직선(전부 실측)
      var x, dist;
      if(p<=0.5){ x=OUT*(p/0.5); dist=x; }
      else { x=OUT-(OUT-BACK)*((p-0.5)/0.5); dist=OUT+(OUT-x); }
      var gone = p<=0.5 ? x : OUT;                 // 오른쪽으로 간 최대 지점
      function head(px,yy,dir,col){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(px,yy); ctx.lineTo(px-10*dir,yy-5); ctx.lineTo(px-10*dir,yy+5); ctx.fill(); }
      // ── 갈 때(윗줄, 초록 ▶): 0 → gone ──
      var yo=y-17;
      ctx.strokeStyle=GRN; ctx.lineWidth=7; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(E.NL.px(0),yo); ctx.lineTo(E.NL.px(gone),yo); ctx.stroke(); ctx.lineCap='butt';
      if(gone>0.2){ head(E.NL.px(gone),yo,1,GRN); ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('갈 때 '+gone.toFixed(1)+' m', (E.NL.px(0)+E.NL.px(gone))/2, yo-8); }
      // ── 올 때(아랫줄, 파랑 ◀): 8 → x  (되돌아올 때만) ──
      if(p>0.5){ var yb=y+17;
        ctx.strokeStyle=BLU; ctx.lineWidth=7; ctx.lineCap='round';
        ctx.beginPath(); ctx.moveTo(E.NL.px(OUT),yb); ctx.lineTo(E.NL.px(x),yb); ctx.stroke(); ctx.lineCap='butt';
        head(E.NL.px(x),yb,-1,BLU); ctx.fillStyle=BLU; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('올 때 '+(OUT-x).toFixed(1)+' m', (E.NL.px(OUT)+E.NL.px(x))/2, yb+18); }
      // ── 변위(주황 직선, 시작→현재): 맨 위 ──
      var ya=y-46;
      ctx.strokeStyle=ORA; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(E.NL.px(0),ya); ctx.lineTo(E.NL.px(x),ya); ctx.stroke();
      head(E.NL.px(x),ya,(x>=0?1:-1),ORA); ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('변위 '+(x>=0?'+':'')+x.toFixed(1)+' m', (E.NL.px(0)+E.NL.px(x))/2, ya-7);
      // ── 시작점 · 주자 ──
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('시작', E.NL.px(0), y+40);
      E.NL.dot(x,GRN,9);
      E.big('걸은 거리 = '+dist.toFixed(1)+' m,   변위 = '+(x>=0?'+':'')+x.toFixed(1)+' m', '초록=갈 때 길, 파랑=올 때 길 — 둘을 더한 실제 걸은 길이가 거리. 주황 직선(시작→현재)이 변위. 8까지 갔다 3으로 오면 거리는 13 m라도 변위는 +3 m!'); }
  },

  // ══════════ 1.2 속도 = x-t 그래프의 기울기 (미분 연결) ══════════
  { id:'phys1_02',
    enter:function(E){ this.s={t:1.5,dt:1.0}; E.Plot.range(0,4.3,0,19).lab('t (초)','x (m)');
      E.controls('<div class="ctrl"><label>시각 t (초)</label><input type="range" id="tt" min="0.3" max="3" step="0.1" value="1.5"><output id="tto">1.5</output>'
        +'<label style="margin-left:14px">두 시각의 간격 Δt (초)</label><input type="range" id="dd" min="0.1" max="1.3" step="0.1" value="1.0"><output id="ddo">1.0</output></div>');
      var self=this; E.bind('#tt','input',function(e){ self.s.t=+e.target.value; document.getElementById('tto').textContent=(+e.target.value).toFixed(1); E.blip(400+self.s.t*80,0.08); });
      E.bind('#dd','input',function(e){ self.s.dt=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value).toFixed(1); E.blip(520-self.s.dt*120,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, t=this.s.t, dt=this.s.dt; P.axes();
      function x(tt){ return tt*tt; }          // 위치 x(t)=t² (m, 초 단위) — 일정하게 빨라지는 운동의 대표 곡선
      P.curve(x,BLU);
      var xa=x(t), xb=x(t+dt), vavg=(xb-xa)/dt;                                   // 평균 속도: 두 점을 잇는 할선의 기울기
      var h=1e-4, vinst=(x(t+h)-x(t-h))/(2*h);                                    // 순간 속도: 아주 짧은 간격(10⁻⁴ 초)의 평균 = 접선의 기울기
      // 할선(두 점을 잇는 선, 초록 점선)
      var ext=0.35; ctx.strokeStyle='rgba(143,227,181,0.85)'; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.beginPath();
      ctx.moveTo(P.X(t-ext),P.Y(xa-vavg*ext)); ctx.lineTo(P.X(t+dt+ext),P.Y(xb+vavg*ext)); ctx.stroke(); ctx.setLineDash([]);
      // 접선(주황, 기울기 = 순간 속도)
      var w2=1.0; ctx.strokeStyle=ORA; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(P.X(t-w2),P.Y(xa-vinst*w2)); ctx.lineTo(P.X(t+w2),P.Y(xa+vinst*w2)); ctx.stroke();
      P.dot(t,xa,GRN);
      ctx.fillStyle='#10141a'; ctx.strokeStyle=GRN; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(P.X(t+dt),P.Y(xb),6,0,7); ctx.fill(); ctx.stroke();
      var g=P.geom(), ax=P.X(t), ay=P.Y(xa), rightSpace=g.right-ax;
      var le=rightSpace>230; ctx.textAlign=le?'left':'right'; var ox=le?12:-12;
      ctx.fillStyle=GRN; ctx.font='13px sans-serif';
      ctx.fillText('평균 속도 = Δx/Δt = '+(xb-xa).toFixed(2)+' ÷ '+dt.toFixed(1)+' = '+vavg.toFixed(2)+' m/s', ax+ox, ay-42);
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.fillText('순간 속도 = 접선 기울기 = '+vinst.toFixed(2)+' m/s', ax+ox, ay-24);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('x = t² = '+xa.toFixed(2)+' m  (t = '+t.toFixed(1)+' 초)', ax+ox, ay-8);
      E.big('평균 속도 '+vavg.toFixed(2)+' → 순간 속도 '+vinst.toFixed(2)+' m/s', ''); }
  },

  // ══════════ 1.3 가속도 = v-t 그래프의 기울기 ══════════
  { id:'phys1_03',
    enter:function(E){ this.s={a:2,dt:2}; E.Plot.range(0,5,-9,22).lab('t (초)','v (m/s)');
      E.controls('<div class="ctrl"><label>가속도 a (m/s²)</label><input type="range" id="aa" min="-2" max="4" step="0.5" value="2"><output id="aao">2</output>'
        +'<label style="margin-left:14px">기울기를 재는 간격 Δt (초)</label><input type="range" id="dd" min="1" max="4" step="0.5" value="2"><output id="ddo">2.0</output></div>');
      var self=this; E.bind('#aa','input',function(e){ self.s.a=+e.target.value; document.getElementById('aao').textContent=(+e.target.value); E.blip(360+(self.s.a+2)*60,0.1); });
      E.bind('#dd','input',function(e){ self.s.dt=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value).toFixed(1); E.blip(380,0.08); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, a=this.s.a, v0=2, dt=this.s.dt; P.axes();
      function v(t){ return v0+a*t; }
      P.curve(v,BLU);
      // 기울기 삼각형(가속도): t=1 에서 Δt 만큼
      var t1=1, t2=1+dt, vy1=v(t1), vy2=v(t2);
      ctx.strokeStyle='rgba(255,178,122,0.8)'; ctx.lineWidth=1.5; ctx.setLineDash([4,3]);
      ctx.beginPath(); ctx.moveTo(P.X(t1),P.Y(vy1)); ctx.lineTo(P.X(t2),P.Y(vy1)); ctx.lineTo(P.X(t2),P.Y(vy2)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center';
      ctx.fillText('Δt='+dt.toFixed(1), (P.X(t1)+P.X(t2))/2, P.Y(vy1)+(vy2>=vy1?16:-8));
      ctx.textAlign='left'; ctx.fillText('Δv='+((vy2-vy1)).toFixed(1), P.X(t2)+6, (P.Y(vy1)+P.Y(vy2))/2);
      P.dot(0,v0,GRN); ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('v₀ = '+v0+' m/s', P.X(0)+10, P.Y(v0)-10);
      // 속도가 0 이 되는 순간(감속하는 경우)
      var g=P.geom(), note;
      if(a<0){ var tz=-v0/a; ctx.strokeStyle='rgba(240,136,138,0.7)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(P.X(tz),P.Y(0)); ctx.lineTo(P.X(tz),P.Y(v(tz))); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#f0888a'; ctx.beginPath(); ctx.arc(P.X(tz),P.Y(0),5,0,7); ctx.fill(); ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('v=0 (t='+tz.toFixed(1)+' s)', P.X(tz), P.Y(0)-10);
        note='속도(+)와 가속도(−)가 반대 방향이라 점점 느려지다가 t = '+tz.toFixed(1)+' 초에 멈추고, 그 뒤로는 속도가 음수 — 거꾸로 움직입니다.'; }
      else if(a>0) note='속도(+)와 가속도(+)가 같은 방향이라 점점 빨라집니다.';
      else note='가속도가 0 이라 속도가 변하지 않는 등속입니다.';
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText(note, g.left+8, g.top+16);
      E.big('가속도 a = Δv/Δt = '+(vy2-vy1).toFixed(1)+' ÷ '+dt.toFixed(1)+' = '+((vy2-vy1)/dt).toFixed(1)+' m/s²', ''); }
  },

  // ══════════ 1.4 등가속도 운동 — v-t 넓이 = 변위 ══════════
  { id:'phys1_04',
    enter:function(E){ this.s={t:3,a:2,n:6}; E.Plot.range(0,6,0,20).lab('t (초)','v (m/s)');
      E.controls('<div class="ctrl"><label>경과 시간 t (초)</label><input type="range" id="et" min="0.2" max="6" step="0.2" value="3"><output id="eto">3.0</output>'
        +'<label style="margin-left:14px">가속도 a (m/s²)</label><input type="range" id="ea" min="0" max="3" step="0.5" value="2"><output id="eao">2.0</output>'
        +'<label style="margin-left:14px">조각 수 n</label><input type="range" id="en" min="1" max="30" step="1" value="6"><output id="eno">6</output></div>');
      var self=this; E.bind('#et','input',function(e){ self.s.t=+e.target.value; document.getElementById('eto').textContent=(+e.target.value).toFixed(1); E.blip(400+self.s.t*40,0.08); });
      E.bind('#ea','input',function(e){ self.s.a=+e.target.value; document.getElementById('eao').textContent=(+e.target.value).toFixed(1); E.blip(360,0.08); });
      E.bind('#en','input',function(e){ self.s.n=+e.target.value; document.getElementById('eno').textContent=e.target.value; E.blip(300+self.s.n*8,0.06); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, ctx=E.ctx, t=this.s.t, a=this.s.a, n=this.s.n, v0=2;
      var ymax=Math.max(8,Math.ceil((v0+a*6)/4)*4+2); P.range(0,6,0,ymax).lab('t (초)','v (m/s)'); P.axes();
      function v(tt){ return v0+a*tt; }
      // v-t 아래 넓이(0..t) = 변위 — 매끈한 채움
      ctx.fillStyle='rgba(95,214,168,0.18)'; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0));
      for(var k=0;k<=40;k++){ var tk=t*k/40; ctx.lineTo(P.X(tk),P.Y(v(tk))); }
      ctx.lineTo(P.X(t),P.Y(0)); ctx.closePath(); ctx.fill();
      // n 조각: 각 조각 시작 순간의 속도 × 조각 시간(직사각형)을 전부 더한다
      var S=0, w=t/n; ctx.strokeStyle='rgba(255,178,122,0.9)'; ctx.fillStyle='rgba(255,178,122,0.22)'; ctx.lineWidth=1.2;
      for(var i=0;i<n;i++){ var ti=i*w, vi=v(ti); S+=vi*w; ctx.fillRect(P.X(ti),P.Y(vi),P.X(ti+w)-P.X(ti),P.Y(0)-P.Y(vi)); ctx.strokeRect(P.X(ti),P.Y(vi),P.X(ti+w)-P.X(ti),P.Y(0)-P.Y(vi)); }
      P.curve(v,BLU);
      var disp=v0*t+0.5*a*t*t, vt=v(t), area=(v0+vt)/2*t;
      P.dot(t,vt,GRN);
      // 트랙 위 물체(상단)
      var trkY=E.H*0.16, x0=P.X(0), x1=P.X(6), bx=x0+(x1-x0)*(disp/(v0*6+0.5*a*36));
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0,trkY); ctx.lineTo(x1,trkY); ctx.stroke();
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(bx,trkY,7,0,7); ctx.fill();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('이동한 물체 (변위 '+disp.toFixed(1)+' m)', (x0+x1)/2, trkY-12);
      var g=P.geom(); ctx.textAlign='left'; ctx.font='13px sans-serif';
      ctx.fillStyle=ORA; ctx.fillText('직사각형 '+n+'개의 합 = '+S.toFixed(2)+' m  (조각을 늘리면 아래 값에 가까워집니다)', g.left+8, g.top+16);
      ctx.fillStyle=GRN; ctx.fillText('사다리꼴 넓이 (v₀+v)/2·t = ('+v0+'+'+vt.toFixed(1)+')/2·'+t.toFixed(1)+' = '+area.toFixed(2)+' m', g.left+8, g.top+34);
      ctx.fillStyle=BLU; ctx.fillText('식 v₀t + ½at² = '+v0+'·'+t.toFixed(1)+' + ½·'+a.toFixed(1)+'·'+t.toFixed(1)+'² = '+disp.toFixed(2)+' m', g.left+8, g.top+52);
      ctx.fillStyle=DIM; ctx.fillText('v² = '+(vt*vt).toFixed(2)+',  v₀² + 2ax = '+(v0*v0+2*a*disp).toFixed(2)+'   (v₀ = '+v0+' m/s)', g.left+8, g.top+70);
      E.big('변위 x = v₀t + ½at² = '+disp.toFixed(1)+' m', ''); }
  },

  // ══════════ 1.5 자유낙하 — 질량 무관, g로 떨어진다 ══════════
  { id:'phys1_05',
    enter:function(E){ this.s={t:0.8}; E.setOn([]);
      E.controls('<div class="ctrl"><label>낙하 시간 t (초)</label><input type="range" id="ft" min="0" max="1.8" step="0.05" value="0.8"><output id="fto">0.80</output></div>');
      var self=this; E.bind('#ft','input',function(e){ self.s.t=+e.target.value; document.getElementById('fto').textContent=(+e.target.value).toFixed(2); E.blip(500-self.s.t*120,0.08); }); },
    draw:function(E){ var ctx=E.ctx, t=this.s.t, W=E.W, H=E.H, h0=15;   // 15 m 높이, 위쪽이 +
      var topY=H*0.20, botY=H*0.78, scale=(botY-topY)/h0;
      // 두 공의 질량이 다르다: 땅이 당기는 힘 F=mg 를 질량 m 으로 나눠 가속도를 구하고 1/600 초씩 쌓는다
      function fall(m){ var y=h0, v=0, a=0, dt=1/600, n=Math.round(t/dt); for(var i=0;i<n;i++){ a=(m*G)/m; v+=a*dt; y-=v*dt; if(y<=0){ y=0; break; } } return {y:y,v:v,a:a}; }
      var balls=[{n:'가벼운 공',m:0.2,col:GRN,x:W*0.40,r:8},{n:'무거운 공',m:5,col:ORA,x:W*0.60,r:12}];
      balls.forEach(function(b){ var f=fall(b.m); b.f=f; var px=b.x, py=topY+(h0-f.y)*scale;
        ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=1; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(px,topY); ctx.lineTo(px,py); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=b.col; ctx.beginPath(); ctx.arc(px,py,b.r,0,7); ctx.fill();
        ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(b.n+' ('+b.m+' kg)', px, topY-10); });
      // 지면
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(W*0.28,botY); ctx.lineTo(W*0.72,botY); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('지면 (y = 0)', W*0.28, botY+16);
      var y=balls[0].f.y, v=balls[0].f.v, midPy=topY+(h0-y)*scale;
      ctx.fillStyle='#dfeefb'; ctx.font='12px sans-serif'; ctx.textAlign='center';
      ctx.fillText('y = '+y.toFixed(1)+' m', W*0.50, midPy-6);
      ctx.fillStyle=ORA; ctx.fillText('v = '+v.toFixed(1)+' m/s', W*0.50, midPy+14);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('공기가 없는 공간 · 위쪽을 + 로 잡습니다 · 가속도 a = F/m = mg/m = '+balls[0].f.a.toFixed(1)+' m/s² (두 공 모두)', W*0.06, H*0.93);
      E.big('높이 y = '+y.toFixed(1)+' m,  속력 v = '+v.toFixed(1)+' m/s  (두 공 똑같이)', ''); }
  },

  // ══════════ 1.6 포물선 운동 — 발사각과 사거리 ══════════
  { id:'phys1_06', hudOff:true,
    enter:function(E){ this.s={ang:45}; E.setOn([]);
      E.controls('<div class="ctrl"><label>발사각 θ (도)</label><input type="range" id="ag" min="15" max="75" step="5" value="45"><output id="ago">45</output></div>');
      var self=this; E.bind('#ag','input',function(e){ self.s.ang=+e.target.value; document.getElementById('ago').textContent=(+e.target.value); E.blip(360+self.s.ang*4,0.08); }); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, ang=this.s.ang*Math.PI/180, v0=20;
      function traj(a){ return function(k){ var T=2*v0*Math.sin(a)/G, tk=k/40*T; return [v0*Math.cos(a)*tk, v0*Math.sin(a)*tk-0.5*G*tk*tk]; }; }
      var R=v0*v0*Math.sin(2*ang)/G, Hmax=v0*v0*Math.sin(ang)*Math.sin(ang)/(2*G), T=2*v0*Math.sin(ang)/G;
      var Rmax=v0*v0/G;   // 45도 최대 사거리
      var ox=W*0.12, oy=H*0.76, sc=Math.min((W*0.74)/Rmax, (H*0.60)/(v0*v0*Math.sin(75*Math.PI/180)*Math.sin(75*Math.PI/180)/(2*G)));   // 가로·세로 같은 눈금
      function line(fn,col,wd,dash){ ctx.strokeStyle=col; ctx.lineWidth=wd; ctx.setLineDash(dash||[]); ctx.beginPath(); for(var k=0;k<=40;k++){ var p=fn(k); if(k===0)ctx.moveTo(ox+p[0]*sc,oy-p[1]*sc); else ctx.lineTo(ox+p[0]*sc,oy-p[1]*sc); } ctx.stroke(); ctx.setLineDash([]); }
      // 지면
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(ox-10,oy); ctx.lineTo(ox+Rmax*sc+10,oy); ctx.stroke();
      line(traj(Math.PI/4),'rgba(255,255,255,0.14)',1);                 // 45도 기준 자취(옅게)
      var comp=(90-this.s.ang)*Math.PI/180;
      if(this.s.ang!==45){ line(traj(comp),'rgba(244,160,192,0.7)',1.5,[5,4]); }   // 짝이 되는 각(90°−θ) — 사거리가 같다
      line(traj(ang),GRN,2.5);                                          // 현재 각도 자취
      // 발사 벡터
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang)*40,oy-Math.sin(ang)*40); ctx.stroke();
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v₀ = '+v0+' m/s', ox+Math.cos(ang)*44, oy-Math.sin(ang)*44-2);
      // 최고점 높이 표시
      var apexX=ox+(R/2)*sc, apexY=oy-Hmax*sc;
      ctx.strokeStyle='rgba(122,184,255,0.4)'; ctx.lineWidth=1; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(apexX,oy); ctx.lineTo(apexX,apexY); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=BLU; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('최고 H = '+Hmax.toFixed(1)+' m', apexX+5, apexY+4);
      // 착지점
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(ox+R*sc,oy,6,0,7); ctx.fill();
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('사거리 R = '+R.toFixed(1)+' m', ox+R*sc, oy+20);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('지면', ox+10, oy+20);
      var note='공기 저항 없음 · g = '+G+' m/s² · 비행시간 T = '+T.toFixed(2)+' 초 · 쏜 높이와 떨어지는 높이가 같음';
      ctx.fillStyle=DIM; ctx.fillText(note, W*0.06, H*0.94);
      if(this.s.ang!==45){ ctx.fillStyle='rgba(244,160,192,0.9)'; ctx.fillText('분홍 점선 = '+(90-this.s.ang)+'° 로 쏠 때 (사거리 '+(v0*v0*Math.sin(2*comp)/G).toFixed(1)+' m)', W*0.06, H*0.94-18); }
      E.big('θ='+this.s.ang+'°  →  사거리 R = '+R.toFixed(1)+' m,  최고 '+Hmax.toFixed(1)+' m', ''); }
  },

  // ─── 심화: 상대속도 (강 건너는 보트) ───
  { id:'phys1_01_relv', branchOf:'phys1_01', ord:1, hudOff:true,
    enter:function(E){ var self=this; this.s={vb:2,vc:1.2,ang:90,y:0};
      E.controls('<div class="ctrl"><label>배 속도 vb</label><input type="range" id="vb" min="0.5" max="4" step="0.2" value="2"><output id="vbo">2.0</output>'
        +'<label style="margin-left:14px">물살 속도 vc</label><input type="range" id="cc" min="0" max="3" step="0.2" value="1.2"><output id="cco">1.2</output>'
        +'<label style="margin-left:14px">뱃머리 각도 (도)</label><input type="range" id="ag" min="40" max="140" step="5" value="90"><output id="ago">90</output></div>');
      E.bind('#vb','input',function(e){ self.s.vb=+e.target.value; document.getElementById('vbo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.07); });
      E.bind('#cc','input',function(e){ self.s.vc=+e.target.value; document.getElementById('cco').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#ag','input',function(e){ self.s.ang=+e.target.value; document.getElementById('ago').textContent=e.target.value; E.blip(380,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, vb=s.vb, th=s.ang*Math.PI/180, width=6;
      var vx=vb*Math.cos(th)+s.vc, vy=vb*Math.sin(th);
      if(!E.frozen){ if(vy>0.05){ s.y += vy*(1/60); } if(s.y>width){ s.y=0; } }
      // ── 전체 박스 = 강물 ──
      var rl=W*0.08, rr=W*0.94, rtop=H*0.16, rbot=H*0.86;
      ctx.fillStyle='rgba(86,148,214,0.18)'; ctx.fillRect(rl,rtop,rr-rl,rbot-rtop);
      ctx.fillStyle='rgba(118,98,68,0.5)'; ctx.fillRect(rl,rtop-11,rr-rl,11); ctx.fillRect(rl,rbot,rr-rl,11);   // 양 기슭
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('▲ 도착 기슭', rl+4, rtop-16); ctx.fillText('출발 기슭', rl+4, rbot+24);
      // 물살 흐름선(오른쪽으로 흐름, 세기=물살속도, 흐르는 애니)
      var flow=(E.frame*(1+s.vc))%50; ctx.strokeStyle='rgba(120,182,255,0.42)'; ctx.fillStyle='rgba(120,182,255,0.42)'; ctx.lineWidth=2;
      for(var ry=rtop+24; ry<rbot-10; ry+=30){ for(var fx=rl+8+flow; fx<rr-28; fx+=76){ var len=14+s.vc*7;
        ctx.beginPath(); ctx.moveTo(fx,ry); ctx.lineTo(fx+len,ry); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx+len,ry); ctx.lineTo(fx+len-6,ry-3); ctx.lineTo(fx+len-6,ry+3); ctx.fill(); } }
      // ── 보트 위치(출발 기슭→도착 기슭, 물살에 하류로 떠내려감) ──
      var scY=(rbot-rtop)/width, driftRate=vx/Math.max(0.01,vy);
      var startX=W*0.24, bx=startX+s.y*driftRate*scY, by=rbot-s.y*scY; bx=Math.max(rl+16,Math.min(rr-16,bx));
      ctx.strokeStyle='rgba(255,178,122,0.55)'; ctx.setLineDash([4,4]); ctx.lineWidth=1.5;   // 지나온 항적
      ctx.beginPath(); ctx.moveTo(startX,rbot); ctx.lineTo(bx,by); ctx.stroke(); ctx.setLineDash([]);
      // 속도 벡터(보트에서 — 초록 뱃머리·파랑 물살·주황 합속도)
      var K=20; function arr(dx,dy,col,wd){ ctx.strokeStyle=col; ctx.lineWidth=wd||3; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+dx,by+dy); ctx.stroke(); var a=Math.atan2(dy,dx); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(bx+dx,by+dy); ctx.lineTo(bx+dx-9*Math.cos(a-0.42),by+dy-9*Math.sin(a-0.42)); ctx.lineTo(bx+dx-9*Math.cos(a+0.42),by+dy-9*Math.sin(a+0.42)); ctx.fill(); }
      arr(vb*Math.cos(th)*K, -vb*Math.sin(th)*K, GRN); arr(s.vc*K,0,BLU); arr(vx*K,-vy*K,ORA,3.5);
      // 보트(명확한 배 모양, 뱃머리=heading 방향)
      ctx.save(); ctx.translate(bx,by); ctx.rotate(-th); ctx.fillStyle=ORA; ctx.strokeStyle='#22150c'; ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(15,0); ctx.lineTo(-6,-8); ctx.lineTo(-11,0); ctx.lineTo(-6,8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      // 각도 기준: 0° = 물살이 흐르는 쪽(오른쪽), 뱃머리 각도 θ 는 거기서 위쪽으로 잰다
      ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=1.2; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+44,by); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=GRN; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(bx,by,30,-th,0); ctx.stroke();
      ctx.fillStyle=GRN; ctx.font='12.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('θ', bx+34, by-8);
      // ── 범례(라벨 겹침 방지: 색·이름·값 한 곳에) ──
      var vmag=Math.hypot(vx,vy), lx=rl+12, ly=rtop+14;
      ctx.fillStyle='rgba(10,12,20,0.7)'; ctx.fillRect(lx-8,ly-4,214,96);
      ctx.font='12.5px sans-serif'; ctx.textAlign='left';
      function leg(i,col,name,val){ var yy=ly+15+i*21; ctx.strokeStyle=col; ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(lx,yy-4); ctx.lineTo(lx+24,yy-4); ctx.stroke(); ctx.fillStyle=col; ctx.fillText(name+' = '+val, lx+32, yy); }
      leg(0,GRN,'배 속도',vb.toFixed(1)+' m/s'); leg(1,BLU,'물살',s.vc.toFixed(1)+' m/s'); leg(2,ORA,'합속도',vmag.toFixed(1)+' m/s');
      ctx.fillStyle=DIM; ctx.fillText('맞은편 성분 vy = '+vy.toFixed(2)+' m/s', lx+32, ly+15+3*21);
      // 건너기 시간·떠내려간 거리: 건너는 시간은 합속도가 아니라 맞은편 방향 성분으로 정해진다
      var crossT=vy>0.05?width/vy:Infinity, drift=vy>0.05?vx*crossT:0;
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText(isFinite(crossT)?('강폭 '+width+' m ÷ 맞은편 성분 '+vy.toFixed(2)+' = '+crossT.toFixed(1)+'초 · 하류로 '+drift.toFixed(1)+' m 떠내려감'):'물살과 평행 — 못 건넘', (rl+rr)/2, rbot+24);
      var straight=(s.vc<=vb)?Math.acos(-s.vc/vb)*180/Math.PI:null;
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='right';
      ctx.fillText('θ = '+s.ang+'° (0° = 물살 방향, 90° = 맞은편 정면)', rr-6, rtop+16);
      ctx.fillText(straight==null?'물살이 배보다 세서 곧장 건널 수 없음':'곧장 건너려면 θ = '+straight.toFixed(0)+'°', rr-6, rtop+34);
      E.tapHint(W/2, H*0.93, '뱃머리 각도·물살을 바꿔 보세요', true);
      E.big('배는 어디로 갈까? 합속도 ≈ '+vmag.toFixed(1)+' m/s', ''); }
  },

  // ─── 심화: 종단속도 (공기저항, 엔진 적분) ───
  { id:'phys1_05_drag', branchOf:'phys1_05', ord:1,
    enter:function(E){ var self=this; this.s={c:2,t0:0};
      var w=PhysLab.world({g:9.8}); this.s.w=w;
      var b=w.add({x:0,y:14,m:1,r:0.3,color:GRN}); this.s.b=b;
      w.force(PhysLab.F.drag(b,self.s.c)); this.s.hist=[];
      E.controls('<div class="ctrl"><label>공기저항 계수 c (N·s/m)</label><input type="range" id="cc" min="1.5" max="4" step="0.5" value="2"><output id="cco">2.0</output></div>');
      E.bind('#cc','input',function(e){ self.s.c=+e.target.value; w.clearForces(); w.force(PhysLab.F.drag(b,self.s.c)); b.y=14; b.vy=0; w.t=0; self.s.hist=[]; document.getElementById('cco').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, w=s.w, b=s.b, ctx=E.ctx, W=E.W, H=E.H, NH=420;
      w.step(1/60,6); if(b.y<0.3){ b.y=14; b.vy=0; w.t=0; s.hist=[]; }
      var spd=-b.vy, vt=1*9.8/s.c;   // 종단속도 mg/c (질량 1 kg)
      if(!E.frozen){ s.hist.push(spd); if(s.hist.length>NH) s.hist.shift(); }
      var topY=H*0.16, botY=H*0.80, scale=(botY-topY)/15, cx=W*0.22;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-40,botY); ctx.lineTo(cx+40,botY); ctx.stroke();
      var py=botY-b.y*scale; ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(cx,py,9,0,7); ctx.fill();
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText('v = '+spd.toFixed(1)+' m/s', cx-12, py+4);
      // 저항(위)·중력(아래) 화살표 + 이름표
      var fDrag=s.c*spd, fGrav=1*9.8;
      ctx.strokeStyle=PNK; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx,py); ctx.lineTo(cx,py-Math.min(40,fDrag*3)); ctx.stroke();
      ctx.fillStyle=PNK; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('저항 cv = '+fDrag.toFixed(1)+' N', cx+10, py-14);
      ctx.strokeStyle=ORA; ctx.beginPath(); ctx.moveTo(cx,py); ctx.lineTo(cx,py+30); ctx.stroke();
      ctx.fillStyle=ORA; ctx.fillText('중력 mg = '+fGrav.toFixed(1)+' N', cx+10, py+22);
      ctx.fillStyle=DIM; ctx.textAlign='center'; ctx.fillText('지면', cx, botY+14);
      ctx.textAlign='left'; ctx.fillText('공의 질량 m = 1 kg', cx-40, topY-14);
      // v-t 그래프 + 종단속도 점근선 (가로 = 떨어뜨린 뒤 흐른 시간 0~'+(NH/60)+'초)
      var gx0=W*0.50, gx1=W*0.93, gy0=H*0.78, gh=H*0.5, vmax=1*9.8/1;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v',gx0+3,gy0-gh+4); ctx.fillText('t (0~'+(NH/60)+'초)',gx1-62,gy0+14);
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.setLineDash([5,4]); var vty=gy0-(vt/vmax)*gh; ctx.beginPath(); ctx.moveTo(gx0,vty); ctx.lineTo(gx1,vty); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.fillText('종단속도 '+vt.toFixed(1), gx1-90, vty-4);
      ctx.strokeStyle=BLU; ctx.lineWidth=2; ctx.beginPath();
      s.hist.forEach(function(vv,i){ var x=gx0+(gx1-gx0)*i/NH, y=gy0-(vv/vmax)*gh; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke();
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('v/v_t = '+(100*spd/vt).toFixed(0)+'%', gx0+4, gy0-gh-8);
      E.tapHint(W/2, H*0.92, '저항을 키우면 종단속도가 낮아집니다 (바꾸면 처음 높이에서 다시 떨어집니다)', true);
      E.big('종단속도 v_t = mg/c = '+vt.toFixed(1)+' m/s  (현재 v='+spd.toFixed(1)+')', ''); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
