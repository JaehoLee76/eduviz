/* 미적분학 14장 — 다중적분 (Stewart Ch.15)
   14.1 이중적분=부피 · 14.2 반복적분 · 14.3 극좌표 이중적분 · 14.4 무게중심 · 14.5 삼중적분
   동작만. 텍스트=content/calc14.json. 보라 테마. 골든룰=부피·넓이·무게중심 전부 합으로 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', DIM='#9b99a3';
  function heat(E,f,lo,hi){ var ctx=E.ctx, P=E.Plot, nx=44, ny=40;
    var x0=P.X(P.xmin), y0=P.Y(P.ymax), cw=(P.X(P.xmax)-x0)/nx, ch=(P.Y(P.ymin)-y0)/ny;
    for(var i=0;i<nx;i++)for(var j=0;j<ny;j++){ var wx=P.xmin+(i+0.5)/nx*(P.xmax-P.xmin), wy=P.ymax-(j+0.5)/ny*(P.ymax-P.ymin), t=(f(wx,wy)-lo)/(hi-lo); t=t<0?0:t>1?1:t;
      var r=Math.round(40+t*215), g=Math.round(55+t*155), b=Math.round(120+t*60); ctx.fillStyle='rgb('+r+','+g+','+b+')'; ctx.fillRect(x0+i*cw,y0+j*ch,cw+1,ch+1); } }

  // 화면 아래쪽 해설 줄(그래프 아래 공간에 왼쪽부터). 긴 문장은 엔진이 알아서 모서리 안내창으로 옮긴다.
  function notes(E,arr){ var ctx=E.ctx, g=E.Plot.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; var y=g.bot+32;
    arr.forEach(function(it){ ctx.fillStyle=it[1]||'rgba(222,228,242,0.92)'; ctx.fillText(it[0], 14, y); y+=16; }); }

  var scenes = [

  // 14.1 이중적분 = 부피  f(x,y)=2−(x²+y²)/4 (돔) 아래 부피를 n×n 기둥으로
  { id:'calc14_01',
    enter:function(E){ this.s={n:4,tv:null}; E.Plot.range(-2,2,-2,2).lab('x','y');
      E.controls('<div class="ctrl"><label>격자 n×n</label><input type="range" id="vn" min="1" max="24" step="1" value="4"><output id="vno">4</output></div>');
      var self=this; E.bind('#vn','input',function(e){ self.s.n=+e.target.value; document.getElementById('vno').textContent=e.target.value; E.blip(360+self.s.n*8,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, n=s.n, a=-2, b=2;
      function f(x,y){ return 2 - (x*x+y*y)/4; }   // 돔(>0)
      function col(t){ t=t<0?0:t>1?1:t; return 'rgb('+Math.round(40+t*215)+','+Math.round(55+t*155)+','+Math.round(120+t*60)+')'; }
      // n×n 칸: 칸 하나 = 높이 f(칸 중심)인 기둥의 윗면(색이 높이)
      var h=(b-a)/n, vol=0, hi=Math.min(n-1,Math.max(0,Math.floor((1-a)/h)));
      for(var i=0;i<n;i++)for(var j=0;j<n;j++){ var xm=a+(i+0.5)*h, ym=a+(j+0.5)*h, fz=f(xm,ym); vol+=fz*h*h;
        var rx=P.X(a+i*h), ry=P.Y(a+(j+1)*h), rw=P.X(a+(i+1)*h)-rx, rh=P.Y(a+j*h)-ry;
        ctx.fillStyle=col(fz/2); ctx.fillRect(rx,ry,rw,rh); ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=0.8; ctx.strokeRect(rx,ry,rw,rh); }
      // 표본 칸 하나를 강조해 f·ΔA 가 무엇인지 보인다
      var xm1=a+(hi+0.5)*h, ym1=a+(hi+0.5)*h, f1=f(xm1,ym1);
      ctx.strokeStyle=GLD; ctx.lineWidth=2.4; ctx.strokeRect(P.X(a+hi*h),P.Y(a+(hi+1)*h),P.X(a+(hi+1)*h)-P.X(a+hi*h),P.Y(a+hi*h)-P.Y(a+(hi+1)*h));
      P.axes();
      if(s.tv==null){ var tv=0,m=300,hh=(b-a)/m; for(var p=0;p<m;p++)for(var q=0;q<m;q++) tv+=f(a+(p+0.5)*hh,a+(q+0.5)*hh)*hh*hh; s.tv=tv; }
      notes(E,[['f(x,y) = 2 − (x²+y²)/4,  영역 −2 ≤ x,y ≤ 2   (색 = 기둥 높이 f)'],['금색 칸 하나의 기둥: f·ΔA = '+f1.toFixed(2)+' × '+(h*h).toFixed(3)+' = '+(f1*h*h).toFixed(3)+'   ·   300×300칸으로 촘촘히 합하면 '+s.tv.toFixed(3)]]);
      E.big('∬ f dA ≈ '+vol.toFixed(3)+'   ('+n+'×'+n+' = '+(n*n)+'칸)', 'f(x,y) = 2 − (x²+y²)/4, −2≤x,y≤2. 금색 칸 하나의 기둥: f·ΔA = '+f1.toFixed(2)+' × '+(h*h).toFixed(3)+' = '+(f1*h*h).toFixed(3)+'. 300×300칸으로 촘촘히 합하면 '+s.tv.toFixed(3)+'입니다'); }
  },

  // 14.2 반복적분 — 삼각형 영역 0≤y≤x≤2 를 두 순서로 (x 먼저 / y 먼저)
  { id:'calc14_02',
    enter:function(E){ this.s={c:0.4,tot:null}; E.Plot.range(-0.3,2.4,-0.3,2.4).lab('x','y');
      E.controls('<div class="ctrl"><label>자르는 자리 c</label><input type="range" id="iy" min="0" max="2" step="0.04" value="0.4"><output id="iyo">0.40</output></div>');
      var self=this; E.bind('#iy','input',function(e){ self.s.c=+e.target.value; document.getElementById('iyo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, c=s.c;
      function f(x,y){ return 2-(x*x+y*y)/4; }
      // 안쪽 적분: x 먼저 → A(y)=∫_y^2 f dx , y 먼저 → B(x)=∫_0^x f dy
      function Ax(y){ var m=160,h=(2-y)/m,t=0; for(var i=0;i<m;i++) t+=f(y+(i+0.5)*h,y)*h; return t; }
      function By(x){ var m=160,h=x/m,t=0; for(var i=0;i<m;i++) t+=f(x,(i+0.5)*h)*h; return t; }
      function accA(cc){ var m=160,h=cc/m,t=0; for(var i=0;i<m;i++) t+=Ax((i+0.5)*h)*h; return t; }
      function accB(cc){ var m=160,h=cc/m,t=0; for(var i=0;i<m;i++) t+=By((i+0.5)*h)*h; return t; }
      if(s.tot==null) s.tot=[accA(2),accB(2)];
      heat(E,f,0,2);
      // 삼각형 영역 밖은 어둡게
      var gx0=P.X(P.xmin), gy0=P.Y(P.ymax), gw=P.X(P.xmax)-gx0, gh=P.Y(P.ymin)-gy0;
      ctx.save(); ctx.beginPath(); ctx.rect(gx0,gy0,gw,gh); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(2),P.Y(0)); ctx.lineTo(P.X(2),P.Y(2)); ctx.closePath(); ctx.fillStyle='rgba(20,18,30,0.85)'; ctx.fill('evenodd'); ctx.restore();
      // 지금까지 쌓인 부분: x 먼저(초록) = 아래쪽 띠 0≤y≤c, y 먼저(파랑) = 왼쪽 띠 0≤x≤c
      ctx.fillStyle='rgba(126,224,176,0.28)'; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(2),P.Y(0)); ctx.lineTo(P.X(2),P.Y(c)); ctx.lineTo(P.X(c),P.Y(c)); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(122,184,255,0.28)'; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(c),P.Y(0)); ctx.lineTo(P.X(c),P.Y(c)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.7)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(2),P.Y(0)); ctx.lineTo(P.X(2),P.Y(2)); ctx.closePath(); ctx.stroke();
      ctx.strokeStyle=GLD; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(P.X(c),P.Y(c)); ctx.lineTo(P.X(2),P.Y(c)); ctx.stroke();        // x 로 적분하는 가로 단면
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(P.X(c),P.Y(0)); ctx.lineTo(P.X(c),P.Y(c)); ctx.stroke();    // y 로 적분하는 세로 단면
      P.axes();
      var Ac=Ax(c), Bc=By(c), ca=accA(c), cb=accB(c);
      notes(E,[['영역 0 ≤ y ≤ x ≤ 2 ·  A(y='+c.toFixed(2)+') = ∫f dx = '+Ac.toFixed(2)+' (금색)  ·  B(x='+c.toFixed(2)+') = ∫f dy = '+Bc.toFixed(2)+' (파랑)'],['c=2 까지 쌓으면 x 먼저 '+s.tot[0].toFixed(3)+' (한계 y→2),  y 먼저 '+s.tot[1].toFixed(3)+' (한계 0→x)  — 같은 값']]);
      E.big('x 먼저: 누적 '+ca.toFixed(3)+'   ·   y 먼저: 누적 '+cb.toFixed(3),
        '영역 0≤y≤x≤2. 지금 단면: A(y='+c.toFixed(2)+') = ∫f dx = '+Ac.toFixed(2)+' (금색), B(x='+c.toFixed(2)+') = ∫f dy = '+Bc.toFixed(2)+' (파랑). c=2까지 쌓으면 x 먼저 '+s.tot[0].toFixed(3)+' (안쪽 한계 y→2), y 먼저 '+s.tot[1].toFixed(3)+' (안쪽 한계 0→x)로 같은 값입니다'); }
  },

  // 14.3 극좌표 이중적분 — dA = r dr dθ  (r 을 곱해야 넓이가 맞는 과정을 안쪽·바깥쪽 합으로)
  { id:'calc14_03',
    enter:function(E){ this.s={n:5,R:1.5}; E.Plot.range(-2.6,2.6,-2.4,2.4).lab('x','y');
      E.controls('<div class="ctrl"><label>분할 n</label><input type="range" id="pn" min="2" max="14" step="1" value="5"><output id="pno">5</output><label style="margin-left:12px">반지름 R</label><input type="range" id="pr" min="0.8" max="2.2" step="0.1" value="1.5"><output id="pro">1.5</output></div>');
      var self=this; E.bind('#pn','input',function(e){ self.s.n=+e.target.value; document.getElementById('pno').textContent=e.target.value; E.blip(360+self.s.n*10,0.05); });
      E.bind('#pr','input',function(e){ self.s.R=+e.target.value; document.getElementById('pro').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, n=s.n, R=s.R;
      // 원반 = 쐐기·고리 격자(바깥일수록 셀이 큼 → r 인자)
      var dr=R/n, dth=2*Math.PI/(2*n), k=Math.min(n-1,Math.floor(n*0.6));
      // 강조 셀: k번째 고리, 첫 쐐기 (r₁≤r≤r₂, 0≤θ≤Δθ)
      var r1=k*dr, r2=(k+1)*dr; ctx.fillStyle='rgba(255,210,122,0.40)'; ctx.beginPath();
      for(var a=0;a<=dth+1e-9;a+=dth/8) ctx.lineTo(P.X(r2*Math.cos(a)),P.Y(r2*Math.sin(a)));
      for(var a2=dth;a2>=-1e-9;a2-=dth/8) ctx.lineTo(P.X(r1*Math.cos(a2)),P.Y(r1*Math.sin(a2)));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(185,156,255,0.55)'; ctx.lineWidth=1;
      for(var ri=1;ri<=n;ri++){ var rr=dr*ri; ctx.beginPath(); for(var a3=0;a3<=6.30;a3+=0.05){ var x=P.X(rr*Math.cos(a3)),yv=P.Y(rr*Math.sin(a3)); if(a3===0)ctx.moveTo(x,yv); else ctx.lineTo(x,yv); } ctx.closePath(); ctx.stroke(); }
      for(var ti=0;ti<2*n;ti++){ var th=ti*dth; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(R*Math.cos(th)),P.Y(R*Math.sin(th))); ctx.stroke(); }
      P.axes();
      // 합: 안쪽 가장자리 r·ΔrΔθ(과소) · 바깥 가장자리(과대) · r 을 빼먹은 합
      var lo=0, up=0, noR=0; for(var i=0;i<n;i++)for(var j=0;j<2*n;j++){ lo+=(i*dr)*dr*dth; up+=((i+1)*dr)*dr*dth; noR+=dr*dth; }
      var exact=Math.PI*R*R, cell=0.5*dth*(r2*r2-r1*r1), rmid=0.5*(r1+r2);
      notes(E,[['금색 셀 넓이 ½Δθ(r₂²−r₁²) = '+cell.toFixed(3)+' = r̄·Δr·Δθ = '+rmid.toFixed(2)+' × '+dr.toFixed(2)+' × '+dth.toFixed(2)],[Math.abs(noR-exact)<0.005?'r 을 곱하지 않고 ΔrΔθ 만 더한 값 '+noR.toFixed(3)+' (= 2πR) 은 이 R 에서만 우연히 πR² 와 같습니다 — R 을 바꿔 보세요':'r 을 곱하지 않고 ΔrΔθ 만 더한 값 '+noR.toFixed(3)+' 은 πR² = '+exact.toFixed(3)+' 으로 모이지 않고 틀립니다','rgba(255,130,150,0.95)']]);
      E.big(lo.toFixed(3)+'  ≤  ∬ dA  ≤  '+up.toFixed(3)+'      (πR² = '+exact.toFixed(3)+')',
        '금색 셀의 넓이 ½Δθ(r₂²−r₁²) = '+cell.toFixed(3)+' = r̄·Δr·Δθ = '+rmid.toFixed(2)+'×'+dr.toFixed(2)+'×'+dth.toFixed(2)+'. r 을 곱하지 않고 ΔrΔθ만 더한 값은 '+noR.toFixed(3)+'로 모이지 않고 틀립니다'); }
  },

  // 14.4 무게중심 — 반원판: ȳ = (∬y dA)/(∬dA) 를 격자합으로 직접
  { id:'calc14_04',
    enter:function(E){ this.s={R:1.6}; E.Plot.range(-2.2,2.2,-0.6,2.4).lab('x','y');
      E.controls('<div class="ctrl"><label>반지름 R</label><input type="range" id="cr" min="0.8" max="2" step="0.05" value="1.6"><output id="cro">1.60</output></div>');
      var self=this; E.bind('#cr','input',function(e){ self.s.R=+e.target.value; document.getElementById('cro').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, R=s.R;
      // 반원판 채움
      ctx.fillStyle='rgba(185,156,255,0.30)'; ctx.beginPath(); ctx.moveTo(P.X(-R),P.Y(0));
      for(var a=Math.PI;a>=0;a-=0.04){ ctx.lineTo(P.X(R*Math.cos(a)),P.Y(R*Math.sin(a))); } ctx.closePath(); ctx.fill();
      ctx.strokeStyle=VIO; ctx.lineWidth=2; ctx.stroke();
      P.axes();
      // 격자 합: 작은 칸마다 넓이 ΔA 와 y·ΔA 를 더한다 (밀도 1)
      var N=220, dx=2*R/N, dy=R/N, A=0, My=0;
      for(var i=0;i<N;i++){ var x=-R+(i+0.5)*dx; for(var j=0;j<N;j++){ var y=(j+0.5)*dy; if(x*x+y*y<=R*R){ A+=dx*dy; My+=y*dx*dy; } } }
      var cy=My/A, formula=4*R/(3*Math.PI);
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('반원판 R='+R.toFixed(2), P.X(-R), P.Y(R*0.45));
      P.dot(0,cy,GLD,null);
      ctx.fillStyle=GLD; ctx.font='600 14px sans-serif';
      ctx.fillText('무게중심 ȳ=(0, '+cy.toFixed(3)+')', P.X(0)+14, P.Y(cy)-8);  // y축 눈금 열과 안 겹치게 오른쪽으로 이격
      notes(E,[['검산: ∬dA = πR²/2 = '+(Math.PI*R*R/2).toFixed(3)+',  ∬y dA = 2R³/3 = '+(2*R*R*R/3).toFixed(3)+',  4R/(3π) = '+formula.toFixed(3)]]);
      E.big('ȳ = (∬ y dA)/(∬ dA) = '+My.toFixed(3)+' / '+A.toFixed(3)+' = '+cy.toFixed(3),
        '칸마다 y·ΔA 와 ΔA 를 더한 값의 비율입니다. 검산: ∬dA = πR²/2 = '+(Math.PI*R*R/2).toFixed(3)+', ∬y dA = 2R³/3 = '+(2*R*R*R/3).toFixed(3)+', 4R/(3π) = '+formula.toFixed(3)); }
  },

  // 14.5 삼중적분 — 구의 부피: 층마다 이중합(원판 넓이) × 두께, 그리고 구면좌표 합
  { id:'calc14_05',
    enter:function(E){ this.s={n:6}; E.Plot.range(-2.4,2.4,-2.4,2.4).lab('x','z');
      E.controls('<div class="ctrl"><label>층 수 n</label><input type="range" id="tn" min="2" max="30" step="1" value="6"><output id="tno">6</output></div>');
      var self=this; E.bind('#tn','input',function(e){ self.s.n=+e.target.value; document.getElementById('tno').textContent=e.target.value; E.blip(360+self.s.n*8,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, n=s.n, R=2;
      // 삼중합: z 로 n층, 층마다 xy 평면을 60×60칸으로 나눠 구 안에 든 칸의 넓이를 더하고(이중합) 두께 Δz 를 곱한다
      var h=2*R/n, vol=0, NG=60, dxy=2*R/NG;
      for(var k=0;k<n;k++){ var z=-R+(k+0.5)*h, cnt=0;
        for(var i=0;i<NG;i++){ var x=-R+(i+0.5)*dxy; for(var j=0;j<NG;j++){ var y=-R+(j+0.5)*dxy; if(x*x+y*y+z*z<=R*R) cnt++; } }
        var Ak=cnt*dxy*dxy, rr=Math.sqrt(Ak/Math.PI); vol+=Ak*h;
        var yTop=-R+(k+1)*h, yBot=-R+k*h;
        if(rr>0){ ctx.fillStyle='rgba(185,156,255,0.16)'; ctx.strokeStyle='rgba(185,156,255,0.5)'; ctx.lineWidth=0.8;
          ctx.fillRect(P.X(-rr),P.Y(yTop),P.X(rr)-P.X(-rr),P.Y(yBot)-P.Y(yTop)); ctx.strokeRect(P.X(-rr),P.Y(yTop),P.X(rr)-P.X(-rr),P.Y(yBot)-P.Y(yTop)); } }
      // 같은 구를 구면좌표(ρ, φ, θ)로 합: Σ ρ² sinφ Δρ Δφ Δθ
      var vs=0, nr=24, nf=24, nt=12, dR=R/nr, dF=Math.PI/nf, dT=2*Math.PI/nt;
      for(var a=0;a<nr;a++){ var rho=(a+0.5)*dR; for(var b=0;b<nf;b++){ var ph=(b+0.5)*dF; for(var c=0;c<nt;c++) vs+=rho*rho*Math.sin(ph)*dR*dF*dT; } }
      // 구 윤곽
      ctx.strokeStyle=VIO; ctx.lineWidth=2; ctx.beginPath(); for(var a2=0;a2<=6.30;a2+=0.05){ var xx=P.X(R*Math.cos(a2)),yv=P.Y(R*Math.sin(a2)); if(a2===0)ctx.moveTo(xx,yv); else ctx.lineTo(xx,yv); } ctx.closePath(); ctx.stroke();
      P.axes();
      ctx.fillStyle=VIO; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('구 R=2', P.X(R*0.72), P.Y(R*0.72));
      ctx.fillStyle=GLD; ctx.fillText('층 부피 Σ A·Δz ≈ '+vol.toFixed(2), P.X(-2.35), P.Y(2.25));
      notes(E,[['층마다 xy 평면 이중합(단면넓이 A) × 두께 Δz 를 더한 값 '+vol.toFixed(3)],['구면좌표 합 Σρ²sinφ ΔρΔφΔθ = '+vs.toFixed(3)+'   ·   (4/3)πR³ = '+(4/3*Math.PI*8).toFixed(3)]]);
      E.big('V = ∭ dV ≈ '+vol.toFixed(3)+'   ('+n+'층)', '층마다 평면 위 이중합으로 단면넓이 A를 구하고 두께 Δz를 곱해 더합니다. 구면좌표 합 Σρ²sinφ ΔρΔφΔθ = '+vs.toFixed(3)+', (4/3)πR³ = '+(4/3*Math.PI*8).toFixed(3)); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
