/* 미적분학 13장 — 다변수 미분 (Stewart Ch.13~14)
   13.1 다변수함수(등고선) · 13.2 편도함수 · 13.3 기울기벡터 · 13.4 극값 · 13.5 라그랑주 승수
   동작만. 텍스트=content/calc13.json. 보라 테마. 골든룰=값·편도·기울기 전부 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  function arrow(ctx,x1,y1,x2,y2,col,w){ ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=w||2; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }
  // 3D 회전 투영: yaw(수직축 회전) 후 pitch(수평축 기울임). pitch~PI/2 = 위(등고선뷰, z성분 소멸)
  // pitch~0 = 옆(단면뷰, y1이 화면수직으로 접혀 z만 순수 높이축). front=카메라쪽 깊이(화가 알고리즘 정렬용)
  function proj3(p, yaw, pitch, cx, cy, scale){
    var x=p[0], y=p[1], z=p[2];
    var cyw=Math.cos(yaw), syw=Math.sin(yaw);
    var x1 = x*cyw - y*syw, y1 = x*syw + y*cyw;
    var cp=Math.cos(pitch), sp=Math.sin(pitch);
    var depth = y1*sp + z*cp;   // 화면 수직 성분(pitch에 따라 z<->y1 섞임)
    var front = y1*cp - z*sp;   // 카메라 쪽 깊이(정렬용, 화면엔 안 씀)
    return [ cx + x1*scale, cy - depth*scale*0.85, front ];
  }
  // 3D 곡면(와이어프레임+색채움 격자). f=높이함수, yaw/pitch=시점각, (cx,cy)=화면중심, scale=xy축척, zscale=높이축척
  function surface3(E, f, yaw, pitch, cx, cy, scale, zscale, xlo, xhi, ylo, yhi){
    var ctx=E.ctx, N=24;
    var pts=[]; // pts[i][j] = [x,y,z, sx,sy, front]
    for(var i=0;i<=N;i++){ pts[i]=[];
      var wx=xlo+(xhi-xlo)*i/N;
      for(var j=0;j<=N;j++){
        var wy=ylo+(yhi-ylo)*j/N;
        var wz=f(wx,wy);
        var pr=proj3([wx,wy,wz*zscale/scale], yaw, pitch, cx, cy, scale);
        pts[i][j]=[wx,wy,wz,pr[0],pr[1],pr[2]];
      }
    }
    // 색상(heat와 동일 팔레트: 낮음=파랑, 높음=금)
    function colOf(t){ t=t<0?0:t>1?1:t; var r,g,b;
      if(t<0.5){ var u=t*2; r=Math.round(40+u*(139-40)); g=Math.round(60+u*(111-60)); b=Math.round(120+u*(214-120)); }
      else { var u2=(t-0.5)*2; r=Math.round(139+u2*(255-139)); g=Math.round(111+u2*(210-111)); b=Math.round(214+u2*(122-214)); }
      return 'rgb('+r+','+g+','+b+')'; }
    // 격자 셀(사각형 폴리곤)을 화가 알고리즘으로 뒤(카메라에서 먼 것부터)에서 앞 순서로 정렬해 그림
    var cells=[];
    for(var i=0;i<N;i++){ for(var j=0;j<N;j++){
      var p00=pts[i][j], p10=pts[i+1][j], p11=pts[i+1][j+1], p01=pts[i][j+1];
      var avgFront=(p00[5]+p10[5]+p11[5]+p01[5])/4;
      var avgZ=(p00[2]+p10[2]+p11[2]+p01[2])/4;
      cells.push({p:[p00,p10,p11,p01], front:avgFront, z:avgZ});
    } }
    cells.sort(function(a,b){ return a.front-b.front; }); // 먼 것(front 작음)부터 = 화가 알고리즘
    for(var k=0;k<cells.length;k++){ var c=cells[k], p=c.p;
      ctx.beginPath(); ctx.moveTo(p[0][3],p[0][4]);
      for(var m=1;m<4;m++) ctx.lineTo(p[m][3],p[m][4]);
      ctx.closePath();
      ctx.fillStyle=colOf((c.z+1)/2); ctx.fill();
      ctx.strokeStyle='rgba(20,20,30,0.35)'; ctx.lineWidth=0.6; ctx.stroke();
    }
    return pts;
  }
  // 히트맵: f값을 색으로(낮음 파랑→중간 보라→높음 금)
  function heat(E,f,lo,hi){ var ctx=E.ctx, P=E.Plot, nx=46, ny=34;
    var x0=P.X(P.xmin), x1=P.X(P.xmax), y0=P.Y(P.ymax), y1=P.Y(P.ymin);
    var cw=(x1-x0)/nx, ch=(y1-y0)/ny;
    for(var i=0;i<nx;i++){ for(var j=0;j<ny;j++){ var wx=P.xmin+(i+0.5)/nx*(P.xmax-P.xmin), wy=P.ymax-(j+0.5)/ny*(P.ymax-P.ymin);
      var t=(f(wx,wy)-lo)/(hi-lo); t=t<0?0:t>1?1:t; var r,g,b;
      if(t<0.5){ var u=t*2; r=Math.round(40+u*(139-40)); g=Math.round(60+u*(111-60)); b=Math.round(120+u*(214-120)); }
      else { var u2=(t-0.5)*2; r=Math.round(139+u2*(255-139)); g=Math.round(111+u2*(210-111)); b=Math.round(214+u2*(122-214)); }
      ctx.fillStyle='rgb('+r+','+g+','+b+')'; ctx.fillRect(x0+i*cw, y0+j*ch, cw+1, ch+1); } } }
  function grad(f,x,y){ var e=1e-3; return [ (f(x+e,y)-f(x-e,y))/(2*e), (f(x,y+e)-f(x,y-e))/(2*e) ]; }
  function F(x,y){ return Math.sin(x)*Math.cos(y); }   // 공통 풍경

  // 화면 아래쪽 해설 줄(그래프 아래 공간에 왼쪽부터). 긴 문장은 엔진이 알아서 모서리 안내창으로 옮긴다.
  function notes(E,arr){ var ctx=E.ctx, g=E.Plot.geom(); ctx.font='12px sans-serif'; ctx.textAlign='left'; var y=g.bot+32;
    arr.forEach(function(it){ ctx.fillStyle=it[1]||'rgba(222,228,242,0.92)'; ctx.fillText(it[0], 14, y); y+=16; }); }
  function ft(v,k){ k=(k==null)?3:k; var t=v.toFixed(k); return /^-0(\.0*)?$/.test(t)?t.slice(1):t; }   // -0.000 → 0.000
  // 등고선(같은 높이 선): 격자 위에서 f=L 이 지나는 자리를 이어 그린다
  function contour(E,f,levels,col,lw){ var ctx=E.ctx, P=E.Plot, nx=56, ny=42, v=[], i, j;
    for(i=0;i<=nx;i++){ v[i]=[]; for(j=0;j<=ny;j++) v[i][j]=f(P.xmin+(P.xmax-P.xmin)*i/nx, P.ymin+(P.ymax-P.ymin)*j/ny); }
    ctx.strokeStyle=col; ctx.lineWidth=lw||1;
    levels.forEach(function(L){ ctx.beginPath();
      for(i=0;i<nx;i++){ for(j=0;j<ny;j++){
        var x1=P.xmin+(P.xmax-P.xmin)*i/nx, x2=P.xmin+(P.xmax-P.xmin)*(i+1)/nx, y1=P.ymin+(P.ymax-P.ymin)*j/ny, y2=P.ymin+(P.ymax-P.ymin)*(j+1)/ny;
        var a=v[i][j], b=v[i+1][j], c=v[i+1][j+1], d=v[i][j+1], pts=[];
        function cr(p,q,xa,ya,xb,yb){ if((p-L)*(q-L)<0){ var t=(L-p)/(q-p); pts.push([xa+(xb-xa)*t, ya+(yb-ya)*t]); } }
        cr(a,b,x1,y1,x2,y1); cr(b,c,x2,y1,x2,y2); cr(d,c,x1,y2,x2,y2); cr(a,d,x1,y1,x1,y2);
        if(pts.length>=2){ ctx.moveTo(P.X(pts[0][0]),P.Y(pts[0][1])); ctx.lineTo(P.X(pts[1][0]),P.Y(pts[1][1])); }
        if(pts.length===4){ ctx.moveTo(P.X(pts[2][0]),P.Y(pts[2][1])); ctx.lineTo(P.X(pts[3][0]),P.Y(pts[3][1])); } } }
      ctx.stroke(); }); }
  // 2계 편도함수(헤시안)와 판정식 D = fxx·fyy − fxy²
  function hess(f,x,y){ var e=1e-3, f0=f(x,y);
    return [ (f(x+e,y)-2*f0+f(x-e,y))/(e*e), (f(x,y+e)-2*f0+f(x,y-e))/(e*e), (f(x+e,y+e)-f(x+e,y-e)-f(x-e,y+e)+f(x-e,y-e))/(4*e*e) ]; }
  function classify(f,x,y){ var h=hess(f,x,y), D=h[0]*h[1]-h[2]*h[2];
    return {fxx:h[0],fyy:h[1],fxy:h[2],D:D, kind: D<-1e-6?'안장점':(D>1e-6?(h[0]<0?'봉우리':'골짜기'):'판정 불가')}; }
  function newton(f,x,y){ for(var it=0;it<40;it++){ var g=grad(f,x,y), h=hess(f,x,y), det=h[0]*h[1]-h[2]*h[2]; if(Math.abs(det)<1e-9) break;
      x-=( h[1]*g[0]-h[2]*g[1])/det; y-=(-h[2]*g[0]+h[0]*g[1])/det; } return [x,y]; }
  // 작은 독립 그래프 상자(두 단면을 나란히 그릴 때)
  function mini(bx,by,bw,bh,xmin,xmax,ymin,ymax){ return {bx:bx,by:by,bw:bw,bh:bh,xmin:xmin,xmax:xmax,ymin:ymin,ymax:ymax,
    X:function(x){ return bx+(x-xmin)/(xmax-xmin)*bw; }, Y:function(y){ return by+bh-(y-ymin)/(ymax-ymin)*bh; } }; }
  function miniAxes(ctx,m,xlab){ ctx.strokeStyle='rgba(255,255,255,0.10)'; ctx.lineWidth=1; ctx.strokeRect(m.bx,m.by,m.bw,m.bh);
    ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(m.bx,m.Y(0)); ctx.lineTo(m.bx+m.bw,m.Y(0)); ctx.stroke();
    ctx.fillStyle='rgba(185,190,205,0.85)'; ctx.font='11px sans-serif'; ctx.textAlign='left'; ctx.fillText(ft(m.xmin,1),m.bx+2,m.by+m.bh-4); ctx.textAlign='right'; ctx.fillText(ft(m.xmax,1),m.bx+m.bw-2,m.by+m.bh-4);
    ctx.textAlign='left'; ctx.fillText('1',m.bx+3,m.Y(1)+12); ctx.fillText('−1',m.bx+3,m.Y(-1)-3);
    ctx.fillStyle='#dce6f2'; ctx.font='italic 600 13px sans-serif'; ctx.textAlign='right'; ctx.fillText(xlab,m.bx+m.bw-4,m.Y(0)-6); ctx.textAlign='left'; }

  var scenes = [

  // 13.1 다변수함수 — 3D 곡면(드래그 회전), 점의 높이 z=f(x,y)
  { id:'calc13_01',
    enter:function(E){ this.s={x:1,y:0.5,yaw:0.6,pitch:0.7,drag:null}; E.Plot.range(-3,3,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>x</label><input type="range" id="px" min="-3" max="3" step="0.1" value="1"><output id="pxo">1.0</output><label style="margin-left:12px">y</label><input type="range" id="py" min="-3" max="3" step="0.1" value="0.5"><output id="pyo">0.5</output></div>'
        +'<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">'
        +'<button id="vpDefault" style="background:transparent;border:1px solid #b99cff;color:#b99cff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">사선(기본)</button>'
        +'<button id="vpTop" style="background:transparent;border:1px solid #b99cff;color:#b99cff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">위=등고선</button>'
        +'<button id="vpSide" style="background:transparent;border:1px solid #b99cff;color:#b99cff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">측면=단면</button>'
        +'</div>');
      var self=this;
      E.bind('#px','input',function(e){ self.s.x=+e.target.value; document.getElementById('pxo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); });
      E.bind('#py','input',function(e){ self.s.y=+e.target.value; document.getElementById('pyo').textContent=(+e.target.value).toFixed(1); E.blip(400,0.05); });
      E.bind('#vpDefault','click',function(){ self.s.yaw=0.6; self.s.pitch=0.7; E.blip(500,0.05); });
      E.bind('#vpTop','click',function(){ self.s.yaw=0.6; self.s.pitch=1.45; E.blip(600,0.05); });
      E.bind('#vpSide','click',function(){ self.s.yaw=0; self.s.pitch=0.05; E.blip(400,0.05); });
      E.setOn([]); },
    down:function(E,cx,cy){ this.s.drag={x:cx,y:cy}; },
    move:function(E,cx,cy){ var s=this.s; if(!s.drag) return; var dx=cx-s.drag.x, dy=cy-s.drag.y;
      s.yaw += dx*0.01; s.pitch += dy*0.01;
      if(s.pitch>1.45) s.pitch=1.45; if(s.pitch<-0.1) s.pitch=-0.1;
      s.drag={x:cx,y:cy}; },
    up:function(E){ this.s.drag=null; },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var cx=W*0.5, cy=H*0.5, scale=Math.min(W,H)*0.135, zscale=Math.min(W,H)*0.12;
      surface3(E,F,s.yaw,s.pitch,cx,cy,scale,zscale,-3,3,-3,3);
      var z=F(s.x,s.y);
      var pTop=proj3([s.x,s.y,z*zscale/scale], s.yaw, s.pitch, cx, cy, scale);
      var pBase=proj3([s.x,s.y,-1*zscale/scale], s.yaw, s.pitch, cx, cy, scale);
      // 수직 기준선(관찰점의 xy평면 위치 ↔ 곡면 높이 연결, 입체감)
      ctx.strokeStyle='rgba(255,255,255,0.55)'; ctx.setLineDash([3,3]); ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(pBase[0],pBase[1]); ctx.lineTo(pTop[0],pTop[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(pTop[0],pTop[1],5,0,7); ctx.fill();
      ctx.strokeStyle='#241f33'; ctx.lineWidth=1.2; ctx.stroke();
      ctx.fillStyle='#ffffff'; ctx.font='13px sans-serif'; ctx.fillText('f='+z.toFixed(2), pTop[0]+8, pTop[1]-8);
      // 축 라벨(입체감 보조)
      var ax=proj3([3.3,0,-1*zscale/scale],s.yaw,s.pitch,cx,cy,scale);
      var ay=proj3([0,3.3,-1*zscale/scale],s.yaw,s.pitch,cx,cy,scale);
      var az=proj3([-3,-3,1*zscale/scale],s.yaw,s.pitch,cx,cy,scale);
      ctx.font='13px sans-serif'; ctx.fillStyle=DIM;
      ctx.fillText('x', ax[0], ax[1]); ctx.fillText('y', ay[0], ay[1]); ctx.fillText('z', az[0], az[1]);
      E.tapHint(W/2, H*0.95, '드래그 = 회전 · 버튼 = 각도 바로가기', false);
      E.big('f(x, y) = sin x · cos y = '+z.toFixed(3), '두 입력(x,y)에 높이 하나(z) — 드래그해서 돌려보면 산맥처럼 입체적인 곡면입니다'); }
  },

  // 13.2 편도함수 — 한 방향만 보고 미분: 한 변수를 고정해 얻은 단면 곡선의 접선 기울기
  { id:'calc13_02',
    enter:function(E){ this.s={x:0.6,y:0.4}; E.Plot.range(-3,3,-3,3);
      E.controls('<div class="ctrl"><label>x</label><input type="range" id="qx" min="-3" max="3" step="0.1" value="0.6"><output id="qxo">0.6</output><label style="margin-left:12px">y</label><input type="range" id="qy" min="-3" max="3" step="0.1" value="0.4"><output id="qyo">0.4</output></div>');
      var self=this; E.bind('#qx','input',function(e){ self.s.x=+e.target.value; document.getElementById('qxo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); });
      E.bind('#qy','input',function(e){ self.s.y=+e.target.value; document.getElementById('qyo').textContent=(+e.target.value).toFixed(1); E.blip(400,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, g=E.Plot.geom(), x0=s.x, y0=s.y, z0=F(x0,y0);
      var gr=grad(F,x0,y0), mx=Math.max(28,W*0.05), gap=Math.max(34,W*0.05), bw=(W-2*mx-gap)/2, bh=g.bot-g.top;
      var A=mini(mx,g.top,bw,bh,x0-2,x0+2,-1.3,1.3), B=mini(mx+bw+gap,g.top,bw,bh,y0-2,y0+2,-1.3,1.3);
      function drawOne(M,fn,t0,slope,col,xlab,nm){ miniAxes(ctx,M,xlab);
        ctx.strokeStyle=col; ctx.lineWidth=2.6; ctx.beginPath(); for(var i=0;i<=120;i++){ var t=M.xmin+(M.xmax-M.xmin)*i/120, yv=fn(t); if(i===0) ctx.moveTo(M.X(t),M.Y(yv)); else ctx.lineTo(M.X(t),M.Y(yv)); } ctx.stroke();
        var z=fn(t0), hw=1.0;     // 접선(금색): 그 점에서 곡선과 같은 기울기
        ctx.strokeStyle=GLD; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(M.X(t0-hw),M.Y(z-slope*hw)); ctx.lineTo(M.X(t0+hw),M.Y(z+slope*hw)); ctx.stroke();
        var hh=0.8; ctx.strokeStyle='rgba(122,184,255,0.9)'; ctx.setLineDash([4,3]); ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(M.X(t0),M.Y(z)); ctx.lineTo(M.X(t0+hh),M.Y(fn(t0+hh))); ctx.stroke(); ctx.setLineDash([]);  // 한 걸음 h=0.8 의 평균 기울기(할선)
        ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(M.X(t0),M.Y(z),5,0,7); ctx.fill();
        ctx.fillStyle=GLD; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText(nm+' = '+ft(slope,2), M.bx+8, M.by+18); }
      drawOne(A,function(t){ return F(t,y0); },x0,gr[0],RED,'x','∂f/∂x');
      drawOne(B,function(t){ return F(x0,t); },y0,gr[1],GRN,'y','∂f/∂y');
      ctx.fillStyle=RED; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('f(x, y='+ft(y0,1)+')', A.bx+A.bw-8, A.by+18);
      ctx.fillStyle=GRN; ctx.fillText('f(x='+ft(x0,1)+', y)', B.bx+B.bw-8, B.by+18); ctx.textAlign='left';
      function fw(h,ax){ return ax===0 ? (F(x0+h,y0)-z0)/h : (F(x0,y0+h)-z0)/h; }
      notes(E,[['(f(x+h,y)−f(x,y))/h :  h=0.8 → '+ft(fw(0.8,0),2)+',  h=0.1 → '+ft(fw(0.1,0),3)+',  h=0.001 → '+ft(fw(0.001,0),3)+'  →  접선 기울기 '+ft(gr[0],3),RED],
        ['(f(x,y+h)−f(x,y))/h :  h=0.8 → '+ft(fw(0.8,1),2)+',  h=0.1 → '+ft(fw(0.1,1),3)+',  h=0.001 → '+ft(fw(0.001,1),3)+'  →  접선 기울기 '+ft(gr[1],3),GRN]]);
      E.big('∂f/∂x = '+ft(gr[0],2)+'   ·   ∂f/∂y = '+ft(gr[1],2),
        '한 걸음 h 를 줄여 가는 기울기 (f(x+h,y)−f(x,y))/h: h=0.8 → '+ft(fw(0.8,0),2)+', h=0.1 → '+ft(fw(0.1,0),3)+', h=0.001 → '+ft(fw(0.001,0),3)+' → 접선 기울기(금색)로 모입니다'); }
  },

  // 13.3 기울기 벡터 ∇f — 가장 가파른 오르막 (등고선과 수직)
  { id:'calc13_03',
    enter:function(E){ this.s={x:0.8,y:0.6}; E.Plot.range(-3,3,-3,3).lab('x','y');
      E.controls('<div class="ctrl"><label>x</label><input type="range" id="gx" min="-3" max="3" step="0.1" value="0.8"><output id="gxo">0.8</output><label style="margin-left:12px">y</label><input type="range" id="gy" min="-3" max="3" step="0.1" value="0.6"><output id="gyo">0.6</output></div>'
        +'<div style="margin-top:6px"><button id="gdn" style="background:transparent;border:1px solid #b99cff;color:#b99cff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">−∇f 로 한 걸음 내려가기 (걸음 크기 η = 0.3)</button></div>');
      var self=this;
      function sync(){ document.getElementById('gx').value=self.s.x; document.getElementById('gy').value=self.s.y; document.getElementById('gxo').textContent=self.s.x.toFixed(1); document.getElementById('gyo').textContent=self.s.y.toFixed(1); }
      E.bind('#gx','input',function(e){ self.s.x=+e.target.value; document.getElementById('gxo').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); });
      E.bind('#gy','input',function(e){ self.s.y=+e.target.value; document.getElementById('gyo').textContent=(+e.target.value).toFixed(1); E.blip(400,0.05); });
      E.bind('#gdn','click',function(){ var g=grad(F,self.s.x,self.s.y), eta=0.3;
        self.s.x=Math.max(-3,Math.min(3,Math.round((self.s.x-eta*g[0])*10)/10)); self.s.y=Math.max(-3,Math.min(3,Math.round((self.s.y-eta*g[1])*10)/10)); sync(); E.blip(300,0.07); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s; heat(E,F,-1,1);
      contour(E,F,[-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.6,0.8],'rgba(255,255,255,0.55)',1.1);
      P.axes();
      // 기울기장(작은 화살표 샘플)
      for(var gx=-2.5;gx<=2.5;gx+=1){ for(var gy=-2.5;gy<=2.5;gy+=1){ var gg=grad(F,gx,gy), L=0.35, n=Math.hypot(gg[0],gg[1])||1;
        arrow(ctx,P.X(gx),P.Y(gy),P.X(gx+gg[0]/n*L),P.Y(gy+gg[1]/n*L),'rgba(255,255,255,0.4)',1); } }
      var g=grad(F,s.x,s.y), mag=Math.hypot(g[0],g[1]);
      arrow(ctx,P.X(s.x),P.Y(s.y),P.X(s.x+g[0]*0.6),P.Y(s.y+g[1]*0.6),GLD,3);
      P.dot(s.x,s.y,'#ffffff');
      // 등고선(점을 지나는 같은 높이 선)의 접선 방향과 기울기의 내적 = 0 확인
      var lx=P.X(s.x+g[0]*0.6), ly=P.Y(s.y+g[1]*0.6); ctx.fillStyle=GLD; ctx.font='13px sans-serif'; var lt='∇f, |∇f|='+mag.toFixed(2); var rightSide=lx>P.X(1.2); ctx.textAlign=rightSide?'right':'left'; var ty=ly+(g[1]>=0?-8:16), ay=P.Y(0); if(ty>ay-6 && ty<ay+22) ty=ay-10; ctx.fillText(lt, lx+(rightSide?-8:6), ty); ctx.textAlign='left';
      notes(E,[['흰 선 = 등고선(같은 높이). 금색 화살표 ∇f 는 등고선에 수직으로 높은 쪽(밝은 쪽)을 가리킵니다'],['한 걸음 내려가기: x ← x − 0.3·fₓ,  y ← y − 0.3·f_y   (fₓ='+ft(g[0],2)+', f_y='+ft(g[1],2)+')']]);
      E.big('∇f = ('+g[0].toFixed(2)+', '+g[1].toFixed(2)+')   ·   |∇f| = '+mag.toFixed(2), '흰 선은 등고선(같은 높이)입니다. 금색 화살표는 등고선에 수직으로 서서 높은 쪽(밝은 쪽)을 가리킵니다. 한 걸음 내려가면 x−0.3·fₓ, y−0.3·f_y 로 옮겨 갑니다'); }
  },

  // 13.4 극값 — ∇f=0 인 곳을 2계 편도(헤시안)로 판정
  { id:'calc13_04',
    enter:function(E){ var s=this.s={x:0.5,y:0.5,crit:[]}; E.Plot.range(-3,3,-3,3).lab('x','y');
      [[1.4,0.2],[-1.4,0.2],[0.2,1.4],[0.2,-1.4]].forEach(function(sd){ var p=newton(F,sd[0],sd[1]); if(Math.hypot(grad(F,p[0],p[1])[0],grad(F,p[0],p[1])[1])<1e-4){ var c=classify(F,p[0],p[1]); s.crit.push({x:p[0],y:p[1],kind:c.kind}); } });
      E.controls('<div class="ctrl"><label>x</label><input type="range" id="ex" min="-3" max="3" step="0.05" value="0.5"><output id="exo">0.5</output><label style="margin-left:12px">y</label><input type="range" id="ey" min="-3" max="3" step="0.05" value="0.5"><output id="eyo">0.5</output></div>');
      var self=this; E.bind('#ex','input',function(e){ self.s.x=+e.target.value; document.getElementById('exo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.05); });
      E.bind('#ey','input',function(e){ self.s.y=+e.target.value; document.getElementById('eyo').textContent=(+e.target.value).toFixed(2); E.blip(400,0.05); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s; heat(E,F,-1,1);
      contour(E,F,[-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.6,0.8],'rgba(255,255,255,0.35)',1);
      P.axes();
      // 임계점(∇f=0): 뉴턴법으로 찾고 헤시안으로 분류한 결과
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      for(var c=0;c<s.crit.length;c++){ var k=s.crit[c]; P.dot(k.x,k.y,'rgba(255,255,255,0.55)'); ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.fillText(k.kind, P.X(k.x)+8, P.Y(k.y)-8); }
      var g=grad(F,s.x,s.y), mag=Math.hypot(g[0],g[1]), flat=mag<0.06;
      arrow(ctx,P.X(s.x),P.Y(s.y),P.X(s.x+g[0]*0.6),P.Y(s.y+g[1]*0.6),flat?GRN:GLD,3);
      P.dot(s.x,s.y,'#ffffff');
      var cl=classify(F,s.x,s.y);
      notes(E,[['fxx='+ft(cl.fxx,2)+',  fyy='+ft(cl.fyy,2)+',  fxy='+ft(cl.fxy,2)+'   →   D = fxx·fyy − fxy² = '+ft(cl.D,2)],['D<0: 안장점 · D>0 이고 fxx<0: 봉우리 · D>0 이고 fxx>0: 골짜기 (임계점에서만 의미)',flat?GRN:undefined]]);
      var why=cl.D<0?' (D<0: 한 방향은 오르막, 직각 방향은 내리막 — 안장점)':(cl.fxx<0?' (D>0, fxx<0: 모든 방향 내리막 — 봉우리)':' (D>0, fxx>0: 모든 방향 오르막 — 골짜기)');
      E.big('|∇f| = '+mag.toFixed(3)+(flat?'  ← 임계점: '+cl.kind:''),
        'fxx='+ft(cl.fxx,2)+', fyy='+ft(cl.fyy,2)+', fxy='+ft(cl.fxy,2)+' → D = fxx·fyy−fxy² = '+ft(cl.D,2)+(flat?why:'  (임계점이 아니면 참고값 — 초록 화살표가 되는 자리를 찾으세요)')); }
  },

  // 13.5 라그랑주 승수 — 제약 위에서 최적화  f=x+y, g: x²+y²=1
  { id:'calc13_05',
    enter:function(E){ this.s={th:0.5}; E.Plot.range(-2,2,-2,2).lab('x','y');
      E.controls('<div class="ctrl"><label>원 위 위치 θ</label><input type="range" id="lt" min="0" max="6.28" step="0.03" value="0.5"><output id="lto">0.50</output></div>');
      var self=this; E.bind('#lt','input',function(e){ self.s.th=+e.target.value; document.getElementById('lto').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, th=s.th;
      P.axes();
      // f=x+y 등위선: x+y=c 를 박스 안에서만 그린다
      function levelLine(c,col,lw,dash){ var xa=Math.max(-2,c-2), xb=Math.min(2,c+2); ctx.strokeStyle=col; ctx.lineWidth=lw; if(dash) ctx.setLineDash(dash);
        ctx.beginPath(); ctx.moveTo(P.X(xa),P.Y(c-xa)); ctx.lineTo(P.X(xb),P.Y(c-xb)); ctx.stroke(); ctx.setLineDash([]); }
      for(var cval=-2;cval<=2;cval+=0.5) levelLine(cval,'rgba(185,156,255,0.28)',1);
      // 제약 원 x²+y²=1
      ctx.strokeStyle=BLU; ctx.lineWidth=2.2; ctx.beginPath();
      for(var a=0;a<=6.30;a+=0.05){ var x=Math.cos(a),y=Math.sin(a); if(a===0)ctx.moveTo(P.X(x),P.Y(y)); else ctx.lineTo(P.X(x),P.Y(y)); } ctx.closePath(); ctx.stroke();
      var px=Math.cos(th), py=Math.sin(th), fval=px+py;
      levelLine(fval,'rgba(255,210,122,0.95)',2.2,[6,4]);     // 지금 점을 지나는 f 의 등위선(금색 점선)
      // ∇f=(1,1) (금), ∇g=(2x,2y) 방사(초록)
      var gf=[1,1], gg=[2*px,2*py], cr=gf[0]*gg[1]-gf[1]*gg[0], sinA=Math.abs(cr)/(Math.hypot(gf[0],gf[1])*Math.hypot(gg[0],gg[1])), lam=(gf[0]*gg[0]+gf[1]*gg[1])/(gg[0]*gg[0]+gg[1]*gg[1]);
      arrow(ctx,P.X(px),P.Y(py),P.X(px+gf[0]*0.5),P.Y(py+gf[1]*0.5),GLD,2.5);
      arrow(ctx,P.X(px),P.Y(py),P.X(px+gg[0]*0.3),P.Y(py+gg[1]*0.3),GRN,2);
      var aligned=sinA<0.04;
      P.dot(px,py,'#ffffff');
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=GLD; ctx.fillText('∇f', P.X(px+0.5)+4, P.Y(py+0.5));
      ctx.fillStyle=GRN; ctx.fillText('∇g', P.X(px+gg[0]*0.3)+4, P.Y(py+gg[1]*0.3)+10);
      ctx.fillStyle=BLU; ctx.fillText('제약 g: x²+y²=1', P.X(-1.9), P.Y(-1.7));
      var kind=aligned?(fval>0?'  ← 최댓값 √2 = '+Math.SQRT2.toFixed(3):'  ← 최솟값 −√2 = '+(-Math.SQRT2).toFixed(3)):'';
      notes(E,[['λ = ∇f·∇g / |∇g|² = '+ft(lam,3)+'   (두 화살표가 나란하면 ∇f = λ∇g)'],['금색 점선 = 지금 점을 지나는 f 의 등위선 — 원에 접하는 점이 둘(최대 √2, 최소 −√2)']]);
      E.big('f = x + y = '+fval.toFixed(3)+kind, 'λ = ∇f·∇g / |∇g|² = '+ft(lam,3)+(aligned?' — ∇f와 ∇g가 나란, 금색 점선(f의 등위선)이 원에 접하는 순간입니다':' — 두 기울기(금=∇f, 초록=∇g)가 나란해지는 곳을 찾으세요(원 위에 둘)')); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
