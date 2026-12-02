/* 제5장 함수 — 5.1 함수와 그래프 · 5.2 이차함수 · 5.3 분수·무리함수
   동작(behavior)만. 텍스트(title/narr/more/문제)는 content/ch5.json */
(function(){
  function fmtLin(a,b){
    var ax=(a===0?'':(a===1?'x':a===-1?'−x':a+'x'));
    var bp=(b===0?(a===0?'0':''):(a===0?(b>0?''+b:'−'+(-b)):(b>0?' + '+b:' − '+(-b))));
    return 'y = '+ax+bp;
  }

  function sgn(v){ v=Math.round(v*100)/100; return v<0?'−'+(-v):''+v; }                  // 음수는 −(유니코드 마이너스)
  function shiftX(p){ return p===0?'x':(p>0?'(x − '+p+')':'(x + '+(-p)+')'); }            // (x − p) · p<0 이면 (x + |p|)
  function addQ(q){ return q===0?'':(q>0?' + '+q:' − '+(-q)); }

  var scenes=[

  // 5.1a 함수란 — 입력→출력 상자
  { id:'ch5_01',
    enter:function(E){ this.s={x:1,mode:0}; E.setOn([]);
      E.controls('<div class="ctrl"><label>입력 x</label><input type="range" id="fx" min="-3" max="3" step="1" value="1"><output id="fo">1</output></div>');
      var self=this; E.bind('#fx','input',function(e){ self.s.x=+e.target.value; document.getElementById('fo').textContent=e.target.value; E.blip(420+self.s.x*40,0.1); }); },
    tap:function(E){ this.s.mode=1-this.s.mode; E.blip(this.s.mode?300:460,0.12); },
    draw:function(E){ var ctx=E.ctx, s=this.s, x=s.x, m=s.mode, cx=E.W/2, cy=E.H*0.46;
      // 규칙 0: f(x)=2x+1 (입력 하나 → 출력 하나) · 규칙 1: y²=x (입력 하나 → 출력 둘 또는 없음 = 함수 아님)
      var ys=m?(x>0?[Math.sqrt(x),-Math.sqrt(x)]:(x===0?[0]:[])):[2*x+1];
      function node(nx,ny,val,col){ ctx.globalAlpha=0.18; ctx.fillStyle=col; ctx.beginPath(); ctx.arc(nx,ny,30,0,7); ctx.fill(); ctx.globalAlpha=1;
        ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(nx,ny,30,0,7); ctx.stroke();
        ctx.fillStyle=col; ctx.font='600 20px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(val,nx,ny); ctx.textBaseline='alphabetic'; }
      var bw=190, bh=84;
      ctx.fillStyle='rgba(255,178,122,0.14)'; ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2.5;
      if(ctx.roundRect){ctx.beginPath();ctx.roundRect(cx-bw/2,cy-bh/2,bw,bh,12);ctx.fill();ctx.stroke();}else{ctx.fillRect(cx-bw/2,cy-bh/2,bw,bh);ctx.strokeRect(cx-bw/2,cy-bh/2,bw,bh);}
      ctx.fillStyle='#ffb27a'; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(m?'y² = x':'f(x) = 2x + 1', cx, cy); ctx.textBaseline='alphabetic';
      function arrow(x1,y1,x2,y2){ ctx.strokeStyle=E.COL.txt; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
        var a=Math.atan2(y2-y1,x2-x1); ctx.fillStyle=E.COL.txt; ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-9*Math.cos(a-0.5),y2-9*Math.sin(a-0.5)); ctx.lineTo(x2-9*Math.cos(a+0.5),y2-9*Math.sin(a+0.5)); ctx.fill(); }
      node(cx-205,cy,x,'#7ab8ff'); arrow(cx-172,cy,cx-bw/2-6,cy);
      var oy=(ys.length===2?[cy-46,cy+46]:[cy]);
      ys.forEach(function(v,i){ arrow(cx+bw/2+6,cy+(oy[i]-cy)*0.3,cx+172,oy[i]); node(cx+205,oy[i],sgn(v),'#8fe3b5'); });
      if(!ys.length){ ctx.fillStyle='#f4a0c0'; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.fillText('출력 없음',cx+205,cy+5); }
      ctx.fillStyle=E.COL.txt; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('입력 (input)',cx-205,cy+52); ctx.fillText('출력 (output)',cx+205,cy+(ys.length===2?96:52));
      if(m){ ctx.fillStyle='#f4a0c0'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.fillText('입력 하나에 출력이 둘이거나 없으면 함수가 아닙니다', cx, cy-bh/2-34); }
      E.tapHint(E.W/2, cy+bh/2+70, '화면 탭 = '+(m?'f(x) = 2x + 1 로 돌아가기':'함수가 아닌 규칙 보기'), true);
      if(m) E.big('y² = '+x+'  →  '+(ys.length===2?'y = '+sgn(ys[0])+' 또는 '+sgn(ys[1]):(ys.length===1?'y = 0':'출력 없음')), '함수가 아닌 규칙');
      else E.big('f('+x+') = 2·'+x+' + 1 = '+sgn(ys[0]), '입력 x = '+x+' → 출력 '+sgn(ys[0])); }
  },

  // 5.1b 일차함수 그래프
  { id:'ch5_02',
    enter:function(E){ this.s={a:1,b:1}; E.Plot.range(-7.5,7.5,-5,5).lab('x','y');   // 15:10 = 플롯 박스 비율 → 가로·세로 눈금 길이 같음
      E.controls('<div class="ctrl"><label>기울기 a</label><input type="range" id="la" min="-2" max="2" step="1" value="1"><output id="lao">1</output><label style="margin-left:14px">y절편 b</label><input type="range" id="lb" min="-3" max="3" step="1" value="1"><output id="lbo">1</output></div>');
      var self=this; E.bind('#la','input',function(e){ self.s.a=+e.target.value; document.getElementById('lao').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#lb','input',function(e){ self.s.b=+e.target.value; document.getElementById('lbo').textContent=e.target.value; E.blip(400,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, a=s.a, b=s.b; P.axes();
      P.curve(function(x){return a*x+b;}, '#7ab8ff');
      P.dot(0,b,'#ffb27a',null); E.ctx.fillStyle='#ffb27a'; E.ctx.font='600 14px sans-serif'; E.ctx.textAlign='left'; E.ctx.fillText('y절편 (0, '+(b<0?'−'+(-b):b)+')', P.X(0)+12, P.Y(b)+(b>=0?-12:20));   // 라벨은 y축 눈금이 없는 오른쪽으로 var bl=E.blink(); E.ctx.globalAlpha=bl; P.dot(1,a+b,'#8fe3b5','(1, '+(a+b)+')'); E.ctx.globalAlpha=1;
      E.big(fmtLin(a,b), '기울기 a = '+a+' · y절편 b = '+b); }
  },

  // 5.2a 이차함수
  { id:'ch5_03',
    enter:function(E){ this.s={a:1,b:0,c:-2}; E.Plot.range(-5,5,-6,8).lab('x','y');
      E.controls('<div class="ctrl"><label>a</label><input type="range" id="qa" min="-2" max="2" step="0.5" value="1"><output id="qao">1</output><label style="margin-left:12px">b</label><input type="range" id="qb" min="-4" max="4" step="1" value="0"><output id="qbo">0</output><label style="margin-left:12px">c</label><input type="range" id="qc" min="-4" max="4" step="1" value="-2"><output id="qco">-2</output></div>');
      var self=this;
      E.bind('#qa','input',function(e){ self.s.a=+e.target.value; document.getElementById('qao').textContent=e.target.value; E.blip(480,0.1); });
      E.bind('#qb','input',function(e){ self.s.b=+e.target.value; document.getElementById('qbo').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#qc','input',function(e){ self.s.c=+e.target.value; document.getElementById('qco').textContent=e.target.value; E.blip(400,0.1); });
      var el=document.getElementById('qc'); if(el) el.value='-2'; E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, a=s.a, b=s.b, c=s.c; P.axes();
      P.curve(function(x){return a*x*x+b*x+c;}, '#7ab8ff');
      if(a!==0){ var h=-b/(2*a), k=a*h*h+b*h+c; var hT=sgn(h), kT=sgn(k), ctx5=E.ctx;
        var inside=(h>=P.xmin&&h<=P.xmax&&k>=P.ymin&&k<=P.ymax);
        if(inside){ ctx5.globalAlpha=E.blink(); P.dot(h,k,'#8fe3b5',null);
          var vpx=P.X(h), vpy=P.Y(k);
          ctx5.fillStyle='#8fe3b5'; ctx5.font='600 14px sans-serif';
          ctx5.textAlign = h>=0 ? 'left' : 'right';   // y축 왼쪽 점이면 라벨을 왼쪽으로 펼쳐 y축 눈금열과 안 겹치게
          ctx5.fillText('꼭짓점 ('+hT+', '+kT+')', vpx+(h>=0?12:-12), vpy+(k<0?24:-16));   // x축 눈금 줄(축 아래)을 피해 축에서 먼 쪽에 둠
          ctx5.globalAlpha=1; }
        else { ctx5.fillStyle='#8fe3b5'; ctx5.font='600 14px sans-serif'; ctx5.textAlign='left';
          ctx5.fillText('꼭짓점 ('+hT+', '+kT+') 은 그래프 범위 밖입니다', P.geom().left+12, P.geom().top+22); }
        ctx5.fillStyle='#cfcdc6'; ctx5.font='13px sans-serif'; ctx5.textAlign='left';
        ctx5.fillText('h = −b/2a = '+hT, P.geom().left+12, P.geom().top+(inside?22:44)); ctx5.fillText('k = a·h² + b·h + c = '+kT, P.geom().left+12, P.geom().top+(inside?40:62)); }
      var aL=(a===0?'0':a===1?'':a===-1?'−':a);
      var bx=(b?((b>0?' + '+(b===1?'':b):' − '+(b===-1?'':(-b)))+'x'):'');
      E.big('y = '+aL+'x²'+bx+(c?(c>0?' + '+c:' − '+(-c)):''), a===0?'a = 0 이면 직선! (이차함수 아님)':'a: 폭·방향 · c: 상하 이동'); }
  },

  // 5.2b 꼭짓점·축
  { id:'ch5_04',
    enter:function(E){ this.s={a:1,p:1,q:-2}; E.Plot.range(-5,5,-6,6).lab('x','y');
      E.controls('<div class="ctrl"><label>a (폭·방향)</label><input type="range" id="va" min="-2" max="2" step="0.5" value="1"><output id="vao">1</output><label style="margin-left:14px">p (가로)</label><input type="range" id="vp" min="-3" max="3" step="1" value="1"><output id="vpo">1</output><label style="margin-left:14px">q (세로)</label><input type="range" id="vq" min="-4" max="4" step="1" value="-2"><output id="vqo">-2</output></div>');
      var self=this; E.bind('#va','input',function(e){ self.s.a=+e.target.value; document.getElementById('vao').textContent=e.target.value; E.blip(460,0.1); });
      E.bind('#vp','input',function(e){ self.s.p=+e.target.value; document.getElementById('vpo').textContent=e.target.value; E.blip(440,0.1); });
      E.bind('#vq','input',function(e){ self.s.q=+e.target.value; document.getElementById('vqo').textContent=e.target.value; E.blip(400,0.1); });
      var el=document.getElementById('vq'); if(el) el.value='-2'; E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, a=s.a, p=s.p, q=s.q, ctx=E.ctx; P.axes();
      ctx.strokeStyle='rgba(143,227,181,0.5)'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(P.X(p),P.Y(6)); ctx.lineTo(P.X(p),P.Y(-6)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='rgba(143,227,181,0.85)'; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('축 x = '+sgn(p), P.X(p), P.Y(6)+14);
      P.curve(function(x){return a*(x-p)*(x-p)+q;}, '#7ab8ff');
      E.ctx.globalAlpha=E.blink(); P.dot(p,q,'#8fe3b5',null);
      var vpx4=P.X(p), vpy4=P.Y(q);
      ctx.fillStyle='#8fe3b5'; ctx.font='600 14px sans-serif';
      ctx.textAlign = p>=0 ? 'left' : 'right';   // y축 왼쪽 점이면 라벨을 왼쪽으로 펼쳐 y축 눈금열과 안 겹치게
      ctx.fillText('꼭짓점 ('+sgn(p)+', '+sgn(q)+')', vpx4+(p>=0?12:-12), vpy4+(q<0?24:-16));
      E.ctx.globalAlpha=1;
      // 꼭짓점 꼴을 펼치면 일반형: a(x−p)²+q = a·x² + (−2ap)·x + (a·p²+q)
      var B=-2*a*p, C=a*p*p+q;
      ctx.fillStyle='#cfcdc6'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('펼치면  b = −2ap = '+sgn(B), P.geom().left+12, P.geom().top+22); ctx.fillText('c = ap² + q = '+sgn(C), P.geom().left+12, P.geom().top+40);
      if(a===0){ ctx.fillStyle='#f4a0c0'; ctx.fillText('a = 0 이면 직선 y = q 입니다', P.geom().left+12, P.geom().top+58); }
      E.big('y = '+(a===1?'':a===-1?'−':sgn(a))+shiftX(p)+'²'+addQ(q), '꼭짓점 ('+sgn(p)+', '+sgn(q)+') · 축 x = '+sgn(p)); }
  },

  // 5.3a 분수함수
  { id:'ch5_05',
    enter:function(E){ this.s={k:2}; E.Plot.range(-7.5,7.5,-5,5).lab('x','y');
      E.controls('<div class="ctrl"><label>k</label><input type="range" id="rk" min="-4" max="4" step="1" value="2"><output id="rko">2</output></div>');
      var self=this; E.bind('#rk','input',function(e){ self.s.k=+e.target.value; document.getElementById('rko').textContent=e.target.value; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, k=s.k, ctx=E.ctx; P.axes();
      P.curve(function(x){ return Math.abs(x)<0.0001? (1/0) : k/x; }, '#7ab8ff');
      if(k!==0){ var lx=(k>0?2.6:-2.6), ly=k/lx; ctx.fillStyle='#7ab8ff'; ctx.font='600 14px sans-serif'; ctx.textAlign=(k>0?'left':'right'); ctx.fillText('y = '+k+'/x', P.X(lx)+(k>0?8:-8), P.Y(ly)); }
      // 점근선 표시(x축·y축): 곡선이 한없이 가까워지는 두 직선을 분홍 점선으로 겹쳐 그림
      var g=P.geom(); ctx.strokeStyle='rgba(244,160,192,0.85)'; ctx.lineWidth=2; ctx.setLineDash([6,5]);
      ctx.beginPath(); ctx.moveTo(P.X(0),g.top); ctx.lineTo(P.X(0),g.bot); ctx.moveTo(g.left,P.Y(0)); ctx.lineTo(g.right,P.Y(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle='rgba(244,160,192,0.85)'; ctx.font='600 12px sans-serif';
      ctx.textAlign='left'; ctx.fillText('점근선 y축', P.X(0)+6, P.geom().top+34);
      ctx.fillText('점근선 x축', P.X(P.xmax)-72, P.Y(0)-6);
      E.big('y = '+k+' / x', k===0?'k = 0 이면 y = 0':'점근선(asymptote): x축, y축'); }
  },

  // 5.3b 무리함수
  { id:'ch5_06',
    enter:function(E){ this.s={p:0}; E.Plot.range(-2,7,-1,5).lab('x','y');
      E.controls('<div class="ctrl"><label>가로 이동 p</label><input type="range" id="sp" min="0" max="4" step="1" value="0"><output id="spo">0</output></div>');
      var self=this; E.bind('#sp','input',function(e){ self.s.p=+e.target.value; document.getElementById('spo').textContent=e.target.value; E.blip(440,0.1); }); E.setOn([]); },
    draw:function(E){ var P=E.Plot, s=this.s, p=s.p, ctx=E.ctx; P.axes();
      P.curve(function(x){ return x>=p? Math.sqrt(x-p): (0/0); }, '#7ab8ff');
      var lx=Math.min(p+3.5,6.2); if(true){ ctx.fillStyle='#7ab8ff'; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('y = √(x − '+p+')', P.X(lx)+6, P.Y(Math.sqrt(lx-p))); }
      E.ctx.globalAlpha=E.blink(); P.dot(p,0,'#8fe3b5','시작 ('+p+', 0)'); E.ctx.globalAlpha=1;
      E.big('y = √(x − '+p+')', '정의역: x ≥ '+p+' 에서만'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
