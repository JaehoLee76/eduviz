/* 미적분학 12장 — 공간벡터 (Stewart Ch.12)
   12.1 3차원 벡터 · 12.2 벡터 덧셈 · 12.3 내적 · 12.4 외적 · 12.5 평면과 법선
   동작만. 텍스트=content/calc12.json. 보라 테마. 골든룰=크기·각·내적·외적 전부 실계산. */
(function(){
  var VIO='#b99cff', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', RED='#f0888a', DIM='#9b99a3';
  // 마우스 드래그 3D 회전용 투영: yaw(z축 기준)→pitch(회전된 x'축 기준) 표준 오일러 회전 후 직교투영
  function proj3(p, yaw, pitch, cx, cy, scale){
    var x=p[0], y=p[1], z=p[2];
    var cyv=Math.cos(yaw), syv=Math.sin(yaw);
    var x1 = x*cyv - y*syv, y1 = x*syv + y*cyv;   // yaw: z축 둘레 회전
    var cp=Math.cos(pitch), sp=Math.sin(pitch);
    var y2 = y1*cp - z*sp, z2 = y1*sp + z*cp;      // pitch: 회전된 x'축 둘레 회전
    return [cx + x1*scale, cy - z2*scale];          // 화면 X=x1, 화면 Y=-z2(위가 +)
  }
  function arrow(ctx,x1,y1,x2,y2,col,w){ ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=w||2; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-10*Math.cos(a-0.4),y2-10*Math.sin(a-0.4)); ctx.lineTo(x2-10*Math.cos(a+0.4),y2-10*Math.sin(a+0.4)); ctx.fill(); }
  function f3(v,k){ k=(k==null)?3:k; var t=v.toFixed(k); return /^-0(\.0*)?$/.test(t)?t.slice(1):t; }   // -0.000 → 0.000
  function dot3(a,b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
  function cross3(a,b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
  function len3(a){ return Math.sqrt(dot3(a,a)); }
  function nrm3(a){ var m=len3(a)||1; return [a[0]/m,a[1]/m,a[2]/m]; }
  function sgn(v,k){ return (v<0?' − ':' + ')+f3(Math.abs(v),k); }
  function btn(id,label){ return '<button class="v3btn" id="'+id+'" style="background:transparent;border:1px solid #b99cff;color:#b99cff;border-radius:6px;padding:3px 12px;font-size:12px;cursor:pointer">'+label+'</button>'; }
  function slr(id,label,min,max,step,val,fix,ml){ return (ml?'<label style="margin-left:12px">':'<label>')+label+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output id="'+id+'o">'+(+val).toFixed(fix)+'</output>'; }
  // 드래그 회전(yaw 슬라이더 id가 있으면 같이 맞춤)
  function dragMixin(sliderId){ return {
    down:function(E,cx,cy){ this.s.drag={x:cx,y:cy}; },
    move:function(E,cx,cy){ var s=this.s; if(!s.drag) return; var dx=cx-s.drag.x, dy=cy-s.drag.y;
      s.yaw += dx*0.01; s.pitch += dy*0.01;
      if(s.pitch>1.4) s.pitch=1.4; if(s.pitch<-1.4) s.pitch=-1.4;
      s.drag={x:cx,y:cy};
      if(sliderId){ var el=document.getElementById(sliderId), o=document.getElementById(sliderId+'o'); var yy=((s.yaw%6.28)+6.28)%6.28; if(el) el.value=yy; if(o) o.textContent=yy.toFixed(2); } },
    up:function(E){ this.s.drag=null; } }; }
  // 3D 보조 축(어렴풋이)
  function axes3(ctx,pt,len){ var O=pt(0,0,0), cols=['rgba(240,136,138,0.55)','rgba(126,224,176,0.55)','rgba(122,184,255,0.55)'], nm=['x','y','z'];
    ctx.font='12px sans-serif'; ctx.textAlign='left';
    for(var k=0;k<3;k++){ var a=[0,0,0]; a[k]=len; var T=pt(a[0],a[1],a[2]); arrow(ctx,O[0],O[1],T[0],T[1],cols[k],1.5);
      var b=[0,0,0]; b[k]=len+0.25; var L=pt(b[0],b[1],b[2]); ctx.fillStyle=DIM; ctx.fillText(nm[k],L[0]-3,L[1]+4); } }

  var scenes = [

  // 12.1 3차원 벡터 — 회전하는 좌표축 + 성분을 바꿔 가며 보는 벡터 v
  { id:'calc12_01',
    enter:function(E){ this.s={yaw:0.6,pitch:0.5,v:[2,2,3]}; E.setOn([]);
      E.controls('<div class="ctrl">'+slr('az','좌우 회전(yaw)',0,6.28,0.04,0.6,2)+'</div>'
        +'<div class="ctrl">'+slr('vx','x',-3,3,0.5,2,1)+slr('vy','y',-3,3,0.5,2,1,1)+slr('vz','z',-3,3,0.5,3,1,1)+'</div>'
        +'<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">'+btn('vpDefault','사선(기본)')+btn('vpFront','정면 x-z')+btn('vpSide','측면 y-z')+btn('vpTop','위 x-y')+'</div>');
      var self=this;
      function syncSlider(){ var az=self.s.yaw; document.getElementById('az').value=az; document.getElementById('azo').textContent=az.toFixed(2); }
      E.bind('#az','input',function(e){ self.s.yaw=+e.target.value; document.getElementById('azo').textContent=(+e.target.value).toFixed(2); E.blip(380,0.05); });
      [['vx',0],['vy',1],['vz',2]].forEach(function(p){ E.bind('#'+p[0],'input',function(e){ self.s.v[p[1]]=+e.target.value; document.getElementById(p[0]+'o').textContent=(+e.target.value).toFixed(1); E.blip(420,0.05); }); });
      E.bind('#vpDefault','click',function(){ self.s.yaw=0.6; self.s.pitch=0.5; syncSlider(); E.blip(380,0.05); });
      E.bind('#vpFront','click',function(){ self.s.yaw=0.0; self.s.pitch=0.12; syncSlider(); E.blip(380,0.05); });
      E.bind('#vpSide','click',function(){ self.s.yaw=1.5708; self.s.pitch=0.12; syncSlider(); E.blip(380,0.05); });
      E.bind('#vpTop','click',function(){ self.s.yaw=0.3; self.s.pitch=1.45; syncSlider(); E.blip(380,0.05); }); },
    down:dragMixin('az').down, move:dragMixin('az').move, up:dragMixin('az').up,
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, cx=W*0.46, cy=H*0.60, sc=Math.min(W,H)*0.095;
      function pt(x,y,z){ return proj3([x,y,z], s.yaw, s.pitch, cx, cy, sc); }
      var O=pt(0,0,0);
      axes3(ctx,pt,3.5);
      var v=s.v, V=pt(v[0],v[1],v[2]), Vf=pt(v[0],v[1],0);
      var d=Math.hypot(v[0],v[1]), mag=Math.hypot(d,v[2]);
      // 바닥(xy 평면) 위 그림자 길이 d (초록) → 거기서 위로 z (파랑): 직각삼각형 두 번
      ctx.strokeStyle='rgba(185,156,255,0.35)'; ctx.lineWidth=1; ctx.setLineDash([3,3]);
      var Vx=pt(v[0],0,0); ctx.beginPath(); ctx.moveTo(Vx[0],Vx[1]); ctx.lineTo(Vf[0],Vf[1]); ctx.moveTo(pt(0,v[1],0)[0],pt(0,v[1],0)[1]); ctx.lineTo(Vf[0],Vf[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=GRN; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(O[0],O[1]); ctx.lineTo(Vf[0],Vf[1]); ctx.stroke();
      ctx.strokeStyle=BLU; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(Vf[0],Vf[1]); ctx.lineTo(V[0],V[1]); ctx.stroke();
      arrow(ctx,O[0],O[1],V[0],V[1],VIO,3);
      ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=GRN; ctx.fillText('d='+f3(d,2), (O[0]+Vf[0])/2+6, (O[1]+Vf[1])/2+16);
      ctx.fillStyle=BLU; ctx.textAlign='right'; ctx.fillText('z='+f3(v[2],1), (Vf[0]+V[0])/2-8, (Vf[1]+V[1])/2); ctx.textAlign='left';
      ctx.fillStyle=VIO; ctx.font='13px sans-serif'; ctx.fillText('v=('+f3(v[0],1)+', '+f3(v[1],1)+', '+f3(v[2],1)+')', V[0]+10, V[1]-6);
      ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('d = √(x²+y²) = '+f3(d,2)+'  →  |v| = √(d²+z²) = √('+f3(d*d,2)+' + '+f3(v[2]*v[2],2)+') = '+f3(mag), 12, 18);
      E.tapHint(W/2, H*0.95, '드래그 = 회전 · 버튼 = 각도 바로가기', false);
      E.big('v = ('+f3(v[0],1)+', '+f3(v[1],1)+', '+f3(v[2],1)+')   ·   |v| = '+f3(mag),
        '직각삼각형 두 번: 바닥 그림자 d = √(x²+y²) = '+f3(d)+' → |v| = √(d²+z²) = √('+f3(d*d)+' + '+f3(v[2]*v[2])+') = '+f3(mag)); }
  },

  // 12.2 벡터 덧셈 — 평행사변형 법칙 (2D)
  { id:'calc12_02',
    enter:function(E){ this.s={th:1.0}; E.Plot.range(-1,6,-1,5).lab('x','y');
      E.controls('<div class="ctrl"><label>v 방향 θ</label><input type="range" id="vt" min="0" max="3.14" step="0.04" value="1.0"><output id="vto">1.00</output></div>');
      var self=this; E.bind('#vt','input',function(e){ self.s.th=+e.target.value; document.getElementById('vto').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, th=s.th;
      var u=[3,1], v=[2.4*Math.cos(th),2.4*Math.sin(th)], w=[u[0]+v[0],u[1]+v[1]];
      function S(p){ return [P.X(p[0]),P.Y(p[1])]; } var O=[P.X(0),P.Y(0)];
      P.axes();
      // 평행사변형 보조변
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1; ctx.setLineDash([4,4]);
      ctx.beginPath(); var Su=S(u),Sv=S(v),Sw=S(w); ctx.moveTo(Su[0],Su[1]); ctx.lineTo(Sw[0],Sw[1]); ctx.moveTo(Sv[0],Sv[1]); ctx.lineTo(Sw[0],Sw[1]); ctx.stroke(); ctx.setLineDash([]);
      arrow(ctx,O[0],O[1],Su[0],Su[1],BLU,2.5);
      arrow(ctx,O[0],O[1],Sv[0],Sv[1],GLD,2.5);
      arrow(ctx,O[0],O[1],Sw[0],Sw[1],VIO,3);
      ctx.font='13px sans-serif';
      ctx.fillStyle=BLU; ctx.fillText('u', Su[0]+8, Su[1]+4);
      ctx.fillStyle=GLD; ctx.fillText('v', Sv[0]-4, Sv[1]-8);
      ctx.fillStyle=VIO; ctx.fillText('u+v', Sw[0]+8, Sw[1]-4);
      E.big('u + v = ('+w[0].toFixed(2)+', '+w[1].toFixed(2)+')', 'u=(3, 1), v=('+v[0].toFixed(2)+', '+v[1].toFixed(2)+') — 두 벡터를 이어 붙이면 합, 평행사변형의 대각선 (성분끼리 더하기)'); }
  },

  // 12.3 내적  u·v = |u||v|cosθ = u₁v₁+u₂v₂  (사영)
  { id:'calc12_03',
    enter:function(E){ this.s={th:0.7}; E.Plot.range(-3,4,-2.5,3).lab('x','y');
      E.controls('<div class="ctrl"><label>사잇각 θ</label><input type="range" id="dt" min="0" max="3.14" step="0.03" value="0.7"><output id="dto">0.70</output></div>');
      var self=this; E.bind('#dt','input',function(e){ self.s.th=+e.target.value; document.getElementById('dto').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); }); E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, P=E.Plot, s=this.s, th=s.th;
      var u=[3,0], v=[2.5*Math.cos(th),2.5*Math.sin(th)];
      function S(p){ return [P.X(p[0]),P.Y(p[1])]; } var O=[P.X(0),P.Y(0)];
      P.axes();
      var lu=Math.hypot(u[0],u[1]), lv=Math.hypot(v[0],v[1]);
      var comp=u[0]*v[0]+u[1]*v[1];            // 성분 곱의 합 u₁v₁+u₂v₂
      var geo=lu*lv*Math.cos(th);              // 길이×길이×cosθ
      var proj=lv*Math.cos(th);                // v 의 그림자(u 방향) 길이
      // 사영(초록)
      ctx.strokeStyle='rgba(126,224,176,0.5)'; ctx.lineWidth=1; ctx.setLineDash([3,3]); var Sv=S(v),Sp=S([proj,0]); ctx.beginPath(); ctx.moveTo(Sv[0],Sv[1]); ctx.lineTo(Sp[0],Sp[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=GRN; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(O[0],O[1]); ctx.lineTo(Sp[0],Sp[1]); ctx.stroke();
      arrow(ctx,O[0],O[1],S(u)[0],S(u)[1],BLU,2.5);
      arrow(ctx,O[0],O[1],Sv[0],Sv[1],GLD,2.5);
      ctx.font='13px sans-serif';
      ctx.fillStyle=BLU; ctx.fillText('u', S(u)[0]+8, S(u)[1]+4);
      ctx.fillStyle=GLD; ctx.fillText('v', Sv[0]+6, Sv[1]-6);
      ctx.fillStyle=GRN; ctx.fillText('그림자 '+proj.toFixed(2), (O[0]+Sp[0])/2-18, O[1]+29);  // x축 눈금 행(y0+14)과 안 겹치게 더 아래로
      var sign = comp>0.05?'양수 (예각)':comp<-0.05?'음수 (둔각)':'0 (수직!)';
      ctx.fillStyle='rgba(222,228,242,0.92)'; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('내적 '+sign+' — 그림자 길이 |v|cosθ = '+proj.toFixed(2)+' 에 |u| = '+lu.toFixed(0)+' 을 곱한 값', 14, E.Plot.geom().bot+32);
      E.big('u · v = |u||v|cosθ = '+geo.toFixed(2)+'  =  u₁v₁+u₂v₂ = '+comp.toFixed(2),
        sign+' — 두 식이 같은 수입니다. 그림자 길이 |v|cosθ = '+proj.toFixed(2)+' (초록)에 |u| = '+lu.toFixed(0)+'을 곱한 값'); }
  },

  // 12.4 외적  u×v (3D) — 두 벡터에 수직, 크기 = 평행사변형 넓이
  { id:'calc12_04',
    enter:function(E){ this.s={th:1.0,yaw:0.7,pitch:0.45,drag:null}; E.setOn([]);
      E.controls('<div class="ctrl">'+slr('ct','사잇각 θ',0,3.14,0.03,1.0,2)+'</div>'
        +'<div class="ctrl">'+slr('cyw','시점 회전',0,6.28,0.04,0.7,2)+'</div>');
      var self=this;
      E.bind('#ct','input',function(e){ self.s.th=+e.target.value; document.getElementById('cto').textContent=(+e.target.value).toFixed(2); E.blip(420,0.06); });
      E.bind('#cyw','input',function(e){ self.s.yaw=+e.target.value; document.getElementById('cywo').textContent=(+e.target.value).toFixed(2); E.blip(380,0.05); }); },
    down:dragMixin('cyw').down, move:dragMixin('cyw').move, up:dragMixin('cyw').up,
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, th=s.th, cx=W*0.46, cy=H*0.60, sc=Math.min(W,H)*0.085;
      function pt(a){ return proj3(a, s.yaw, s.pitch, cx, cy, sc); }
      var U=[1,2,2], UH=[1/3,2/3,2/3], EH=[-2/3,-1/3,2/3], LV=1.5;       // |u|=3, û·ê=0, |v|=1.5
      var v=[0,1,2].map(function(k){ return LV*(Math.cos(th)*UH[k]+Math.sin(th)*EH[k]); });
      var c=cross3(U,v), cm=len3(c);                                      // 성분 공식으로 얻은 u×v
      var geo=len3(U)*LV*Math.sin(th);                                    // |u||v|sinθ
      var vp=dot3(v,UH), hp=len3([v[0]-vp*UH[0],v[1]-vp*UH[1],v[2]-vp*UH[2]]), area=len3(U)*hp;   // 밑변×높이
      axes3(ctx,function(x,y,z){ return pt([x,y,z]); },3.5);
      var O=pt([0,0,0]), Pu=pt(U), Pv=pt(v), Pw=pt([U[0]+v[0],U[1]+v[1],U[2]+v[2]]), Pc=pt(c);
      ctx.fillStyle='rgba(185,156,255,0.22)'; ctx.strokeStyle='rgba(185,156,255,0.6)'; ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(O[0],O[1]); ctx.lineTo(Pu[0],Pu[1]); ctx.lineTo(Pw[0],Pw[1]); ctx.lineTo(Pv[0],Pv[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
      arrow(ctx,O[0],O[1],Pu[0],Pu[1],BLU,2.5);
      arrow(ctx,O[0],O[1],Pv[0],Pv[1],GLD,2.5);
      if(cm>1e-6) arrow(ctx,O[0],O[1],Pc[0],Pc[1],VIO,3.2);
      ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillStyle=BLU; ctx.fillText('u', Pu[0]+8, Pu[1]+4);
      ctx.fillStyle=GLD; ctx.fillText('v', Pv[0]+8, Pv[1]-4);
      ctx.fillStyle=VIO; if(cm>1e-6){ var dxl=Pc[0]-O[0], dyl=Pc[1]-O[1], dl=Math.hypot(dxl,dyl)||1; ctx.textAlign='center'; ctx.fillText('u×v', Pc[0]+dxl/dl*16, Pc[1]+dyl/dl*16+4); ctx.textAlign='left'; }
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('u=(1, 2, 2)  ·  v=('+f3(v[0],2)+', '+f3(v[1],2)+', '+f3(v[2],2)+')', 12, 18);
      ctx.fillText('u·(u×v) = '+f3(dot3(U,c))+'  ·  v·(u×v) = '+f3(dot3(v,c)), 12, 36);
      ctx.fillText('|u||v|sinθ = 3 × 1.5 × sin θ = '+f3(geo)+'  ·  밑변 3 × 높이 '+f3(hp)+' = '+f3(area), 12, 54);
      E.tapHint(W/2, H*0.95, '드래그 = 회전', false);
      E.big('u × v = ('+f3(c[0],2)+', '+f3(c[1],2)+', '+f3(c[2],2)+')   ·   |u×v| = '+f3(cm),
        '|u||v|sinθ = 3 × 1.5 × sin θ = '+f3(geo)+', 밑변 |u| × 높이 '+f3(hp)+' = '+f3(area)+' — 세 값이 같습니다. 두 벡터와의 내적이 모두 0이라 u×v는 둘에 수직입니다'); }
  },

  // 12.5 평면과 법선벡터 (3D) — 법선 n 을 기울이면 평면이 따라 기울고, 평면 위 점은 n·(r−r₀)=0
  { id:'calc12_05',
    enter:function(E){ this.s={al:0.4,be:0.8,ph:0.6,yaw:0.6,pitch:0.45,drag:null}; E.setOn([]);
      E.controls('<div class="ctrl">'+slr('pal','법선 기울기 α',0,1.5,0.05,0.4,2)+slr('pbe','기울인 방향 β',0,6.28,0.04,0.8,2,1)+'</div>'
        +'<div class="ctrl">'+slr('pph','평면 위 점 r 의 자리',0,6.28,0.04,0.6,2)+'</div>');
      var self=this;
      E.bind('#pal','input',function(e){ self.s.al=+e.target.value; document.getElementById('palo').textContent=(+e.target.value).toFixed(2); E.blip(420,0.05); });
      E.bind('#pbe','input',function(e){ self.s.be=+e.target.value; document.getElementById('pbeo').textContent=(+e.target.value).toFixed(2); E.blip(400,0.05); });
      E.bind('#pph','input',function(e){ self.s.ph=+e.target.value; document.getElementById('ppho').textContent=(+e.target.value).toFixed(2); E.blip(380,0.05); }); },
    down:dragMixin().down, move:dragMixin().move, up:dragMixin().up,
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, cx=W*0.46, cy=H*0.62, sc=Math.min(W,H)*0.10;
      function pt(a){ return proj3(a, s.yaw, s.pitch, cx, cy, sc); }
      var n=[Math.sin(s.al)*Math.cos(s.be), Math.sin(s.al)*Math.sin(s.be), Math.cos(s.al)];   // 단위 법선
      var r0=[0,0,0.5], L=nrm3([0.5,-0.4,0.77]);                                              // 평면이 지나는 점 · 빛이 오는 방향
      var e1=cross3(n,[0,0,1]); var m1=len3(e1); e1=(m1<1e-6)?[1,0,0]:[e1[0]/m1,e1[1]/m1,e1[2]/m1];
      var e2=cross3(n,e1);                                                                    // 평면 위의 두 직교 방향
      function at(a,b,k){ k=k||1; return [r0[0]+a*e1[0]+b*e2[0], r0[1]+a*e1[1]+b*e2[1], r0[2]+a*e1[2]+b*e2[2]]; }
      var r=at(1.5*Math.cos(s.ph),1.5*Math.sin(s.ph)), rel=[r[0]-r0[0],r[1]-r0[1],r[2]-r0[2]];
      var q=[r[0]+1.1*n[0], r[1]+1.1*n[1], r[2]+1.1*n[2]], qrel=[q[0]-r0[0],q[1]-r0[1],q[2]-r0[2]];
      var chk=dot3(n,rel), chq=dot3(n,qrel), br=Math.max(0,dot3(n,L));
      axes3(ctx,function(x,y,z){ return pt([x,y,z]); },3);
      // 평면 조각 — 밝기는 법선과 빛의 방향이 이룬 내적 max(0, n·L)
      var c1=pt(at(-2.2,-2.2)),c2=pt(at(2.2,-2.2)),c3=pt(at(2.2,2.2)),c4=pt(at(-2.2,2.2));
      ctx.fillStyle='rgba(185,156,255,'+(0.10+0.50*br).toFixed(3)+')'; ctx.strokeStyle='rgba(185,156,255,0.7)'; ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(c1[0],c1[1]); ctx.lineTo(c2[0],c2[1]); ctx.lineTo(c3[0],c3[1]); ctx.lineTo(c4[0],c4[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
      var R0=pt(r0), N=pt([r0[0]+2.4*n[0],r0[1]+2.4*n[1],r0[2]+2.4*n[2]]), Rr=pt(r), Q=pt(q);
      // 빛 화살표(빛이 오는 쪽에서 평면 쪽으로)
      var Ls=pt([r0[0]+3.2*L[0],r0[1]+3.2*L[1],r0[2]+3.2*L[2]]), Le=pt([r0[0]+1.4*L[0],r0[1]+1.4*L[1],r0[2]+1.4*L[2]]);
      arrow(ctx,Ls[0],Ls[1],Le[0],Le[1],'rgba(255,255,255,0.55)',1.6);
      ctx.fillStyle='rgba(255,255,255,0.75)'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('빛 L', Ls[0]+6, Ls[1]);
      arrow(ctx,R0[0],R0[1],N[0],N[1],GLD,3);                 // 법선 n
      arrow(ctx,R0[0],R0[1],Rr[0],Rr[1],GRN,2.4);              // r − r₀ (평면 위)
      ctx.setLineDash([3,3]); ctx.strokeStyle='rgba(240,136,138,0.7)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(Rr[0],Rr[1]); ctx.lineTo(Q[0],Q[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=RED; ctx.beginPath(); ctx.arc(Q[0],Q[1],4.5,0,7); ctx.fill();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(Rr[0],Rr[1],4.5,0,7); ctx.fill();
      ctx.font='13px sans-serif';
      ctx.fillStyle=GLD; ctx.fillText('n', N[0]+8, N[1]);
      ctx.fillStyle=GRN; ctx.fillText('r−r₀', (R0[0]+Rr[0])/2+6, (R0[1]+Rr[1])/2+14);
      ctx.fillStyle=RED; ctx.fillText('q', Q[0]+8, Q[1]-4);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('n=('+f3(n[0],2)+', '+f3(n[1],2)+', '+f3(n[2],2)+')  ·  r₀=(0, 0, 0.5)', 12, 18);
      ctx.fillText('평면의 식: '+f3(n[0],2)+'·x'+sgn(n[1],2)+'·y'+sgn(n[2],2)+'·(z − 0.5) = 0', 12, 36);
      ctx.fillText('평면 밖 점 q: n·(q−r₀) = '+f3(chq), 12, 54);
      ctx.fillText('밝기 max(0, n·L) = '+f3(br,2), 12, 72);
      E.tapHint(W/2, H*0.95, '드래그 = 회전', false);
      E.big('n · (r − r₀) = '+f3(chk)+'   (r 은 평면 위의 점)',
        '평면의 식: '+f3(n[0],2)+'·x'+sgn(n[1],2)+'·y'+sgn(n[2],2)+'·(z − 0.5) = 0 — 법선을 기울이면 평면이 따라 기울고, 평면에서 n 방향으로 벗어난 점 q 에서는 0이 아닌 값 '+f3(chq)+'이 나옵니다'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
