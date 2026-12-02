/* 산업위생기술사 제16장 — KOSHA 지침과 최신 법령(2026 개정) (동작만. 텍스트=content/hyg16.json)
   범위: KOSHA CODE/GUIDE 체계, 밀폐공간(H-80), 사무실 공기관리 지침, 보건관리 지침 묶음(H-22/H-67/H-9/W-12/W-17),
         측정·분석 지침(W-23/H-56/A-57), 2026 개정법령(안전보건 현황공시·위험성평가 제재).
   골든룰: 표시 수치는 전부 draw에서 실계산(슬라이더값 또는 명시된 예시 상수로부터 매 프레임 재계산). */
(function(){
  var AMB='#f2bd55', ORA='#ffb27a', GRN='#8fe3b5', BLU='#7ab8ff', PNK='#f4a0c0', RED='#f0888a', DIM='#9b99a3', TXT='#dfeefb';
  function FS(H,frac,mn,mx){ return Math.max(mn,Math.min(mx,Math.round(H*frac))); }
  function T(ctx,s,x,y,col,fs,al,w){ ctx.fillStyle=col; ctx.font=(w?w+' ':'')+fs+'px sans-serif'; ctx.textAlign=al||'left'; ctx.textBaseline='alphabetic'; ctx.fillText(s,x,y); }
  function RR(ctx,x,y,w,h,r){ if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}else{ctx.beginPath();ctx.rect(x,y,w,h);} }

  // 16.3 사무실 공기관리 지침 — 관리기준(고용노동부 고시 표준값, 원문 표 평문화로 뭉개져 표준값 사용)
  var POLL=[
    {name:'미세먼지 PM10', std:100, unit:'µg/m³', dec:0},
    {name:'초미세먼지 PM2.5', std:50, unit:'µg/m³', dec:0},
    {name:'이산화탄소 CO₂', std:1000, unit:'ppm', dec:0},
    {name:'일산화탄소 CO', std:10, unit:'ppm', dec:1},
    {name:'이산화질소 NO₂', std:0.05, unit:'ppm', dec:2},
    {name:'폼알데하이드 HCHO', std:100, unit:'µg/m³', dec:0},
    {name:'총부유세균', std:800, unit:'CFU/m³', dec:0},
    {name:'라돈', std:148, unit:'Bq/m³', dec:0}
  ];

  // 16.6 2026 개정법령 — 공시와 위험성평가 제재(금액·일정은 화면에 쓰지 않는다)
  var VIOL=[
    {name:'공시 의무 — 미이행·거짓 공시', sys:'안전보건 현황 공시', duty:'안전보건 수준을 대외에 공개하고 거짓 없이 공시', why:'투명성'},
    {name:'위험성평가 — 미실시', sys:'위험성평가 제재', duty:'위험성평가를 실제로 실시', why:'실질적 이행'},
    {name:'위험성평가 — 근로자 미참여·결과 미공유', sys:'위험성평가 제재', duty:'근로자(대표)가 참여하고 결과를 공유', why:'근로자 참여'},
    {name:'위험성평가 — 기록·보존 미이행', sys:'위험성평가 제재', duty:'평가 기록을 남기고 보존', why:'이행의 증빙'}
  ];

  var scenes=[

  /* ── 16.1 KOSHA CODE/GUIDE 체계 지도 ─────────────────── */
  { id:'hyg16_01',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){
      var stages=[
        {c:GRN, t:'GUIDE · H (보건)', items:['H-80 밀폐공간 보건작업','H-22 교대작업자 보건관리','H-67 직무스트레스요인 측정','H-9 근골격계 유해요인조사','H-56 순음청력검사']},
        {c:PNK, t:'GUIDE · W (작업환경)', items:['W-12 고열작업환경관리','W-17 한랭작업환경관리','W-23 소음측정 및 평가']},
        {c:AMB, t:'GUIDE · A (분석측정)', items:['A-57 포름알데히드(GC법)']}
      ];
      var nH=stages[0].items.length, nW=stages[1].items.length, nA=stages[2].items.length, tot=nH+nW+nA;
      window.HygMap(E,{ title:'KOSHA GUIDE 체계 지도', sub:'번호 앞 알파벳이 분야를 말해줍니다', stages:stages,
        foot:'H '+nH+'종 · W '+nW+'종 · A '+nA+'종 = 이 장의 대표 KOSHA GUIDE '+tot+'개 (옛 자료에는 H-22·H-67·H-9가 KOSHA CODE로 표기)' });
      E.tapHint(0,0,'다음 장면 → 밀폐공간 산소농도 실측',true);
    }
  },

  /* ── 16.2 밀폐공간 보건작업 프로그램 — 적정공기 판정 ── */
  { id:'hyg16_02', hudOff:true,
    enter:function(E){ var self=this; this.s={o2:19.5, h2s:5, co2:0.5, co:10, lel:0};   // 일산화탄소는 10 ppm 고정 예시
      E.controls('<div class="ctrl"><label>산소농도 (%)</label><input type="range" id="p2a" min="14" max="25" step="0.1" value="19.5"><output id="p2ao">19.5</output></div>'
        +'<div class="ctrl"><label>황화수소 (ppm)</label><input type="range" id="p2b" min="0" max="30" step="1" value="5"><output id="p2bo">5</output></div>'
        +'<div class="ctrl"><label>탄산가스 (%)</label><input type="range" id="p2c" min="0" max="3" step="0.1" value="0.5"><output id="p2co">0.5</output></div>'
        +'<div class="ctrl"><label>가연성가스 (LEL의 %)</label><input type="range" id="p2e" min="0" max="30" step="1" value="0"><output id="p2eo">0</output></div>');
      E.bind('#p2a','input',function(e){ self.s.o2=+e.target.value; document.getElementById('p2ao').textContent=(+e.target.value).toFixed(1); });
      E.bind('#p2b','input',function(e){ self.s.h2s=+e.target.value; document.getElementById('p2bo').textContent=e.target.value; });
      E.bind('#p2c','input',function(e){ self.s.co2=+e.target.value; document.getElementById('p2co').textContent=(+e.target.value).toFixed(1); });
      E.bind('#p2e','input',function(e){ self.s.lel=+e.target.value; document.getElementById('p2eo').textContent=e.target.value; });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var okO2=(s.o2>=18 && s.o2<23.5), okH2S=(s.h2s<10), okCO2=(s.co2<1.5), okCO=(s.co<30), okLEL=(s.lel<=10);
      var overall=okO2&&okH2S&&okCO2&&okCO&&okLEL;
      var o2State = s.o2<18?'산소결핍':(s.o2>=23.5?'산소과잉(화재위험)':'적정');
      var fs=FS(H,0.026,13,14);
      var bx=W*0.09, bw=W*0.66, bh=FS(H,0.055,18,28);

      // 게이지 1: 산소농도
      var y1=H*0.25;
      T(ctx,'측정 산소농도',bx,y1-8,DIM,fs,'left');
      var o2min=14,o2max=25;
      function XO(v){ return bx+(v-o2min)/(o2max-o2min)*bw; }
      ctx.fillStyle='rgba(240,136,138,0.22)'; ctx.fillRect(XO(14),y1,XO(18)-XO(14),bh);
      ctx.fillStyle='rgba(143,227,181,0.28)'; ctx.fillRect(XO(18),y1,XO(23.5)-XO(18),bh);
      ctx.fillStyle='rgba(240,136,138,0.22)'; ctx.fillRect(XO(23.5),y1,XO(25)-XO(23.5),bh);
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.strokeRect(bx,y1,bw,bh);
      [18,23.5].forEach(function(v){ ctx.strokeStyle=RED; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(XO(v),y1-4); ctx.lineTo(XO(v),y1+bh+4); ctx.stroke(); ctx.setLineDash([]);
        T(ctx,v+'%',XO(v),y1+bh+FS(H,0.026,13,15),RED,FS(H,0.021,11,14),'center'); });
      var mx1=Math.max(o2min,Math.min(o2max,s.o2));
      ctx.strokeStyle=okO2?GRN:RED; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(XO(mx1),y1-8); ctx.lineTo(XO(mx1),y1+bh+8); ctx.stroke(); ctx.lineWidth=1;
      T(ctx,s.o2.toFixed(1)+'%',bx+bw,y1-8,okO2?GRN:RED,fs,'right','700');

      // 게이지 2: 황화수소
      var y2=H*0.40;
      T(ctx,'측정 황화수소(H₂S)',bx,y2-8,DIM,fs,'left');
      var hmin=0,hmax=30;
      function XH(v){ return bx+(v-hmin)/(hmax-hmin)*bw; }
      ctx.fillStyle='rgba(143,227,181,0.28)'; ctx.fillRect(XH(0),y2,XH(10)-XH(0),bh);
      ctx.fillStyle='rgba(240,136,138,0.22)'; ctx.fillRect(XH(10),y2,XH(30)-XH(10),bh);
      ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.strokeRect(bx,y2,bw,bh);
      ctx.strokeStyle=RED; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(XH(10),y2-4); ctx.lineTo(XH(10),y2+bh+4); ctx.stroke(); ctx.setLineDash([]);
      T(ctx,'10ppm',XH(10),y2+bh+FS(H,0.026,13,15),RED,FS(H,0.021,11,14),'center');
      var mx2=Math.max(hmin,Math.min(hmax,s.h2s));
      ctx.strokeStyle=okH2S?GRN:RED; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(XH(mx2),y2-8); ctx.lineTo(XH(mx2),y2+bh+8); ctx.stroke(); ctx.lineWidth=1;
      T(ctx,s.h2s+'ppm',bx+bw,y2-8,okH2S?GRN:RED,fs,'right','700');

      // 판정 표 — 다섯 항목을 모두 만족해야 적정공기
      var ry=H*0.595, lh=FS(H,0.05,17,25);
      var rows=[
        ['산소농도 (18% 이상 23.5% 미만)', s.o2.toFixed(1)+'% → '+o2State, okO2],
        ['황화수소 (10ppm 미만)', s.h2s+'ppm → '+(okH2S?'기준 미만':'10ppm 이상'), okH2S],
        ['탄산가스 (1.5% 미만)', s.co2.toFixed(1)+'% → '+(okCO2?'기준 미만':'1.5% 이상'), okCO2],
        ['일산화탄소 (30ppm 미만 · 예시 고정)', s.co+'ppm → '+(okCO?'기준 미만':'30ppm 이상'), okCO],
        ['가연성가스 (LEL 10% 이하)', 'LEL의 '+s.lel+'% → '+(okLEL?'기준 이하':'10% 초과'), okLEL]
      ];
      for(var i=0;i<rows.length;i++){ var yy=ry+lh*i;
        ctx.fillStyle='rgba(255,255,255,0.03)'; RR(ctx,bx-8,yy-lh*0.66,bw+16,lh*0.82,7); ctx.fill();
        T(ctx,rows[i][0],bx,yy,TXT,FS(H,0.023,12,15),'left');
        T(ctx,rows[i][1],bx+bw-2,yy,rows[i][2]?GRN:RED,FS(H,0.025,12,15),'right','700'); }
      var yo=ry+lh*rows.length;
      ctx.fillStyle=overall?'rgba(143,227,181,0.14)':'rgba(240,136,138,0.14)'; RR(ctx,bx-8,yo-lh*0.66,bw+16,lh*0.82,7); ctx.fill();
      T(ctx,'종합판정 (다섯 항목 모두 만족)',bx,yo,TXT,FS(H,0.023,12,15),'left','600');
      T(ctx,overall?'적정공기 — 출입 가능':'유해공기 — 환기 후 재측정',bx+bw-2,yo,overall?GRN:RED,FS(H,0.026,12,16),'right','700');

      E.tapHint(0,0,'다섯 항목을 조절해 적정공기 판정',true);
      E.big(overall?'적정공기 확인 — 다섯 항목 모두 기준 이내':'유해공기 — 즉시 환기·대피',
            overall?'출입 전 반드시 재확인하고, 개인 휴대용 측정기로 작업 중에도 수시로 측정합니다.':'휴대용 측정기구 경보가 울리면 즉시 밀폐공간을 벗어나야 합니다.'); }
  },

  /* ── 16.3 사무실 공기관리 지침 — 관리기준 대조 ───────── */
  { id:'hyg16_03',
    enter:function(E){ var self=this; this.s={idx:2, pct:80};
      E.controls('<div class="ctrl"><label>오염물질 선택</label><input type="range" id="p3a" min="0" max="7" step="1" value="2"><output id="p3ao">이산화탄소 CO₂</output></div>'
        +'<div class="ctrl"><label>기준 대비 측정비율 (%)</label><input type="range" id="p3b" min="40" max="200" step="5" value="80"><output id="p3bo">800 ppm</output></div>');
      E.bind('#p3a','input',function(e){ self.s.idx=+e.target.value; document.getElementById('p3ao').textContent=POLL[self.s.idx].name; var cc=POLL[self.s.idx]; document.getElementById('p3bo').textContent=self.s.pct+' % → '+(cc.std*self.s.pct/100).toFixed(cc.dec)+' '+cc.unit; });
      E.bind('#p3b','input',function(e){ self.s.pct=+e.target.value; var cc=POLL[self.s.idx]; document.getElementById('p3bo').textContent=e.target.value+' % → '+(cc.std*self.s.pct/100).toFixed(cc.dec)+' '+cc.unit; });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var cur=POLL[s.idx];
      var measured=cur.std*s.pct/100;
      var over=measured>cur.std;
      var overRatio=measured/cur.std*100;
      var xmax=cur.std*2.2;
      var bx=W*0.09, bw=W*0.68, by=H*0.36, bh=FS(H,0.07,26,38);
      function X(v){ return bx+Math.min(v,xmax)/xmax*bw; }
      var fs=FS(H,0.026,13,14);
      T(ctx,cur.name+' — 관리기준 대조',bx,by-14,TXT,FS(H,0.03,13,17),'left','600');
      ctx.fillStyle='#1c2433'; RR(ctx,bx,by,bw,bh,6); ctx.fill();
      ctx.fillStyle=over?RED:GRN; RR(ctx,bx,by,X(measured)-bx,bh,6); ctx.fill();
      ctx.strokeStyle=AMB; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(X(cur.std),by-6); ctx.lineTo(X(cur.std),by+bh+6); ctx.stroke(); ctx.setLineDash([]);
      T(ctx,'기준 '+cur.std+' '+cur.unit,X(cur.std),by-10,AMB,FS(H,0.022,12,15),'center','600');
      T(ctx,measured.toFixed(cur.dec)+' '+cur.unit,bx+8,by+bh*0.68,'#0b1220',fs,'left','700');

      var ry=by+bh+FS(H,0.08,30,46), lh=FS(H,0.058,20,29);
      var rows=[
        ['측정값 = 기준 × 비율 = '+cur.std+' × '+s.pct+'%', measured.toFixed(cur.dec)+' '+cur.unit, over?RED:GRN],
        ['관리기준', cur.std+' '+cur.unit, BLU],
        ['초과율 = 측정÷기준×100', overRatio.toFixed(1)+'%', over?RED:GRN],
        ['판정', over?'관리기준 초과':'관리기준 이내', over?RED:GRN],
        ['평가에 쓰는 값', s.idx===2?'지점별 측정치 중 최고값':'측정치 전체의 평균값(기준은 8시간 가중평균)', DIM]
      ];
      for(var i=0;i<rows.length;i++){ var yy=ry+lh*i;
        ctx.fillStyle='rgba(255,255,255,0.03)'; RR(ctx,bx-8,yy-lh*0.6,bw+16,lh*0.85,7); ctx.fill();
        T(ctx,rows[i][0],bx,yy,TXT,FS(H,0.023,12,15),'left');
        T(ctx,rows[i][1],bx+bw-2,yy,rows[i][2],FS(H,0.027,12,15),'right','700'); }

      if(s.idx===2){
        var M=0.021, Cs=cur.std;
        var Q3=M/((Cs-300)*1e-6), Q4=M/((Cs-400)*1e-6);
        var ny=ry+lh*rows.length+FS(H,0.03,12,18);
        ctx.fillStyle='rgba(122,184,255,0.10)'; RR(ctx,bx-8,ny-FS(H,0.028,13,16),bw+16,FS(H,0.075,30,44),8); ctx.fill();
        T(ctx,'참고(CO₂ 전용) 요구환기량 Q = M÷(Cs−Co), M='+M+' m³/h·인 : 외기 300 ppm → '+Q3.toFixed(1)+' · 외기 400 ppm → '+Q4.toFixed(1)+' m³/h·인',
          bx,ny,BLU,FS(H,0.022,12,15),'left');
        T(ctx,'(14.1과 같은 조건 — 외기가 높을수록 같은 기준에서 요구환기량이 커집니다. 문제가 주는 값을 씁니다)',
          bx,ny+FS(H,0.03,12,17),DIM,FS(H,0.02,11,13),'left');
      }

      E.tapHint(0,0,'슬라이더로 오염물질·측정비율 조절',true);
      E.big(cur.name+' '+measured.toFixed(cur.dec)+' '+cur.unit+' ('+(over?'초과':'기준 이내')+')',
            over?'관리기준을 넘으면 환기량을 늘리거나 오염원 자체를 관리해야 합니다.':'사무실 공기관리 지침의 관리기준 이내로 유지되고 있습니다.'); }
  },

  /* ── 16.4 보건관리 지침 묶음 — 교대·직무스트레스·근골격계·고열한랭 ── */
  { id:'hyg16_04',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%4; },
    draw:function(E){ var s=this.s;
      var TOPICS=['1) 교대작업 (H-22-2011)','2) 직무스트레스요인 (H-67-2012)','3) 근골격계부담작업 (H-9-2016)','4) 고열 W-12 · 한랭 W-17'];
      var hl=function(i,base){ return s.step===i? ORA : base; };
      var calc, note;
      if(s.step===0){
        var shiftH=8, teams=24/shiftH, teamsAdj=teams*(7/5);
        calc=[
          {k:'예시 계산(지침의 식이 아님) 24시간 연속가동 필요조 수 = 24시간 ÷ '+shiftH+'시간', v:teams.toFixed(0)+'개조', c:BLU},
          {k:'주 7일 가동·주 5일 근무 보정 = '+teams.toFixed(0)+' × (7/5)', v:teamsAdj.toFixed(1)+' → 올림하면 5조(5조3교대)', c:GRN}
        ];
        note='교대는 주간→저녁→야간의 정방향 순환이 권장되고 연속 야간근무를 최소화하며, 야간작업자는 주간작업자보다 연간 휴무일이 더 많아야 합니다.';
      } else if(s.step===1){
        var nItem=3, scale=4, raw=9, maxScore=nItem*scale;
        var conv=(raw-nItem)/(maxScore-nItem)*100;
        calc=[
          {k:'측정도구', v:'43문항 · 8개영역(물리적환경·직무요구·직무자율·관계갈등 등)', c:BLU},
          {k:'환산점수 = (원점수합−문항수)×100÷(예상최고점−문항수) 예시 계산(물리적환경 '+nItem+'문항, 4점 척도, 원점수 합 '+raw+')', v:'('+raw+'−'+nItem+')×100÷('+maxScore+'−'+nItem+') = '+conv.toFixed(1)+'점', c:ORA}
        ];
        note='환산점수를 한국 근로자 성별 중앙값과 비교해 상대적 노출 수준을 판단합니다 — 절대 이상치가 아니라 상대비교가 핵심입니다.';
      } else if(s.step===2){
                calc=[
          {k:'정기 유해요인조사 주기', v:'3년마다(수시조사: 질환자 발생·신규작업 도입·작업환경 변경 시)', c:BLU},
          {k:'부담작업 해당 여부', v:'작업 유형별 시간·횟수 기준표로 판단(시간 비율 식이 아님)', c:ORA},
          {k:'조사표 문서 보존기간', v:'5년', c:GRN}
        ];
        note='유해요인조사 결과는 근골격계질환 이환을 긍정·부정하는 증거로 쓸 수 없고, 개선 우선순위 결정에만 사용합니다.';
      } else {
        var wbIn=0.7*28+0.3*32, wbOut=0.7*28+0.2*32+0.1*30;
        calc=[
          {k:'옥내(태양광 없음) WBGT = 0.7×자연습구+0.3×흑구 (예 습구28·흑구32℃)', v:wbIn.toFixed(1)+'℃', c:BLU},
          {k:'옥외(태양광 있음) WBGT = 0.7×자연습구+0.2×흑구+0.1×건구 (예 습구28·흑구32·건구30℃)', v:wbOut.toFixed(1)+'℃', c:ORA}
        ];
        note='한랭작업(W-17)은 반대로 전신저체온증·동상을 예방 대상으로 하며, 6개월 1회 이상 정기적으로 온도·기류를 측정합니다.';
      }
      window.HygDoc(E,{
        title:'보건관리 지침 묶음', sub:TOPICS[s.step]+'  ('+(s.step+1)+'/4)',
        boxes:[
          {x:0.05,y:0.30,w:0.20,h:0.20,c:hl(0,BLU),t:'1) 교대작업',s:'H-22-2011'},
          {x:0.285,y:0.30,w:0.20,h:0.20,c:hl(1,GRN),t:'2) 직무스트레스',s:'H-67-2012'},
          {x:0.52,y:0.30,w:0.20,h:0.20,c:hl(2,PNK),t:'3) 근골격계',s:'H-9-2016'},
          {x:0.755,y:0.30,w:0.20,h:0.20,c:hl(3,AMB),t:'4) 고열·한랭',s:'W-12 · W-17'}
        ],
        calc:calc,
        note:note
      });
      E.tapHint(0,0,'화면 탭 = 다음 지침',true);
    }
  },

  /* ── 16.5 측정·분석 기술지침 — 등가소음·청력검사·GC법 ── */
  { id:'hyg16_05',
    enter:function(E){ var self=this; this.s={L:95};
      E.controls('<div class="ctrl"><label>노출 소음수준 L (dB(A))</label><input type="range" id="p5a" min="80" max="115" step="1" value="95"><output id="p5ao">95</output></div>');
      E.bind('#p5a','input',function(e){ self.s.L=+e.target.value; document.getElementById('p5ao').textContent=e.target.value; });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var T8=8/Math.pow(2,(s.L-90)/5);
      var dose=Math.pow(2,(s.L-90)/5)*100;
      var over=dose>100;
      var dbMin=75,dbMax=118, top=H*0.30, base=H*0.66;
      function dbY(d){ return base-(d-dbMin)/(dbMax-dbMin)*(base-top); }
      var fs=FS(H,0.024,12,15), d,y;
      for(d=dbMin;d<=dbMax;d+=10){ y=dbY(d);
        ctx.strokeStyle='rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(W*0.10,y); ctx.lineTo(W*0.46,y); ctx.stroke();
        T(ctx,d+'',W*0.09,y+4,DIM,fs,'right'); }
      y=dbY(90); ctx.strokeStyle=RED; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.moveTo(W*0.10,y); ctx.lineTo(W*0.46,y); ctx.stroke(); ctx.setLineDash([]);
      T(ctx,'노출기준 90 dB(A)/8h',W*0.10,y-6,RED,FS(H,0.022,12,14),'left','600');
      var bw=W*0.12, bxp=W*0.24;
      ctx.fillStyle=over?RED:GRN; RR(ctx,bxp,dbY(s.L),bw,base-dbY(s.L),6); ctx.fill();
      T(ctx,s.L+' dB(A)',bxp+bw/2,dbY(s.L)-8,over?RED:GRN,FS(H,0.026,12,15),'center','700');

      var leq5=16.61*Math.log(( 4*Math.pow(10,s.L/16.61) + 4*Math.pow(10,80/16.61) )/8)/Math.LN10;   // 5dB 교환율 등가소음레벨
      var rx=W*0.52, ry=H*0.33, lh=FS(H,0.058,20,30);
      var rows=[
        ['교환율(Exchange Rate) 5dB — 국내·미국OSHA 기준','5dB 오를 때마다 허용시간 절반',BLU],
        ['허용노출시간 T = 8 ÷ 2^((L−90)/5)','8÷2^(('+s.L+'−90)/5) = '+T8.toFixed(2)+'시간',ORA],
        ['일일 노출량 = 2^((L−90)/5) × 100%','= '+dose.toFixed(1)+'%',over?RED:GRN],
        ['판정 (100% 기준)',over?'초과 — 청력보호구 필수':'기준 이내',over?RED:GRN],
        ['변동 예시: 이 소음 4시간 + 80 dB(A) 4시간 → Leq(5dB 환산)', leq5.toFixed(1)+' dB(A)', leq5>90?RED:GRN]
      ];
      for(var i=0;i<rows.length;i++){ var yy=ry+lh*i;
        ctx.fillStyle='rgba(255,255,255,0.03)'; RR(ctx,rx-8,yy-lh*0.42,W*0.42,lh*0.84,7); ctx.fill();
        T(ctx,rows[i][0],rx,yy-FS(H,0.006,4,6),DIM,FS(H,0.021,11,14),'left');
        T(ctx,rows[i][1],rx,yy+FS(H,0.028,12,16),rows[i][2],FS(H,0.026,13,14),'left','700'); }

      var spike=10, recover=9.5, deseff=recover/spike*100;
      var sy=H*0.78;
      ctx.fillStyle='rgba(244,160,192,0.10)'; RR(ctx,W*0.08,sy-FS(H,0.026,12,15),W*0.84,FS(H,0.098,36,54),8); ctx.fill();
      T(ctx,'H-56 순음청력검사: 5dB 상승·10dB 하강 규칙(역치결정) · 정밀보정 3년 1회 · 출력음압 허용오차 500~3,000Hz 3dB · 4,000Hz 4dB · 6,000·8,000Hz 5dB',
        W*0.10,sy+FS(H,0.006,4,7),PNK,FS(H,0.02,11,14),'left');
      T(ctx,'A-57 포름알데히드(GC법): 2,4-DNPH 흡착관 채취 → 아세토니트릴 탈착 → GC 정량. 탈착효율(예시 수치) = 회수 '+recover+'÷첨가 '+spike+'×100 = '+deseff.toFixed(1)+'%',
        W*0.10,sy+FS(H,0.033,14,19),PNK,FS(H,0.02,11,14),'left');

      E.tapHint(0,0,'슬라이더로 노출 소음수준 조절',true);
      E.big('L '+s.L+'dB(A) → 허용시간 '+T8.toFixed(2)+'시간 · 노출량 '+dose.toFixed(1)+'%',
            over?'허용시간을 넘겨 일하면 노출량이 100%를 넘습니다 — 그 순간부터는 작업시간 자체를 줄여야 합니다.':'5dB 오르면 허용시간이 절반이 된다는 교환율의 의미를 슬라이더로 느껴보세요.'); }
  },

  /* ── 16.6 ★2026 개정 법령 — 안전보건 현황공시 + 위험성평가 제재 ── */
  { id:'hyg16_06', hudOff:true,
    enter:function(E){ var self=this; this.s={vIdx:0};
      E.controls('<div class="ctrl"><label>살펴볼 항목</label><input type="range" id="p6b" min="0" max="3" step="1" value="0"><output id="p6bo">'+VIOL[0].name+'</output></div>');
      E.bind('#p6b','input',function(e){ self.s.vIdx=+e.target.value; document.getElementById('p6bo').textContent=VIOL[self.s.vIdx].name; });
      E.setOn([]); },
    draw:function(E){ var s=this.s, W=E.W, H=E.H, ctx=E.ctx;
      var v=VIOL[s.vIdx];
      var bx=W*0.09, bw=W*0.82;
      var y=H*0.22;   // 누적 커서 — 블록마다 실측 높이만큼 내려가므로 캔버스 크기가 달라져도 겹치지 않는다

      // 공시 항목(예)
      T(ctx,'안전보건 현황 공시 — 대외에 공개하는 항목(예)',bx,y,TXT,FS(H,0.027,13,15),'left','600');
      y+=FS(H,0.04,14,20);
      var ITEMS=['1) 안전보건관리체제','2) 산업재해 발생현황','3) 전년도 안전보건활동 실적','4) 해당연도 안전보건활동 계획','5) 안전보건 투자현황','6) 재발방지대책 및 이행계획'];
      var cw=bw*0.5, rowh=FS(H,0.03,13,16);
      for(var i=0;i<ITEMS.length;i++){ var col=Math.floor(i/3), row=i%3;
        T(ctx,ITEMS[i], bx+col*cw, y+row*rowh, DIM, FS(H,0.021,11,14), 'left'); }
      y+=rowh*3+FS(H,0.03,12,18);

      // 네 항목 카드 — 어느 제도의 무엇을 지키지 않은 경우인가
      T(ctx,'새로 짚는 네 가지 — 선택한 항목이 강조됩니다',bx,y,TXT,FS(H,0.024,12,14),'left','600');
      y+=FS(H,0.03,10,16);
      var n=VIOL.length, gap=8, cwd=(bw-gap*(n-1))/n, chh=FS(H,0.085,34,52);
      for(i=0;i<n;i++){ var vx=bx+i*(cwd+gap), sel=(i===s.vIdx);
        ctx.fillStyle=sel?'rgba(255,178,122,0.20)':'rgba(255,255,255,0.05)'; RR(ctx,vx,y,cwd,chh,7); ctx.fill();
        ctx.strokeStyle=sel?ORA:'rgba(255,255,255,0.16)'; ctx.lineWidth=sel?1.8:1; RR(ctx,vx,y,cwd,chh,7); ctx.stroke(); ctx.lineWidth=1;
        T(ctx,VIOL[i].sys,vx+cwd/2,y+chh*0.42,sel?ORA:TXT,FS(H,0.022,11,14),'center','700');
        T(ctx,VIOL[i].why,vx+cwd/2,y+chh*0.80,sel?ORA:DIM,FS(H,0.021,11,14),'center'); }
      y+=chh+FS(H,0.045,16,24);

      var lh=FS(H,0.05,18,24);
      var rows=[
        ['선택 항목', v.name, ORA],
        ['의무의 내용', v.duty, TXT],
        ['제도의 취지', v.why, GRN]
      ];
      for(i=0;i<rows.length;i++){ var yy=y+lh*i;
        ctx.fillStyle='rgba(255,255,255,0.03)'; RR(ctx,bx-8,yy-lh*0.62,bw+16,lh*0.88,7); ctx.fill();
        T(ctx,rows[i][0],bx,yy,TXT,FS(H,0.022,11,14),'left');
        T(ctx,rows[i][1],bx+bw-2,yy,rows[i][2],FS(H,0.023,12,15),'right','700'); }
      y+=lh*rows.length+FS(H,0.025,10,14);

      T(ctx,'시행일·대상 규모·과태료 금액은 법령과 하위법령에서 정해지므로 시험 직전에 공식 조문과 고시로 확인합니다.',
        bx,y,DIM,FS(H,0.02,11,13),'left');

      E.tapHint(0,0,'슬라이더로 항목 선택',true);
      E.big(v.sys+' — '+v.why,
            v.name+' — 공시는 투명성, 위험성평가는 근로자 참여와 실질 이행이 핵심입니다.'); }
  },

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
