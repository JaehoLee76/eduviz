/* 물리학 트랙 — 시작 시퀀스 (환영 · 전체 윤곽)
   동작(behavior)만. 텍스트는 content/phys0.json. 반드시 content_phys1.js 보다 먼저 로드.
   엔진(js/engine.js) 공유. 색: 물리=초록 테마(#5fd6a8). */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3';
  // 상대성이론의 아버지 알베르트 아인슈타인 — 인트로 배경
  var EIN=new Image(); var EIN_OK=false; EIN.onload=function(){ EIN_OK=true; }; EIN.src='assets/einstein.jpg';

  var scenes = [

  // ── 시네마틱 오프닝: 뉴턴의 평평한 무대 → (빨간 사과→흰 질량) → 휘어진 시공간 → 빨려들기 ──
  { id:'phys0_00', cinematic:true, introCard:true,
    story:{ portrait:'assets/einstein.jpg', name:'알베르트 아인슈타인',
      sub:'Albert Einstein · 1879–1955<br>상대성이론 · 휘어진 시공간',
      caps:[
        ['물리의 세계로 초대합니다'],
        ['뉴턴은 믿었어요.','공간은 멈춰 있는 무대, 시간은 누구에게나 똑같이 흐른다고요.'],
        ['그런데 아인슈타인이 속삭입니다.','시간과 공간은 따로가 아니라고 — 둘은 하나, ‘시공간’이죠.'],
        ['보세요, 질량이 이 시공간을 움푹 휘게 합니다.'],
        ['그러면 모든 것이 그 휜 길을 따라 빨려듭니다.','공이 땅으로 점점 빨라지며 떨어지는 것도 같은 이치예요.'],
        ['자, 이 놀라운 세계로 — 함께 들어가 볼까요?']
      ] },
    enter:function(E){ this.s={ f0:E.frame, ended:false }; E.setOn([]); },
    tap:function(E){ if(!this.s.ended){ this.s.ended=true; E.introEnd(this.story); } },   // 클릭 = 건너뛰기
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, fr=E.frame, st=this.s;
      function ss(a,b,x){ x=(x-a)/(b-a); x=x<0?0:x>1?1:x; return x*x*(3-2*x); }   // smoothstep
      var ANIM=1148, FADE=18, HOLD=180; var _n=(typeof performance!=="undefined"&&performance.now)?performance.now():0, _dt=st.last?(_n-st.last):16.7; if(_dt<0||_dt>200)_dt=16.7; st.last=_n; st.acc=(st.acc||0)+_dt*0.036; var local=st.acc;
      if(local>=ANIM+HOLD){ if(!st.ended){ st.ended=true; E.introEnd(this.story); } return; }   // 애니메이션 끝 → 엔드카드(아인슈타인+설명)
      var ph=Math.min(local,ANIM)/ANIM, seam=(local<FADE? local/FADE : 1);
      var warp = ss(0.33,0.52,ph);                                      // 평평(뉴턴)→휘어짐(아인슈타인)
      var cx=W*0.5, cy=H*0.46, gw=Math.min(W*0.40,H*0.50);
      // 아인슈타인 초상화 — 애니메이션 중엔 은은한 배경(흐릿)
      if(EIN_OK){ var ar=EIN.width/EIN.height, dh2=H*0.84, dw2=dh2*ar, ix2=W*0.5-dw2/2, iy2=H*0.50-dh2/2;
        ctx.save(); ctx.globalAlpha=(0.34+0.03*Math.sin(fr*0.012))*seam; if('filter' in ctx) ctx.filter='blur(3px)';
        ctx.drawImage(EIN, ix2, iy2, dw2, dh2); ctx.restore(); }
      function dip(dx,dy){ var rr=(dx*dx+dy*dy)/(gw*gw*0.085); return warp*(gw*0.62)/(1+rr); }
      function P(u,v){ var bx=u*gw, by=v*gw*0.5, d=dip(bx,by), r=Math.hypot(bx,by)||1, pull=d*0.34; return [cx+bx-(bx/r)*pull, cy+by+d]; }
      // 별 배경
      for(var i=0;i<70;i++){ var hx=((Math.sin(i*12.9898)*43758.5453)%1+1)%1, hy=((Math.sin(i*78.233)*43758.5453)%1+1)%1, tw=0.25+0.55*Math.abs(Math.sin(fr*0.018+i));
        ctx.fillStyle='rgba(200,220,255,'+(tw*0.5*seam).toFixed(3)+')'; ctx.fillRect(hx*W, hy*H*0.92, 1.7,1.7); }
      // 시공간 격자
      var N=15;
      for(var iy=0;iy<=N;iy++){ var v=iy/N*2-1; ctx.strokeStyle='rgba(95,214,168,'+((0.10+0.16*(1-Math.abs(v)))*seam).toFixed(3)+')'; ctx.lineWidth=1; ctx.beginPath();
        for(var ix=0;ix<=N;ix++){ var p=P(ix/N*2-1,v); if(ix===0)ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1]); } ctx.stroke(); }
      for(ix=0;ix<=N;ix++){ var u=ix/N*2-1; ctx.strokeStyle='rgba(122,184,255,'+((0.08+0.13*(1-Math.abs(u)))*seam).toFixed(3)+')'; ctx.lineWidth=1; ctx.beginPath();
        for(iy=0;iy<=N;iy++){ var p2=P(u,iy/N*2-1); if(iy===0)ctx.moveTo(p2[0],p2[1]); else ctx.lineTo(p2[0],p2[1]); } ctx.stroke(); }
      // 사과(빨강) → 질량(흰색): 하나의 원이 떨어져 내려와 흰 질량으로 변신
      var fall=ss(0.17,0.32,ph), cf=ss(0.36,0.50,ph);                   // fall=낙하, cf=빨강→흰색
      var topY=cy-gw*0.55, oy = fall<1 ? topY+(cy-topY)*fall : cy+dip(0,0);
      var rr2=Math.round(226+(255-226)*cf), gg=Math.round(80+(255-80)*cf), bb=Math.round(58+(255-58)*cf);
      var orad=7+cf*5+warp*5;
      // 낙하 자취(옅은 빨강)
      if(fall>0 && fall<1){ ctx.strokeStyle='rgba(226,80,58,'+(0.30*seam)+')'; ctx.lineWidth=1.5; ctx.setLineDash([3,5]); ctx.beginPath(); ctx.moveTo(cx,topY); ctx.lineTo(cx,oy); ctx.stroke(); ctx.setLineDash([]); }
      // 흰 질량 후광
      if(cf>0.02){ var gl=ctx.createRadialGradient(cx,oy,2,cx,oy,orad*3.2); gl.addColorStop(0,'rgba(255,250,235,'+(cf*0.9*seam).toFixed(3)+')'); gl.addColorStop(1,'rgba(255,200,120,0)'); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(cx,oy,orad*3.2,0,7); ctx.fill(); }
      ctx.globalAlpha=seam; ctx.fillStyle='rgb('+rr2+','+gg+','+bb+')'; ctx.beginPath(); ctx.arc(cx,oy,orad,0,7); ctx.fill(); ctx.globalAlpha=1;
      // 빨려들기: 입자가 우물로 나선 강하
      if(warp>0.55){ var sp=ss(0.67,0.97,ph), ang=sp*sp*Math.PI*7, rad=gw*0.9*(1-sp*sp);
        ctx.strokeStyle='rgba(255,178,122,'+(0.55*seam)+')'; ctx.lineWidth=2; ctx.beginPath();
        for(var k=0;k<46;k++){ var s2=sp-k*0.011; if(s2<0)break; var a2=s2*s2*Math.PI*7, r2=gw*0.9*(1-s2*s2), q=P(Math.cos(a2)*r2/gw, Math.sin(a2)*r2/gw); if(k===0)ctx.moveTo(q[0],q[1]); else ctx.lineTo(q[0],q[1]); } ctx.stroke();
        var pp=P(Math.cos(ang)*rad/gw, Math.sin(ang)*rad/gw), glow=6+sp*6;
        ctx.globalAlpha=seam; ctx.fillStyle='rgba(95,214,168,0.3)'; ctx.beginPath(); ctx.arc(pp[0],pp[1],glow*1.8,0,7); ctx.fill();
        ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(pp[0],pp[1],glow,0,7); ctx.fill(); ctx.globalAlpha=1; }
      // ── 상단 중앙 대화체 문구 (슬롯별 페이드 인/홀드/아웃) ──
      var caps=this.story.caps;
      var slot=1/caps.length, ci=Math.floor(ph/slot), lp=(ph-ci*slot)/slot;
      var a=(lp<0.2? lp/0.2 : lp>0.8? (1-lp)/0.2 : 1)*seam;
      var lines=caps[ci]||caps[0], mainF=Math.max(20,Math.min(34,W*0.040)), subF=Math.max(14,Math.min(21,W*0.024));
      ctx.textAlign='center'; ctx.textBaseline='alphabetic'; ctx.shadowColor='rgba(0,0,0,0.65)'; ctx.shadowBlur=14;
      for(var li=0;li<lines.length;li++){ var big2=(li===0);
        ctx.font=(big2?'600 '+mainF:'400 '+subF)+'px -apple-system, sans-serif';
        ctx.fillStyle=big2?'rgba(255,216,160,'+a.toFixed(3)+')':'rgba(214,228,245,'+(a*0.92).toFixed(3)+')';
        ctx.fillText(lines[li], cx, H*0.135 + li*(mainF+9)); }
      ctx.shadowBlur=0;
    }
  },

  // ── 환영: 포물선을 그리는 공 (물리는 운동을 예측한다) — 발사 속력·각도를 직접 바꿔 보며 착지 지점을 미리 읽는다 ──
  { id:'phys0_01',
    enter:function(E){ var self=this; this.s={v0:14, ang:58}; E.setOn([]);
      E.controls('<div class="ctrl"><label>발사 속력 (m/s)</label><input type="range" id="pv" min="8" max="20" step="1" value="14"><output id="pvo">14</output>'
        +'<label style="margin-left:14px">발사 각도 (도)</label><input type="range" id="pa" min="20" max="80" step="2" value="58"><output id="pao">58</output></div>');
      E.bind('#pv','input',function(e){ self.s.v0=+e.target.value; document.getElementById('pvo').textContent=e.target.value; E.blip(380,0.07); });
      E.bind('#pa','input',function(e){ self.s.ang=+e.target.value; document.getElementById('pao').textContent=e.target.value; E.blip(420,0.07); }); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, t=(E.frame%180)/180;   // 0..1 주기
      var g=9.8, v0=this.s.v0, ang=this.s.ang*Math.PI/180, T=2*v0*Math.sin(ang)/g;       // 비행시간
      var tt=t*T, x=v0*Math.cos(ang)*tt, y=v0*Math.sin(ang)*tt-0.5*g*tt*tt;
      var R=v0*v0*Math.sin(2*ang)/g, Hmax=v0*v0*Math.sin(ang)*Math.sin(ang)/(2*g);
      var scale=Math.min(W*0.62/R, H*0.40/Hmax);   // 가로·세로 같은 눈금
      var ox=W*0.12, oy=H*0.70;
      // 지면
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(ox-20,oy); ctx.lineTo(W*0.92,oy); ctx.stroke();
      // 자취(점선)
      ctx.strokeStyle='rgba(95,214,168,0.4)'; ctx.lineWidth=1.5; ctx.setLineDash([4,4]); ctx.beginPath();
      for(var k=0;k<=40;k++){ var tk=k/40*T, xk=v0*Math.cos(ang)*tk, yk=v0*Math.sin(ang)*tk-0.5*g*tk*tk; var px=ox+xk*scale, py=oy-yk*scale; if(k===0)ctx.moveTo(px,py); else ctx.lineTo(px,py); }
      ctx.stroke(); ctx.setLineDash([]);
      // 발사 화살표(속력 크기에 비례)와 예상 착지점
      var al=v0*3.2; ctx.strokeStyle=ORA; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang)*al,oy-Math.sin(ang)*al); ctx.stroke();
      ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(ox+Math.cos(ang)*al,oy-Math.sin(ang)*al,3.5,0,7); ctx.fill();
      ctx.strokeStyle=ORA; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(ox+R*scale,oy,8,0,7); ctx.stroke();
      // 공
      var bx=ox+x*scale, by=oy-y*scale;
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(bx,by,9,0,7); ctx.fill();
      ctx.fillStyle='rgba(95,214,168,0.25)'; ctx.beginPath(); ctx.arc(bx,by,15,0,7); ctx.fill();
      // 이름표
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('지면', ox-16, oy+16);
      ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.fillText('발사 속력 '+v0+' m/s · 각도 '+this.s.ang+'°', ox-16, oy+34);
      ctx.textAlign='center'; ctx.fillStyle=ORA; ctx.fillText('R = '+R.toFixed(1)+' m', ox+R*scale, oy+22);
      ctx.fillStyle='rgba(95,214,168,0.8)'; ctx.fillText('식이 미리 그린 자취', ox+(R/2)*scale, oy-Hmax*scale-14);
      E.big('식이 예측한 착지 거리 R = '+R.toFixed(1)+' m', ''); }
  },

  // ── 전체 윤곽: 장 지도 (장 수는 아래 묶음 목록에서 센다) ──
  { id:'phys0_02',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, cx=W/2;
      function rr(x,y,w,h,r){ if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}else{ctx.beginPath();ctx.rect(x,y,w,h);} }
      ctx.textAlign='center'; ctx.textBaseline='alphabetic';
      var groups=[
        {c:GRN, t:'역학',     items:['운동학','뉴턴 법칙','일·에너지','운동량','회전운동','정적 평형','중력','진동']},
        {c:'#9fd0ff', t:'파동·유체', items:['파동','유체']},
        {c:ORA, t:'열',       items:['온도와 열','기체·열역학']},
        {c:PNK, t:'전자기',   items:['전기장','가우스 법칙','전위·전기용량','회로','자기','자기장의 원천','전자기 유도','교류 회로','전자기파']},
        {c:'#7fe0e8', t:'빛',   items:['기하광학','파동광학']},
        {c:'#c9b6ff', t:'현대', items:['양자물리','원자와 핵','특수상대성','일반상대성·우주론','입자물리','시공간의 기하학']}
      ];
      var total=0; groups.forEach(function(g){ total+=g.items.length; });
      ctx.fillStyle='#dfeefb'; ctx.font='600 19px sans-serif'; ctx.fillText('물리의 여정 — '+groups.length+'개 묶음, '+total+'개 장', cx, H*0.12);
      ctx.fillStyle='#8a8893'; ctx.font='13px sans-serif'; ctx.fillText('왼쪽에서 오른쪽으로, 위에서 아래로 — 이 순서 그대로 한 장씩 배워 갑니다.', cx, H*0.12+22);
      var n=groups.length, x0=W*0.05, colW=W*0.90/n, top=H*0.26;
      var maxI=0; for(var q=0;q<n;q++) maxI=Math.max(maxI,groups[q].items.length);
      var rowH=Math.min(40,(H*0.56)/Math.max(1,maxI)), num=0;
      for(var i=0;i<n;i++){ var s=groups[i], cxi=x0+i*colW+colW*0.5;
        ctx.fillStyle=s.c; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.fillText(s.t, cxi, top);
        if(i<n-1){ var ax=x0+(i+1)*colW-colW*0.03; ctx.strokeStyle='rgba(255,255,255,0.22)'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.moveTo(ax-12,top-5); ctx.lineTo(ax-2,top-5); ctx.lineTo(ax-7,top-9); ctx.moveTo(ax-2,top-5); ctx.lineTo(ax-7,top-1); ctx.stroke(); }
        for(var k=0;k<s.items.length;k++){ var y=top+20+k*rowH, bw=colW*0.90, bx=cxi-bw/2; num++;
          ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.strokeStyle=s.c; ctx.lineWidth=1.5; rr(bx,y,bw,rowH-8,8); ctx.fill(); ctx.stroke();
          var label=s.items[k], fs=12.5; ctx.font=fs+'px sans-serif';
          while(fs>11 && ctx.measureText(label).width>bw-8){ fs-=0.5; ctx.font=fs+'px sans-serif'; }
          ctx.fillStyle='#dfeefb'; ctx.textAlign='center'; ctx.fillText(label, cxi, y+(rowH-8)/2+4); } }
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
      ctx.fillText('1장 운동학부터 시작합니다 — 다음 ▸', cx, H*0.94); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
