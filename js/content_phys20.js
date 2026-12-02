/* 물리학 「원자와 핵」 — 원자 한가운데, 어마어마한 에너지가 잠든 곳.
   핵의 구성·결합에너지·방사성 붕괴·핵분열·핵융합. 별과 원자폭탄과 원자력의 바탕.
   골든룰: 질량수 A=Z+N, 결합에너지 곡선(실측 데이터), 반감기 N=N₀(½)^(t/T), 연쇄반응 2ⁿ, E=Δmc²로 실시간 계산.
   동작=이 파일, 텍스트=content/phys20.json. 방사성 붕괴는 phys14에서 옮김. */
(function(){
  var GRN='#5fd6a8', BLU='#7ab8ff', ORA='#ffb27a', PNK='#f4a0c0', DIM='#9b99a3', NRED='#ff7a6b';
  var PROT='#ff7a6b', NEUT='#9aa4b2';   // 양성자 붉음, 중성자 회색
  function arrow(E,x1,y1,x2,y2,col,lw){ var ctx=E.ctx; ctx.strokeStyle=col; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4),y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4),y2-9*Math.sin(a+0.4)); ctx.fill(); }
  var ELEM=['중성자','수소 H','헬륨 He','리튬 Li','베릴륨 Be','붕소 B','탄소 C','질소 N','산소 O','플루오린 F','네온 Ne'];

  var scenes=[

  // ══════════ 1. 핵의 구성 — 양성자·중성자, A = Z + N ══════════
  { id:'phys20_01',
    enter:function(E){ var self=this; this.s={Z:6,N:6};
      E.controls('<div class="ctrl"><label>양성자 Z (원소 결정)</label><input type="range" id="zz" min="1" max="10" step="1" value="6"><output id="zzo">6</output>'
        +'<label style="margin-left:14px">중성자 N</label><input type="range" id="nn" min="0" max="12" step="1" value="6"><output id="nno">6</output></div>');
      E.bind('#zz','input',function(e){ self.s.Z=+e.target.value; document.getElementById('zzo').textContent=e.target.value; E.blip(300+self.s.Z*30,0.06); });
      E.bind('#nn','input',function(e){ self.s.N=+e.target.value; document.getElementById('nno').textContent=e.target.value; E.blip(280,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx, A=s.Z+s.N;   // 질량수 A=Z+N (골든룰)
      var cx=W*0.36, cy=H*0.44, total=A, R=Math.min(W*0.14,H*0.20)*Math.sqrt(total/12);
      // 핵자 배치(나선형, 결정적)
      for(var i=0;i<total;i++){ var ang=i*2.399, rad=R*Math.sqrt((i+0.5)/total); var x=cx+rad*Math.cos(ang), y=cy+rad*Math.sin(ang);
        ctx.fillStyle = i<s.Z?PROT:NEUT; ctx.beginPath(); ctx.arc(x,y,7,0,7); ctx.fill(); }
      // 자연에서 안정한 동위원소의 중성자 수(Z=1~10): H{0,1} He{1,2} Li{3,4} Be{5} B{5,6} C{6,7} N{7,8} O{8,9,10} F{10} Ne{10,11,12}
      var STABLE=[[],[0,1],[1,2],[3,4],[5],[5,6],[6,7],[7,8],[8,9,10],[10],[10,11,12]];
      var stable=STABLE[s.Z].indexOf(s.N)>=0;
      // 수치
      ctx.fillStyle=PROT; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('● 양성자 Z = '+s.Z+' (원소를 결정)', W*0.62, H*0.30);
      ctx.fillStyle=NEUT; ctx.fillText('● 중성자 N = '+s.N, W*0.62, H*0.37);
      ctx.fillStyle='#dfeefb'; ctx.font='600 16px sans-serif'; ctx.fillText('질량수 A = Z + N = '+A, W*0.62, H*0.46);
      ctx.fillStyle=ORA; ctx.font='600 18px sans-serif'; ctx.fillText('원소: '+(ELEM[s.Z]||'?')+' -'+A, W*0.62, H*0.55);
      ctx.fillStyle=stable?GRN:'#ff8a8a'; ctx.font='13px sans-serif';
      ctx.fillText(stable?'✓ 자연에 안정하게 존재하는 동위원소':'✗ 안정한 조합이 아님 (방사성이거나 거의 존재하지 않음)', W*0.62, H*0.63);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('Z가 같고 N만 다르면 = 동위원소', W*0.62, H*0.70);
      ctx.fillText('핵을 크게 확대해 그린 그림 — 실제 전자 궤도는 핵 지름의 약 10만 배 바깥', W*0.08, H*0.80);
      E.tapHint(W/2, H*0.92, '양성자 수가 원소를 정합니다. 중성자만 바꾸면 동위원소', true);
      E.big('핵의 구성 — A = Z + N  ('+(ELEM[s.Z]||'?')+'-'+A+')', '원자 질량의 거의 전부가 핵에.'); }
  },

  // ══════════ 2. 핵력과 결합에너지 — 철에서 가장 안정 ══════════
  { id:'phys20_02',
    enter:function(E){ var self=this; this.s={A:56};
      E.controls('<div class="ctrl"><label>질량수 A</label><input type="range" id="aa" min="2" max="238" step="2" value="56"><output id="aao">56</output></div>');
      E.bind('#aa','input',function(e){ self.s.A=+e.target.value; document.getElementById('aao').textContent=e.target.value; E.blip(200+self.s.A*1.5,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 결합에너지/핵자 곡선(실측 근사 데이터, MeV/핵자) — 철(A~56)서 최대 ~8.8
      var data=[[2,1.1],[4,7.1],[6,5.3],[12,7.7],[16,8.0],[20,8.0],[40,8.6],[56,8.8],[80,8.7],[100,8.5],[140,8.3],[180,8.0],[200,7.9],[238,7.6]];
      function ba(A){ for(var i=0;i<data.length-1;i++){ if(A<=data[i+1][0]){ var t=(A-data[i][0])/(data[i+1][0]-data[i][0]); return data[i][1]+t*(data[i+1][1]-data[i][1]); } } return data[data.length-1][1]; }
      var gx0=W*0.12, gx1=W*0.92, gy0=H*0.70, gh=H*0.48;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('핵자 하나당 결합에너지 (MeV)', gx0+4,gy0-gh+2); ctx.textAlign='right'; ctx.fillText('질량수 A →', gx1, gy0+16);
      // 곡선
      ctx.strokeStyle=GRN; ctx.lineWidth=2.4; ctx.beginPath();
      for(var A2=2;A2<=238;A2+=2){ var v=ba(A2), x=gx0+(A2/238)*(gx1-gx0), y=gy0-(v/9)*gh; if(A2===2)ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      // 철 peak 표시
      var fx=gx0+(56/238)*(gx1-gx0), fy=gy0-(8.8/9)*gh; ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(fx,fy,4,0,7); ctx.fill(); ctx.fillStyle=ORA; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('철 Fe-56 (가장 안정)', fx, fy-10);
      var hx=gx0+(4/238)*(gx1-gx0), hy=gy0-(7.1/9)*gh; ctx.fillStyle=BLU; ctx.beginPath(); ctx.arc(hx,hy,4,0,7); ctx.fill(); ctx.textAlign='left'; ctx.fillText('He-4 (유난히 단단)', hx+8, hy-4);
      // 융합/분열 방향 화살표
      ctx.fillStyle='rgba(122,184,255,0.8)'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('← 핵융합(가벼운 핵 합침)', gx0+W*0.17, gy0-gh*0.3); ctx.fillText('핵분열(무거운 핵 쪼갬) →', gx1-W*0.14, gy0-gh*0.2);
      // 현재 A
      var mx=gx0+(s.A/238)*(gx1-gx0), my=gy0-(ba(s.A)/9)*gh; ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(mx,gy0); ctx.lineTo(mx,my); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(mx,my,5,0,7); ctx.fill();
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText('A='+s.A+' → 결합E/핵자 ≈ '+ba(s.A).toFixed(1)+' MeV  (핵 전체 '+(ba(s.A)*s.A).toFixed(0)+' MeV)', W/2, H*0.80);
      // 곡선에서 방출 에너지 계산: 핵 하나 → 둘로 쪼개기(A 큰 쪽) / 같은 핵 둘 → 하나로 합치기(A 작은 쪽). 방출 = (생성물 총 결합E) − (재료 총 결합E)
      var rel, how;
      if(s.A>=120){ var h2=s.A/2; rel=2*h2*ba(h2)-s.A*ba(s.A); how='A='+s.A+' 핵 하나가 A='+h2+' 둘로 쪼개지면'; }
      else if(s.A<=100){ var A2x=2*s.A; rel=A2x*ba(A2x)-2*s.A*ba(s.A); how='A='+s.A+' 핵 둘이 A='+A2x+' 하나로 합쳐지면'; }
      if(how){ ctx.fillStyle=rel>0?GRN:'#ff8a8a'; ctx.font='13px sans-serif'; ctx.fillText(how+' '+(rel>0?'≈ '+rel.toFixed(0)+' MeV 방출':'에너지가 오히려 듭니다 ('+rel.toFixed(0)+' MeV)'), W/2, H*0.87); }
      else { ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText('철 근처(A 100~120) — 융합도 분열도 거의 이득이 없는 가장 안정한 영역', W/2, H*0.87); }
      E.tapHint(W/2, H*0.93, '철보다 가벼우면 융합, 무거우면 분열이 에너지를 냅니다', true);
      E.big('핵 결합에너지 — 철(Fe-56)에서 최대', '두 방향 모두 철로 가면 에너지가 나옵니다.'); }
  },

  // ══════════ 3. 방사성 붕괴 — 반감기 ══════════
  { id:'phys20_03',
    enter:function(E){ var self=this; this.s={half:3,t:0,nIdx:1};
      E.controls('<div class="ctrl"><label>반감기 T½ (초)</label><input type="range" id="hh" min="1" max="6" step="0.5" value="3"><output id="hho">3.0</output>'
        +'<label style="margin-left:14px">핵 개수 N₀</label><input type="range" id="n0" min="0" max="2" step="1" value="1"><output id="n0o">64</output></div>');
      E.bind('#hh','input',function(e){ self.s.half=+e.target.value; self.s.t=0; document.getElementById('hho').textContent=(+e.target.value).toFixed(1); E.blip(360,0.07); });
      E.bind('#n0','input',function(e){ self.s.nIdx=+e.target.value; self.s.t=0; document.getElementById('n0o').textContent=[16,64,256][self.s.nIdx]; E.blip(300,0.07); });
      E.setOn([]); },
    tap:function(E){ this.s.t=0; E.blip(360,0.12); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen){ s.t+=1/60; if(s.t>s.half*5) s.t=0; }
      var N0=[16,64,256][s.nIdx], T=s.half;
      // 각 핵의 붕괴 시각: 핵마다 정해진 수 u(0~1)에서 t = −T·log₂(u) — 한 개 한 개는 들쭉날쭉(무작위처럼), 많이 모으면 반감기 법칙에 수렴
      function hash(i){ var x=Math.sin(i*12.9898+N0*78.233)*43758.5453; return x-Math.floor(x); }
      var tdec=[]; for(var i=0;i<N0;i++){ tdec.push(-T*Math.log(Math.max(1e-6,hash(i+1)))/Math.LN2); }
      var alive=0; for(var j=0;j<N0;j++) if(tdec[j]>s.t) alive++;
      var theory=N0*Math.pow(0.5, s.t/T);
      var cols2=Math.ceil(Math.sqrt(N0)), cell=Math.min(22,170/cols2), rad=Math.max(2,cell*0.32);
      var ox=W*0.10, oy=H*0.22;
      for(var k=0;k<N0;k++){ var r=Math.floor(k/cols2), c=k%cols2, x=ox+c*cell, y=oy+r*cell;
        ctx.fillStyle=tdec[k]>s.t?GRN:'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(x,y,rad,0,7); ctx.fill(); }
      ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('남은 핵 N = '+alive+' / '+N0+'   (이론 N₀·(½)^(t/T½) = '+theory.toFixed(1)+')', ox, oy-14);
      var gx0=W*0.50, gx1=W*0.93, gy0=H*0.78, gh=H*0.5;
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('남은 비율',gx0+3,gy0-gh+4); ctx.fillText('t',gx1-8,gy0+14);
      // 이론 곡선(부드러움)
      ctx.strokeStyle='rgba(95,214,168,0.45)'; ctx.lineWidth=2; ctx.beginPath();
      for(var q=0;q<=60;q++){ var tt=q/60*T*5, f2=Math.pow(0.5,tt/T), x2=gx0+(tt/(T*5))*(gx1-gx0), y2=gy0-f2*gh; if(q===0)ctx.moveTo(x2,y2); else ctx.lineTo(x2,y2); } ctx.stroke();
      // 실제 센 값(계단)
      ctx.strokeStyle=ORA; ctx.lineWidth=1.6; ctx.beginPath();
      for(var q2=0;q2<=120;q2++){ var tq=q2/120*Math.min(s.t,T*5), cnt=0; for(var m=0;m<N0;m++) if(tdec[m]>tq) cnt++; var xq=gx0+(tq/(T*5))*(gx1-gx0), yq=gy0-(cnt/N0)*gh; if(q2===0)ctx.moveTo(xq,yq); else ctx.lineTo(xq,yq); } ctx.stroke();
      for(var hcnt=1;hcnt<=4;hcnt++){ var th=hcnt*T; if(th>T*5)break; var x=gx0+(th/(T*5))*(gx1-gx0), y=gy0-Math.pow(0.5,hcnt)*gh; ctx.strokeStyle='rgba(255,178,122,0.4)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(x,gy0); ctx.lineTo(x,y); ctx.lineTo(gx0,y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='rgba(255,178,122,0.7)'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(hcnt+'T½', x, gy0+12); }
      var mx=gx0+(Math.min(s.t,T*5)/(T*5))*(gx1-gx0), my=gy0-(alive/N0)*gh; ctx.fillStyle=ORA; ctx.beginPath(); ctx.arc(mx,my,5,0,7); ctx.fill();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('주황 = 실제로 센 값, 연한 초록 = 이론 곡선', gx0, gy0+30);
      E.tapHint(W/2, H*0.92, '화면 탭=초기화 · 핵 개수를 늘리면 실제 값이 이론 곡선에 달라붙습니다', true);
      E.big('방사성 붕괴 N = N₀·(½)^(t/T½) — 남은 핵 '+alive+'/'+N0, '집단은 시계처럼 정확히 반으로 줄어듭니다.'); }
  },

  // ══════════ 4. 핵분열 — 쪼개지며 터지는 연쇄반응 ══════════
  { id:'phys20_04', hudOff:true,
    enter:function(E){ var self=this; this.s={gen:3,k:2};
      E.controls('<div class="ctrl"><label>연쇄반응 세대 수</label><input type="range" id="gg" min="0" max="6" step="1" value="3"><output id="ggo">3</output>'
        +'<label style="margin-left:14px">다음 세대로 이어지는 중성자 수 k</label><input type="range" id="kk" min="0.5" max="2.5" step="0.1" value="2"><output id="kko">2.0</output></div>');
      E.bind('#gg','input',function(e){ self.s.gen=+e.target.value; document.getElementById('ggo').textContent=e.target.value; E.blip(300+self.s.gen*60,0.06); });
      E.bind('#kk','input',function(e){ self.s.k=+e.target.value; document.getElementById('kko').textContent=(+e.target.value).toFixed(1); E.blip(320,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      // 세대 g 의 분열 수 = k^g (k = 분열 하나가 다음 분열을 일으키는 평균 중성자 수). 모든 분열을 더한 총 분열 수 × 핵 하나당 ≈200 MeV (골든룰)
      var gens=s.gen, k=s.k, cnts=[], total=0;
      for(var g0=0;g0<=gens;g0++){ var c=Math.pow(k,g0); cnts.push(c); total+=c; }
      var energyMeV=total*200, energyJ=energyMeV*1.602e-13;   // 1 MeV = 1.602×10⁻¹³ J
      var x0=W*0.12, dx=(W*0.62)/Math.max(1,gens+0.5), cy=H*0.42, MAXD=16;
      function nShow(c){ return Math.min(MAXD,Math.round(c)); }
      function yAt(g,i){ var n=nShow(cnts[g]); var sp=Math.min(H*0.5/Math.max(n,1),40); return cy+(i-(n-1)/2)*sp; }
      for(var g=0;g<=gens;g++){ var n=nShow(cnts[g]), gx=x0+g*dx;
        for(var i=0;i<n;i++){ var gy=yAt(g,i);
          ctx.fillStyle=NRED; ctx.beginPath(); ctx.arc(gx,gy,Math.max(4,9-g),0,7); ctx.fill();
          if(g<gens){ var nn=nShow(cnts[g+1]); ctx.strokeStyle='rgba(143,227,181,0.4)'; ctx.lineWidth=1;
            for(var c2=0;c2<nn;c2++){ if(Math.min(n-1,Math.floor(c2*n/nn))!==i) continue; ctx.beginPath(); ctx.moveTo(gx+6,gy); ctx.lineTo(gx+dx-6,yAt(g+1,c2)); ctx.stroke(); } } }
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='center'; ctx.fillText((cnts[g]>=1000?cnts[g].toExponential(1):cnts[g].toFixed(cnts[g]<10?1:0))+'개', gx, H*0.73); }
      var verdict=k<0.95?'k<1 : 분열이 점점 줄어 연쇄가 꺼집니다 (제어봉이 중성자를 흡수한 상태)':k<=1.05?'k≈1 : 분열 수가 일정 — 원자력 발전의 정상 운전':'k>1 : 분열이 기하급수로 늘어납니다 (통제하지 않으면 폭발)';
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('U-235 + 중성자 → 쪼개짐 + 중성자 2~3개 → 그중 평균 k개가 다음 핵을 쪼갬', W*0.40, H*0.79);
      ctx.fillStyle=k<=1.05?GRN:ORA; ctx.fillText(verdict, W*0.40, H*0.84);
      ctx.fillStyle=ORA; ctx.font='600 15px sans-serif'; ctx.fillText('총 분열 '+(total<1000?total.toFixed(1):total.toExponential(2))+'개 × 200 MeV = '+(energyMeV<1e5?energyMeV.toFixed(0):energyMeV.toExponential(2))+' MeV  (= '+energyJ.toExponential(2)+' J)', W/2, H*0.91);
      E.tapHint(W/2, H*0.955, 'k를 1 위·아래로 움직여 폭발과 제어의 차이를 보세요', true);
      E.big('핵분열 — 무거운 핵이 쪼개지며 연쇄반응', '하나가 둘을, 둘이 넷을 터뜨립니다.'); }
  },

  // ══════════ 5. 핵융합 — 별이 빛나는 이유 ══════════
  { id:'phys20_05', hudOff:true,
    enter:function(E){ var self=this; this.s={T:15,t:0};
      E.controls('<div class="ctrl"><label>온도 T (백만 K)</label><input type="range" id="tt" min="1" max="30" step="1" value="15"><output id="tto">15</output></div>');
      E.bind('#tt','input',function(e){ self.s.T=+e.target.value; document.getElementById('tto').textContent=e.target.value; E.blip(200+self.s.T*12,0.06); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx; if(!E.frozen)s.t+=1/60;
      // 양성자 둘의 쿨롱 위치에너지 U(r) = e²/(4πε₀r) = 1440 keV·fm / r.  열에너지 kT = 0.08617 keV × T(백만 K)
      var KE2=1440, RN=1.4, kT=0.08617*s.T, Ubar=KE2/RN, rt=KE2/kT;
      var EG=493.2, tau=3*Math.pow(EG/(4*kT),1/3), prob=Math.exp(-tau);   // 가모프: 터널링×열분포 최대값에서 e^(−τ), E_G=2·m_r c²·(πα)² ≈ 493 keV
      var gx0=W*0.12, gx1=W*0.90, gy0=H*0.66, gh=H*0.44;
      var XMIN=1, XMAX=30000, YMIN=0.05, YMAX=3000;
      function X(r){ return gx0+Math.log(r/XMIN)/Math.log(XMAX/XMIN)*(gx1-gx0); }
      function Y(u){ return gy0-Math.log(u/YMIN)/Math.log(YMAX/YMIN)*gh; }
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx0,gy0); ctx.lineTo(gx1,gy0); ctx.moveTo(gx0,gy0); ctx.lineTo(gx0,gy0-gh); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='center';
      [1,10,100,1000,10000].forEach(function(r){ ctx.fillText(r+'', X(r), gy0+14); });
      ctx.textAlign='right'; [0.1,1,10,100,1000].forEach(function(u){ ctx.fillText(u+'', gx0-4, Y(u)+4); });
      ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('두 양성자 사이 거리 r (fm) →', gx1, gy0+30); ctx.textAlign='left'; ctx.fillText('에너지 (keV)', gx0+4, gy0-gh-6);
      // 반발 에너지 곡선
      ctx.strokeStyle=BLU; ctx.lineWidth=2.4; ctx.beginPath(); var first=true;
      for(var r=1;r<=XMAX;r*=1.05){ var u=KE2/r; if(u>YMAX||u<YMIN) continue; if(first){ctx.moveTo(X(r),Y(u));first=false;} else ctx.lineTo(X(r),Y(u)); } ctx.stroke();
      // 터널링 구간(고전적으로 못 들어가는 곳): r_t 에서 핵력 거리까지
      ctx.fillStyle='rgba(255,122,122,0.18)'; ctx.beginPath(); ctx.moveTo(X(RN),Y(kT)); ctx.lineTo(X(rt),Y(kT));
      for(var rr=rt;rr>=RN;rr/=1.03){ ctx.lineTo(X(rr),Y(KE2/rr)); } ctx.lineTo(X(RN),Y(Ubar)); ctx.closePath(); ctx.fill();
      // 열에너지 kT 선
      ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(X(XMAX),Y(kT)); ctx.lineTo(X(rt),Y(kT)); ctx.stroke();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(X(rt),Y(kT),5,0,7); ctx.fill();
      ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('양성자 둘의 열에너지 kT = '+kT.toFixed(2)+' keV', X(30)+4, Y(kT)+16);
      // 핵력이 닿는 거리
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(X(RN),gy0); ctx.lineTo(X(RN),gy0-gh); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ORA; ctx.textAlign='left'; ctx.fillText('핵력이 닿는 거리 1.4 fm', X(RN)+6, gy0-gh+14);
      ctx.fillStyle='#ff8a8a'; ctx.fillText('장벽 높이 '+Ubar.toFixed(0)+' keV', X(RN)+6, Y(Ubar)+16);
      ctx.fillStyle='#dfeefb'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('고전적으로는 r = '+(rt>=1000?(rt/1000).toFixed(1)+' pm':rt.toFixed(0)+' fm')+' 에서 되튕김 — 장벽의 1/'+(Ubar/kT).toFixed(0)+' 밖에 안 되는 에너지', W/2, H*0.80);
      ctx.fillStyle=prob>1e-8?GRN:'#ff8a8a'; ctx.font='13px sans-serif';
      ctx.fillText('양자 터널링으로 장벽을 뚫을 지표 e^(−τ) = '+prob.toExponential(1)+'  (τ = 3·(493 keV/4kT)^(1/3) = '+tau.toFixed(1)+')', W/2, H*0.86);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('p + p → 중수소 + e⁺ + ν 로 시작해 양성자 4개 → 헬륨-4 1개 (E=Δmc² 로 빛)', W/2, H*0.92);
      E.tapHint(W/2, H*0.965, '온도를 올리면 되튕김 지점이 안쪽으로 파고들고 터널링 지표가 급격히 커집니다', true);
      E.big('핵융합 — 별이 빛나는 이유 (E=Δmc²)', '가벼운 핵이 합쳐 빛을 냅니다.'); }
  }

  ];
  if(window.Engine&&Engine.addScenes) Engine.addScenes(scenes);
})();
