/* 제7장 지수·로그 — 7.1 지수의 확장 · 7.2 지수·로그함수 · 7.3 로그의 성질
   동작(behavior)만. 텍스트는 content/ch7.json */
(function(){
  function lg(x,b){ return Math.log(x)/Math.log(b); }
  function sg(v){ v=Math.round(v*1000)/1000; return v<0?'−'+(-v):''+v; }

  var scenes=[

  // ══════════ 7.1 지수의 확장 ══════════
  { id:'ch7_01',
    enter:function(E){ this.s={n:3}; E.setOn([]);
      E.controls('<div class="ctrl"><label>지수 n (밑 2)</label><input type="range" id="en" min="-3" max="3" step="0.5" value="3"><output id="eno">3</output></div>');
      var self=this; E.bind('#en','input',function(e){ self.s.n=+e.target.value; document.getElementById('eno').textContent=sg(+e.target.value); E.blip(360+self.s.n*60,0.1); }); },
    draw:function(E){ var ctx=E.ctx, n=this.s.n, v=Math.pow(2,n), cx=E.W/2, baseY=E.H*0.66;
      // 막대: 높이 ∝ 2^n (로그 스케일 느낌 방지 위해 선형, 최대 8 기준)
      var maxH=E.H*0.34, h=Math.min(v,8)/8*maxH, bw=80;
      ctx.fillStyle='rgba(122,184,255,0.25)'; ctx.fillRect(cx-bw/2, baseY-h, bw, h);
      ctx.strokeStyle='#7ab8ff'; ctx.lineWidth=2; ctx.strokeRect(cx-bw/2, baseY-h, bw, h);
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(cx-160,baseY); ctx.lineTo(cx+160,baseY); ctx.stroke();
      ctx.fillStyle='#8fe3b5'; ctx.font='600 20px sans-serif'; ctx.textAlign='center'; ctx.fillText('2^'+sg(n)+' = '+(v%1===0?v:v.toFixed(3)), cx, baseY-h-16);
      // 규칙 aᵐ·aⁿ = aᵐ⁺ⁿ 이 끊기지 않으려면 값이 정해져야 한다는 계산(실계산)
      var w=Math.pow(2,-n), sq=v*v;
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('2^'+sg(n)+' × 2^'+sg(-n)+' = 2^0 = 1   →   '+sg(v)+' × '+sg(w)+' = '+sg(v*w), 20, E.H*0.14);
      ctx.fillText('2^'+sg(n)+' × 2^'+sg(n)+' = 2^'+sg(2*n)+'   →   '+sg(v)+' × '+sg(v)+' = '+sg(sq)+' = '+sg(Math.pow(2,2*n)), 20, E.H*0.14+22);
      var note = n<0?'음의 지수 → 역수 (1/2^'+sg(-n)+')' : n===0?'0 지수 → 항상 1' : (n%1!==0?'분수 지수 → 거듭제곱근':'양의 정수 → 거듭 곱하기');
      E.big('2ⁿ,  n = '+sg(n), note); }
  },

  // ══════════ 7.2 지수함수 · 로그함수 ══════════
  // 7.2a 지수함수 y=a^x
  { id:'ch7_02',
    enter:function(E){ this.s={a:2}; E.Plot.range(-3,3,-1,8).lab('x','y');
      E.controls('<div class="ctrl"><label>밑 a</label><input type="range" id="ea" min="0.5" max="3" step="0.5" value="2"><output id="eao">2</output></div>');
      var self=this; E.bind('#ea','input',function(e){ self.s.a=+e.target.value; document.getElementById('eao').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, a=this.s.a, ctx=E.ctx; P.axes();
      P.curve(function(x){ return Math.pow(a,x); }, '#7ab8ff');
      ctx.fillStyle='#7ab8ff'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = '+a+'ˣ', P.X(1.4), P.Y(Math.min(Math.pow(a,1.4),7.2)));
      E.ctx.globalAlpha=E.blink(); P.dot(0,1,'#ffb27a','(0, 1)'); E.ctx.globalAlpha=1;
      E.big('y = '+a+'ˣ', a>1?'밑 > 1 → 증가 (폭발적 성장)':a<1?'밑 < 1 → 감소 (지수 감쇠)':'밑 = 1 → 상수'); }
  },

  // 7.2b 로그 = 지수의 역함수 (y=x 대칭) — 지수 위 점 (x, 2^x) 와 좌표를 맞바꾼 점 (2^x, x). x=3 이면 (3, 8) ↔ (8, 3): log₂8 = 3
  { id:'ch7_03',
    enter:function(E){ this.s={t:1}; E.Plot.range(-4.5,13.5,-3,9).lab('x','y');   // 18:12 = 박스 비율 1.5 → y=x 가 45°
      E.controls('<div class="ctrl"><label>지수 위 점의 x 좌표</label><input type="range" id="tx" min="-2" max="3" step="0.5" value="1"><output id="txo">1</output></div>');
      var self=this; E.bind('#tx','input',function(e){ self.s.t=+e.target.value; document.getElementById('txo').textContent=sg(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, ctx=E.ctx; P.axes();
      // y = x (대칭축)
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5; ctx.setLineDash([5,5]);
      ctx.beginPath(); ctx.moveTo(P.X(-3),P.Y(-3)); ctx.lineTo(P.X(9),P.Y(9)); ctx.stroke(); ctx.setLineDash([]);
      P.curve(function(x){ return Math.pow(2,x); }, '#7ab8ff');         // 지수
      P.curve(function(x){ return x>0? lg(x,2): NaN; }, '#8fe3b5');     // 로그
      ctx.fillStyle='#7ab8ff'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = 2ˣ', P.X(-2.9), P.Y(2.5));
      ctx.fillStyle='#8fe3b5'; ctx.textAlign='left'; ctx.fillText('y = log₂x', P.X(6), P.Y(lg(6,2))+22);
      var ex=s.t, ey=Math.pow(2,ex);
      var lx=ey, ly=ex;   // y=x 대칭점 = 좌표 교환 (ey, ex) — 로그 곡선 위
      ctx.strokeStyle='rgba(255,178,122,0.55)'; ctx.lineWidth=1.5; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(P.X(ex),P.Y(ey)); ctx.lineTo(P.X(lx),P.Y(ly)); ctx.stroke(); ctx.setLineDash([]);
      function f(v){ return v%1===0?v:v.toFixed(2); }
      P.dot(ex,ey,'#7ab8ff','('+f(ex)+', '+f(ey)+')');
      P.dot(lx,ly,'#8fe3b5','('+f(lx)+', '+f(ly)+')');
      ctx.fillStyle='#cfcdc6'; ctx.font='600 14px sans-serif'; ctx.textAlign='right';
      ctx.fillText('2^'+f(ex)+' = '+f(ey)+'   ⟺   log₂'+f(ey)+' = '+f(ex), P.geom().right-12, P.geom().bot-12);
      E.big('지수 ('+f(ex)+', '+f(ey)+')  ↔  로그 ('+f(lx)+', '+f(ly)+')', '좌표 (x, y) ↔ (y, x) 교환 — y = x 에 대칭(거울)'); }
  },

  // 7.2c 로그함수 그래프 — 밑 a: 0<a<1 이면 감소, a>1 이면 증가, a=1 은 쓸 수 없음
  { id:'ch7_04',
    enter:function(E){ this.s={a:2}; E.Plot.range(-1,8,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>밑 a</label><input type="range" id="la" min="0.25" max="5" step="0.25" value="2"><output id="lao">2</output></div>');
      var self=this; E.bind('#la','input',function(e){ self.s.a=+e.target.value; document.getElementById('lao').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, a=this.s.a, ctx=E.ctx; P.axes();
      // 점근선 x=0
      ctx.strokeStyle='rgba(244,160,192,0.4)'; ctx.lineWidth=1.5; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(-4)); ctx.lineTo(P.X(0),P.Y(4)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='rgba(244,160,192,0.85)'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('점근선 x = 0', P.X(0)+6, P.geom().top+34);
      if(a===1){ ctx.fillStyle='#f4a0c0'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('밑 1 은 쓸 수 없습니다: 1을 몇 번 곱해도 1이라 다른 수를 만들 수 없습니다', P.geom().left+12, P.geom().top+58);
        E.big('y = log₁ x  (정의되지 않음)', '밑은 1이 아닌 양수'); return; }
      P.curve(function(x){ return x>0? lg(x,a): NaN; }, '#8fe3b5');
      var lx=(a>1?a*1.5:Math.max(a*3,1.5)); ctx.fillStyle='#8fe3b5'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = log_'+a+' x', P.X(Math.min(lx,6.5)), P.Y(Math.max(-3.4,Math.min(3.4,lg(Math.min(lx,6.5),a)+0.5))));
      E.ctx.globalAlpha=E.blink(); P.dot(1,0,'#ffb27a','(1, 0)'); E.ctx.globalAlpha=1;
      E.big('y = log_'+a+' x', (a>1?'밑 > 1 → 증가':'0 < 밑 < 1 → 감소')+' · 정의역 x > 0 · 항상 (1, 0)을 지납니다'); }
  },

  // ══════════ 7.3 로그의 성질 ══════════
  // 탭으로 세 성질을 번갈아: 곱 → 합 · 몫 → 차 · 거듭제곱 → 곱 (밑 2)
  { id:'ch7_05',
    enter:function(E){ this.s={x:2,y:4,mode:0}; E.setOn([]);
      E.controls('<div class="ctrl"><label>x</label><input type="range" id="px" min="1" max="8" step="1" value="2"><output id="pxo">2</output><label style="margin-left:14px">y</label><input type="range" id="py" min="1" max="8" step="1" value="4"><output id="pyo">4</output></div>');
      var self=this;
      E.bind('#px','input',function(e){ self.s.x=+e.target.value; document.getElementById('pxo').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#py','input',function(e){ self.s.y=+e.target.value; document.getElementById('pyo').textContent=e.target.value; E.blip(420,0.1); }); },
    tap:function(E){ this.s.mode=(this.s.mode+1)%3; E.blip(400+this.s.mode*80,0.15); },
    draw:function(E){ var ctx=E.ctx, x=this.s.x, y=this.s.y, m=this.s.mode, lx=lg(x,2), ly=lg(y,2);
      var res=(m===0?lg(x*y,2):(m===1?lg(x/y,2):lg(Math.pow(x,y),2)));        // 왼쪽 변: 곱·몫·거듭제곱의 로그
      var rhs=(m===0?lx+ly:(m===1?lx-ly:y*lx));                               // 오른쪽 변: 합·차·곱
      var left=E.W/2-200, baseY=E.H*0.34, bh=30, gap=58;
      var unit=Math.min(44, Math.min(520,E.W-left-270)/Math.max(Math.abs(lx)+Math.abs(ly), Math.abs(res), 1));
      function bar(yy,len,col,label){ var L=Math.abs(len)*unit; ctx.fillStyle=col.replace('1)','0.28)'); ctx.fillRect(left, yy, L, bh);
        ctx.strokeStyle=col; ctx.lineWidth=2; ctx.strokeRect(left, yy, L, bh);
        ctx.fillStyle=col; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(label, left+L+10, yy+bh/2); ctx.textBaseline='alphabetic'; }
      var tag=['곱 → 합','몫 → 차','거듭제곱 → 곱'][m];
      ctx.fillStyle='#cfcdc6'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('성질 '+(m+1)+' / 3 :  '+tag+'   (밑 2)', left, baseY-16);
      bar(baseY, lx, 'rgba(122,184,255,1)', 'log₂'+x+' = '+lx.toFixed(2));
      if(m<2){
        bar(baseY+gap, ly, 'rgba(143,227,181,1)', 'log₂'+y+' = '+ly.toFixed(2));
        if(m===0){ ctx.fillStyle='rgba(122,184,255,0.28)'; ctx.fillRect(left, baseY+gap*2, lx*unit, bh);
          ctx.fillStyle='rgba(143,227,181,0.28)'; ctx.fillRect(left+lx*unit, baseY+gap*2, ly*unit, bh); }
        else { // 몫: log x 막대에서 log y 막대를 덜어 낸 나머지(음수면 반대로 모자란 만큼)
          ctx.fillStyle='rgba(122,184,255,0.28)'; ctx.fillRect(left, baseY+gap*2, Math.min(lx,ly)*unit, bh);
          ctx.fillStyle=(lx>=ly?'rgba(255,178,122,0.35)':'rgba(244,160,192,0.35)'); ctx.fillRect(left+Math.min(lx,ly)*unit, baseY+gap*2, Math.abs(lx-ly)*unit, bh); }
      } else {
        // 거듭제곱: log x 막대가 y 번 반복
        for(var i=0;i<y;i++){ ctx.fillStyle=(i%2?'rgba(143,227,181,0.28)':'rgba(122,184,255,0.28)'); ctx.fillRect(left+i*lx*unit, baseY+gap, lx*unit, bh); }
        ctx.fillStyle='#8fe3b5'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('× '+y+' 번 이어붙임', left+y*lx*unit+10, baseY+gap+bh/2); ctx.textBaseline='alphabetic';
        ctx.fillStyle='rgba(0,0,0,0)'; }
      var ry=baseY+gap*2;
      ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2.5; ctx.strokeRect(left, ry, Math.abs(res)*unit, bh);
      var lab=(m===0?'log₂('+x+'×'+y+') = log₂'+(x*y):(m===1?'log₂('+x+'÷'+y+') = log₂'+sg(x/y):'log₂('+x+'^'+y+') = log₂'+Math.pow(x,y)))+' = '+res.toFixed(2);
      ctx.fillStyle='#ffb27a'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(lab, left+Math.abs(res)*unit+10, ry+bh/2); ctx.textBaseline='alphabetic';
      ctx.fillStyle=E.COL.txt; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText(m===0?'두 막대를 이어붙이면(합) = 곱의 로그 막대와 같은 길이':(m===1?'앞 막대에서 뒤 막대를 덜어 낸 길이(차) = 몫의 로그 (음수이면 반대 방향)':'log x 막대를 y번 이어붙이면(곱) = 거듭제곱의 로그 막대와 같은 길이'), E.W/2, ry+bh+34);
      E.tapHint(E.W/2, ry+bh+66, '▶ 다음 성질 (탭)', true);
      var big=(m===0?['log₂(xy) = log₂x + log₂y', '('+lx.toFixed(2)+' + '+ly.toFixed(2)+' = '+rhs.toFixed(2)+')']:
               m===1?['log₂(x/y) = log₂x − log₂y', '('+lx.toFixed(2)+' − '+ly.toFixed(2)+' = '+rhs.toFixed(2)+')']:
               ['log₂(xʸ) = y·log₂x', '('+y+' × '+lx.toFixed(2)+' = '+rhs.toFixed(2)+')']);
      E.big(big[0]+'   '+big[1], '같은 값'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
