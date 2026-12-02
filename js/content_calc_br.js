/* 미적분학 — 심화학습(분기) 모음. 각 spine 장면에 branchOf로 매달림 → 엔진이 "📚 심화학습" 버튼 생성.
   동작만. 텍스트=content/calc_br.json. 보라 테마. 골든룰=표시값 전부 실계산. 반드시 content_calc*.js 뒤 로드. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  function ndf(f,x){ return (f(x+1e-4)-f(x-1e-4))/2e-4; }
  function integ(f,a,b){ var n=2000,h=(b-a)/n,s=0; for(var i=0;i<n;i++) s+=f(a+(i+0.5)*h)*h; return s; }
  // 접선을 플롯 상자 안에서만 그리도록 양쪽 길이를 잘라 준다(half = 최대 반길이, x 단위)
  function tline(P,x,y,m,half){ function lim(sg){ var d=Math.min(half, sg>0?P.xmax-x:x-P.xmin), dy=m*sg;
      if(dy>1e-9) d=Math.min(d,(P.ymax-y)/dy); else if(dy<-1e-9) d=Math.min(d,(P.ymin-y)/dy); return Math.max(d,0); }
    var dl=lim(-1), dr=lim(1); return [P.X(x-dl),P.Y(y-m*dl),P.X(x+dr),P.Y(y+m*dr)]; }
  function arr(ctx,x1,y1,x2,y2,col,w){ ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=w||2; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1),L=9; ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-L*Math.cos(a-0.45),y2-L*Math.sin(a-0.45)); ctx.lineTo(x2-L*Math.cos(a+0.45),y2-L*Math.sin(a+0.45)); ctx.fill(); }
  function sld(E,html,id,fmt,set){ E.controls(html); E.bind('#'+id,'input',function(e){ set(+e.target.value); var o=document.getElementById(id+'o'); if(o)o.textContent=fmt(+e.target.value); E.blip(420,0.06); }); }
  function ctrl(label,id,min,max,step,val){ return '<div class="ctrl"><label>'+label+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output id="'+id+'o">'+val+'</output></div>'; }
  // 캔버스 위 작은 이름표(축 라벨과 별개 — 곡선·요소 식별용). 골든룰: 값 인자는 호출부에서 실계산해 넘김.
  function tag(ctx,px,py,txt,col,align){ ctx.save(); ctx.font='600 12px sans-serif'; ctx.textAlign=align||'left'; ctx.textBaseline='alphabetic'; ctx.fillStyle=col; ctx.fillText(txt,px,py); ctx.restore(); }

  var scenes = [

  // ── ch1 합성함수 (branchOf calc1_05) ──
  { id:'calc1_05_comp', branchOf:'calc1_05', ord:1,
    enter:function(E){ var s=this.s={x:1}; E.Plot.range(-3,3,-2,14).lab('x','f(g(x))'); sld(E,ctrl('입력 x','cmx',-2.5,2.5,0.1,1),'cmx',function(v){return v.toFixed(1);},function(v){s.x=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,x=s.x; function g(t){return t+1;} function f(t){return t*t;}
      P.axes(); P.curve(function(t){return f(g(t));}, VIO);
      var gx=g(x), fgx=f(gx); P.dot(x,fgx,GRN,'f(g(x))');
      tag(ctx,P.X(2.2),P.Y(f(g(2.2)))-6,'y=f(g(x))=(x+1)²',VIO,'right');
      var gg=P.geom(); tag(ctx,gg.left+8,gg.top+16,'g(x) = x+1   ·   f(t) = t²',DIM);
      E.big('f(g('+x.toFixed(1)+')) = f('+gx.toFixed(1)+') = '+fgx.toFixed(2), '함수를 사슬처럼 — g가 먼저, 그 결과를 f가 받습니다'); }
  },

  // ── ch2 끼임정리 (branchOf calc2_01) ──  cos x ≤ sin x / x ≤ 1
  { id:'calc2_01_squeeze', branchOf:'calc2_01', ord:1,
    enter:function(E){ var s=this.s={x:1.5}; E.Plot.range(-4,4,-0.5,1.4).lab('x','sin x / x'); sld(E,ctrl('x →','sqx',-4,4,0.05,1.5),'sqx',function(v){return v.toFixed(2);},function(v){s.x=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,x=s.x;
      P.curve(function(t){return Math.cos(t);}, 'rgba(122,184,255,0.8)');
      ctx.strokeStyle='rgba(126,224,176,0.7)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(P.X(-4),P.Y(1)); ctx.lineTo(P.X(4),P.Y(1)); ctx.stroke();
      P.curve(function(t){ return Math.abs(t)<1e-6?1:Math.sin(t)/t; }, VIO);
      P.axes(); var at0=Math.abs(x)<1e-9, val=at0?NaN:Math.sin(x)/x;
      ctx.fillStyle='#0c0c12'; ctx.beginPath(); ctx.arc(P.X(0),P.Y(1),5,0,7); ctx.fill(); ctx.strokeStyle=VIO; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(P.X(0),P.Y(1),5,0,7); ctx.stroke();   // x=0 은 0/0 이라 구멍
      if(!at0) P.dot(x,val,GLD);
      tag(ctx,P.X(-3.9),P.Y(1)-6,'y=1 (위 울타리)',GRN);
      tag(ctx,P.X(2.1),P.Y(Math.cos(2.1))-6,'y=cos x (아래 울타리)',BLU);
      if(!at0) tag(ctx,P.X(x),P.Y(val)+18,'sin x/x',VIO,'center');
      E.big(at0?'x = 0 에서 sin x / x 는 0/0 — 정의 안 됨 (구멍)':'sin x / x = '+val.toFixed(4)+'  (x→0 이면 → 1)', '아래 cos x와 위 1 사이에 갇혀, x→0에서 둘 다 1 — 따라서 sin x/x도 1'); }
  },

  // ── ch3 미분가능성·첨점 (branchOf calc3_02) ──  f=|x|
  { id:'calc3_02_corner', branchOf:'calc3_02', ord:1,
    enter:function(E){ var s=this.s={x:1}; E.Plot.range(-3,3,-1,3).lab('x','|x|'); sld(E,ctrl('점 x','cnx',-2.5,2.5,0.05,1),'cnx',function(v){return v.toFixed(2);},function(v){s.x=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,x=s.x; function f(t){return Math.abs(t);}
      P.axes(); P.curve(f, VIO);
      tag(ctx,P.X(2.4),P.Y(2.4)-6,'y=|x|',VIO,'right');
      var near0=Math.abs(x)<1e-9, m=x>0?1:x<0?-1:0;
      if(!near0){ ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(P.X(x-1),P.Y(f(x)-m)); ctx.lineTo(P.X(x+1),P.Y(f(x)+m)); ctx.stroke();
        tag(ctx,P.X(x+1),P.Y(f(x)+m)-6,"접선 기울기 f '="+m,GLD); }
      else { tag(ctx,P.X(0)+10,P.Y(0)+20,'첨점 (미분 불가)',RED);
        var hh=0.01, rs=(f(hh)-f(0))/hh, ls=(f(0)-f(-hh))/hh;   // 우·좌 방향 기울기(h=0.01)
        tag(ctx,P.X(0)+10,P.Y(0)+38,'오른쪽 기울기 '+rs.toFixed(0)+' · 왼쪽 기울기 '+ls.toFixed(0),RED); }
      P.dot(x,f(x),near0?RED:GRN);
      E.big(near0?"x = 0: 좌도함수 −1 ≠ 우도함수 +1 → 미분 불가!":"x = "+x.toFixed(2)+": f ′ = "+m,
        near0?'뾰족한 첨점에선 접선이 하나로 정해지지 않습니다 — 연속이어도 미분 불가':(Math.abs(x)<0.2?'0 바로 곁에서도 기울기는 '+m+' 그대로 — 0 에서만 갑자기 갈립니다':'매끈한 곳에선 기울기 ±1로 일정')); }
  },

  // ── ch4 로그미분법 (branchOf calc4_03) ──  y=x^x
  { id:'calc4_03_logdiff', branchOf:'calc4_03', ord:1,
    enter:function(E){ var s=this.s={x:1.2}; E.Plot.range(0,2.6,-1,11).lab('x','xˣ'); sld(E,ctrl('x','lgx',0.2,2.4,0.05,1.2),'lgx',function(v){return v.toFixed(2);},function(v){s.x=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,x=s.x; function f(t){return Math.pow(t,t);}
      P.axes(); P.curve(f, VIO);
      tag(ctx,P.X(1.9),P.Y(f(1.9)+2.2),'y=xˣ',VIO,'right');
      var y=f(x), form=y*(Math.log(x)+1), num=ndf(f,x);
      ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath(); var tl=tline(P,x,y,form,0.6); ctx.moveTo(tl[0],tl[1]); ctx.lineTo(tl[2],tl[3]); ctx.stroke();
      tag(ctx,tl[2]+6,tl[3]-6,"y′="+form.toFixed(2),GLD);
      P.dot(x,y,GRN,'(x, xˣ)');
      E.big("(xˣ)′ = xˣ(ln x + 1) = "+form.toFixed(3), '밑과 지수에 동시에 x가 있어 평범한 법칙이 안 통함 → 양변에 ln을 씌워 미분 (공식 '+form.toFixed(3)+' = 직접 잰 기울기 '+num.toFixed(3)+')'); }
  },

  // ── ch5 로피탈 정리 (branchOf calc5_01) ──  (eˣ−1)/x → 1
  { id:'calc5_01_lhopital', branchOf:'calc5_01', ord:1,
    enter:function(E){ var s=this.s={x:1}; E.Plot.range(-2,2.5,-1.2,4).lab('x','y'); sld(E,ctrl('x →','lhx',-1.2,1.5,0.02,1),'lhx',function(v){return v.toFixed(2);},function(v){s.x=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,x=s.x; function f(t){return Math.exp(t)-1;} function g(t){return t;}
      P.axes(); P.curve(f, VIO); P.curve(g, BLU);
      var zero=Math.abs(x)<1e-6, ratio=zero?null:f(x)/g(x), dratio=ndf(f,x)/ndf(g,x);   // 기울기끼리의 비 f′/g′
      P.dot(x,f(x),VIO); P.dot(x,g(x),BLU);
      var gg=P.geom();
      tag(ctx,gg.left+8,gg.top+54,'보라 f = eˣ−1 (분자)',VIO); tag(ctx,gg.left+8,gg.top+72,'파랑 g = x (분모)',BLU);
      tag(ctx,gg.left+8,gg.top+16,'원래 비 f/g = '+(zero?'0/0 (x=0 에서는 정해지지 않음)':ratio.toFixed(4)),VIO);
      tag(ctx,gg.left+8,gg.top+34,'기울기의 비 f′/g′ = eˣ/1 = '+dratio.toFixed(4),GLD);
      E.big('(eˣ−1)/x = '+(zero?'0/0':ratio.toFixed(4))+'   ·   f′/g′ = '+dratio.toFixed(4), 'x가 0에 다가가면(좌우 양쪽에서) 두 비가 모두 1로 모입니다 — 0/0 꼴의 극한을 기울기의 비로 구합니다'); }
  },

  // ── ch6 우함수·기함수 적분 대칭 (branchOf calc6_01) ──
  { id:'calc6_01_symmetry', branchOf:'calc6_01', ord:1,
    enter:function(E){ var s=this.s={odd:0}; E.Plot.range(-2.4,2.4,-5,5).lab('x','f(x)'); sld(E,ctrl('우(0)·기(1)','sym',0,1,1,0),'sym',function(v){return v?'기함수':'우함수';},function(v){s.odd=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,a=2; var f=s.odd?function(t){return 0.6*t*t*t;}:function(t){return t*t-0.5;};
      var n=200,h=2*a/n; for(var k=0;k<n;k++){ var xm=-a+(k+0.5)*h, fm=f(xm); ctx.fillStyle=fm>=0?'rgba(126,224,176,0.28)':'rgba(240,136,138,0.28)'; ctx.fillRect(P.X(-a+k*h),P.Y(Math.max(0,fm)),P.X(-a+(k+1)*h)-P.X(-a+k*h),Math.abs(P.Y(fm)-P.Y(0))); }
      P.axes(); P.curve(function(t){var y=f(t); return Math.abs(y)>5?NaN:y;}, VIO);
      tag(ctx,P.X(1.95),P.Y(f(1.95))-8,s.odd?'f(x)=0.6x³ (기함수)':'f(x)=x²−0.5 (우함수)',VIO,'right');
      var val=integ(f,-a,a), Lh=integ(f,-a,0), Rh=integ(f,0,a);
      tag(ctx,P.X(-1.1),P.Y(-3.9),'왼쪽 ∫₋₂⁰ = '+Lh.toFixed(3),Lh>=0?GRN:RED,'center'); tag(ctx,P.X(1.1),P.Y(-3.9),'오른쪽 ∫₀² = '+Rh.toFixed(3),Rh>=0?GRN:RED,'center');
      E.big('∫₋₂² '+(s.odd?'(기함수)':'(우함수)')+' dx = '+val.toFixed(3), s.odd?'기함수: 왼쪽 '+Lh.toFixed(3)+' + 오른쪽 '+Rh.toFixed(3)+' = 0 (좌우 부호가 반대라 정확히 상쇄)':'우함수: 오른쪽 '+Rh.toFixed(3)+' × 2 = '+(2*Rh).toFixed(3)+' (좌우가 같아 절반의 2배)'); }
  },

  // ── ch7 회전체 껍질법 (branchOf calc7_02) ──  y축 회전 V=∫2πx f dx
  { id:'calc7_02_shells', branchOf:'calc7_02', ord:1,
    enter:function(E){ var s=this.s={n:6}; E.Plot.range(-3.4,3.4,-0.3,2.4).lab('x','f(x)'); sld(E,ctrl('껍질 수 n','shn',2,40,1,6),'shn',function(v){return ''+v;},function(v){s.n=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,n=s.n,a=0,b=3; function f(t){return 2-t*t/4.5;}
      function ssum(m){ var hh=(b-a)/m,t=0; for(var k=0;k<m;k++){ var xm=a+(k+0.5)*hh; t+=2*Math.PI*xm*f(xm)*hh; } return t; }
      var h=(b-a)/n, vol=ssum(n), hk=Math.min(n-1,Math.floor(n*0.55)); for(var k=0;k<n;k++){ var xm=a+(k+0.5)*h, fm=f(xm);
        var hi=(k===hk); ctx.fillStyle=hi?'rgba(126,224,176,0.32)':'rgba(185,156,255,0.18)'; ctx.strokeStyle=hi?GRN:'rgba(185,156,255,0.5)'; ctx.lineWidth=hi?1.4:0.8;
        for(var sg=-1;sg<=1;sg+=2){ var x0=sg>0?a+k*h:-(a+(k+1)*h);   // 회전하면 y축 양쪽에 같은 껍질 단면이 생김
          ctx.fillRect(P.X(x0),P.Y(fm),P.X(x0+h)-P.X(x0),P.Y(0)-P.Y(fm)); ctx.strokeRect(P.X(x0),P.Y(fm),P.X(x0+h)-P.X(x0),P.Y(0)-P.Y(fm)); } }
      P.axes(); P.curve(f, GLD); P.curve(function(t){return f(-t);}, 'rgba(255,210,122,0.5)');
      var xh=a+(hk+0.5)*h, fh=f(xh), ref=ssum(2000), gg=P.geom();
      tag(ctx,P.X(2.9),P.Y(f(2.9))-6,'y=f(x)',GLD,'right');
      tag(ctx,P.X(xh),P.Y(fh)-10,'껍질 2π·'+xh.toFixed(2)+'·'+fh.toFixed(2)+'·Δx',GRN,'center');
      ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle=DIM; ctx.fillText('회전축 = y축 (가운데 세로축)',gg.left+8,gg.top+16);
      ctx.fillText('아주 얇게(2000겹) 쌓은 값 = '+ref.toFixed(3)+'  ·  지금 합과의 차이 '+Math.abs(vol-ref).toFixed(3),gg.left+8,gg.top+34);
      E.big('V = ∫2πx·f(x) dx ≈ '+vol.toFixed(3), 'y축 회전체를 ‘원통 껍질’로 쪼갬 — 껍질 하나 = 둘레(2πx)×높이(f)×두께'); }
  },

  // ── ch8 가우스 적분 (branchOf calc8_04) ──  ∫e^(−x²) → √π
  { id:'calc8_04_gauss', branchOf:'calc8_04', ord:1,
    enter:function(E){ var s=this.s={b:1}; E.Plot.range(-3.2,3.2,-0.2,1.2).lab('x','e^(−x²)'); sld(E,ctrl('범위 ±b','gsb',0.3,3,0.05,1),'gsb',function(v){return v.toFixed(2);},function(v){s.b=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,b=s.b; function f(t){return Math.exp(-t*t);}
      var n=200,h=2*b/n; for(var k=0;k<n;k++){ var xm=-b+(k+0.5)*h; ctx.fillStyle='rgba(185,156,255,0.22)'; ctx.fillRect(P.X(-b+k*h),P.Y(f(xm)),P.X(-b+(k+1)*h)-P.X(-b+k*h),P.Y(0)-P.Y(f(xm))); }
      P.axes(); P.curve(f, VIO);
      tag(ctx,P.X(1.5),P.Y(f(1.5))-10,'y=e^(−x²)',VIO,'center');
      tag(ctx,P.X(0),P.Y(0.34),'넓이 '+integ(f,-b,b).toFixed(3),VIO,'center');
      var val=integ(f,-b,b);
      E.big('∫₋ᵇ^ᵇ e^(−x²) dx = '+val.toFixed(4)+'   (→ √π ≈ 1.7725)', '부정적분이 없는데도 전 구간 넓이는 정확히 √π — 극좌표 트릭(14장 심화)으로 증명'); }
  },

  // ── ch9 감쇠진동 (branchOf calc9_05) ──  mx''+cx'+kx=0
  { id:'calc9_05_damped', branchOf:'calc9_05', ord:1,
    enter:function(E){ var s=this.s={c:0.4}; E.Plot.range(0,12,-2,2).lab('t','x'); sld(E,ctrl('감쇠 c','dmc',0,6,0.05,0.4),'dmc',function(v){return v.toFixed(2);},function(v){s.c=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,c=s.c,k=4,m=1;
      P.axes();
      var t=0,x=1.6,v=0,h=0.004; ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(x));
      while(t<12){ var aacc=(-k*x-c*v)/m; v+=aacc*h; x+=v*h; t+=h; ctx.lineTo(P.X(t),P.Y(x)); } ctx.stroke();
      var crit=2*Math.sqrt(k*m), disc=c*c-4*k*m, near=Math.abs(c-crit)<0.025;
      var kind=near?'임계감쇠(출렁임 없이 가장 빨리)':c<crit?'미흡감쇠(진동하며 잦아듦)':'과감쇠(천천히)';
      // 특성방정식 mλ²+cλ+k=0 의 근 중 0 에서 가장 먼 쪽이 아니라 가까운 쪽(가장 느린 쪽)이 곡선이 0에 다가가는 속도를 정한다
      var gam = disc<0 ? c/(2*m) : (c-Math.sqrt(Math.max(0,disc)))/(2*m), gcrit=crit/(2*m);
      tag(ctx,P.X(1.0),P.Y(1.75),'x(t)',VIO);
      tag(ctx,P.X(11.5),P.Y(0)-6,'평형 x=0',DIM,'right');
      tag(ctx,P.X(6),P.Y(-1.7),'임계 c = 2√(km) = '+crit.toFixed(2)+' · 현재 c = '+c.toFixed(2),GLD,'center');
      tag(ctx,P.X(11.5),P.Y(1.7),'0 에 다가가는 속도 γ = '+gam.toFixed(2)+' (최대 '+gcrit.toFixed(2)+')',GRN,'right');
      E.big('mx″ + cx′ + kx = 0  ·  '+kind, '용수철+마찰(m=1, k=4): c<4 이면 출렁이며 잦아들고, c=2√km=4 경계에서 출렁임 없이 가장 빨리 0에 다가가며(γ='+gcrit.toFixed(1)+'), 그보다 세면 느려집니다 — 지금 γ='+gam.toFixed(2)); }
  },

  // ── ch10 원뿔곡선(이심률) (branchOf calc10_03) ──  r = ed/(1+e cosθ)
  { id:'calc10_03_conic', branchOf:'calc10_03', ord:1,
    enter:function(E){ var s=this.s={e:0.5}; E.Plot.range(-5,3,-3,3).lab('x','y'); sld(E,ctrl('이심률 e','cce',0,1.8,0.05,0.5),'cce',function(v){return v.toFixed(2);},function(v){s.e=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,e=s.e,L=1.6;   // L=반직현(l): 초점에서 바로 위(θ=90°)로 쏜 길이, 고정
      // 타원이 길게 뻗어도 잘리지 않도록 좌표 범위를 곡선에 맞춘다(축척은 가로:세로 = 1.5:1 로 유지)
      var left = e<0.999 ? Math.max(5, L/(1-e)*1.1) : 5, right = (e>=0.35&&e<1) ? L/e*1.05 : 3; right=Math.max(right, L/(1+Math.min(e,0.999))*1.3);
      right=Math.max(right,left*0.2); var xr=left+right, yh=xr/3; P.range(-left,right,-yh,yh).lab('x','y');
      ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath(); var started=false;
      for(var th=-Math.PI;th<=Math.PI;th+=0.01){ var den=1+e*Math.cos(th); if(den<0.05){started=false;continue;} var r=L/den; if(r<0||r>40){started=false;continue;}
        var x=P.X(r*Math.cos(th)),y=P.Y(r*Math.sin(th)); if(!started){ctx.moveTo(x,y);started=true;} else ctx.lineTo(x,y); } ctx.stroke();
      P.axes(); P.dot(0,0,GLD); tag(ctx,P.X(0)+8,P.Y(0)-8,'초점',GLD);
      // 반직현 l : 초점에서 바로 위 곡선까지
      ctx.strokeStyle='rgba(255,210,122,0.8)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(0),P.Y(L)); ctx.stroke();
      // 준선 x = l/e, 그리고 곡선 위 한 점에서 (초점까지 거리) ÷ (준선까지 거리) = e 확인
      var dirx=(e>0.05)? L/e : null, ratio=null;
      if(dirx!==null && dirx<=right){ ctx.strokeStyle='rgba(126,224,176,0.55)'; ctx.lineWidth=1.3; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(dirx),P.Y(-yh)); ctx.lineTo(P.X(dirx),P.Y(yh)); ctx.stroke(); ctx.setLineDash([]); }
      var thp=1.2, rp=L/(1+e*Math.cos(thp)); if(dirx!==null){ ratio=rp/(dirx-rp*Math.cos(thp)); P.dot(rp*Math.cos(thp),rp*Math.sin(thp),GRN); }
      var kind=e<0.02?'원':e<0.98?'타원':e<1.02?'포물선':'쌍곡선';
      tag(ctx,P.X(-left+0.2),P.Y(yh*0.9),'r = l/(1+e cosθ),  '+kind+' (e='+e.toFixed(2)+')',VIO);
      tag(ctx,P.X(0)-6,P.Y(L/2),'l = '+L.toFixed(1),GLD,'right');
      E.big('e = '+e.toFixed(2)+'  →  '+kind, '이심률 e = (곡선 위 점에서 초점까지 거리) ÷ (준선까지 거리)'+(ratio!==null?' — 초록 점에서 재면 '+ratio.toFixed(3):' — e≈0 이라 준선이 없습니다(원은 초점까지 거리가 늘 l)')+(dirx!==null&&dirx>right?' — 준선 x=l/e='+dirx.toFixed(1)+' 은 화면 오른쪽 밖':'')+'. e=0 원 · e<1 타원 · e=1 포물선 · e>1 쌍곡선 — 행성·혜성 궤도'); }
  },

  // ── ch11 비판정법·수렴반경 (branchOf calc11_03) ──  Σ xⁿ/n
  { id:'calc11_03_ratio', branchOf:'calc11_03', ord:1,
    enter:function(E){ var s=this.s={x:0.7}; E.Plot.range(0,40,-2,5).lab('n','부분합'); sld(E,ctrl('x','rtx',-1.4,1.4,0.05,0.7),'rtx',function(v){return v.toFixed(2);},function(v){s.x=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,x=s.x;
      P.axes();
      var sum=0,lastY=0,out=-1,pen=false; ctx.strokeStyle=VIO; ctx.lineWidth=2.2; ctx.beginPath();
      for(var n=1;n<=40;n++){ sum+=Math.pow(x,n)/n; lastY=sum; if(sum>5||sum<-2){ if(out<0)out=n; pen=false; continue; }
        if(!pen){ ctx.moveTo(P.X(n),P.Y(sum)); pen=true; } else ctx.lineTo(P.X(n),P.Y(sum)); } ctx.stroke();
      // 비 |a₄₀/a₃₉| 와 n→∞ 에서의 극한 |x|
      var r39=Math.abs(Math.pow(x,40)/40)/Math.abs(Math.pow(x,39)/39), L=Math.abs(x);
      var edge=Math.abs(L-1)<1e-6, conv=L<1;
      // 아주 많이 더한 값(수렴이거나 x=−1 일 때만 참고선)
      var far=0; for(var q=1;q<=4000;q++) far+=Math.pow(x,q)/q;
      if(x>=-1-1e-9 && x<1-1e-9){ ctx.strokeStyle='rgba(126,224,176,0.55)'; ctx.lineWidth=1.3; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(far)); ctx.lineTo(P.X(40),P.Y(far)); ctx.stroke(); ctx.setLineDash([]);
        tag(ctx,P.X(1),P.Y(far)+(far>0?-8:16),'4000항까지 더한 값 '+far.toFixed(3),GRN); }
      var verdict = edge ? '판정 불가 (L=1)' : conv ? '수렴' : '발산';
      tag(ctx,P.X(9),P.Y(4.5),'Σ xⁿ/n  부분합 Sₙ  ('+verdict+')',VIO);
      if(out>=0) tag(ctx,P.X(9),P.Y(3.9),'n = '+out+' 부터 그래프 위·아래로 벗어남',RED);
      else tag(ctx,P.X(40),P.Y(lastY)+(lastY>0?-8:16),'S₄₀ = '+sum.toFixed(2),VIO,'right');
      E.big('비 |aₙ₊₁/aₙ| = '+r39.toFixed(3)+' (n=39) → |x| = '+L.toFixed(2)+'  ('+(edge?'L=1: 판정 불가':conv?'<1 수렴':'>1 발산')+')',
        edge?'L=1 이면 비판정법으로는 결론이 안 납니다 — x=1 은 조화급수(발산), x=−1 은 부호가 번갈아 수렴(합은 −ln 2 ≈ −0.693)':'연속한 항의 비의 극한 L=|x|: L<1 이면 수렴, L>1 이면 발산 — 수렴반경 1 (|x|<1)'); }
  },

  // ── ch11 오일러 공식 (branchOf calc11_04) ──  e^{iθ} = cosθ + i sinθ
  { id:'calc11_04_euler', branchOf:'calc11_04', ord:1,
    enter:function(E){ var s=this.s={th:1.0,K:8}; E.Plot.range(-1.6,1.6,-1.5,1.5).lab('Re','Im');
      E.controls(ctrl('각 θ','eut',0,6.28,0.02,1.0)+ctrl('더하는 항 수 K','euk',1,30,1,8));
      E.bind('#eut','input',function(e){ s.th=+e.target.value; var o=document.getElementById('euto'); if(o)o.textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); });
      E.bind('#euk','input',function(e){ s.K=+e.target.value; var o=document.getElementById('euko'); if(o)o.textContent=e.target.value; E.blip(380,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,th=s.th,K=s.K; var O=[P.X(0),P.Y(0)];
      ctx.strokeStyle='rgba(185,156,255,0.5)'; ctx.lineWidth=1.6; ctx.beginPath(); for(var a=0;a<=6.30;a+=0.05){ var x=P.X(Math.cos(a)),y=P.Y(Math.sin(a)); if(a===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.closePath(); ctx.stroke();
      P.axes(); var c=Math.cos(th),sn=Math.sin(th);
      // 사영(cos=Re, sin=Im)
      ctx.strokeStyle='rgba(126,224,176,0.5)'; ctx.lineWidth=1; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(P.X(c),P.Y(sn)); ctx.lineTo(P.X(c),P.Y(0)); ctx.moveTo(P.X(c),P.Y(sn)); ctx.lineTo(P.X(0),P.Y(sn)); ctx.stroke(); ctx.setLineDash([]);
      arr(ctx,O[0],O[1],P.X(c),P.Y(sn),GLD,2.5); P.dot(c,sn,GRN);
      // 급수 Σ (iθ)^k / k! 를 K 항(k=0..K−1)까지 더해 가는 경로 — 복소수 a+bi 는 점 (a,b)
      var g=P.geom(), re=1, im=0, tr=1, ti=0, pts=[[1,0]];
      for(var k=1;k<K;k++){ var nr=-ti*th/k, ni=tr*th/k; tr=nr; ti=ni; re+=tr; im+=ti; pts.push([re,im]); }
      ctx.save(); ctx.beginPath(); ctx.rect(g.left,g.top,g.w,g.h); ctx.clip();
      ctx.strokeStyle='rgba(122,184,255,0.8)'; ctx.lineWidth=1.6; ctx.beginPath(); for(var q=0;q<pts.length;q++){ if(q===0)ctx.moveTo(P.X(pts[q][0]),P.Y(pts[q][1])); else ctx.lineTo(P.X(pts[q][0]),P.Y(pts[q][1])); } ctx.stroke();
      ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(P.X(re),P.Y(im),6,0,7); ctx.fill(); ctx.restore();
      var diff=Math.sqrt((re-c)*(re-c)+(im-sn)*(im-sn));
      tag(ctx,P.X(c)+(c>=0?8:-8),P.Y(sn)+(sn>=0?-8:16),'e^(iθ)',GLD,c>=0?'left':'right');
      tag(ctx,P.X(c),P.Y(0)+(sn>=0?30:-20),'Re=cos θ='+c.toFixed(2),GRN,'center');  // x축 눈금 행(y0+14)과 안 겹치게 더 멀리
      tag(ctx,P.X(0)+(c>=0?-8:8),P.Y(sn),'Im=sin θ='+sn.toFixed(2),GRN,c>=0?'right':'left');
      tag(ctx,P.X(-1.55),P.Y(-1.35),'파란 점: '+K+'항 합 = ('+re.toFixed(2)+', '+im.toFixed(2)+') · 금색 점과의 거리 '+diff.toFixed(4),BLU);
      var atPi=Math.abs(th-Math.PI)<0.06;
      E.big(atPi?'e^(iπ) = −1   →   e^(iπ) + 1 = 0':'e^(iθ) = cos θ + i sin θ = ('+c.toFixed(2)+', '+sn.toFixed(2)+')',
        atPi?'세상에서 가장 아름다운 식 — 오일러 항등식(e·i·π·1·0 한 줄에)':'i 는 i² = −1 인 수(허수단위), a+bi 는 평면의 점 (a, b). 허수 지수는 단위원 위의 회전 — 파란 점이 급수를 K항까지 더한 값이고 K를 늘리면 금색 점에 겹칩니다'); }
  },

  // ── ch12 스칼라 삼중적=평행육면체 부피 (branchOf calc12_04) ──
  { id:'calc12_04_triple', branchOf:'calc12_04', ord:1,
    enter:function(E){ var s=this.s={az:0.7,h:1.2}; E.setOn([]);
      E.controls(ctrl('w 의 높이 h','trh',-2,2,0.1,1.2)+ctrl('시점 회전','trz',0,6.28,0.04,0.7));
      E.bind('#trh','input',function(e){ s.h=+e.target.value; document.getElementById('trho').textContent=(+e.target.value).toFixed(1); E.blip(420,0.06); });
      E.bind('#trz','input',function(e){ s.az=+e.target.value; document.getElementById('trzo').textContent=(+e.target.value).toFixed(2); E.blip(380,0.06); }); },
    draw:function(E){ var ctx=E.ctx,W=E.W,H=E.H,s=this.s,az=s.az,cx=W*0.46,cy=H*0.56,sc=Math.min(W,H)*0.12;
      function P3(a){ var c=Math.cos(az),si=Math.sin(az),rx=a[0]*c-a[1]*si,ry=a[0]*si+a[1]*c; return [cx+rx*sc,cy-a[2]*sc+ry*sc*0.42]; }
      var u=[2,0,0],v=[0.5,2,0],w=[0.3,0.5,s.h];
      function L(a,b,col,wd){ var A=P3(a),B=P3(b); ctx.strokeStyle=col;ctx.lineWidth=wd||1.5; ctx.beginPath(); ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); ctx.stroke(); }
      var O=[0,0,0]; function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
      // 밑면(u, v 가 만드는 평행사변형) 채움
      var a0=P3(O),a1=P3(u),a2=P3(add(u,v)),a3=P3(v);
      ctx.fillStyle='rgba(185,156,255,0.20)'; ctx.beginPath(); ctx.moveTo(a0[0],a0[1]); ctx.lineTo(a1[0],a1[1]); ctx.lineTo(a2[0],a2[1]); ctx.lineTo(a3[0],a3[1]); ctx.closePath(); ctx.fill();
      L(O,u,'rgba(240,136,138,0.9)',2.2); L(O,v,'rgba(126,224,176,0.9)',2.2); L(O,w,'rgba(122,184,255,0.95)',2.6);
      L(u,add(u,v),DIM); L(v,add(u,v),DIM); L(u,add(u,w),DIM); L(w,add(u,w),DIM); L(v,add(v,w),DIM); L(w,add(v,w),DIM);
      L(add(u,v),add(add(u,v),w),DIM); L(add(u,w),add(add(u,v),w),DIM); L(add(v,w),add(add(u,v),w),DIM);
      var Pu=P3(u),Pv=P3(v),Pw=P3(w);
      tag(ctx,Pu[0]+4,Pu[1]-4,'u',RED); tag(ctx,Pv[0]+4,Pv[1]-4,'v',GRN); tag(ctx,Pw[0]+4,Pw[1]-4,'w',BLU);
      // 3×3 행렬식: 세 벡터의 성분을 세 줄로 쓴 표에서 첫 줄 기준 전개
      var t1=u[0]*(v[1]*w[2]-v[2]*w[1]), t2=-u[1]*(v[0]*w[2]-v[2]*w[0]), t3=u[2]*(v[0]*w[1]-v[1]*w[0]), det=t1+t2+t3;
      // 같은 부피를 밑넓이 × 높이로 따로 구함: 밑넓이 = |u×v|, 높이 = w 를 그 수직 방향에 비춘 길이
      var cr=[u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]], A=Math.hypot(cr[0],cr[1],cr[2]), hh=(w[0]*cr[0]+w[1]*cr[1]+w[2]*cr[2])/(A||1);
      ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(255,255,255,0.85)';
      ctx.fillText('u=(2, 0, 0)  ·  v=(0.5, 2, 0)  ·  w=(0.3, 0.5, '+s.h.toFixed(1)+')', 12, 18);
      ctx.fillText('u·(v×w) = u₁(v₂w₃−v₃w₂) − u₂(v₁w₃−v₃w₁) + u₃(v₁w₂−v₂w₁)', 12, 36);
      ctx.fillText('= '+t1.toFixed(2)+' + '+t2.toFixed(2)+' + '+t3.toFixed(2)+' = '+(Math.abs(det)<5e-9?0:det).toFixed(3), 12, 54);
      ctx.fillText('밑넓이 |u×v| = '+A.toFixed(2)+'  ×  높이 '+hh.toFixed(2)+'  =  '+(A*hh).toFixed(3), 12, 72);
      ctx.fillText(Math.abs(det)<0.05?'h = 0 : w 가 밑면 평면에 눕습니다 → 평행육면체가 납작해져 부피 0':'h 의 부호를 바꾸면 w 가 밑면 아래로 내려가 값의 부호만 뒤집힙니다(오른손/왼손)', 12, 90);
      E.big('u · (v × w) = '+(Math.abs(det)<5e-9?0:det).toFixed(3)+'   ·   부피 = '+Math.abs(det).toFixed(3), Math.abs(det)<0.05?'h=0이면 w가 밑면 평면에 눕습니다 — 평행육면체가 납작해져 부피 0 (세 벡터가 한 평면에 깔림)':'h의 부호를 바꾸면 w가 밑면 아래로 내려가 값의 부호만 뒤집힙니다 (오른손/왼손)'); }
  },

  // ── ch13 방향도함수 (branchOf calc13_03) ──  D_u f = ∇f·u
  { id:'calc13_03_dir', branchOf:'calc13_03', ord:1,
    enter:function(E){ var s=this.s={th:0.5}; E.Plot.range(-3,3,-3,3).lab('x','y'); sld(E,ctrl('방향 θ','ddt',0,6.28,0.03,0.5),'ddt',function(v){return v.toFixed(2);},function(v){s.th=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,th=s.th; function F(x,y){return Math.sin(x)*Math.cos(y);}
      // 등고선 히트맵
      var nx=44,ny=40,x0=P.X(P.xmin),y0=P.Y(P.ymax),cw=(P.X(P.xmax)-x0)/nx,ch=(P.Y(P.ymin)-y0)/ny;
      for(var i=0;i<nx;i++)for(var j=0;j<ny;j++){ var wx=P.xmin+(i+0.5)/nx*(P.xmax-P.xmin),wy=P.ymax-(j+0.5)/ny*(P.ymax-P.ymin),t=(F(wx,wy)+1)/2; var r=40+t*215,g=55+t*155,b=120+t*60; ctx.fillStyle='rgb('+(r|0)+','+(g|0)+','+(b|0)+')'; ctx.fillRect(x0+i*cw,y0+j*ch,cw+1,ch+1); }
      P.axes(); var px=0.8,py=0.6, gx=(F(px+1e-3,py)-F(px-1e-3,py))/2e-3, gy=(F(px,py+1e-3)-F(px,py-1e-3))/2e-3;
      var ux=Math.cos(th),uy=Math.sin(th), Du=gx*ux+gy*uy, gmag=Math.hypot(gx,gy);
      // 정의 그대로: u 방향으로 아주 짧게(h) 걸어 본 높이 변화 ÷ 걸은 거리
      var h=1e-4, Ddef=(F(px+h*ux,py+h*uy)-F(px,py))/h;
      arr(ctx,P.X(px),P.Y(py),P.X(px+gx*0.5),P.Y(py+gy*0.5),GLD,3);   // ∇f
      arr(ctx,P.X(px),P.Y(py),P.X(px+ux*0.7),P.Y(py+uy*0.7),'#ffffff',2);  // u (길이 1)
      var gx0=P.X(-3); void gx0; (function(){ var g=P.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.fillStyle=GLD; ctx.fillText('금색 화살표 = ∇f (가장 가파른 오르막 방향)', 14, g.bot+32); ctx.fillStyle='#ffffff'; ctx.fillText('흰 화살표 = 방향 u, 길이 1 (cosθ = '+ux.toFixed(2)+', sinθ = '+uy.toFixed(2)+')', 14, g.bot+48); ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.fillText('정의대로 h=0.0001 걸어 본 변화율 = '+Ddef.toFixed(3)+'   ·   ∇f·u = '+Du.toFixed(3), 14, g.bot+64); })();
      E.big('Dᵤf = ∇f · u = '+Du.toFixed(3)+'   (최대 |∇f| = '+gmag.toFixed(2)+')', 'u = ('+ux.toFixed(2)+', '+uy.toFixed(2)+')(길이 1). 정의대로 h=0.0001만큼 걸어 본 변화율 (f(P+h·u)−f(P))/h = '+Ddef.toFixed(3)+'이 ∇f·u와 같습니다. u가 ∇f(금색)와 나란할 때 최대'); }
  },

  // ── ch14 2D 가우스적분 = π (branchOf calc14_03) ──  ∬e^{−r²} = π
  { id:'calc14_03_gauss2d', branchOf:'calc14_03', ord:1,
    enter:function(E){ var s=this.s={R:1}; E.Plot.range(-3,3,-3,3).lab('x','y'); sld(E,ctrl('반지름 R','g2r',0.2,3,0.05,1),'g2r',function(v){return v.toFixed(2);},function(v){s.R=v;}); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,R=s.R; function f(x,y){return Math.exp(-(x*x+y*y));}
      var nx=44,ny=40,x0=P.X(P.xmin),y0=P.Y(P.ymax),cw=(P.X(P.xmax)-x0)/nx,ch=(P.Y(P.ymin)-y0)/ny;
      for(var i=0;i<nx;i++)for(var j=0;j<ny;j++){ var wx=P.xmin+(i+0.5)/nx*(P.xmax-P.xmin),wy=P.ymax-(j+0.5)/ny*(P.ymax-P.ymin),t=f(wx,wy); var r=40+t*215,g=55+t*155,b=120+t*60; ctx.fillStyle='rgb('+(r|0)+','+(g|0)+','+(b|0)+')'; ctx.fillRect(x0+i*cw,y0+j*ch,cw+1,ch+1); }
      // 정사각형 [−R,R]²(흰 점선)과 원판 r≤R(금색)
      ctx.strokeStyle='rgba(255,255,255,0.7)'; ctx.setLineDash([5,4]); ctx.lineWidth=1.4; ctx.strokeRect(P.X(-R),P.Y(R),P.X(R)-P.X(-R),P.Y(-R)-P.Y(R)); ctx.setLineDash([]);
      ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath(); for(var a=0;a<=6.30;a+=0.05){ var x=P.X(R*Math.cos(a)),y=P.Y(R*Math.sin(a)); if(a===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.closePath(); ctx.stroke();
      P.axes();
      // 1변수 적분의 제곱  vs  칸으로 쪼갠 이중합(정사각형·원판)  vs  극좌표로 푼 닫힌 식
      var I=integ(function(x){return Math.exp(-x*x);},-R,R);
      var N=160, dx=2*R/N, sq=0, ci=0; for(var p=0;p<N;p++){ var xx=-R+(p+0.5)*dx; for(var q=0;q<N;q++){ var yy=-R+(q+0.5)*dx, v=f(xx,yy)*dx*dx; sq+=v; if(xx*xx+yy*yy<=R*R) ci+=v; } }
      var closed=Math.PI*(1-Math.exp(-R*R));
      tag(ctx,P.X(R*0.71),P.Y(R*0.71)+4,'r=R='+R.toFixed(2),GLD);
      (function(){ var g=P.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.fillText('정사각형 [−R,R]² 이중합 = '+sq.toFixed(4)+'   ·   원판(금색) 이중합 = '+ci.toFixed(4)+'   ·   닫힌 식 π(1−e^(−R²)) = '+closed.toFixed(4), 14, g.bot+32); ctx.fillText('R 이 커지면 모두 π = '+Math.PI.toFixed(4)+' 로 모입니다', 14, g.bot+48); })();
      E.big('(∫₋R^R e^(−x²)dx)² = '+(I*I).toFixed(4)+'  =  정사각형 이중합 '+sq.toFixed(4), '곱 e^(−x²)·e^(−y²) = e^(−(x²+y²)) 라서 두 값이 같습니다. 원판(금색)은 극좌표로 풀려 π(1−e^(−R²)) = '+closed.toFixed(4)+' (칸 합 '+ci.toFixed(4)+')이고, R이 커지면 π = '+Math.PI.toFixed(4)+'로 모입니다'); }
  },

  // ── ch15 발산 정리(2D 선속형) (branchOf calc15_05) ──  ∮F·n ds = ∬div F dA
  { id:'calc15_05_divthm', branchOf:'calc15_05', ord:1,
    enter:function(E){ var s=this.s={R:1.4,shape:0,fi:0}; E.Plot.range(-3,3,-3,3).lab('x','y');
      E.controls(ctrl('장 (0 (x,y) · 1 (x²,y²) · 2 회전장)','dvf',0,2,1,0)+ctrl('영역 모양(0 원 · 1 정사각형)','dvs',0,1,1,0)+ctrl('크기 R','dvr',0.6,2,0.05,1.4));
      E.bind('#dvf','input',function(e){ s.fi=+e.target.value; document.getElementById('dvfo').textContent=e.target.value; E.blip(380+s.fi*60,0.08); });
      E.bind('#dvs','input',function(e){ s.shape=+e.target.value; document.getElementById('dvso').textContent=e.target.value; E.blip(440,0.06); });
      E.bind('#dvr','input',function(e){ s.R=+e.target.value; document.getElementById('dvro').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx,P=E.Plot,s=this.s,R=s.R,C=[0.5,0.3];
      var FS=[ {n:'F=(x, y)  div=2', P:function(x,y){return x;}, Q:function(x,y){return y;}},
               {n:'F=(x², y²)  div=2x+2y', P:function(x,y){return x*x;}, Q:function(x,y){return y*y;}},
               {n:'F=(−y, x)  div=0', P:function(x,y){return -y;}, Q:function(x,y){return x;}} ][s.fi];
      var Pf=FS.P, Qf=FS.Q, i, k, m=480;
      // 경계(반시계) 점열과 바깥 법선 n (단위벡터)
      var B=[], Nn=[];
      if(s.shape===0){ for(k=0;k<=m;k++){ var th=2*Math.PI*k/m; B.push([C[0]+R*Math.cos(th),C[1]+R*Math.sin(th)]); Nn.push([Math.cos(th),Math.sin(th)]); } }
      else { var cor=[[C[0]+R,C[1]-R],[C[0]+R,C[1]+R],[C[0]-R,C[1]+R],[C[0]-R,C[1]-R]], nrm=[[1,0],[0,1],[-1,0],[0,-1]];
        for(var sd=0;sd<4;sd++){ var c1=cor[sd], c2=cor[(sd+1)%4]; for(k=0;k<m/4;k++){ var u=k/(m/4); B.push([c1[0]+(c2[0]-c1[0])*u, c1[1]+(c2[1]-c1[1])*u]); Nn.push(nrm[sd]); } } B.push(cor[0]); Nn.push(nrm[0]); }
      function inside(x,y){ return s.shape===0 ? ((x-C[0])*(x-C[0])+(y-C[1])*(y-C[1])<=R*R) : (Math.abs(x-C[0])<=R && Math.abs(y-C[1])<=R); }
      for(var gx=-2.5;gx<=2.5;gx+=0.7)for(var gy=-2.5;gy<=2.5;gy+=0.7){ var uu=Pf(gx,gy),vv=Qf(gx,gy),nn=Math.hypot(uu,vv)||1,Ln=Math.min(0.3,nn*0.12)/nn; arr(ctx,P.X(gx),P.Y(gy),P.X(gx+uu*Ln),P.Y(gy+vv*Ln),'rgba(185,156,255,0.55)',1.1); }
      ctx.fillStyle='rgba(185,156,255,0.14)'; ctx.beginPath(); B.forEach(function(p,ii){ if(ii===0)ctx.moveTo(P.X(p[0]),P.Y(p[1])); else ctx.lineTo(P.X(p[0]),P.Y(p[1])); }); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=GLD; ctx.lineWidth=2.4; ctx.beginPath(); B.forEach(function(p,ii){ if(ii===0)ctx.moveTo(P.X(p[0]),P.Y(p[1])); else ctx.lineTo(P.X(p[0]),P.Y(p[1])); }); ctx.stroke();
      P.axes();
      // 바깥 법선 n 몇 개(흰 화살표)
      for(k=0;k<B.length-1;k+=Math.floor(m/12)){ var bp=B[k], nv=Nn[k]; arr(ctx,P.X(bp[0]),P.Y(bp[1]),P.X(bp[0]+nv[0]*0.45),P.Y(bp[1]+nv[1]*0.45),'#ffffff',1.6); }
      // 좌변: 경계를 따라 F·n 을 더함(선속). 조각의 길이 ds, 조각 한가운데에서 F 를 읽음
      var flux=0; for(k=0;k<B.length-1;k++){ var a=B[k], b=B[k+1], ds=Math.hypot(b[0]-a[0],b[1]-a[1]), mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2; var nx=Nn[k][0], ny=Nn[k][1]; if(s.shape===0){ var hh=Math.hypot(mx-C[0],my-C[1])||1; nx=(mx-C[0])/hh; ny=(my-C[1])/hh; } flux+=(Pf(mx,my)*nx+Qf(mx,my)*ny)*ds; }
      // 우변: 영역 안 작은 칸마다 div F = ∂P/∂x + ∂Q/∂y 를 넓이 가중해 더함
      var N=240, e=1e-4, dx=2*R/N, dbl=0; for(i=0;i<N;i++){ var x=C[0]-R+(i+0.5)*dx; for(var j=0;j<N;j++){ var y=C[1]-R+(j+0.5)*dx; if(!inside(x,y)) continue;
        dbl+=((Pf(x+e,y)-Pf(x-e,y))/(2*e)+(Qf(x,y+e)-Qf(x,y-e))/(2*e))*dx*dx; } }
      tag(ctx,P.X(-2.9),P.Y(2.85),FS.n,VIO);
      if(Math.abs(flux)<5e-4) flux=0;
      (function(){ var g=P.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.fillText('흰 화살표 n = 경계에서 바깥으로 향한 단위벡터', 14, g.bot+32); ctx.fillText('선속 ∮F·n ds = '+flux.toFixed(3)+'  ≈  내부 ∬div F dA = '+dbl.toFixed(3)+'   (차이 '+Math.abs(flux-dbl).toFixed(3)+' = 칸 합 오차)', 14, g.bot+48); })();
      if(Math.abs(flux)<5e-4) flux=0;
      E.big('∮F·n ds = '+flux.toFixed(2)+'  ≈  ∬div F dA = '+dbl.toFixed(2), '선속 = 경계 위 각 조각에서 장의 바깥 방향 성분 F·n 에 조각 길이 ds 를 곱해 더한 값. 그린 정리의 순환 형태에서 장 (P,Q) 를 (−Q,P) 로 바꿔 넣으면 이 형태가 되니 같은 정리의 두 얼굴입니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
