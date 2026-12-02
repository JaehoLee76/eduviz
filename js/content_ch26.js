/* 제26장 종합 — 삼차방정식·체의 공리·확률분포·한정기호·여정의 끝
   동작(behavior)만. 텍스트는 content/ch26.json */
(function(){
  var TAU=Math.PI*2;

  var scenes=[

  // ══════════ 26.1 삼·사차방정식 ══════════
  { id:'ch26_01',
    enter:function(E){ this.s={q:0}; E.Plot.range(-3,3,-4,4).lab('x','y');
      E.controls('<div class="ctrl"><label>상수항 q</label><input type="range" id="qq" min="-3" max="3" step="0.5" value="0"><output id="qqo">0</output></div>');
      var self=this; E.bind('#qq','input',function(e){ self.s.q=+e.target.value; document.getElementById('qqo').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, q=this.s.q, ctx=E.ctx; P.axes();
      function f(x){return x*x*x-3*x+q;}
      P.curve(f,'#7ab8ff');
      // 상수항 q: 0→항 생략, 음수→− |q|, 양수→+ q
      var qt=(q===0?'':q>0?' + '+q:' − '+(-q));
      // 근(x절편) 표시 + 서로 다른 실근 개수 실측: 부호가 바뀌는 곳 + 극값에서 x축에 닿는 곳(중근)
      var roots=0, tang=0;
      for(var x=-3;x<=3;x+=0.01){ if(f(x)*f(x+0.01)<0){ ctx.globalAlpha=E.blink(); P.dot(x+0.005,0,'#ffb27a'); ctx.globalAlpha=1; roots++; } }
      [-1,1].forEach(function(xe){ if(Math.abs(f(xe))<1e-9){ ctx.globalAlpha=E.blink(); P.dot(xe,0,'#f4a0c0'); ctx.globalAlpha=1; tang++; } });
      var total=roots+tang;
      // 카르다노 공식의 근호 속 값 (q/2)²+(p/3)³, 여기서 p=−3
      var D=(q/2)*(q/2)+Math.pow(-3/3,3);
      ctx.textAlign='center'; ctx.fillStyle='#ffb27a'; ctx.font='13px sans-serif'; ctx.fillText('서로 다른 실근 '+total+'개 (x절편'+(tang?', 중근 포함':'')+')', P.X(0), P.geom().bot+22);
      ctx.fillStyle='#cfcdc6'; ctx.fillText('카르다노 공식의 근호 속 값 (q/2)² + (p/3)³ = ('+(q/2)+')² − 1 = '+D.toFixed(2)+(D<-1e-9?'  <  0 : 실근이 3개인데도 공식 도중 √(음수)가 나옵니다':D>1e-9?'  >  0 : 실근 1개, 공식 도중 √(양수)':'  =  0 : 중근'), P.X(0), P.geom().bot+42);
      E.big('x³ − 3x'+qt+' = 0', '삼차방정식 — 카르다노 공식으로 풀립니다(복소수 필요!). q에 따라 서로 다른 실근 1~3개. 5차부턴 일반 공식 없음(갈루아)'); }
  },

  // ══════════ 26.2 체의 공리 (수 체계) ══════════
  { id:'ch26_02',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, cy=E.H*0.34, sets=[['ℂ 복소수',150],['ℝ 실수',118],['ℚ 유리수',86],['ℤ 정수',56],['ℕ 자연수',28]], cols=['#f4a0c0','#ffb27a','#8fe3b5','#7ab8ff','#cfcdc6'];
      var sc=Math.min(1,E.H/720);
      for(var i=0;i<sets.length;i++){ var r=sets[i][1]*sc;
        ctx.strokeStyle=cols[i]; ctx.lineWidth=2; var h=cols[i];
        ctx.fillStyle='rgba('+parseInt(h.substr(1,2),16)+','+parseInt(h.substr(3,2),16)+','+parseInt(h.substr(5,2),16)+',0.12)';
        ctx.beginPath(); ctx.ellipse(cx,cy,r*1.4,r,0,0,TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle=cols[i]; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(sets[i][0], cx, cy-r+16); }
      // 확장이 필요했던 이유 = 그 안에서 연산이 막히는 예(실계산)
      var by=cy+150*sc+34;
      ctx.textAlign='center'; ctx.font='13px sans-serif';
      ctx.fillStyle='#cfcdc6'; ctx.fillText('ℕ 안에서 3 − 5 = '+(3-5)+' 은 자연수가 아닙니다  →  ℤ', cx, by);
      ctx.fillStyle='#7ab8ff'; ctx.fillText('ℤ 안에서 1 ÷ 2 = '+(1/2)+' 는 정수가 아닙니다  →  ℚ', cx, by+22);
      ctx.fillStyle='#8fe3b5'; ctx.fillText('ℚ 안에서 x² = 2 의 해 √2 = '+Math.sqrt(2).toFixed(6)+'… 는 분수로 쓸 수 없습니다  →  ℝ', cx, by+44);
      ctx.fillStyle='#ffb27a'; ctx.fillText('ℝ 안에서 x² + 1 = 0 은 판별식 0 − 4 = '+(0-4)+' < 0 이라 실근이 없습니다  →  ℂ', cx, by+66);
      E.big('ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ', '수의 확장 여정 — 1장 자연수에서 복소수까지. ℚ·ℝ·ℂ는 사칙연산이 닫힌 "체(field)"'); }
  },

  // ══════════ 26.3 확률분포와 평균 ══════════
  { id:'ch26_03',
    enter:function(E){ this.s={s:1}; E.Plot.range(-4,4,-0.1,1.0).lab('값','밀도');
      E.controls('<div class="ctrl"><label>표준편차 σ</label><input type="range" id="ss" min="0.5" max="2" step="0.25" value="1"><output id="sso">1</output></div>');
      var self=this; E.bind('#ss','input',function(e){ self.s.s=+e.target.value; document.getElementById('sso').textContent=(+e.target.value); E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s.s, ctx=E.ctx; P.axes();
      function dens(x){ return Math.exp(-x*x/(2*s*s))/(s*Math.sqrt(2*Math.PI)); }
      // ±2σ 구간 아래 넓이를 옅게 칠한다
      ctx.fillStyle='rgba(122,184,255,0.18)'; ctx.beginPath(); ctx.moveTo(P.X(-2*s),P.Y(0));
      for(var u=-2*s;u<=2*s+1e-9;u+=s/20) ctx.lineTo(P.X(u),P.Y(dens(u))); ctx.lineTo(P.X(2*s),P.Y(0)); ctx.closePath(); ctx.fill();
      P.curve(dens, '#7ab8ff');
      var peak=dens(0);   // 최댓값(밀도) 실계산
      ctx.fillStyle='#7ab8ff'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('밀도 f(x)', P.X(1.1), P.Y(dens(1.1))-6);
      // 평균(중심)
      ctx.strokeStyle='rgba(255,178,122,0.6)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(P.X(0),P.Y(0)); ctx.lineTo(P.X(0),P.Y(0.95)); ctx.stroke(); ctx.setLineDash([]);
      // 위치를 아래로 내려 좌상단의 '밀도' 축 이름 라벨과 안 겹치게
      ctx.fillStyle='#ffb27a'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('평균 μ = 0', P.X(0), P.Y(0.95)+22);
      // 넓이를 잘게 쪼개 더해(직사각형 합) 확인: 전체, ±σ, ±2σ
      function area(a,b){ var n=4000, h=(b-a)/n, t=0; for(var i=0;i<n;i++) t+=dens(a+(i+0.5)*h)*h; return t; }
      var tot=area(-10*s,10*s), a1=area(-s,s), a2=area(-2*s,2*s);
      ctx.fillStyle='#cfcdc6'; ctx.font='12px sans-serif'; ctx.fillText('최고밀도 f(0) = '+peak.toFixed(3), P.X(0), P.geom().bot+22);
      ctx.fillText('곡선 아래 전체 넓이 = '+tot.toFixed(4)+'  ·  μ±σ 안 = '+a1.toFixed(4)+'  ·  μ±2σ 안(칠한 곳) = '+a2.toFixed(4), P.X(0), P.geom().bot+42);
      E.big('정규분포 N(0, σ²),  σ = '+s, '확률분포 — 종 모양 곡선. 평균=중심, σ=퍼짐. 곡선 아래 전체 넓이=1(19장 적분!). 큰수의법칙·통계의 정점'); }
  },

  // ══════════ 26.4 "전부"와 "존재" (한정기호) ══════════
  { id:'ch26_04',
    enter:function(E){ this.s={mode:0}; E.setOn([]); },
    tap:function(E){ this.s.mode=(this.s.mode+1)%3; E.blip(440+this.s.mode*80,0.15); },
    draw:function(E){ var ctx=E.ctx, m=this.s.mode, cx=E.W/2, cy=E.H*0.40, n=6, R=Math.min(130,E.H*0.18);
      if(m<2){
        var cnt=0;
        for(var i=0;i<n;i++){ var t=-Math.PI/2+i*TAU/n, x=cx+R*Math.cos(t), y=cy+R*Math.sin(t);
          var ok = m===0? true : (i===2);  // ∀: 모두 / ∃: 하나
          if(ok) cnt++;
          ctx.fillStyle=ok?'rgba(143,227,181,0.5)':'rgba(255,255,255,0.08)'; ctx.strokeStyle=ok?'#8fe3b5':'rgba(255,255,255,0.25)'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.arc(x,y,22,0,TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle=ok?'#8fe3b5':'#6f6e7a'; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(ok?'✓':'·',x,y); ctx.textBaseline='alphabetic'; }
        ctx.textAlign='center'; ctx.font='600 14px sans-serif'; ctx.fillStyle='#ffb27a';
        if(m===0) ctx.fillText('✓ 가 '+cnt+'/'+n+' 개 → ∀(모두 참)', cx, cy+R+46);
        else { ctx.fillText('✓ 가 '+cnt+'/'+n+' 개 → ∃(하나라도 있음)은 참, ∀(모두 참)는 거짓', cx, cy+R+46);
          ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.fillText('"모두 참"의 부정 = 참이 아닌 것(·)이 하나 존재  (¬∀ = ∃¬)', cx, cy+R+68); }
      } else {
        // 순서가 다르면 다른 주장: 관계 R(x,y) : x + y = 4,  x,y ∈ {1,2,3}
        var vals=[1,2,3], cw=70, ch=44, gx=cx-cw*1.5, gy=cy-ch*1.5, rows=[], cols=[0,0,0];
        ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillStyle='#9b99a3'; ctx.fillText('x \\ y', gx-cw*0.45, gy-ch*0.5);
        for(var a=0;a<3;a++){ ctx.fillStyle='#9b99a3'; ctx.fillText(vals[a], gx+(a+0.5)*cw, gy-ch*0.5); }
        for(var r=0;r<3;r++){ var anyRow=false; ctx.fillStyle='#9b99a3'; ctx.fillText(vals[r], gx-cw*0.45, gy+(r+0.5)*ch);
          for(var c=0;c<3;c++){ var ok2=(vals[r]+vals[c]===4); if(ok2){ anyRow=true; cols[c]++; }
            var x2=gx+(c+0.5)*cw, y2=gy+(r+0.5)*ch;
            ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1; ctx.strokeRect(x2-cw/2,y2-ch/2,cw,ch);
            ctx.fillStyle=ok2?'#8fe3b5':'#6f6e7a'; ctx.fillText(ok2?'✓':'·', x2, y2); }
          rows.push(anyRow); }
        ctx.textBaseline='alphabetic';
        var allEx=rows.every(function(v){return v;}), exAll=cols.some(function(v){return v===3;});
        ctx.textAlign='center'; ctx.font='600 14px sans-serif'; ctx.fillStyle=allEx?'#8fe3b5':'#f0888a';
        ctx.fillText('∀x ∃y : x+y=4  →  '+(allEx?'참 (x마다 짝 y가 따로 있음)':'거짓'), cx, gy+3*ch+30);
        ctx.fillStyle=exAll?'#8fe3b5':'#f0888a';
        ctx.fillText('∃y ∀x : x+y=4  →  '+(exAll?'참':'거짓 (모든 x와 동시에 맞는 y 하나는 없음)'), cx, gy+3*ch+54);
      }
      E.tapHint(E.W/2, cy+R+50, '▶ ∀ (전부) / ∃ (존재) / 순서 비교', true);
      E.big(m===0?'∀x : 모든 것에 대해 참 (전칭)':m===1?'∃x : 적어도 하나 존재 (존재)':'∀∃ 와 ∃∀ 는 다른 주장', '한정기호 — 수학 명제의 두 기둥. "모든"과 "어떤"의 정확한 구별이 모든 정의·증명의 언어입니다'); }
  },

  // ══════════ 26 여정의 끝 ══════════
  { id:'ch26_05',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, cy=E.H*0.44, items=['수','식','함수','도형','벡터','미분','적분','확률','무한'], R=Math.min(150,E.H*0.22);
      // 별자리처럼 연결
      var pts=items.map(function(s,i){ var t=-Math.PI/2+i*TAU/items.length; return [cx+R*Math.cos(t),cy+R*Math.sin(t),s]; });
      ctx.strokeStyle='rgba(122,184,255,0.3)'; ctx.lineWidth=1.5; ctx.beginPath();
      for(var i=0;i<pts.length;i++){ if(i===0)ctx.moveTo(pts[i][0],pts[i][1]); else ctx.lineTo(pts[i][0],pts[i][1]); } ctx.closePath(); ctx.stroke();
      for(var k=0;k<pts.length;k++){ var bl=0.5+0.5*Math.sin(E.frame*0.05+k); ctx.globalAlpha=0.5+0.5*bl;
        ctx.fillStyle='#ffb27a'; ctx.beginPath(); ctx.arc(pts[k][0],pts[k][1],5,0,TAU); ctx.fill(); ctx.globalAlpha=1;
        ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(pts[k][2], pts[k][0], pts[k][1]-12); }
      ctx.fillStyle='#ffd9bd'; ctx.font='600 18px sans-serif'; ctx.textAlign='center'; ctx.fillText('🎓', cx, cy+5);
      E.big('수학의 여정 — 완주!', '하나의 화면이 모양을 바꿔 여기까지 왔습니다. 수→무한, 26장 전부 연결된 하나의 이야기. 다음은 알고리즘!'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
