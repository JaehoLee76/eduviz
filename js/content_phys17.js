/* 물리학 「기하광학」 — 전자기파(빛, 앞 장)가 어떻게 휘고·모이고·갈라지는가.
   빛을 '광선'으로 다룬다: 반사·굴절(스넬)·전반사·렌즈·거울·분산.
   골든룰: 모든 각도·상의 위치·색의 갈라짐은 스넬 법칙·렌즈/거울 식·n(λ)에서 실시간 계산(프리즘은 두 면의 굴절을 실제 광선 기하로 추적, 색 차이는 K배 확대해 그림).
   동작=이 파일, 텍스트=content/phys17.json. 일부 장면은 phys14(빛·현대물리)에서 옮겨 확장. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    if(Math.hypot(x2-x1,y2-y1)<3) return; var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-8*Math.cos(a-0.45),y2-8*Math.sin(a-0.45)); ctx.lineTo(x2-8*Math.cos(a+0.45),y2-8*Math.sin(a+0.45)); ctx.fill(); }

  var scenes=[

  // ══════════ 1. 반사와 굴절 — 스넬의 법칙 ══════════
  { id:'phys17_01',
    enter:function(E){ var self=this; this.s={th1:40,n1:1,n2:1.5};
      E.controls('<div class="ctrl"><label>입사각 θ₁ (도)</label><input type="range" id="aa" min="5" max="85" step="5" value="40"><output id="aao">40</output>'
        +'<label style="margin-left:10px">위 매질 n₁</label><input type="range" id="n1" min="1" max="2.5" step="0.1" value="1"><output id="n1o">1.0</output>'
        +'<label style="margin-left:10px">아래 매질 n₂</label><input type="range" id="nn" min="1" max="2.5" step="0.1" value="1.5"><output id="nno">1.5</output></div>');
      E.bind('#aa','input',function(e){ self.s.th1=+e.target.value; document.getElementById('aao').textContent=e.target.value; E.blip(300+self.s.th1*4,0.07); });
      E.bind('#n1','input',function(e){ self.s.n1=+e.target.value; document.getElementById('n1o').textContent=(+e.target.value).toFixed(1); E.blip(350,0.07); });
      E.bind('#nn','input',function(e){ self.s.n2=+e.target.value; document.getElementById('nno').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var cx=W*0.45, cy=H*0.46, L=Math.min(W*0.28,H*0.36);
      ctx.fillStyle='rgba(122,184,255,0.10)'; ctx.fillRect(cx-W*0.35,cy,W*0.7,H*0.4);
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-W*0.35,cy); ctx.lineTo(cx+W*0.35,cy); ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(cx,cy-L); ctx.lineTo(cx,cy+L); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('n₁='+s.n1.toFixed(1)+(s.n1===1?' (공기)':''), cx-W*0.34, cy-12); ctx.fillText('n₂='+s.n2.toFixed(1), cx-W*0.34, cy+20);
      var t1=s.th1*Math.PI/180;
      arrow(E,cx-Math.sin(t1)*L,cy-Math.cos(t1)*L,cx,cy,ORA,2.5);
      arrow(E,cx,cy,cx+Math.sin(t1)*L*0.8,cy-Math.cos(t1)*L*0.8,'rgba(255,178,122,0.55)',1.6);   // 반사: 입사각 = 반사각
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('입사 θ₁='+s.th1+'°', cx-Math.sin(t1)*L*0.6-70, cy-Math.cos(t1)*L*0.6);
      ctx.fillText('반사 θ₁='+s.th1+'° (입사각=반사각)', cx+Math.sin(t1)*L*0.8+6, cy-Math.cos(t1)*L*0.8);
      var s2=s.n1/s.n2*Math.sin(t1), tir=s2>1, t2=Math.asin(Math.min(1,s2));   // 스넬: n₁sinθ₁=n₂sinθ₂
      var txt;
      if(!tir){ arrow(E,cx,cy,cx+Math.sin(t2)*L,cy+Math.cos(t2)*L,GRN,2.5);
        ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.fillText('굴절 θ₂='+(t2*180/Math.PI).toFixed(1)+'°', cx+Math.sin(t2)*L*0.6+8, cy+Math.cos(t2)*L*0.6);
        txt='n₁sinθ₁ = '+s.n1.toFixed(1)+'×sin'+s.th1+'° = '+(s.n1*Math.sin(t1)).toFixed(3)+' = n₂sinθ₂ = '+s.n2.toFixed(1)+'×sin'+(t2*180/Math.PI).toFixed(1)+'°'; }
      else { ctx.fillStyle='#ff8a8a'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText('굴절광이 생기지 않습니다 — sinθ₂ = '+s2.toFixed(2)+' > 1 (전반사, 다음 장면)', cx, cy+L*0.6);
        txt='n₁sinθ₁ = '+(s.n1*Math.sin(t1)).toFixed(3)+' 이 n₂ = '+s.n2.toFixed(1)+' 보다 커서 θ₂ 가 존재하지 않습니다'; }
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText(txt, W/2, H*0.88);
      E.tapHint(W/2, H*0.94, '입사각·두 매질의 굴절률을 바꿔 보세요 (빽빽한 쪽으로 가면 법선 쪽으로 꺾임)', true);
      E.big('스넬의 법칙 n₁sinθ₁ = n₂sinθ₂ ('+(tir?'굴절 없음':'θ₂='+(t2*180/Math.PI).toFixed(1)+'°')+')', '빛이 느려지며 길을 꺾습니다.'); }
  },

  // ══════════ 2. 전반사 — 빛을 가두다 (광섬유) ══════════
  { id:'phys17_02',
    enter:function(E){ var self=this; this.s={th1:50,n1:1.5};
      E.controls('<div class="ctrl"><label>입사각 θ₁ (도)</label><input type="range" id="aa" min="10" max="85" step="2" value="50"><output id="aao">50</output>'
        +'<label style="margin-left:14px">유리 n₁</label><input type="range" id="nn" min="1.2" max="2.4" step="0.1" value="1.5"><output id="nno">1.5</output></div>');
      E.bind('#aa','input',function(e){ self.s.th1=+e.target.value; document.getElementById('aao').textContent=e.target.value; E.blip(300+self.s.th1*4,0.07); });
      E.bind('#nn','input',function(e){ self.s.n1=+e.target.value; document.getElementById('nno').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, n2=1;
      var cx=W*0.40, cy=H*0.46, L=Math.min(W*0.24,H*0.32);
      var thc=Math.asin(n2/s.n1)*180/Math.PI;   // 임계각 θc=arcsin(n₂/n₁)
      ctx.fillStyle='rgba(122,184,255,0.12)'; ctx.fillRect(cx-W*0.32,cy,W*0.64,H*0.40);
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-W*0.32,cy); ctx.lineTo(cx+W*0.32,cy); ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(cx,cy-L); ctx.lineTo(cx,cy+L); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('공기 n₂=1', cx-W*0.31, cy-12); ctx.fillText('유리 n₁='+s.n1.toFixed(1), cx-W*0.31, cy+20);
      var t1=s.th1*Math.PI/180, s2=s.n1/n2*Math.sin(t1), leak=s2<=1;
      arrow(E,cx-Math.sin(t1)*L,cy+Math.cos(t1)*L,cx,cy,ORA,2.5);
      if(leak){ var t2=Math.asin(s2);
        arrow(E,cx,cy,cx+Math.sin(t2)*L,cy-Math.cos(t2)*L,GRN,2.5);
        ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.fillText('빠져나감 θ₂='+(t2*180/Math.PI).toFixed(0)+'°', cx+10, cy-L*0.6);
        E.big('굴절 통과 (θ₁ < 임계각 '+thc.toFixed(1)+'°)', '아직은 빠져나갑니다.'); }
      else { arrow(E,cx,cy,cx+Math.sin(t1)*L,cy+Math.cos(t1)*L,'#ff6a6a',2.8);
        ctx.fillStyle='#ff8a8a'; ctx.font='600 14px sans-serif'; ctx.fillText('전반사! 빛이 갇힘', cx+14, cy+L*0.55);
        E.big('전반사 (θ₁ > 임계각 '+thc.toFixed(1)+'°) — 빛이 갇힌다', '빠져나갈 길이 사라졌습니다.'); }
      ctx.fillStyle=ORA; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText('임계각 θc = arcsin(n₂/n₁) = arcsin(1/'+s.n1.toFixed(1)+') = '+thc.toFixed(1)+'°', W/2, H*0.88);
      // 광섬유 단면: 같은 입사각 θ₁ 로 관 벽에 닿는 빛을 실제로 추적(벽 법선과 θ₁, 관 방향과는 90°−θ₁)
      var fx=W*0.70, fy=H*0.14, fw=W*0.26, fh=34, alpha=(90-s.th1)*Math.PI/180;
      ctx.strokeStyle='rgba(143,227,181,0.55)'; ctx.lineWidth=1.5; ctx.strokeRect(fx,fy,fw,fh);
      ctx.strokeStyle=ORA; ctx.lineWidth=1.8; ctx.beginPath(); var xx=fx, yy=fy+fh/2, dy=-1, tm=Math.tan(alpha), done=false; ctx.moveTo(xx,yy);
      for(var b=0;b<14&&!done;b++){ var wallY=dy<0?fy:fy+fh, dist=Math.abs(wallY-yy), dx=dist/Math.max(0.01,tm);
        if(xx+dx>=fx+fw){ ctx.lineTo(fx+fw,yy+dy*(fx+fw-xx)*tm); done=true; break; }
        xx+=dx; yy=wallY; ctx.lineTo(xx,yy);
        if(leak){ ctx.stroke(); ctx.strokeStyle='rgba(143,227,181,0.9)'; ctx.beginPath(); ctx.moveTo(xx,yy); ctx.lineTo(xx+10,yy+dy*16); ctx.stroke(); done=true; break; }
        dy=-dy; }
      if(!done||!leak) ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(leak?'관 벽에서 빠져나가 버림 (θ₁ < θc)':'광섬유: 같은 각으로 벽에 닿아 계속 전반사 (θ₁ > θc)', fx+fw/2, fy-6);
      E.tapHint(W/2, H*0.94, '입사각을 임계각보다 크게 하면 빛이 전부 되튕깁니다', true); }
  },

  // ══════════ 3. 렌즈 — 상의 형성 (1/f = 1/do + 1/di) ══════════
  { id:'phys17_03',
    enter:function(E){ var self=this; this.s={do_:5,f:2};
      E.controls('<div class="ctrl"><label>물체 거리 do</label><input type="range" id="dd" min="0.5" max="8" step="0.5" value="5"><output id="ddo">5.0</output>'
        +'<label style="margin-left:14px">초점거리 f (−는 오목)</label><input type="range" id="ff" min="-3.5" max="3.5" step="0.5" value="2"><output id="ffo">2.0</output></div>');
      E.bind('#dd','input',function(e){ self.s.do_=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#ff','input',function(e){ self.s.f=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); E.blip(380,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var cx=W*0.5, axisY=H*0.46, sc=W*0.060, ho=1.2, f=s.f, af=Math.abs(f);
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(W*0.04,axisY); ctx.lineTo(W*0.96,axisY); ctx.stroke();
      ctx.strokeStyle='rgba(122,184,255,0.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx,axisY-70); ctx.lineTo(cx,axisY+70); ctx.stroke();
      ctx.font='13px sans-serif'; ctx.textAlign='center';
      if(f!==0)[-1,1].forEach(function(sg){ ctx.fillStyle=DIM; ctx.beginPath(); ctx.arc(cx+sg*af*sc,axisY,3,0,7); ctx.fill(); ctx.fillText('F', cx+sg*af*sc, axisY+16); });
      var ox=cx-s.do_*sc, topO=axisY-ho*sc; arrow(E,ox,axisY,ox,topO,GRN,2.5);
      var msg, ttl;
      if(f===0){ msg='초점거리 f 가 0 인 렌즈는 정의되지 않습니다'; ttl='렌즈식: f 를 0 이 아닌 값으로 옮겨 보세요'; }
      else if(Math.abs(s.do_-f)<1e-9){ var xr0=W*0.96, sl=(axisY-topO)/(f*sc); ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(cx,topO); ctx.lineTo(xr0,topO+sl*(xr0-cx)); ctx.stroke();   // 평행 입사 → 반대쪽 초점 방향
        ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(cx,axisY); ctx.lineTo(xr0,axisY+sl*(xr0-cx)); ctx.stroke();   // 중심 광선: 앞 광선과 나란함
        msg='do = f 이면 1/di = 0 → 상이 생기지 않습니다 (렌즈를 지난 빛이 서로 나란한 평행광)'; ttl='물체가 초점에 있으면 상이 맺히지 않음 (평행광)'; }
      else { var di=1/(1/f-1/s.do_), m=-di/s.do_, hi=m*ho, ix=cx+di*sc, topI=axisY-hi*sc, xr=W*0.96;
        ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.lineWidth=1.5;
        // 광선 ①: 광축과 나란히 → 렌즈 → (실상)상점 / (허상) 거꾸로 뻗은 선이 상점에서 옴
        ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(cx,topO); ctx.stroke();
        var dx1=(ix-cx), dy1=(topI-topO);
        function extend(px,py,dx,dy){ var t=(xr-px)/dx; return [xr, py+dy*t]; }
        // 광선 ②: 렌즈 중심 → 직진
        var d2x=cx-ox, d2y=axisY-topO;
        if(di>0){ var onscreen=ix<=xr;
          var e1=onscreen?[ix,topI]:extend(cx,topO,dx1,dy1), e2=onscreen?[ix,topI]:extend(cx,axisY,d2x,d2y);
          ctx.beginPath(); ctx.moveTo(cx,topO); ctx.lineTo(e1[0],e1[1]); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(cx,axisY); ctx.lineTo(e2[0],e2[1]); ctx.stroke();
          if(onscreen){ arrow(E,ix,axisY,ix,topI,PNK,2.5); ctx.fillStyle=PNK; ctx.fillText('상(실상, 거꾸로)', ix, axisY+(hi<0?-8:18)); }
          else { ctx.fillStyle=PNK; ctx.textAlign='right'; ctx.fillText('상이 화면 오른쪽 밖에 맺힙니다 (렌즈에서 '+di.toFixed(1)+' 만큼)', W*0.95, axisY-86); ctx.textAlign='center'; }
          msg='1/'+f.toFixed(1)+' = 1/'+s.do_.toFixed(1)+' + 1/di → di = '+di.toFixed(2)+' (+: 렌즈 뒤, 실상) · m = −di/do = '+m.toFixed(2)+' (−: 거꾸로)'; }
        else { // 허상: di<0, 상은 렌즈 앞(물체와 같은 쪽)
          var ex1=[xr, topO+(topO-topI)/(cx-ix)*(xr-cx)];
          ctx.beginPath(); ctx.moveTo(cx,topO); ctx.lineTo(ex1[0],ex1[1]); ctx.stroke();
          var ex2=[xr, axisY+(axisY-topO)/(cx-ox)*(xr-cx)]; ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(cx,axisY); ctx.lineTo(ex2[0],ex2[1]); ctx.stroke();
          ctx.setLineDash([4,3]); ctx.strokeStyle='rgba(244,160,192,0.6)'; ctx.beginPath(); ctx.moveTo(ix,topI); ctx.lineTo(cx,topO); ctx.stroke(); ctx.setLineDash([]);
          arrow(E,ix,axisY,ix,topI,PNK,2.5); ctx.fillStyle=PNK; ctx.fillText('상(허상, 바로)', ix, axisY+18);
          msg='1/'+f.toFixed(1)+' = 1/'+s.do_.toFixed(1)+' + 1/di → di = '+di.toFixed(2)+' (−: 렌즈 앞쪽, 허상) · m = −di/do = '+m.toFixed(2)+' (+: 똑바로)'; }
        ttl='렌즈식 1/f = 1/do + 1/di → di = '+di.toFixed(1)+', 배율 m = '+m.toFixed(2); }
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText(msg, W/2, H*0.84);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('볼록렌즈 f>0 (모음) · 오목렌즈 f<0 (흩음) · 얇은 렌즈로 보고, 기호: di>0 렌즈 뒤(실상)·di<0 렌즈 앞(허상)', W/2, H*0.90);
      E.tapHint(W/2, H*0.95, '물체 거리·초점거리를 바꿔 상의 위치·크기를 보세요 (do=f 도 시험해 보세요)', true);
      E.big(ttl, '빛을 한 점에 모아 상을 맺습니다.'); }
  },

  // ══════════ 4. 거울 — 오목·볼록 거울의 상 ══════════
  { id:'phys17_04',
    enter:function(E){ var self=this; this.s={do_:5,f:2};
      E.controls('<div class="ctrl"><label>물체 거리 do</label><input type="range" id="dd" min="0.5" max="8" step="0.5" value="5"><output id="ddo">5.0</output>'
        +'<label style="margin-left:14px">초점거리 f=R/2 (−는 볼록)</label><input type="range" id="ff" min="-3.5" max="3.5" step="0.5" value="2"><output id="ffo">2.0</output></div>');
      E.bind('#dd','input',function(e){ self.s.do_=+e.target.value; document.getElementById('ddo').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#ff','input',function(e){ self.s.f=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); E.blip(380,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var mx=W*0.74, axisY=H*0.46, sc=W*0.060, ho=1.1, f=s.f, af=Math.abs(f), xl=W*0.05;
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(xl,axisY); ctx.lineTo(W*0.96,axisY); ctx.stroke();
      if(f!==0){ var R=2*af*sc; ctx.strokeStyle='rgba(122,184,255,0.8)'; ctx.lineWidth=3; ctx.beginPath();
        if(f>0) ctx.arc(mx-R, axisY, R, -0.5, 0.5); else ctx.arc(mx+R, axisY, R, Math.PI-0.5, Math.PI+0.5); ctx.stroke();
        ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center';
        ctx.beginPath(); ctx.arc(mx-f*sc,axisY,3,0,7); ctx.fill(); ctx.fillText('F', mx-f*sc, axisY+16);
        if(mx-2*f*sc<W-70){ ctx.beginPath(); ctx.arc(mx-2*f*sc,axisY,3,0,7); ctx.fill(); ctx.fillText('C (곡률중심)', mx-2*f*sc, axisY+16); } }
      var ox=mx-s.do_*sc, topO=axisY-ho*sc; arrow(E,ox,axisY,ox,topO,GRN,2.5);
      var msg, ttl;
      if(f===0){ msg='초점거리 f 가 0 인 거울은 정의되지 않습니다'; ttl='거울식: f 를 0 이 아닌 값으로 옮겨 보세요'; }
      else if(Math.abs(s.do_-f)<1e-9){ ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(mx,topO); ctx.lineTo(xl,topO); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(mx,axisY); ctx.lineTo(xl,axisY+(axisY-topO)*((mx-xl)/(mx-ox))); ctx.stroke();
        msg='do = f 이면 1/di = 0 → 상이 생기지 않습니다 (반사된 빛이 나란한 평행광)'; ttl='물체가 초점에 있으면 상이 맺히지 않음 (평행광)'; }
      else { var di=1/(1/f-1/s.do_), m=-di/s.do_, hi=m*ho, ix=mx-di*sc, topI=axisY-hi*sc;
        ctx.strokeStyle='rgba(255,178,122,0.7)'; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(mx,topO); ctx.stroke();   // ① 평행 입사
        if(di>0){ var onleft=ix>=xl;
          var e1=onleft?[ix,topI]:[xl, topO+(topI-topO)*(mx-xl)/(mx-ix)], e2=onleft?[ix,topI]:[xl, axisY+(topI-axisY)*(mx-xl)/(mx-ix)];
          ctx.beginPath(); ctx.moveTo(mx,topO); ctx.lineTo(e1[0],e1[1]); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(mx,axisY); ctx.lineTo(e2[0],e2[1]); ctx.stroke();
          if(onleft){ arrow(E,ix,axisY,ix,topI,PNK,2.5); ctx.fillStyle=PNK; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('실상(거꾸로)', ix, axisY+(hi<0?-8:18)); }
          else { ctx.fillStyle=PNK; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('상이 화면 왼쪽 밖에 맺힙니다 (거울에서 '+di.toFixed(1)+' 만큼)', W*0.06, axisY-86); ctx.textAlign='center'; }
          msg='1/'+f.toFixed(1)+' = 1/'+s.do_.toFixed(1)+' + 1/di → di = '+di.toFixed(2)+' (+: 거울 앞, 실상) · m = −di/do = '+m.toFixed(2)+' (−: 거꾸로)'; }
        else { // 허상: 거울 뒤. 반사광선은 왼쪽으로 발산, 뒤로 뻗은 선이 상점으로
          var sl1=(topO-topI)/(mx-ix), ex1y=topO+sl1*(xl-mx);   // 반사된 평행광선: 상점(ix,topI) 에서 거울의 (mx,topO) 를 지나 왼쪽으로
          ctx.beginPath(); ctx.moveTo(mx,topO); ctx.lineTo(xl,ex1y); ctx.stroke();
          var sl2=(axisY-topI)/(mx-ix), ex2y=axisY+sl2*(xl-mx);
          ctx.beginPath(); ctx.moveTo(ox,topO); ctx.lineTo(mx,axisY); ctx.lineTo(xl,ex2y); ctx.stroke();
          ctx.setLineDash([4,3]); ctx.strokeStyle='rgba(244,160,192,0.6)'; ctx.beginPath(); ctx.moveTo(mx,topO); ctx.lineTo(ix,topI); ctx.moveTo(mx,axisY); ctx.lineTo(ix,topI); ctx.stroke(); ctx.setLineDash([]);
          arrow(E,ix,axisY,ix,topI,PNK,2.5); ctx.fillStyle=PNK; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(f>0?'허상(바로,확대)':'허상(바로,축소)', ix, axisY+18);
          msg='1/'+f.toFixed(1)+' = 1/'+s.do_.toFixed(1)+' + 1/di → di = '+di.toFixed(2)+' (−: 거울 뒤쪽, 허상) · m = −di/do = '+m.toFixed(2)+' (+: 똑바로)'; }
        ttl=(f>0?'오목':'볼록')+' 거울 1/f = 1/do + 1/di → di = '+di.toFixed(1)+', 배율 m = '+m.toFixed(2); }
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText(msg, W/2, H*0.84);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('오목 f>0 · 볼록 f<0 (자동차 사이드미러) · f=R/2 는 축 가까이 작은 각에서 성립 · di>0 거울 앞(실상)·di<0 거울 뒤(허상)', W/2, H*0.90);
      E.tapHint(W/2, H*0.95, '물체를 초점 안/밖으로, f를 −로 바꿔 실상·허상·볼록 거울을 보세요', true);
      E.big(ttl, '거울도 같은 식으로 상을 맺습니다.'); }
  },

  // ══════════ 5. 분산 — 프리즘이 무지개를 만든다 ══════════
  { id:'phys17_05',
    enter:function(E){ var self=this; this.s={th1:50};
      E.controls('<div class="ctrl"><label>입사각 θ₁ (도)</label><input type="range" id="aa" min="20" max="70" step="1" value="50"><output id="aao">50</output></div>');
      E.bind('#aa','input',function(e){ self.s.th1=+e.target.value; document.getElementById('aao').textContent=e.target.value; E.blip(300+self.s.th1*5,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, K=6;   // K = 색 사이 각 차이를 그림에서 키운 배율(숫자 δ 는 실제 값)
      var side=Math.min(W*0.26,H*0.44), hh=side*Math.sqrt(3)/2, px=W*0.40, py=H*0.40;
      var A=[px,py-hh*2/3], B=[px-side/2,py+hh/3], C=[px+side/2,py+hh/3];   // 꼭지각 60° 정삼각 프리즘
      ctx.fillStyle='rgba(180,200,230,0.10)'; ctx.beginPath(); ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); ctx.lineTo(C[0],C[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=2; ctx.stroke();
      var deg=Math.PI/180, th1=s.th1*deg, Aang=60*deg;
      var M1=[(A[0]+B[0])/2,(A[1]+B[1])/2];   // 입사점 = 왼쪽 면의 한가운데
      var phiI=30*deg-th1;   // 입사 광선 방향(화면 좌표, y 아래): 왼쪽 면 안쪽 법선(30°)에서 θ₁ 만큼 위로 벌어짐
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(M1[0]-Math.cos(phiI)*100,M1[1]-Math.sin(phiI)*100); ctx.lineTo(M1[0],M1[1]); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('백색광 (입사각 '+s.th1+'°)', M1[0]-Math.cos(phiI)*100-4, M1[1]-Math.sin(phiI)*100-6);
      var cols=[['빨강',1.513,'#ff5555'],['주황',1.517,'#ff9944'],['노랑',1.520,'#ffe23a'],['초록',1.524,'#55dd66'],['파랑',1.529,'#4499ff'],['보라',1.535,'#9b66ff']];
      var res=[], i;
      for(i=0;i<cols.length;i++){ var n=cols[i][1], r1=Math.asin(Math.sin(th1)/n), r2=Aang-r1, s2=n*Math.sin(r2), phiIn=30*deg-r1;
        var o={name:cols[i][0],n:n,col:cols[i][2],tir:s2>1,r1:r1,r2:r2};
        // 안쪽 광선이 오른쪽 면 AC 와 만나는 점
        var dx=Math.cos(phiIn), dy=Math.sin(phiIn), ex=C[0]-A[0], ey=C[1]-A[1], den=dx*ey-dy*ex, tt=((A[0]-M1[0])*ey-(A[1]-M1[1])*ex)/den;
        o.X=[M1[0]+dx*tt,M1[1]+dy*tt];
        if(!o.tir){ var th2=Math.asin(s2); o.phiOut=-30*deg+th2; o.dev=th1+th2-Aang; } res.push(o); }
      var ref=null; for(i=0;i<res.length;i++) if(!res[i].tir){ ref=res[i]; break; }
      var len=W*0.20, lastLabelY=-Infinity; if(!ref) ref={phiOut:0};
      for(i=0;i<res.length;i++){ var o2=res[i];
        ctx.strokeStyle=o2.col; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(M1[0],M1[1]); ctx.lineTo(o2.X[0],o2.X[1]);
        var lx, ly, label;
        if(o2.tir){ // 전반사: 오른쪽 면(방향 60°)에서 거울 반사 → 방향 2·60°−φ
          var phiRef=120*deg-(30*deg-o2.r1), blen=side*0.45;
          ctx.lineTo(o2.X[0]+Math.cos(phiRef)*blen,o2.X[1]+Math.sin(phiRef)*blen); ctx.stroke();
          ctx.fillStyle=o2.col; ctx.font='13px sans-serif'; ctx.textAlign='left'; lx=o2.X[0]+10; ly=o2.X[1]-6; if(ly-lastLabelY<16) ly=lastLabelY+16; lastLabelY=ly;
          ctx.fillText(o2.name+' (n='+o2.n.toFixed(3)+') 전반사', lx, ly); continue; }
        var phiD=ref.phiOut+K*(o2.phiOut-ref.phiOut);   // 색 차이만 K 배 확대
        ctx.lineTo(o2.X[0]+Math.cos(phiD)*len,o2.X[1]+Math.sin(phiD)*len); ctx.stroke();
        lx=o2.X[0]+Math.cos(phiD)*len+6; ly=o2.X[1]+Math.sin(phiD)*len+4; if(ly-lastLabelY<16) ly=lastLabelY+16; lastLabelY=ly;
        ctx.fillStyle=o2.col; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText(o2.name+' (n='+o2.n.toFixed(3)+', δ='+(o2.dev/deg).toFixed(1)+'°)', lx, ly); }
      var spread=0, devs=res.filter(function(r){return !r.tir;}).map(function(r){return r.dev/deg;});
      if(devs.length>1) spread=Math.max.apply(null,devs)-Math.min.apply(null,devs);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
      ctx.fillText('꼭지각 60° · δ 는 실제 편향각 · 색 사이 각 차이(실제 '+spread.toFixed(1)+'°)만 '+K+'배로 벌려 그림', W/2, H*0.05);
      if(devs.length<res.length) ctx.fillText('전반사: 입사각이 보라 30.6°·파랑 30.2°·나머지 30.0° 보다 작을 때', W/2, H*0.11);
      E.tapHint(W/2, H*0.94, '입사각을 30° 아래로 내려 보세요 — 30.6° 미만에서 보라부터 차례로 전반사됩니다', true);
      E.big('분산 — 프리즘이 무지개를 만든다 (n은 색마다 다르다)', '하나의 빛이 무지개로 갈라집니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
