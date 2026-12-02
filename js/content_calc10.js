/* 미적분학 10장 — 매개변수와 극좌표 (Stewart Ch.10)
   10.1 매개변수 곡선(사이클로이드) · 10.2 매개변수 미분 · 10.3 극좌표 · 10.4 장미곡선 · 10.5 극좌표 넓이
   동작만. 텍스트=content/calc10.json. 보라 테마. 골든룰=좌표·기울기·넓이 전부 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', DIM='#9b99a3';

  var scenes = [

  // 10.1 매개변수 곡선 — 사이클로이드(굴러가는 바퀴 위 한 점)
  { id:'calc10_01',
    enter:function(E){ this.s={t:3}; E.Plot.range(-0.5,12.8,-0.5,3).lab('x','y');
      E.controls('<div class="ctrl"><label>구른 각 t</label><input type="range" id="ct" min="0" max="12.5" step="0.05" value="3"><output id="cto">3.00</output></div>');
      var self=this; E.bind('#ct','input',function(e){ self.s.t=+e.target.value; document.getElementById('cto').textContent=(+e.target.value).toFixed(2); E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, t=s.t;
      function px(u){ return u-Math.sin(u); } function py(u){ return 1-Math.cos(u); }
      // 땅
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(P.X(-0.5),P.Y(0)); ctx.lineTo(P.X(12.8),P.Y(0)); ctx.stroke();
      // 자취(0..t)
      ctx.strokeStyle=VIO; ctx.lineWidth=2.4; ctx.beginPath();
      for(var u=0;u<=t+1e-9;u+=0.04){ var X=P.X(px(u)),Y=P.Y(py(u)); if(u===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
      // 굴러가는 바퀴(중심 (t,1), 반지름 1)
      ctx.strokeStyle='rgba(126,224,176,0.6)'; ctx.lineWidth=1.6; ctx.beginPath();
      for(var a=0;a<=6.30;a+=0.1){ var wx=P.X(t+Math.cos(a)), wy=P.Y(1+Math.sin(a)); if(a===0)ctx.moveTo(wx,wy); else ctx.lineTo(wx,wy); } ctx.closePath(); ctx.stroke();
      // 바퀴살 + 점
      ctx.strokeStyle='rgba(255,210,122,0.7)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(P.X(t),P.Y(1)); ctx.lineTo(P.X(px(t)),P.Y(py(t))); ctx.stroke();
      P.dot(t,1,DIM); P.dot(px(t),py(t),GLD); P.dot(t,0,GRN);   // 초록 점 = 땅에 닿은 자리(구른 거리 t)
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('사이클로이드', P.X(0.2), P.Y(2.3));
      ctx.fillStyle=GLD; ctx.fillText('(x, y) = ('+px(t).toFixed(2)+', '+py(t).toFixed(2)+')', P.X(px(t))+8, P.Y(py(t))+(py(t)>1.6?16:-8));
      ctx.fillStyle=DIM; ctx.fillText('바퀴 중심', P.X(t)+6, P.Y(1)-6);
      ctx.fillStyle=GRN; ctx.fillText('땅에 닿은 곳 x = t = '+t.toFixed(2), P.X(0.2), P.Y(1.95));
      E.big('x = t − sin t,   y = 1 − cos t', '반지름 1 바퀴가 미끄러지지 않고 t(라디안)만큼 구르면 중심은 (t, 1)로 가고, 테두리 점은 중심에서 (−sin t, −cos t)만큼 떨어집니다'); }
  },

  // 10.2 매개변수 미분  dy/dx = (dy/dt)/(dx/dt)  타원 x=2cos t, y=sin t
  { id:'calc10_02',
    enter:function(E){ this.s={t:0.7}; E.Plot.range(-3,3,-2,2).lab('x','y');
      E.controls('<div class="ctrl"><label>매개변수 t</label><input type="range" id="pt" min="0" max="6.28" step="0.04" value="0.7"><output id="pto">0.70</output></div>');
      var self=this; E.bind('#pt','input',function(e){ self.s.t=+e.target.value; document.getElementById('pto').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, t=s.t;
      function X(u){return 2*Math.cos(u);} function Y(u){return Math.sin(u);}
      ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath();
      for(var u=0;u<=6.30;u+=0.04){ var x=P.X(X(u)),y=P.Y(Y(u)); if(u===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.closePath(); ctx.stroke();
      var dxdt=(X(t+1e-4)-X(t-1e-4))/2e-4, dydt=(Y(t+1e-4)-Y(t-1e-4))/2e-4, m=dydt/dxdt;
      var x0=X(t), y0=Y(t);
      // 접선: 속도 (dx/dt, dy/dt) 방향의 선분 — 수직일 때도 그대로 그려진다
      var sp=Math.sqrt(dxdt*dxdt+dydt*dydt), ux=dxdt/sp, uy=dydt/sp;
      ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath();
      ctx.moveTo(P.X(x0-1.3*ux),P.Y(y0-1.3*uy)); ctx.lineTo(P.X(x0+1.3*ux),P.Y(y0+1.3*uy)); ctx.stroke();
      P.dot(x0,y0,GRN);
      var vert=Math.abs(dxdt)<0.02, mex=-Math.cos(t)/(2*Math.sin(t));
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('타원', P.X(0.05), P.Y(1.55));
      ctx.fillStyle=GLD; ctx.fillText('접선  dy/dx = '+(vert?'수직 (dx/dt≈0)':m.toFixed(2)), P.X(x0)+8, P.Y(y0)+(y0>0?-10:18));
      ctx.fillStyle=DIM; ctx.fillText('dx/dt = '+dxdt.toFixed(2)+',  dy/dt = '+dydt.toFixed(2), P.X(-2.9), P.Y(-1.7));
      E.big('dy/dx = (dy/dt)/(dx/dt) = '+(vert?'∞ (수직)':m.toFixed(2)), '매개변수 곡선의 기울기 = 세로 변화율 ÷ 가로 변화율'+(vert?'':'  ·  식으로 구한 −cos t /(2 sin t) = '+mex.toFixed(2))); }
  },

  // 10.3 극좌표 — (r, θ)로 점 찍기, 심장형 r=1+cos θ
  { id:'calc10_03',
    enter:function(E){ this.s={th:1.0}; E.Plot.range(-1.5,2.7,-2.1,2.1).lab('x','y');
      E.controls('<div class="ctrl"><label>각 θ</label><input type="range" id="pth" min="0" max="6.28" step="0.04" value="1.0"><output id="ptho">1.00</output></div>');
      var self=this; E.bind('#pth','input',function(e){ self.s.th=+e.target.value; document.getElementById('ptho').textContent=(+e.target.value).toFixed(2); E.blip(400,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, th=s.th;
      function r(a){ return 1+Math.cos(a); }
      // 심장형 자취(0..th)
      ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath();
      for(var a=0;a<=th+1e-9;a+=0.03){ var R=r(a), x=P.X(R*Math.cos(a)), y=P.Y(R*Math.sin(a)); if(a===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      var R=r(th), px=R*Math.cos(th), py=R*Math.sin(th);
      // 반지름선 + 각호
      ctx.strokeStyle='rgba(255,210,122,0.7)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(px),P.Y(py)); ctx.stroke();
      P.dot(px,py,GLD);
      // 안내선: r 이 일정하면 원, θ 가 일정하면 반직선
      ctx.strokeStyle='rgba(126,224,176,0.35)'; ctx.lineWidth=1; ctx.setLineDash([4,4]); ctx.beginPath();
      for(var q=0;q<=6.30;q+=0.05){ var gx=P.X(R*Math.cos(q)), gy=P.Y(R*Math.sin(q)); if(q===0)ctx.moveTo(gx,gy); else ctx.lineTo(gx,gy); } ctx.stroke(); ctx.setLineDash([]);
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('심장형 r = 1+cos θ', P.X(-1.4), P.Y(-1.7));
      ctx.fillStyle=GLD; ctx.fillText('r = '+R.toFixed(2), P.X(px*0.5)+6, P.Y(py*0.5)-6);
      ctx.fillStyle=GLD; ctx.fillText('(r, θ) = ('+R.toFixed(2)+', '+th.toFixed(2)+')', P.X(px)+8, P.Y(py)+(py>0?-8:16));
      E.big('r = 1 + cos θ   ·   (r, θ) = ('+R.toFixed(2)+', '+th.toFixed(2)+')', 'r 은 원점까지의 거리, θ 는 +x 축에서 반시계로 잰 각 — 점선 원은 r 이 일정한 점들, (x,y)=(r cosθ, r sinθ) = ('+px.toFixed(2)+', '+py.toFixed(2)+')'); }
  },

  // 10.4 장미곡선  r = cos(kθ), 꽃잎 수
  { id:'calc10_04',
    enter:function(E){ this.s={k:3,te:2}; E.Plot.range(-1.4,1.4,-1.4,1.4).lab('x','y');
      E.controls('<div class="ctrl"><label>k (꽃잎 결정)</label><input type="range" id="rk" min="1" max="6" step="1" value="3"><output id="rko">3</output></div>'
        +'<div class="ctrl"><label>θ 를 어디까지 (×π)</label><input type="range" id="rt" min="0.1" max="2" step="0.1" value="2"><output id="rto">2.0</output></div>');
      var self=this; E.bind('#rk','input',function(e){ self.s.k=+e.target.value; document.getElementById('rko').textContent=e.target.value; E.blip(360+self.s.k*40,0.08); });
      E.bind('#rt','input',function(e){ self.s.te=+e.target.value; document.getElementById('rto').textContent=(+e.target.value).toFixed(1); E.blip(400,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, k=s.k, tend=s.te*Math.PI;
      ctx.strokeStyle=VIO; ctx.lineWidth=2; ctx.beginPath();
      for(var a=0;a<=tend+1e-9;a+=0.01){ var R=Math.cos(k*a), x=P.X(R*Math.cos(a)), y=P.Y(R*Math.sin(a)); if(a===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      // 꽃잎 끝(r 의 크기가 1 인 점)의 위치각을 모아 서로 다른 꽃잎을 센다
      var tips={}, cnt=0, full={}, fcnt=0;
      for(var j=0;j<=2*k*2;j++){ var th=j*Math.PI/k, rr=Math.cos(k*th); if(th>2*Math.PI+1e-9) break;
        var ang=Math.atan2(rr*Math.sin(th), rr*Math.cos(th)); ang=Math.round(((ang%(2*Math.PI))+2*Math.PI)%(2*Math.PI)*1e5)/1e5; if(ang>=6.28318) ang=0;
        if(th<=2*Math.PI-1e-9){ if(!full[ang]){ full[ang]=1; fcnt++; } }
        if(th<=tend+1e-9 && !tips[ang]){ tips[ang]=1; cnt++; P.dot(Math.abs(rr)*Math.cos(ang),Math.abs(rr)*Math.sin(ang),GRN); } }
      var rule = (k%2===1)? k : 2*k;
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('장미곡선  r = cos('+(k===1?'':k)+'θ)', P.X(-1.3), P.Y(1.28));
      ctx.fillStyle=GRN; ctx.textAlign='right'; ctx.fillText('지금까지 꽃잎 '+cnt+'장 · 한 바퀴(2π) '+fcnt+'장', P.X(1.3), P.Y(1.28)); ctx.textAlign='left';
      E.big('r = cos('+(k===1?'':k)+'θ)   ·   꽃잎 '+fcnt+'장'+(k===1?' (k=1 은 원 하나)':''), 'k가 홀수면 꽃잎 k장, 짝수면 2k장 — 곡선에서 센 꽃잎 끝 '+fcnt+'개, 공식 '+rule+'장. θ 를 π 까지만 그리면 '+(k%2===1?'홀수 k 는 이미 꽃잎이 다 나옵니다(그 뒤 π~2π 는 같은 곡선을 한 번 더 그립니다)':'짝수 k 는 꽃잎이 아직 덜 나옵니다(나머지는 π~2π 에서)')); }
  },

  // 10.5 극좌표 넓이  A = ½∫r² dθ  심장형
  { id:'calc10_05',
    enter:function(E){ this.s={th:2.0}; E.Plot.range(-1.5,2.7,-2.1,2.1).lab('x','y');
      E.controls('<div class="ctrl"><label>각 θ</label><input type="range" id="ath" min="0.1" max="6.28" step="0.04" value="2.0"><output id="atho">2.00</output></div>');
      var self=this; E.bind('#ath','input',function(e){ self.s.th=+e.target.value; document.getElementById('atho').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, th=s.th;
      function r(a){ return 1+Math.cos(a); }
      // 원점에서 곡선까지 쓸어간 영역 (가느다란 부채꼴들의 합)
      var n=160, h=th/n; ctx.fillStyle='rgba(185,156,255,0.22)'; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0));
      for(var k=0;k<=n;k++){ var a0=k*h; ctx.lineTo(P.X(r(a0)*Math.cos(a0)),P.Y(r(a0)*Math.sin(a0))); } ctx.closePath(); ctx.fill();
      // 부채꼴 경계선 12개
      ctx.strokeStyle='rgba(185,156,255,0.35)'; ctx.lineWidth=1; for(var w=1;w<12;w++){ var aw=th*w/12; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(r(aw)*Math.cos(aw)),P.Y(r(aw)*Math.sin(aw))); ctx.stroke(); }
      // 곡선
      ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath();
      for(var a=0;a<=2*Math.PI+0.01;a+=0.03){ var R=r(a), x=P.X(R*Math.cos(a)), y=P.Y(R*Math.sin(a)); if(a===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      // 넓이 = ½∫r²dθ (잘게 더함) 과, 식 (1+cosθ)² = 1 + 2cosθ + cos²θ 를 적분한 ¾θ + sinθ + ⅛ sin2θ
      var area=0, m=2000, hh=th/m; for(var i=0;i<m;i++){ var aa=(i+0.5)*hh; area+=0.5*r(aa)*r(aa)*hh; }
      var closed=0.75*th+Math.sin(th)+Math.sin(2*th)/8;
      var full=0, mm=4000, h2=2*Math.PI/mm; for(var q=0;q<mm;q++){ var a2=(q+0.5)*h2; full+=0.5*r(a2)*r(a2)*h2; }
      var Rt=r(th);
      ctx.strokeStyle='rgba(255,210,122,0.6)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(Rt*Math.cos(th)),P.Y(Rt*Math.sin(th))); ctx.stroke();
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('r = 1+cos θ', P.X(-1.4), P.Y(-1.7));
      ctx.fillStyle='rgba(185,156,255,0.95)'; ctx.fillText('쓸어간 넓이 A = '+area.toFixed(3), P.X(0.45), P.Y(0.2));
      ctx.fillStyle=GLD; ctx.fillText('θ = '+th.toFixed(2), P.X(Rt*Math.cos(th))+6, P.Y(Rt*Math.sin(th))+(Rt*Math.sin(th)>0?-6:14));
      E.big('A = ½∫₀^θ r² dθ ≈ '+area.toFixed(3), '식으로 적분한 ¾θ + sin θ + ⅛ sin 2θ = '+closed.toFixed(3)+' 와 같고, 한 바퀴(2π) 전체는 '+full.toFixed(3)+' = 3π/2 입니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
