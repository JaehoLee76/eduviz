/* 물리학 제16장 회로 — 전류, 옴의 법칙 V=IR, 직렬·병렬, 전력 P=VI, RC 회로(ODE 적분)
   RC 충·방전은 dQ/dt=(V-Q/C)/R를 매 프레임 적분 — 지수 곡선을 '생성'(진짜 엔진 시뮬).
   골든룰: 표시 수치는 전부 회로식/적분 상태에서 실시간 계산.
   회로도: 도선은 저항·전지·축전기 자리에서 끊겨(gap) 전류가 반드시 소자를 지나게 그린다(합선처럼 보이는 배선 금지).
   텍스트=content/phys12.json. 엔진=js/physlab.js(공유), js/engine.js 공유. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  // 직사각 회로 둘레 매개변수 t∈[0,1) → 화면점 (둘레를 시계방향: 윗변 →, 오른변 ↓, 아랫변 ←, 왼변 ↑)
  function perim(t,x,y,w,h){ t=((t%1)+1)%1; var P=2*(w+h), d=t*P;
    if(d<w) return [x+d,y]; d-=w; if(d<h) return [x+w,y+d]; d-=h; if(d<w) return [x+w-d,y+h]; d-=w; return [x,y+h-d]; }
  // 직사각 도선 — gaps=[[변(0윗·1오른·2아랫·3왼), 변 시작에서 거리(px), 반폭(px)], ...] 자리는 비워 소자를 끼운다
  function wire(E,x,y,w,h,gaps){ var ctx=E.ctx; ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2.5; gaps=gaps||[];
    var P=[[x,y,x+w,y,w],[x+w,y,x+w,y+h,h],[x+w,y+h,x,y+h,w],[x,y+h,x,y,h]];
    for(var e=0;e<4;e++){ var q=P[e], L=q[4], g=gaps.filter(function(a){return a[0]===e;}).map(function(a){return [a[1]-a[2],a[1]+a[2]];}).sort(function(a,b){return a[0]-b[0];});
      var cur=0, segs=[]; g.forEach(function(iv){ if(iv[0]>cur) segs.push([cur,iv[0]]); cur=Math.max(cur,iv[1]); }); if(cur<L) segs.push([cur,L]);
      segs.forEach(function(sg){ var ux=(q[2]-q[0])/L, uy=(q[3]-q[1])/L; ctx.beginPath(); ctx.moveTo(q[0]+ux*sg[0],q[1]+uy*sg[0]); ctx.lineTo(q[0]+ux*sg[1],q[1]+uy*sg[1]); ctx.stroke(); }); } }
  // 직선 도선 한 가닥 (소자 자리를 비울 때: gap=[중심 거리, 반폭])
  function seg(E,x1,y1,x2,y2,gap){ var ctx=E.ctx; ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2.5; var L=Math.hypot(x2-x1,y2-y1), ux=(x2-x1)/L, uy=(y2-y1)/L;
    function line(a,b){ ctx.beginPath(); ctx.moveTo(x1+ux*a,y1+uy*a); ctx.lineTo(x1+ux*b,y1+uy*b); ctx.stroke(); }
    if(!gap){ line(0,L); return; } line(0,gap[0]-gap[1]); line(gap[0]+gap[1],L); }
  // 전지: 왼쪽 세로 도선 한가운데에서 도선을 가로지르는 두 선(긴 선 = + 단자, 짧은 선 = − 단자). alpha 로 분리 표시
  function battery(E,x,y,alpha){ var ctx=E.ctx; ctx.globalAlpha=alpha==null?1:alpha; ctx.strokeStyle=ORA; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x-13,y-5); ctx.lineTo(x+13,y-5); ctx.stroke();
    ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x-7,y+5); ctx.lineTo(x+7,y+5); ctx.stroke();
    ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('＋', x+16, y-6); ctx.fillText('－', x+16, y+14); ctx.globalAlpha=1; }
  function resistor(E,x,y,horiz,col){ var ctx=E.ctx; ctx.strokeStyle=col||GRN; ctx.lineWidth=2.5; ctx.beginPath();
    if(horiz){ ctx.moveTo(x-24,y); for(var i=0;i<6;i++) ctx.lineTo(x-24+i*8+4, y+(i%2?7:-7)); ctx.lineTo(x+24,y); } else { ctx.moveTo(x,y-24); for(var j=0;j<6;j++) ctx.lineTo(x+(j%2?7:-7),y-24+j*8+4); ctx.lineTo(x,y+24); }
    ctx.stroke(); }
  function flow(E,phase,x,y,w,h,n,col){ var ctx=E.ctx; for(var i=0;i<n;i++){ var p=perim(phase+i/n,x,y,w,h); ctx.fillStyle=col||BLU; ctx.beginPath(); ctx.arc(p[0],p[1],3.5,0,7); ctx.fill(); } }

  var scenes=[

  // ══════════ 16.1 전류 — 전하의 흐름 ══════════
  { id:'phys12_01',
    enter:function(E){ var self=this; this.s={V:6,ph:0,cnt:0,t:0};
      E.controls('<div class="ctrl"><label>전압 V</label><input type="range" id="vv" min="1" max="12" step="1" value="6"><output id="vvo">6</output></div>');
      E.bind('#vv','input',function(e){ self.s.V=+e.target.value; self.s.cnt=0; self.s.t=0; document.getElementById('vvo').textContent=e.target.value; E.blip(300+self.s.V*30,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, R=3, N=12, qd=0.5;     // 이 회로의 저항은 3 Ω 로 고정, 점 하나 = 전하 0.5 C
      var I=s.V/R;
      var x=W*0.24, y=H*0.30, w=W*0.5, h=H*0.34, Pm=2*(w+h), m=(w/2)/Pm;           // 세는 곳 = 윗변 한가운데 단면
      if(!E.frozen){ var old=Math.floor((s.ph-m)*N); s.ph+=I/(qd*N)/60; s.cnt+=Math.floor((s.ph-m)*N)-old; s.t+=1/60; }   // 점이 단면을 지날 때마다 1개 센다
      wire(E,x,y,w,h,[[3,h/2,9],[1,h/2,24]]); battery(E,x,y+h/2); resistor(E,x+w,y+h/2,false,GRN);
      flow(E,s.ph,x,y,w,h,N,BLU);
      // 세는 곳(단면)
      ctx.strokeStyle=ORA; ctx.lineWidth=1.5; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(x+w/2,y-14); ctx.lineTo(x+w/2,y+14); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('단면(여기를 지나는 점을 셉니다)', x+w/2, y-20);
      ctx.fillStyle=ORA; ctx.textAlign='right'; ctx.fillText('전지 V='+s.V+' V', x-16, y+h/2-22);
      ctx.fillStyle=GRN; ctx.textAlign='left'; ctx.fillText('저항 R='+R+' Ω (고정)', x+w+16, y+h/2+4);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      var Qc=s.cnt*qd, Im=s.t>0.3?Qc/s.t:0;
      ctx.fillText('센 값:  '+s.t.toFixed(1)+' s 동안 단면을 지난 점 '+s.cnt+'개 × '+qd+' C = '+Qc.toFixed(1)+' C   →   I = Q/t = '+Im.toFixed(2)+' A', W/2, H*0.76);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('전압과 저항으로 계산한 값 V/R = '+I.toFixed(2)+' A  (옴의 법칙은 다음 장면).  점은 정수 개라 센 값은 ±'+(s.t>0.3?(qd/s.t):0).toFixed(2)+' A 안에서 맞고, 오래 셀수록 V/R에 가까워집니다', W/2, H*0.83);
      E.tapHint(W/2, H*0.92, '전압을 바꾸면 점이 더 빨리 흐르고, 같은 시간에 센 점의 수가 늘어납니다', true);
      E.big('전류 I = Q/t = '+I.toFixed(2)+' A — 전하의 흐름', '전류는 1초에 단면을 지나는 전하량입니다.'); }
  },

  // ══════════ 16.2 옴의 법칙 V = IR ══════════
  { id:'phys12_02',
    enter:function(E){ var self=this; this.s={V:6,R:3,ph:0};
      E.controls('<div class="ctrl"><label>전압 V</label><input type="range" id="vv" min="1" max="12" step="1" value="6"><output id="vvo">6</output>'
        +'<label style="margin-left:14px">저항 R (Ω)</label><input type="range" id="rr" min="1" max="12" step="1" value="3"><output id="rro">3</output></div>');
      E.bind('#vv','input',function(e){ self.s.V=+e.target.value; document.getElementById('vvo').textContent=e.target.value; E.blip(320,0.07); });
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=e.target.value; E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var I=s.V/s.R; if(!E.frozen)s.ph+=I*0.0016;
      var x=W*0.22, y=H*0.28, w=W*0.46, h=H*0.34;
      wire(E,x,y,w,h,[[3,h/2,9],[1,h/2,24]]); battery(E,x,y+h/2);
      // 저항이 달아오르는 정도(전력 P=VI)를 후광으로 — 저항 자리에서 빛·열이 나온다
      var P=s.V*I, br=Math.min(1,P/144), gx=x+w, gy=y+h/2, gr=ctx.createRadialGradient(gx,gy,2,gx,gy,16+br*34);
      gr.addColorStop(0,'rgba(255,230,150,'+(0.15+br*0.7)+')'); gr.addColorStop(1,'rgba(255,200,100,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(gx,gy,16+br*34,0,7); ctx.fill();
      resistor(E,x+w,y+h/2,false,GRN); ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('R='+s.R+' Ω', x+w+40, y+h/2+4);
      ctx.fillStyle=ORA; ctx.textAlign='right'; ctx.fillText('전지 V='+s.V+' V', x-16, y+h/2-22);
      flow(E,s.ph,x,y,w,h,Math.max(4,Math.round(I*3)),BLU);
      ctx.fillStyle=DIM; ctx.textAlign='center'; ctx.fillText('전류 I = '+I.toFixed(2)+' A  (파란 점이 많고 빠를수록 큽니다)', x+w/2, y-12);
      E.tapHint(W/2, H*0.90, '전압·저항을 바꾸면 전류 I=V/R', true);
      E.big('옴의 법칙: I = V/R = '+s.V+'/'+s.R+' = '+I.toFixed(2)+' A', '전류는 전압에 비례하고 저항에 반비례합니다.'); }
  },

  // ══════════ 16.3 직렬 vs 병렬 저항 ══════════
  { id:'phys12_03',
    enter:function(E){ var self=this; this.s={mode:0,R1:4,R2:4,ph:0,ph2:0,V:6};
      E.controls('<div class="ctrl"><label>연결 (0 직렬 / 1 병렬)</label><input type="range" id="mm" min="0" max="1" step="1" value="0"><output id="mmo">직렬</output>'
        +'<label style="margin-left:14px">R₁ (Ω)</label><input type="range" id="r1" min="2" max="10" step="1" value="4"><output id="r1o">4</output>'
        +'<label style="margin-left:14px">R₂ (Ω)</label><input type="range" id="r2" min="2" max="10" step="1" value="4"><output id="r2o">4</output></div>');
      E.bind('#mm','input',function(e){ self.s.mode=+e.target.value; document.getElementById('mmo').textContent=self.s.mode?'병렬':'직렬'; E.blip(360,0.08); });
      E.bind('#r1','input',function(e){ self.s.R1=+e.target.value; document.getElementById('r1o').textContent=e.target.value; E.blip(340,0.07); });
      E.bind('#r2','input',function(e){ self.s.R2=+e.target.value; document.getElementById('r2o').textContent=e.target.value; E.blip(340,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var x=W*0.18, y=H*0.26, w=W*0.56, h=H*0.34, V=s.V;
      ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillStyle=ORA; ctx.fillText('전지 V='+V+' V', x-16, y+h/2-22);
      var Rtot, I;
      if(!s.mode){ // 직렬: 한 줄(윗변)에 두 저항 — 전류가 반드시 둘을 차례로 지난다
        Rtot=s.R1+s.R2; I=V/Rtot; if(!E.frozen)s.ph+=I*0.004;
        wire(E,x,y,w,h,[[3,h/2,9],[0,w*0.30,24],[0,w*0.70,24]]); battery(E,x,y+h/2);
        resistor(E,x+w*0.30,y,true,GRN); resistor(E,x+w*0.70,y,true,PNK);
        ctx.textAlign='center'; ctx.fillStyle=GRN; ctx.fillText('R₁='+s.R1+' Ω', x+w*0.30,y-26); ctx.fillText('V₁ = I·R₁ = '+(I*s.R1).toFixed(2)+' V', x+w*0.30,y-42);
        ctx.fillStyle=PNK; ctx.fillText('R₂='+s.R2+' Ω', x+w*0.70,y-26); ctx.fillText('V₂ = I·R₂ = '+(I*s.R2).toFixed(2)+' V', x+w*0.70,y-42);
        flow(E,s.ph,x,y,w,h,Math.max(4,Math.round(I*6)),BLU);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('전류는 어디서나 같음: I = '+I.toFixed(2)+' A.   V₁ + V₂ = '+(I*s.R1+I*s.R2).toFixed(2)+' V = 전지 전압', x+w/2, y+h+30);
      } else { // 병렬: 같은 두 레일(윗변·아랫변) 사이에 저항 갈래 둘 — 갈래마다 저항을 지나지 않고는 건널 수 없다
        var I1=V/s.R1, I2=V/s.R2; I=I1+I2; Rtot=1/(1/s.R1+1/s.R2);
        var xm=x+w*0.5;
        wire(E,x,y,w,h,[[3,h/2,9],[1,h/2,24]]); battery(E,x,y+h/2);
        seg(E,xm,y,xm,y+h,[h/2,24]); resistor(E,xm,y+h/2,false,GRN); resistor(E,x+w,y+h/2,false,PNK);
        ctx.textAlign='left'; ctx.fillStyle=GRN; ctx.fillText('R₁='+s.R1+' Ω   I₁ = V/R₁ = '+I1.toFixed(2)+' A', xm+12, y+h/2-34);
        ctx.fillStyle=PNK; ctx.fillText('R₂='+s.R2+' Ω   I₂ = V/R₂ = '+I2.toFixed(2)+' A', x+w+12, y+h/2+38);
        // 전하 점의 흐름: 줄기(전지를 지나는 길)는 속도 ∝ I₁+I₂, 갈래 1은 ∝ I₁, 갈래 2는 ∝ I₂ — 점 간격은 같으므로 전하가 보존되며 갈림길에서 나뉜다
        var paths=[[[xm,y+h],[x,y+h],[x,y],[xm,y]], [[xm,y],[xm,y+h]], [[xm,y],[x+w,y],[x+w,y+h],[xm,y+h]]], cur=[I,I1,I2], cols=[BLU,GRN,PNK];
        if(!s.u) s.u=[0,0,0];
        paths.forEach(function(pt,pi){ var L=0, segs=[]; for(var q=0;q<pt.length-1;q++){ var l=Math.hypot(pt[q+1][0]-pt[q][0],pt[q+1][1]-pt[q][1]); segs.push(l); L+=l; }
          if(!E.frozen) s.u[pi]+=cur[pi]*1.6; var n=Math.max(2,Math.floor(L/26)), sp=L/n;
          for(var k=0;k<n;k++){ var d=((s.u[pi]+k*sp)%L+L)%L, q2=0; while(q2<segs.length-1&&d>segs[q2]){ d-=segs[q2]; q2++; }
            var f=d/segs[q2], px=pt[q2][0]+(pt[q2+1][0]-pt[q2][0])*f, py=pt[q2][1]+(pt[q2+1][1]-pt[q2][1])*f;
            ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(px,py,3.5,0,7); ctx.fill(); } });
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('두 갈래의 전압은 모두 전지 전압 '+V+' V.   전지에서 나오는 전류 I = I₁ + I₂ = '+I.toFixed(2)+' A', x+w/2, y+h+30);
      }
      E.tapHint(W/2, H*0.90, '직렬↔병렬, R₁·R₂를 바꿔 보세요', true);
      E.big((s.mode?'병렬':'직렬')+': 합성저항 R = '+Rtot.toFixed(2)+' Ω,  전류 '+I.toFixed(2)+' A',
        s.mode? '병렬: 1/R = 1/R₁ + 1/R₂ — 합성저항이 가장 작은 저항보다도 작아집니다.' : '직렬: R = R₁ + R₂ — 합성저항이 커집니다.'); }
  },

  // ══════════ 16.4 전력 P = VI ══════════
  { id:'phys12_04',
    enter:function(E){ var self=this; this.s={V:6,R:4,ph:0};
      E.controls('<div class="ctrl"><label>전압 V</label><input type="range" id="vv" min="1" max="12" step="1" value="6"><output id="vvo">6</output>'
        +'<label style="margin-left:14px">저항 R (Ω)</label><input type="range" id="rr" min="1" max="10" step="1" value="4"><output id="rro">4</output></div>');
      E.bind('#vv','input',function(e){ self.s.V=+e.target.value; document.getElementById('vvo').textContent=e.target.value; E.blip(320,0.07); });
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=e.target.value; E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var I=s.V/s.R, P=s.V*I, P2=I*I*s.R, P3=s.V*s.V/s.R, Pmax=144; if(!E.frozen)s.ph+=I*0.0016;
      var x=W*0.22, y=H*0.28, w=W*0.42, h=H*0.32;
      wire(E,x,y,w,h,[[3,h/2,9],[1,h/2,24]]); battery(E,x,y+h/2);
      // 달아오르는 저항(전구 필라멘트처럼): 후광 크기·밝기 ∝ P (최대 144 W = V 12 V·R 1 Ω)
      var br=Math.min(1,P/Pmax), gx=x+w, gy=y+h/2, rad=18+br*40;
      var grd=ctx.createRadialGradient(gx,gy,2,gx,gy,rad); grd.addColorStop(0,'rgba(255,230,150,'+(0.2+br*0.8)+')'); grd.addColorStop(1,'rgba(255,200,100,0)');
      ctx.fillStyle=grd; ctx.beginPath(); ctx.arc(gx,gy,rad,0,7); ctx.fill();
      resistor(E,x+w,y+h/2,false,GRN); ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('저항(전구) R='+s.R+' Ω', x+w+40, y+h/2+4);
      ctx.fillStyle=ORA; ctx.textAlign='right'; ctx.fillText('전지 V='+s.V+' V', x-16, y+h/2-22);
      flow(E,s.ph,x,y,w,h,Math.max(4,Math.round(I*3)),BLU);
      // 전력 막대 — 눈금 끝 = 144 W(슬라이더 최대) 라서 전압을 올릴수록 끝까지 계속 자란다
      var bx=W*0.80, baseY=H*0.70, bh=H*0.42;
      ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx,baseY-bh,46,bh); ctx.fillStyle=ORA; ctx.globalAlpha=0.85; ctx.fillRect(bx,baseY-br*bh,46,br*bh); ctx.globalAlpha=1;
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('전력 P', bx+23, baseY+16);
      ctx.font='bold 12px sans-serif'; ctx.fillText('P='+P.toFixed(1)+' W', bx+23, baseY-bh-8); ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.fillText('막대 끝 144 W', bx+23, baseY-bh-22);
      ctx.fillStyle='#dfeefb'; ctx.font='600 13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('P = VI = '+s.V+'×'+I.toFixed(2)+' = '+P.toFixed(1)+' W    =  I²R = '+P2.toFixed(1)+' W    =  V²/R = '+P3.toFixed(1)+' W', W*0.42, H*0.78);
      E.tapHint(W/2, H*0.90, '전압·저항을 바꾸면 밝기 ∝ 전력 (세 식의 값은 늘 같습니다)', true);
      E.big('전력 P = VI = I²R = '+P.toFixed(1)+' W', '전력은 단위시간당 전기에너지 소비입니다.'); }
  },

  // ══════════ 16.5 RC 회로 — 지수 충·방전(ODE 적분) ══════════
  { id:'phys12_05',
    enter:function(E){ var self=this; this.s={R:3,C:2,V:8,Q:0,t:0,charging:true,hist:[],V0:0,hit:null};      // R: kΩ, C: mF → τ = RC (초)
      E.controls('<div class="ctrl"><label>저항 R (kΩ)</label><input type="range" id="rr" min="1" max="6" step="0.5" value="3"><output id="rro">3.0</output>'
        +'<label style="margin-left:14px">전기용량 C (mF)</label><input type="range" id="cc" min="1" max="5" step="0.5" value="2"><output id="cco">2.0</output></div>');
      E.bind('#rr','input',function(e){ self.s.R=+e.target.value; document.getElementById('rro').textContent=(+e.target.value).toFixed(1); self.reset(); E.blip(360,0.07); });
      E.bind('#cc','input',function(e){ self.s.C=+e.target.value; document.getElementById('cco').textContent=(+e.target.value).toFixed(1); self.reset(); E.blip(340,0.07); });
      E.setOn([]); },
    reset:function(){ var s=this.s; s.Q=0; s.t=0; s.charging=true; s.hist=[]; s.V0=0; s.hit=null; },
    tap:function(E){ var s=this.s; s.V0=s.Q/s.C; s.charging=!s.charging; s.t=0; s.hist=[]; s.hit=null; E.blip(s.charging?440:240,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, tau=s.R*s.C, T=5*tau;
      // RC ODE: 충전 dQ/dt=(V−Q/C)/R, 방전 dQ/dt=−(Q/C)/R  (kΩ·mF = 초, mC/mF = V). 시간은 τ 가 길어도 지루하지 않게 빨리 감아 보여 준다
      var speed=Math.max(1,tau/3);
      if(!E.frozen && s.t<T){ var dts=speed/60, hh=dts/6; for(var i=0;i<6;i++){ var vc=s.Q/s.C, dQ=s.charging?(s.V-vc)/s.R:-vc/s.R; s.Q+=dQ*hh; if(s.Q<0)s.Q=0; }
        s.t+=dts; var vcn=s.Q/s.C; s.hist.push([s.t,vcn]); if(s.hit===null && s.t>=tau) s.hit=vcn; }
      var Vc=s.Q/s.C, I=(s.charging?(s.V-Vc):-Vc)/s.R;
      // 회로: 위 변에 저항, 왼쪽에 전지, 오른쪽에 축전기. 방전 중에는 전지를 떼어 낸 것으로 흐리게
      var x=W*0.12, y=H*0.20, w=W*0.34, hh2=H*0.30;
      wire(E,x,y,w,hh2,[[3,hh2/2,9],[0,w*0.5,24],[1,hh2/2,12]]); battery(E,x,y+hh2/2,s.charging?1:0.25); resistor(E,x+w*0.5,y,true,GRN);
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('R='+s.R.toFixed(1)+' kΩ', x+w*0.5, y-12);
      ctx.fillStyle=ORA; ctx.textAlign='right'; ctx.globalAlpha=s.charging?1:0.4; ctx.fillText('V='+s.V+' V', x-16, y+hh2/2-22); ctx.globalAlpha=1;
      ctx.strokeStyle=BLU; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x+w-12,y+hh2/2-6); ctx.lineTo(x+w+12,y+hh2/2-6); ctx.moveTo(x+w-12,y+hh2/2+6); ctx.lineTo(x+w+12,y+hh2/2+6); ctx.stroke();
      ctx.fillStyle=BLU; ctx.textAlign='left'; ctx.fillText('C='+s.C.toFixed(1)+' mF', x+w+18, y+hh2/2+4);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(s.charging?'전지가 연결된 충전 상태 (I = '+I.toFixed(2)+' mA)':'전지를 떼고 저항으로만 이은 방전 상태 (I = '+(-I).toFixed(2)+' mA)', x+w/2, y+hh2+28);
      // Vc-t 그래프: 가로 = 0 ~ 5τ 고정, 눈금 τ·2τ·…·5τ 와 그 시각(초)
      var gx0=W*0.56, gx1=W*0.93, gy0=H*0.62, gh=H*0.40;
      function GX(t){ return gx0+(gx1-gx0)*t/T; } function GY(v){ return gy0-(v/s.V)*gh*0.92; }
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('Vc (V)',gx0+3,gy0-gh-6);
      ctx.textAlign='center'; for(var k=1;k<=5;k++){ ctx.fillStyle=DIM; ctx.fillText(k+'τ', GX(k*tau), gy0+14); ctx.fillText((k*tau).toFixed(1)+' s', GX(k*tau), gy0+28);
        ctx.strokeStyle='rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(GX(k*tau),gy0); ctx.lineTo(GX(k*tau),gy0-gh*0.92); ctx.stroke(); }
      ctx.strokeStyle='rgba(255,178,122,0.4)'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(gx0,GY(s.V)); ctx.lineTo(gx1,GY(s.V)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.textAlign='left'; ctx.fillText('V='+s.V, gx0+4, GY(s.V)-4);
      // τ 시각에서 최종 변화량의 63%(충전) / 37%(방전) 기준 높이
      var ref=s.charging?s.V0+(s.V-s.V0)*0.632:s.V0*0.368;
      if(Math.abs(s.V-s.V0)>0.05||!s.charging){ ctx.strokeStyle='rgba(122,184,255,0.5)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(gx0,GY(ref)); ctx.lineTo(GX(tau),GY(ref)); ctx.lineTo(GX(tau),gy0); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=BLU; ctx.textAlign='left'; ctx.fillText((s.charging?'63% 높이':'37% 높이')+' = '+ref.toFixed(2)+' V', gx0+6, GY(ref)-5); }
      ctx.strokeStyle=BLU; ctx.lineWidth=2; ctx.beginPath(); s.hist.forEach(function(p,i){ var X=GX(p[0]), Y=GY(p[1]); if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); }); ctx.stroke();
      if(s.hist.length){ var lp=s.hist[s.hist.length-1]; ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(GX(lp[0]),GY(lp[1]),4,0,7); ctx.fill(); }
      ctx.textAlign='center'; ctx.fillStyle='#dfeefb'; ctx.font='600 13px sans-serif';
      var msg;
      if(s.hit!==null){ var base=s.charging?(s.V-s.V0):s.V0, fr=base>0.05?(s.charging?(s.hit-s.V0)/base:s.hit/s.V0):null;
        msg='t = τ = '+tau.toFixed(1)+' s 에서 측정한 Vc = '+s.hit.toFixed(2)+' V → '+(fr===null?'-':(fr*100).toFixed(1))+'% '+(s.charging?'(충전된 몫)':'(남은 몫)'); }
      else msg='경과 시간 t = '+s.t.toFixed(1)+' s  (τ = RC = '+tau.toFixed(1)+' s)';
      ctx.fillText(msg, W*0.72, H*0.86);
      E.tapHint(W/2, H*0.94, '화면 탭 = 충전↔방전  (시정수 τ=RC)', true);
      E.big((s.charging?'충전 중':'방전 중')+' — Vc = '+Vc.toFixed(2)+' V,  τ = RC = '+tau.toFixed(1)+' s', '축전기는 저항을 통해 지수 곡선으로 충전·방전됩니다.'); }
  },

  // ─── 심화: 키르히호프 법칙 ───
  { id:'phys12_02_kirchhoff', branchOf:'phys12_02', ord:1,
    enter:function(E){ var self=this; this.s={V:12,R1:2,R2:3,R3:6,ph:0,ph2:0};
      E.controls('<div class="ctrl"><label>전압 V</label><input type="range" id="vv" min="6" max="18" step="2" value="12"><output id="vvo">12</output>'
        +'<label style="margin-left:14px">R₂ (병렬)</label><input type="range" id="r2" min="2" max="8" step="1" value="3"><output id="r2o">3</output></div>');
      E.bind('#vv','input',function(e){ self.s.V=+e.target.value; document.getElementById('vvo').textContent=e.target.value; E.blip(360,0.07); });
      E.bind('#r2','input',function(e){ self.s.R2=+e.target.value; document.getElementById('r2o').textContent=e.target.value; E.blip(340,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 미지수 I, I₂, I₃ 를 키르히호프의 세 식(마디 1·고리 2)을 연립해 풀어 얻는다 — 병렬 합성저항 공식은 쓰지 않는다
      //  I − I₂ − I₃ = 0 ,  R₁I + R₂I₂ = V ,  R₂I₂ − R₃I₃ = 0
      var R1=s.R1,R2=s.R2,R3=s.R3,V=s.V;
      var I,I2,I3; { // 소거: I₂ = R₃I₃/R₂ , I = I₂ + I₃ , R₁(I₂+I₃) + R₂I₂ = V
        I3 = V/(R1*(R3/R2+1)+R3); I2=R3*I3/R2; I=I2+I3; }
      var x=W*0.38, y=H*0.18, w=W*0.38, h=H*0.32, xa=x+w*0.55;
      if(!E.frozen){ s.ph+=I2*0.0035; s.ph2+=I3*0.0035; }
      wire(E,x,y,w,h,[[3,h/2,9],[0,(xa-x)*0.5,24],[1,h/2,24]]); battery(E,x,y+h/2);
      seg(E,xa,y,xa,y+h,[h/2,24]);
      resistor(E,x+(xa-x)*0.5,y,true,GRN); resistor(E,xa,y+h/2,false,ORA); resistor(E,x+w,y+h/2,false,PNK);
      ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillStyle=GRN; ctx.fillText('R₁='+R1+' Ω', x+(xa-x)*0.5,y-14);
      ctx.textAlign='left'; ctx.fillStyle=ORA; ctx.fillText('R₂='+R2+' Ω  I₂='+I2.toFixed(2)+' A', xa+12, y+h/2-34); ctx.fillStyle=PNK; ctx.fillText('R₃='+R3+' Ω  I₃='+I3.toFixed(2)+' A', x+w+12, y+h/2+38);
      ctx.fillStyle=ORA; ctx.textAlign='right'; ctx.fillText('전지 V='+V+' V', x-16, y+h/2-22);
      flow(E,s.ph,x,y,xa-x,h,Math.max(3,Math.round(I2*3)),BLU); flow(E,s.ph2,x,y,w,h,Math.max(3,Math.round(I3*3)),BLU);
      function z(v){ return Math.abs(v)<0.0005?'0.000':v.toFixed(3); }
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='left'; var ty=H*0.64;
      ctx.fillText('본류 I = '+I.toFixed(2)+' A (전지가 내보내는 전류)', x, ty);
      ctx.fillText('마디 법칙:  I − I₂ − I₃ = '+z(I-I2-I3)+'', x, ty+18);
      ctx.fillText('고리 1 (전지→R₁→R₂→전지):  V − I·R₁ − I₂·R₂ = '+z(V-I*R1-I2*R2)+'', x, ty+36);
      ctx.fillText('고리 2 (R₂↔R₃ 고리):  I₂·R₂ − I₃·R₃ = '+z(I2*R2-I3*R3)+'', x, ty+54);
      E.tapHint(W/2, H*0.94, 'R₂를 바꿔 분기 전류가 나뉘는 걸 보세요 (고리·마디 식의 값은 늘 0)', true);
      E.big('키르히호프: 들어온 전류 I='+I.toFixed(2)+' = I₂+I₃ = '+(I2+I3).toFixed(2)+' (마디 법칙)', '키르히호프의 두 법칙으로 복잡한 회로를 풉니다.'); }
  },

  // ─── 심화: LC 진동 (전기 진자, ODE 적분) ───
  { id:'phys12_05_lc', branchOf:'phys12_05', ord:1,
    enter:function(E){ var self=this; this.s={L:2,C:2,Q:3,I:0,hist:[]};
      E.controls('<div class="ctrl"><label>인덕턴스 L (H)</label><input type="range" id="ll" min="1" max="5" step="0.5" value="2"><output id="llo">2.0</output>'
        +'<label style="margin-left:14px">전기용량 C (F)</label><input type="range" id="cc" min="1" max="5" step="0.5" value="2"><output id="cco">2.0</output></div>');
      E.bind('#ll','input',function(e){ self.s.L=+e.target.value; self.reset(); document.getElementById('llo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#cc','input',function(e){ self.s.C=+e.target.value; self.reset(); document.getElementById('cco').textContent=(+e.target.value).toFixed(1); E.blip(340,0.07); });
      E.setOn([]); },
    reset:function(){ this.s.Q=3; this.s.I=0; this.s.hist=[]; },
    tap:function(E){ this.reset(); E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // LC ODE: L dI/dt = -Q/C, dQ/dt = I  → 진동 ω=1/√(LC)
      if(!E.frozen){ var h=1/60/8; for(var k=0;k<8;k++){ var dI=-(s.Q/s.C)/s.L; s.I+=dI*h; s.Q+=s.I*h; } }
      var Ec=s.Q*s.Q/(2*s.C), El=0.5*s.L*s.I*s.I, tot=Ec+El;
      if(!E.frozen){ s.hist.push(s.Q); if(s.hist.length>260)s.hist.shift(); }
      var x=W*0.12, y=H*0.20, w=W*0.32, hh=H*0.28;
      wire(E,x,y,w,hh,[[3,hh/2,12],[0,w*0.3+22,26]]);
      // 축전기(왼변): 도선을 가로지르는 두 판 / 인덕터(윗변): 코일
      ctx.strokeStyle=BLU; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x-12,y+hh/2-6); ctx.lineTo(x+12,y+hh/2-6); ctx.moveTo(x-12,y+hh/2+6); ctx.lineTo(x+12,y+hh/2+6); ctx.stroke();
      ctx.fillStyle=BLU; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText('C', x-18, y+hh/2+4);
      ctx.strokeStyle=ORA; ctx.lineWidth=2; for(var c=0;c<5;c++){ ctx.beginPath(); ctx.arc(x+w*0.3+c*10+0,y,5,Math.PI,0); ctx.stroke(); } ctx.fillStyle=ORA; ctx.textAlign='left'; ctx.fillText('L (코일)', x+w*0.3+8, y-12);
      tgraphLC(ctx, W*0.50, H*0.74, W*0.42, H*0.5, s.hist, 3.2);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('전하 Q', W*0.50+3, H*0.74-H*0.25+4); ctx.fillText('t', W*0.50+W*0.42-8, H*0.74+14);
      var bx=W*0.50, baseY=H*0.30, bh=H*0.16, mx=3*3/(2*1)*1.1;
      [['전기E(C)',Ec,BLU],['자기E(L)',El,ORA],['합',tot,GRN]].forEach(function(it,i){ var bxx=bx+i*64, hh2=Math.min(1,it[1]/mx)*bh;
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bxx,baseY-bh,44,bh); ctx.fillStyle=it[2]; ctx.globalAlpha=0.85; ctx.fillRect(bxx,baseY-hh2,44,hh2); ctx.globalAlpha=1;
        ctx.fillStyle=it[2]; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(it[0],bxx+22,baseY+12); });
      var om=1/Math.sqrt(s.L*s.C), T=2*Math.PI*Math.sqrt(s.L*s.C);
      ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('ω = 1/√(LC) = '+om.toFixed(2)+' rad/s', W*0.50+96, baseY+28);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('전류 I = '+s.I.toFixed(2)+' A,  전하 Q = '+s.Q.toFixed(2)+' C  (L·C는 주기가 보이도록 큰 값을 쓴 예시)', x, y+hh+36);
      E.tapHint(W/2, H*0.92, 'L·C를 바꿔 진동 주기를 보세요(전기 진자) · 화면 탭 = 처음부터', true);
      E.big('LC 진동 — 전기E ⇄ 자기E (주기 T=2π√(LC)='+T.toFixed(1)+')', 'LC 회로는 전기로 된 진자입니다.'); }
  }

  ];
  function tgraphLC(ctx,gx0,gy0,gw,gh,hist,amp){ ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0+gw,gy0); ctx.stroke();
    ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; ctx.beginPath(); hist.forEach(function(v,i){ var x=gx0+gw*i/hist.length, y=gy0-(v/amp)*gh*0.5; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke(); }
  if(window.Engine) window.Engine.addScenes(scenes);
})();
