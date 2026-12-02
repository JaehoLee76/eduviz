/* 물리학 「양자물리」 — 빛은 입자이기도, 입자는 파동이기도.
   파동광학(빛=파동)을 뒤집는다: 광전효과·흑체복사·물질파·불확정성·보어 원자.
   골든룰: 모든 에너지·파장·세기·불확정성 곱은 E=hf·플랑크식·λ=h/p·ΔxΔp≥ℏ/2·E_n=−13.6/n²에서 실시간 계산.
   동작=이 파일, 텍스트=content/phys19.json. 광전효과·보어는 phys14에서 옮겨 확장. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', NRED='#ff7a6b';
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }

  var scenes=[

  // ══════════ 1. 광전효과 — 빛은 알갱이(광자) E = hf ══════════
  { id:'phys19_01',
    enter:function(E){ var self=this; this.s={f:7,b:3,t:0};
      E.controls('<div class="ctrl"><label>빛 진동수 f (10¹⁴ Hz)</label><input type="range" id="ff" min="3" max="12" step="0.5" value="7"><output id="ffo">7.0</output>'
        +'<label style="margin-left:14px">밝기 (광자 개수)</label><input type="range" id="bb" min="1" max="5" step="1" value="3"><output id="bbo">3</output></div>');
      E.bind('#ff','input',function(e){ self.s.f=+e.target.value; document.getElementById('ffo').textContent=(+e.target.value).toFixed(1); E.blip(200+self.s.f*40,0.07); });
      E.bind('#bb','input',function(e){ self.s.b=+e.target.value; document.getElementById('bbo').textContent=e.target.value; E.blip(300,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      // 광자 에너지 E=hf (h=4.136×10⁻¹⁵ eV·s). 금속은 나트륨(일함수 W=2.3 eV)으로 고정
      var Wf=2.3, h_eV=4.1357e-15, Eph=h_eV*s.f*1e14, KE=Eph-Wf, emit=KE>0, lamNm=3e8/(s.f*1e14)*1e9;
      var plateX=W*0.46, cy=H*0.44;
      ctx.fillStyle='rgba(180,180,200,0.25)'; ctx.fillRect(plateX,H*0.18,30,H*0.5);
      ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; ctx.strokeRect(plateX,H*0.18,30,H*0.5);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('나트륨 금속 (W = 2.3 eV)', plateX+15, H*0.74);
      var col=lamNm>700?'#a83a2a':lamNm>620?'#e2503a':lamNm>570?'#ff9933':lamNm>495?'#33dd55':lamNm>450?'#5cd0ff':lamNm>400?'#6b6bff':'#b9a0ff';
      var ph=(s.t*2)%1; for(var i=0;i<s.b;i++){ var px=W*0.08+((ph+i*0.2)%1)*(plateX-W*0.08), py=cy-50+i*24;
        ctx.strokeStyle=col; ctx.lineWidth=2;
        ctx.beginPath(); for(var w=0;w<20;w++){ var wx=px+w, wy=py+Math.sin(w*0.8+s.t*10)*4; if(w===0)ctx.moveTo(wx,wy); else ctx.lineTo(wx,wy); } ctx.stroke(); }
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('광자 hf = '+Eph.toFixed(2)+' eV (파장 '+lamNm.toFixed(0)+' nm'+(lamNm<400?', 자외선':lamNm>700?', 적외선':'')+')', W*0.07, cy-70);
      if(emit){ var ep=(s.t*1.5)%1; for(var k=0;k<s.b;k++){ var ex=plateX+30+((ep+k*0.2)%1)*(W*0.4), ey=cy-30+k*20-((ep+k*0.2))*30;
        ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(ex,ey,5,0,7); ctx.fill(); ctx.fillStyle='#10141a'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.fillText('e', ex, ey+3); }
        ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('전자 방출! 광자 '+s.b+'개 → 전자 '+s.b+'개, 운동에너지 KE = hf − W = '+KE.toFixed(2)+' eV', W*0.52, H*0.24);
      } else { ctx.fillStyle='#ff7a7a'; ctx.font='14px sans-serif'; ctx.textAlign='center'; ctx.fillText('✗ 전자 방출 없음 (hf < W) — 광자가 '+s.b+'개여도 마찬가지', W*0.66, H*0.30); }
      var bx=W*0.10, baseY=H*0.92; ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('광자 에너지 hf = '+Eph.toFixed(2)+' eV  vs  일함수 W = '+Wf.toFixed(1)+' eV'+(emit?' → KE = '+KE.toFixed(2)+' eV':' → 부족')+'   (문턱 진동수 W/h = '+(Wf/h_eV/1e14).toFixed(2)+'×10¹⁴ Hz)', bx, baseY);
      E.tapHint(W/2, H*0.84, '진동수가 문턱을 넘어야 전자 방출 — 밝기는 전자 수만 바꿉니다', true);
      E.big('광전효과 — 빛은 알갱이(광자), E = hf', '빛이 알갱이로 전자를 때립니다.'); }
  },

  // ══════════ 2. 흑체복사 — 양자의 탄생 (자외선 파탄) ══════════
  { id:'phys19_02',
    enter:function(E){ var self=this; this.s={T:5000};
      E.controls('<div class="ctrl"><label>온도 T (K)</label><input type="range" id="tt" min="3000" max="8000" step="500" value="5000"><output id="tto">5000</output></div>');
      E.bind('#tt','input',function(e){ self.s.T=+e.target.value; document.getElementById('tto').textContent=e.target.value; E.blip(200+self.s.T*0.03,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var gx0=W*0.12, gx1=W*0.92, gy0=H*0.74, gh=H*0.50, T=s.T, C2=14388;   // C2 = hc/k (μm·K)
      var LMIN=0.1, LMAX=30;   // 파장 축(μm, 로그 눈금)
      function X(l){ return gx0+Math.log(l/LMIN)/Math.log(LMAX/LMIN)*(gx1-gx0); }
      // 가시광(0.4~0.7 μm) 띠
      var vg=ctx.createLinearGradient(X(0.4),0,X(0.7),0); vg.addColorStop(0,'rgba(139,92,246,0.35)'); vg.addColorStop(0.35,'rgba(51,221,85,0.3)'); vg.addColorStop(0.7,'rgba(255,226,58,0.3)'); vg.addColorStop(1,'rgba(255,68,68,0.35)');
      ctx.fillStyle=vg; ctx.fillRect(X(0.4),gy0-gh,X(0.7)-X(0.4),gh);
      // 축
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
      [0.1,0.3,1,3,10,30].forEach(function(tk){ ctx.fillText(tk+'', X(tk), gy0+14); });
      ctx.textAlign='left'; ctx.fillText('세기 (이 온도의 피크=1)', gx0+4,gy0-gh-6); ctx.textAlign='right'; ctx.fillText('파장 λ (μm) →', gx1, gy0+30);
      // 플랑크 곡선: B ∝ λ⁻⁵/(exp(x)−1), x=C2/(λT).  고전(레일리-진스): B ∝ λ⁻⁵/x — 같은 상수, 긴 파장에서 x≪1 이면 두 식이 겹침
      function planck(l){ var x=C2/(l*T); return Math.pow(l,-5)/(Math.exp(x)-1); }
      function rj(l){ var x=C2/(l*T); return Math.pow(l,-5)/x; }
      var mx=0, peakLam=0; for(var l=0.05;l<=LMAX;l*=1.004){ var v=planck(l); if(v>mx){mx=v; peakLam=l;} }
      var first=true;
      ctx.strokeStyle='rgba(255,90,90,0.75)'; ctx.lineWidth=1.8; ctx.setLineDash([5,4]); ctx.beginPath();
      for(var l2=LMIN;l2<=LMAX;l2*=1.01){ var y=gy0-Math.min(gh*1.0,rj(l2)/mx*gh*0.9); if(first){ctx.moveTo(X(l2),y);first=false;} else ctx.lineTo(X(l2),y); } ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='rgba(255,90,90,0.9)'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('고전 예측: 짧은 파장에서 한없이 커짐 (자외선 파탄)', gx0+W*0.03, gy0-gh+12);
      first=true; ctx.strokeStyle=ORA; ctx.lineWidth=2.6; ctx.beginPath();
      for(var l3=LMIN;l3<=LMAX;l3*=1.01){ var y3=gy0-Math.min(gh,planck(l3)/mx*gh*0.9); if(first){ctx.moveTo(X(l3),y3);first=false;} else ctx.lineTo(X(l3),y3); } ctx.stroke();
      ctx.fillStyle=ORA; ctx.fillText('플랑크: 에너지를 hf 덩어리로 주고받음 → 관측과 일치', gx0+W*0.03, gy0-gh+30);
      // 피크(빈 변위)
      var pkx=X(peakLam); ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(pkx,gy0); ctx.lineTo(pkx,gy0-gh*0.92); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#dfeefb'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('T = '+T+' K → 피크 λmax = '+peakLam.toFixed(2)+' μm  (λmax·T = '+(peakLam*T).toFixed(0)+' μm·K, 뜨거울수록 파랑 쪽)', W/2, H*0.90);
      E.tapHint(W/2, H*0.945, '온도를 올리면 피크가 짧은 파장(파랑) 쪽으로 이동합니다(빈 변위)', true);
      E.big('흑체복사 — 플랑크의 양자 가설 E = hf', '에너지가 알갱이로 끊어져 있었습니다.'); }
  },

  // ══════════ 3. 물질파 — 입자도 파동이다 (드브로이 λ=h/p) ══════════
  { id:'phys19_03',
    enter:function(E){ var self=this; this.s={v:2,t:0};
      E.controls('<div class="ctrl"><label>전자 속력 v (10⁶ m/s)</label><input type="range" id="pp" min="0.5" max="10" step="0.5" value="2"><output id="ppo">2.0</output></div>');
      E.bind('#pp','input',function(e){ self.s.v=+e.target.value; document.getElementById('ppo').textContent=(+e.target.value).toFixed(1); E.blip(200+self.s.v*40,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      // 드브로이 파장 λ = h/p, p = m·v.  h=6.626×10⁻³⁴ J·s, 전자 질량 9.109×10⁻³¹ kg
      var h=6.626e-34, me=9.109e-31, p=me*s.v*1e6, lamM=h/p, lamNm=lamM*1e9;
      var lam=lamNm*70;   // 그림 눈금: 1 nm = 70 픽셀
      var cy=H*0.42, x0=W*0.12, x1=W*0.90;
      var ex=x0+((s.t*0.05*s.v)%1)*(x1-x0);
      ctx.strokeStyle='rgba(122,184,255,0.7)'; ctx.lineWidth=2; ctx.beginPath();
      for(var x=x0;x<=x1;x+=3){ var ph=(x-ex)/lam*2*Math.PI - s.t*4, env=Math.exp(-Math.pow((x-ex)/(W*0.12),2)); var y=cy-Math.sin(ph)*40*env; if(x===x0)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(ex,cy,7,0,7); ctx.fill(); ctx.fillStyle='#10141a'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.fillText('e',ex,cy+3);
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(ex,cy+50); ctx.lineTo(ex+lam,cy+50); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.font='12px sans-serif'; ctx.fillText('λ', ex+lam/2, cy+66);
      ctx.fillStyle='#dfeefb'; ctx.font='600 15px sans-serif'; ctx.textAlign='center';
      ctx.fillText('전자: p = mv = '+(p*1e24).toFixed(2)+'×10⁻²⁴ kg·m/s → λ = h/p = '+lamNm.toFixed(3)+' nm', W/2, H*0.70);
      // 야구공(0.145 kg, 40 m/s) 비교 — 같은 식
      var pb=0.145*40, lamB=h/pb, ratio=lamB/1e-10;
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('전자도 이중슬릿에서 간섭무늬를 만든다 — 입자가 곧 파동', W/2, H*0.78);
      ctx.fillText('야구공(0.145 kg, 40 m/s): p = '+pb.toFixed(2)+' kg·m/s → λ = '+lamB.toExponential(1)+' m — 원자 크기(10⁻¹⁰ m)의 '+ratio.toExponential(0)+'배, 파동성이 보일 수 없음', W/2, H*0.85);
      E.tapHint(W/2, H*0.93, '속력(운동량)을 키우면 물질파 파장이 짧아집니다 (λ=h/p)', true);
      E.big('물질파 — 입자도 파동이다 (λ = h/p)', '전자도 물결처럼 퍼집니다.'); }
  },

  // ══════════ 4. 불확정성 원리 — Δx·Δp ≥ ℏ/2 ══════════
  { id:'phys19_04',
    enter:function(E){ var self=this; this.s={dx:0.2,q:1};
      E.controls('<div class="ctrl"><label>위치의 퍼짐 Δx (nm) — 작을수록 정밀</label><input type="range" id="xx" min="0.1" max="0.5" step="0.02" value="0.2"><output id="xxo">0.20</output>'
        +'<label style="margin-left:14px">묶음의 흐트러짐 q</label><input type="range" id="qq" min="1" max="3" step="0.1" value="1"><output id="qqo">1.0</output></div>');
      E.bind('#xx','input',function(e){ self.s.dx=+e.target.value; document.getElementById('xxo').textContent=(+e.target.value).toFixed(2); E.blip(300,0.06); });
      E.bind('#qq','input',function(e){ self.s.q=+e.target.value; document.getElementById('qqo').textContent=(+e.target.value).toFixed(1); E.blip(340,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // ℏ = h/2π = 1.0546×10⁻³⁴ J·s.  q=1 은 곱이 정확히 ℏ/2 인 가장 곱게 모은 묶음(가우스), q>1 은 그보다 흐트러진 묶음 → Δp = q·ℏ/(2Δx)
      var hbar=1.0546e-34, dx=s.dx*1e-9, dp=s.q*hbar/(2*dx), prod=dx*dp;
      var dpU=dp*1e24;   // 10⁻²⁴ kg·m/s 단위
      var lx=W*0.27, cy=H*0.42;
      function bell(cx,sigPx,col,label){ ctx.strokeStyle=col; ctx.lineWidth=2.4; ctx.beginPath(); var half=W*0.20;
        for(var x=-half;x<=half;x+=2){ var y=cy+60-Math.exp(-x*x/(2*sigPx*sigPx))*110; if(x===-half)ctx.moveTo(cx+x,y); else ctx.lineTo(cx+x,y); } ctx.stroke();
        ctx.fillStyle=col; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(label, cx, cy+80); }
      bell(lx, s.dx*100, BLU, '위치 분포 Δx = '+s.dx.toFixed(2)+' nm');
      bell(W*0.72, dpU*60, ORA, '운동량 분포 Δp = '+dpU.toFixed(2)+'×10⁻²⁴ kg·m/s');
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('위치를 좁히면 → 운동량이 퍼진다 (반대도)', W/2, H*0.20);
      ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif'; ctx.fillText('Δx · Δp = '+(prod/(hbar/2)).toFixed(2)+' × ℏ/2  ≥ ℏ/2', W/2, H*0.82);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('q=1 이면 정확히 같고(가장 곱게 모은 묶음), q를 키우면 곱이 ℏ/2 보다 커집니다 — 더 작아질 수는 없습니다', W/2, H*0.89);
      E.tapHint(W/2, H*0.94, 'Δx를 좁히면 운동량 분포가 넓어집니다 (곱은 ℏ/2 이상)', true);
      E.big('불확정성 원리 — Δx·Δp ≥ ℏ/2', '위치와 운동량을 동시에 못 박습니다.'); }
  },

  // ══════════ 5. 보어 원자 — 양자화된 에너지 준위 ══════════
  { id:'phys19_05',
    enter:function(E){ var self=this; this.s={ni:3,nf:2,t:0,phase:0};
      E.controls('<div class="ctrl"><label>전이: 높은 준위 n</label><input type="range" id="ni" min="2" max="5" step="1" value="3"><output id="nio">3</output>'
        +'<label style="margin-left:14px">낮은 준위 n</label><input type="range" id="nf" min="1" max="4" step="1" value="2"><output id="nfo">2</output></div>');
      function sync(){ document.getElementById('nio').textContent=self.s.ni; document.getElementById('nfo').textContent=self.s.nf; document.getElementById('ni').value=self.s.ni; document.getElementById('nf').value=self.s.nf; }
      E.bind('#ni','input',function(e){ self.s.ni=+e.target.value; if(self.s.nf>=self.s.ni) self.s.nf=self.s.ni-1; sync(); self.s.phase=0; E.blip(360,0.07); });
      E.bind('#nf','input',function(e){ self.s.nf=+e.target.value; if(self.s.ni<=self.s.nf) self.s.ni=self.s.nf+1; sync(); self.s.phase=0; E.blip(340,0.07); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen){ s.t+=1/60; s.phase=(s.phase+1/60*0.4)%1; }
      var ni=s.ni, nf=s.nf;
      var cx=W*0.32, cy=H*0.46, sc=Math.min(W*0.04,H*0.06);
      ctx.fillStyle=NRED; ctx.beginPath(); ctx.arc(cx,cy,8,0,7); ctx.fill();
      for(var n=1;n<=5;n++){ ctx.strokeStyle=(n===ni||n===nf)?'rgba(255,178,122,0.7)':'rgba(255,255,255,0.15)'; ctx.lineWidth=(n===ni||n===nf)?2:1; ctx.beginPath(); ctx.arc(cx,cy,n*n*sc*0.6,0,7); ctx.stroke(); }
      var rn=(ni-(ni-nf)*s.phase), rr=rn*rn*sc*0.6, a=s.t*2;
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(cx+rr*Math.cos(a),cy+rr*Math.sin(a),5,0,7); ctx.fill();
      // 광자: ΔE = E_i − E_f, 파장 λ = hc/ΔE = 1239.8 nm·eV / ΔE — 색은 이 파장으로 정한다
      var E_i=-13.6/(ni*ni), E_f=-13.6/(nf*nf), dE=Math.abs(E_i-E_f), lamNm=1239.84/dE;
      var kind=lamNm<400?'자외선':lamNm>700?'적외선':'가시광';
      var col=lamNm<400?'#b9a0ff':lamNm<450?'#8b5cf6':lamNm<495?'#4488ff':lamNm<570?'#33dd55':lamNm<590?'#ffe23a':lamNm<620?'#ff9933':lamNm<=700?'#ff4444':'#a83a2a';
      if(s.phase>0.5){ for(var k=0;k<4;k++){ var px=cx+60+((s.phase-0.5)*2*W*0.3+k*12), py=cy-60; ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); for(var w2=0;w2<14;w2++){ var wx=px+w2, wy=py+Math.sin(w2*0.9+s.t*10)*4; if(w2===0)ctx.moveTo(wx,wy); else ctx.lineTo(wx,wy); } ctx.stroke(); } }
      var gx=W*0.66, gy0=H*0.74, gh=H*0.5;
      var lblY=1e9; for(var n2=1;n2<=5;n2++){ var En=-13.6/(n2*n2), y=gy0-(1+En/13.6)*gh; ctx.strokeStyle=(n2===ni||n2===nf)?ORA:'rgba(255,255,255,0.25)'; ctx.lineWidth=(n2===ni||n2===nf)?2:1; ctx.beginPath(); ctx.moveTo(gx,y); ctx.lineTo(gx+W*0.2,y); ctx.stroke();
        lblY=Math.min(y+3,lblY-14);   // 위쪽 준위는 간격이 좁아 이름표를 위로 비켜 세운다
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('n='+n2+' ('+En.toFixed(1)+'eV)', gx+W*0.21, lblY); }
      var yi=gy0-(1+E_i/13.6)*gh, yf=gy0-(1+E_f/13.6)*gh; arrow(E,gx+W*0.1,yi,gx+W*0.1,yf,col,2);
      ctx.fillStyle=col; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('방출 광자: ΔE = '+dE.toFixed(2)+' eV → λ = hc/ΔE = '+lamNm.toFixed(0)+' nm ('+kind+')', W/2, H*0.90);
      E.tapHint(W/2, H*0.965, '전이 준위를 바꿔 방출 광자의 에너지와 색(파장)을 보세요', true);
      E.big('보어 원자: n='+ni+'→'+nf+' 전이로 광자 방출 (E=hf='+dE.toFixed(1)+' eV)', '전자가 정해진 칸 사이를 건너뜁니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
