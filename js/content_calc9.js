/* 미적분학 9장 — 미분방정식 (Stewart Ch.9)
   9.1 기울기장 · 9.2 오일러법 · 9.3 지수 성장·감쇠 · 9.4 로지스틱 · 9.5 뉴턴 냉각
   동작만. 텍스트=content/calc9.json. 보라 테마. 골든룰=해곡선은 전부 오일러법 실적분. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';

  var scenes = [

  // 9.1 기울기장 — dy/dx = x − y, 화살표를 따라 흐르는 해곡선
  { id:'calc9_01',
    enter:function(E){ this.s={y0:1}; E.Plot.range(-4,4,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>출발값 y(−4)</label><input type="range" id="y0" min="-3" max="3" step="0.2" value="1"><output id="y0o">1.0</output></div>');
      var self=this; E.bind('#y0','input',function(e){ self.s.y0=+e.target.value; document.getElementById('y0o').textContent=(+e.target.value).toFixed(1); E.blip(420,0.07); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s;
      function f(x,y){ return x - y; }
      P.axes();
      // 기울기장(작은 선분)
      ctx.strokeStyle='rgba(185,156,255,0.45)'; ctx.lineWidth=1;
      for(var gx=-3.5;gx<=3.5;gx+=1){ for(var gy=-3.5;gy<=3.5;gy+=1){ var m=f(gx,gy), L=0.34, n=Math.sqrt(1+m*m), dx=L/n, dy=L*m/n;
        ctx.beginPath(); ctx.moveTo(P.X(gx-dx),P.Y(gy-dy)); ctx.lineTo(P.X(gx+dx),P.Y(gy+dy)); ctx.stroke(); } }
      // 모든 해가 모여드는 직선 y=x−1 : 기울기 1 = x−(x−1) 이라 기울기장과 정확히 맞는 해
      ctx.strokeStyle='rgba(126,224,176,0.6)'; ctx.lineWidth=1.6; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(-3),P.Y(-4)); ctx.lineTo(P.X(4),P.Y(3)); ctx.stroke(); ctx.setLineDash([]);
      // 해곡선(오일러 적분, 출발점 (-4,y0))
      var x=-4, y=s.y0, h=0.02; ctx.strokeStyle=GLD; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(P.X(x),P.Y(y));
      while(x<4){ y+=f(x,y)*h; x+=h; ctx.lineTo(P.X(x),P.Y(Math.max(-5,Math.min(5,y)))); } ctx.stroke();
      P.dot(-4,s.y0,GRN);
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=GLD; ctx.fillText('해곡선', P.X(2.0)+6, P.Y(Math.max(-4.5,Math.min(4.5, (function(){var xx=-4,yy=s.y0,hh=0.02; while(xx<2.0){yy+=(xx-yy)*hh;xx+=hh;} return yy;})())))-8);
      ctx.fillStyle='rgba(185,156,255,0.7)'; ctx.fillText('기울기장', P.X(-3.5), P.Y(3.7));
      ctx.fillStyle=GRN; ctx.textAlign='right'; ctx.fillText('y(−4) = '+s.y0.toFixed(1), P.X(-4)-6, P.Y(s.y0)+4); ctx.textAlign='left';
      ctx.fillStyle='rgba(126,224,176,0.9)'; ctx.fillText('y = x − 1', P.X(-2.9), P.Y(-2.6));
      E.big('dy/dx = x − y', '기울기장(선분)은 각 점에서 해가 가야 할 방향. 출발값 y(−4)=y₀ 가 곡선 하나를 고르고, 어디서 출발해도 곡선은 점선 y = x − 1 로 모여듭니다'); }
  },

  // 9.2 오일러법 — 근사 vs 참값  y'=y, y(0)=1 → eˣ
  { id:'calc9_02',
    enter:function(E){ this.s={n:4}; E.Plot.range(-0.2,2.2,-0.3,8).lab('x','y');
      E.controls('<div class="ctrl"><label>스텝 수 n</label><input type="range" id="en" min="2" max="200" step="1" value="4"><output id="eno">4</output></div>');
      var self=this; E.bind('#en','input',function(e){ self.s.n=+e.target.value; document.getElementById('eno').textContent=e.target.value; E.blip(360+self.s.n*8,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, n=s.n, a=0, b=2;
      P.axes(); P.curve(function(x){return Math.exp(x);}, VIO);   // 참값 eˣ
      // 오일러 절선
      var h=(b-a)/n, x=a, y=1; ctx.strokeStyle=GLD; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(P.X(x),P.Y(y));
      for(var k=0;k<n;k++){ y+=y*h; x+=h; ctx.lineTo(P.X(x),P.Y(y)); if(n<=40) P.dot(x,y,'rgba(255,210,122,0.7)'); } ctx.stroke();   // 이 장면은 f(x,y)=y
      var ex=Math.exp(2), err=Math.abs(y-ex);
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('참값 y = eˣ', P.X(1.45), P.Y(Math.exp(1.45))+2);
      ctx.fillStyle=GLD; ctx.fillText('오일러 절선', P.X(1.1), P.Y(1.0));
      ctx.fillStyle=GLD; ctx.textAlign='right'; ctx.fillText('y(2) ≈ '+y.toFixed(3), P.X(2)-4, P.Y(y)+4); ctx.textAlign='left';
      ctx.fillStyle=GLD; ctx.fillText('걸음폭 h = 2/n = '+h.toFixed(4)+',  오차 ÷ h = '+(err/h).toFixed(3), P.X(0.1), P.Y(6.8));
      E.big('오일러 y(2) ≈ '+y.toFixed(3)+'   (참값 e² ≈ '+ex.toFixed(3)+')', '접선 방향으로 한 걸음씩 — n을 늘리면 참값에 다가갑니다. 오차 '+err.toFixed(3)+' 이고 오차÷h = '+(err/h).toFixed(2)+' 는 h→0 에서 e² ≈ '+ex.toFixed(3)+' 로 다가가므로, 걸음폭이 작을수록 오차는 h에 거의 비례합니다'); }
  },

  // 9.3 지수 성장·감쇠  y'=ky → y=y₀eᵏᵗ
  { id:'calc9_03',
    enter:function(E){ this.s={k:0.6,y0:1}; E.Plot.range(-0.2,5.2,-0.3,7).lab('t','y');
      E.controls('<div class="ctrl"><label>비율 k</label><input type="range" id="ek" min="-1" max="1" step="0.05" value="0.6"><output id="eko">0.60</output></div>'
        +'<div class="ctrl"><label>처음 크기 y₀</label><input type="range" id="ey" min="0.2" max="3" step="0.1" value="1"><output id="eyo">1.0</output></div>');
      var self=this; E.bind('#ek','input',function(e){ self.s.k=+e.target.value; document.getElementById('eko').textContent=(+e.target.value).toFixed(2); E.blip(420,0.07); });
      E.bind('#ey','input',function(e){ self.s.y0=+e.target.value; document.getElementById('eyo').textContent=(+e.target.value).toFixed(1); E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, k=s.k, y0=s.y0;
      var y5=y0*Math.exp(k*5), top=Math.max(2, 1.15*Math.max(y0,y5));   // 끝값이 잘리지 않게 세로 범위를 값에 맞춤
      P.range(-0.2,5.2,-0.05*top,top).lab('t','y');
      P.axes();
      // 오일러 적분 y'=ky, y(0)=y₀
      var t=0, y=y0, h=0.01; ctx.strokeStyle=VIO; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(y0));
      while(t<5-1e-9){ y+=k*y*h; t+=h; ctx.lineTo(P.X(t),P.Y(y)); } ctx.stroke();
      P.dot(0,y0,GRN);
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('y = y₀e^(kt)', P.X(2.0), P.Y(top*0.95));
      ctx.fillStyle=GRN; ctx.fillText('y₀ = '+y0.toFixed(1), P.X(0)+6, P.Y(y0)+(k>=0?16:-8));
      ctx.fillStyle=VIO; ctx.textAlign='right'; ctx.fillText('y(5) = y₀e^(5k) = '+y5.toFixed(2), P.X(5)-4, P.Y(y5)+(k>=0?18:-10));
      ctx.fillStyle=GLD; ctx.fillText('오일러 걸음으로 걸은 값 = '+y.toFixed(2), P.X(5)-4, P.Y(y5)+(k>=0?34:-26)); ctx.textAlign='left';
      E.big('dy/dt = '+k.toFixed(2)+'y   →   y = '+y0.toFixed(1)+'·e^('+k.toFixed(2)+'t)', k>0.02?'k>0: 현재 크기에 비례해 증가 — 인구·복리·전염 초기':k<-0.02?'k<0: 비례해 감소 — 방사성 붕괴·약물 농도':'k≈0: 거의 일정'); }
  },

  // 9.4 로지스틱 — dy/dt = k·y·(1−y/M)  S자 곡선, 수용한계 M
  { id:'calc9_04',
    enter:function(E){ this.s={y0:0.4,k:1.4}; E.Plot.range(-0.2,8.2,-2,7).lab('t','y');
      E.controls('<div class="ctrl"><label>초기 개체수 y₀</label><input type="range" id="ly" min="0.2" max="6.5" step="0.1" value="0.4"><output id="lyo">0.4</output></div>'
        +'<div class="ctrl"><label>성장 비율 k</label><input type="range" id="lk" min="0.5" max="2.5" step="0.1" value="1.4"><output id="lko">1.4</output></div>');
      var self=this; E.bind('#ly','input',function(e){ self.s.y0=+e.target.value; document.getElementById('lyo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.07); });
      E.bind('#lk','input',function(e){ self.s.k=+e.target.value; document.getElementById('lko').textContent=(+e.target.value).toFixed(1); E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, k=s.k, M=6;   // 수용한계 M=6 은 고정
      P.axes();
      // 수용한계선
      ctx.strokeStyle='rgba(126,224,176,0.5)'; ctx.lineWidth=1.4; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(M)); ctx.lineTo(P.X(8),P.Y(M)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('수용한계 M='+M+' (고정)', P.X(5.4), P.Y(M)-6);
      // 오일러 적분 + 증가 속도 dy/dt 곡선(금색)
      var t=0, y=s.y0, h=0.01, rmax=-1e9, ymaxAt=y, tmaxAt=0, step=0;
      ctx.strokeStyle=VIO; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(y));
      var rate=[]; 
      while(t<8-1e-9){ var r=k*y*(1-y/M); if(r>rmax){ rmax=r; ymaxAt=y; tmaxAt=t; } if(step%5===0) rate.push([t,r]); y+=r*h; t+=h; step++; ctx.lineTo(P.X(t),P.Y(y)); } ctx.stroke();
      ctx.strokeStyle=GLD; ctx.lineWidth=1.8; ctx.beginPath(); for(var q=0;q<rate.length;q++){ if(q===0)ctx.moveTo(P.X(rate[q][0]),P.Y(rate[q][1])); else ctx.lineTo(P.X(rate[q][0]),P.Y(rate[q][1])); } ctx.stroke();
      P.dot(0,s.y0,GLD);
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('개체수 y(t)', P.X(3.4), P.Y(Math.min(5.6, (function(){var tt=0,yy=s.y0,hh=0.01; while(tt<3.4){yy+=k*yy*(1-yy/M)*hh;tt+=hh;} return yy;})()))-8);
      ctx.fillStyle=GLD; ctx.fillText('y₀ = '+s.y0.toFixed(1), P.X(0)+6, P.Y(s.y0)+(s.y0<M/2?-6:14));
      ctx.fillStyle=GLD; ctx.fillText('증가 속도 dy/dt (금색)', P.X(4.2), P.Y(-1.75));
      E.big('dy/dt = '+k.toFixed(1)+'·y·(1 − y/'+M+')', (s.y0>M?'y₀ 가 한계 M 보다 커서 증가 속도(금색)가 음수 — 개체수가 줄며 M 으로 내려옵니다':'처음엔 지수처럼 폭발, 한계 M에 다가가면 멈춤. 금색 증가 속도는 y = '+ymaxAt.toFixed(1)+' 일 때(t = '+tmaxAt.toFixed(1)+') 가장 큽니다 — '+(s.y0<M/2?'M의 절반(M/2 = '+(M/2)+')을 지나는 순간':'처음부터 M의 절반 이상이라 시작 순간'))); }
  },

  // 9.5 뉴턴 냉각  dT/dt = −k(T − T_env)  커피 식기
  { id:'calc9_05',
    enter:function(E){ this.s={env:20,k:0.6}; E.Plot.range(-0.3,8.3,-5,95).lab('t','T');
      E.controls('<div class="ctrl"><label>주변온도 T_env (°C)</label><input type="range" id="te" min="0" max="40" step="1" value="20"><output id="teo">20</output></div>'
        +'<div class="ctrl"><label>냉각 상수 k (1/분)</label><input type="range" id="tk" min="0.2" max="1.2" step="0.1" value="0.6"><output id="tko">0.6</output></div>');
      var self=this; E.bind('#te','input',function(e){ self.s.env=+e.target.value; document.getElementById('teo').textContent=e.target.value; E.blip(420,0.07); });
      E.bind('#tk','input',function(e){ self.s.k=+e.target.value; document.getElementById('tko').textContent=(+e.target.value).toFixed(1); E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, env=s.env, k=s.k;
      P.axes();
      // 주변온도선
      ctx.strokeStyle='rgba(126,224,176,0.5)'; ctx.lineWidth=1.4; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(env)); ctx.lineTo(P.X(8),P.Y(env)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('주변 '+env+'°', P.X(3.0), P.Y(env)-6);  // T(8) 라벨과 안 겹치게 왼쪽으로
      // 오일러 적분 T0=90
      var t=0, T=90, h=0.01; ctx.strokeStyle=VIO; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(90));
      while(t<8){ T+=-k*(T-env)*h; t+=h; ctx.lineTo(P.X(t),P.Y(T)); } ctx.stroke();
      P.dot(0,90,GLD);
      var Tend=env+(90-env)*Math.exp(-k*8);
      // 이름표
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.fillText('T(t)', P.X(2.0), P.Y(env+(90-env)*Math.exp(-k*2.0))-10);
      ctx.fillStyle=GLD; ctx.fillText('T₀ = 90°', P.X(0)+6, P.Y(90)+28);  // y축 라벨 T와 안 겹치게 아래로
      ctx.fillStyle=VIO; ctx.textAlign='right'; ctx.fillText('T(8) = '+Tend.toFixed(1)+'°', P.X(8)-4, P.Y(Tend)-14); ctx.textAlign='left';
      E.big('dT/dt = −'+k.toFixed(1)+'(T − '+env+'°)', 'k = '+k.toFixed(1)+' /분: 온도차에 비례해 식습니다 — 빠르게 식다가 주변온도('+env+'°)에 다가가며 느려집니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
