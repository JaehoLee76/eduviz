/* 제1장 실수 — 1.1 실수의 분류
   하나의 화면이 morph되며: 자연수 → 정수 → 유리수 → 무리수(√2) → 실수
*/
(function(){
  var KO=['영','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'];
  var ROOT2='1.41421356237';

  function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ var t=b; b=a%b; a=t; } return a; }

  // 에라토스테네스의 체: 거르는 과정을 순서대로 (소수 선택 → 그 배수 지우기)
  function buildSieve(N){ var st={}, acts=[];
    for(var p=2;p*p<=N;p++){ if(st[p]) continue; st[p]='prime'; acts.push({t:'prime',n:p,by:p});
      for(var m=p*p;m<=N;m+=p){ if(!st[m]){ st[m]='composite'; acts.push({t:'cross',n:m,by:p}); } } }
    for(var n=2;n<=N;n++){ if(!st[n]){ st[n]='prime'; acts.push({t:'prime',n:n,by:0}); } }
    return acts; }

  var scenes = [

  // ── 도입 ──────────────────────────────────────────────
  { id:'ch1_01',
    enter:function(E){ E.big(null); this.layout(E); },
    layout:function(E){ var L=[],n=12,R=Math.min(170,E.W*0.22);
      for(var i=0;i<n;i++) L.push({x:E.W/2+Math.cos(i/n*6.283)*R, y:E.H*0.5+Math.sin(i/n*6.283)*R, col:'rgba(255,255,255,0.5)'});
      E.setOn(L);
    }
  },

  // ── 자연수 ────────────────────────────────────────────
  { id:'ch1_02',
    enter:function(E){ this.s={n:1}; E.NL.range(0,11); this.layout(E); },
    layout:function(E){ var n=this.s.n, L=[]; for(var k=1;k<=n;k++) L.push({x:E.NL.px(k), y:E.NL.yy()}); E.setOn(L,E.COL.accent); E.big(n, KO[n]); },
    back:function(E){ E.NL.step(); E.NL.draw({integers:true}); },
    tap:function(E){ if(this.s.n<10){ this.s.n++; E.blip(440+this.s.n*40,0.2); this.layout(E);} else E.blip(220,0.2); }
  },

  // ── 정수 ──────────────────────────────────────────────
  { id:'ch1_03',
    enter:function(E){ this.s={val:0,drag:false}; E.NL.range(-6,6); E.big(null);
      var L=[]; for(var v=-6;v<=6;v++){ if(v===0) continue; L.push({x:E.NL.px(v),y:E.NL.yy(),r:4,col:'rgba(230,228,220,0.5)'}); } E.setOn(L); },
    layout:function(E){ var L=[]; for(var v=-6;v<=6;v++){ if(v===0) continue; L.push({x:E.NL.px(v),y:E.NL.yy(),r:4,col:'rgba(230,228,220,0.5)'}); } E.setOn(L); },
    back:function(E){ E.NL.step(); E.NL.draw(); },
    draw:function(E){ var s=this.s; E.NL.marker(s.val, E.COL.accent, s.val); },
    down:function(E,x,y){ if(Math.abs(x-E.NL.px(this.s.val))<30 && Math.abs(y-E.NL.yy())<46) this.s.drag=true; },
    move:function(E,x){ if(this.s.drag){ var v=Math.max(-6,Math.min(6,Math.round(E.NL.val(x)))); if(v!==this.s.val){ this.s.val=v; E.blip(330+v*28,0.14);} } },
    up:function(){ this.s.drag=false; }
  },

  // ── 유리수 ────────────────────────────────────────────
  { id:'ch1_04',
    enter:function(E){ this.s={D:2}; E.NL.range(0,1); E.big(null);
      E.controls('<div class="ctrl"><label>분모 최대</label><input type="range" id="Ds" min="2" max="20" step="1" value="2"><output id="Do">2</output></div>');
      var self=this; E.bind('#Ds','input',function(e){ self.s.D=+e.target.value; document.getElementById('Do').textContent=e.target.value; E.blip(300+self.s.D*25,0.1); });
      E.setOn([]); },
    back:function(E){ E.NL.step(); E.NL.draw({integers:true}); },
    draw:function(E){ var s=this.s, y=E.NL.yy(), ctx=E.ctx, cnt=0, seen={};
      for(var d=2; d<=s.D; d++){ for(var k=1;k<d;k++){ if(gcd(k,d)!==1) continue; var v=k/d; var key=v.toFixed(6); if(seen[key])continue; seen[key]=1; cnt++;
        var x=E.NL.px(v); ctx.fillStyle=E.COL.blue; ctx.globalAlpha=0.85; ctx.beginPath(); ctx.arc(x,y,3.2,0,7); ctx.fill(); ctx.globalAlpha=1; } }
      // 0,1 강조
      ctx.fillStyle=E.COL.accent; [0,1].forEach(function(v){ ctx.beginPath(); ctx.arc(E.NL.px(v),y,6,0,7); ctx.fill(); });
      ctx.fillStyle=E.COL.txt; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('0',E.NL.px(0),y+26); ctx.fillText('1',E.NL.px(1),y+26);
      ctx.fillStyle=E.COL.txt; ctx.font='14px sans-serif'; ctx.fillText('0과 1 사이 분수의 점 '+cnt+'개 (분모 '+s.D+' 이하, 같은 값은 한 번만)', E.W/2, y+60);
      E.big('+'+cnt, '0과 1 사이의 분수');
    }
  },

  // ── 무리수 √2 ─────────────────────────────────────────
  { id:'ch1_05',
    enter:function(E){ this.s={dig:3,t:0,auto:false}; E.NL.range(1,2); E.big(null); E.setOn([]); },
    tap:function(E){ var s=this.s; if(s.dig>=ROOT2.length){ s.dig=3; s.auto=false; E.blip(340,0.12); } else { s.dig++; s.auto=false; E.blip(500+s.dig*24,0.12); } },
    back:function(E){ E.NL.step(); E.NL.draw({integers:true}); },
    draw:function(E){ var ctx=E.ctx, s=this.s;
      // 단위 정사각형 + 대각선
      var side=Math.min(130,E.H*0.18), ox=E.W/2-side/2, oy=E.H*0.33;
      ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=2; ctx.strokeRect(ox,oy,side,side);
      ctx.strokeStyle=E.COL.accent; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(ox,oy+side); ctx.lineTo(ox+side,oy); ctx.stroke();
      ctx.fillStyle=E.COL.txt; ctx.font='13px sans-serif'; ctx.textAlign='center';
      ctx.fillText('1', ox+side/2, oy+side+18); ctx.fillText('1', ox-14, oy+side/2);
      ctx.fillStyle=E.COL.accent; ctx.font='600 16px sans-serif'; ctx.fillText('√2', ox+side/2+18, oy+side/2-6);
      // 수직선 위 √2 위치 (1.4142)
      var v=1.41421356; E.NL.marker(v, E.COL.accent, null);
      ctx.fillStyle=E.COL.txt; ctx.font='13px sans-serif'; ctx.fillText('1.4', E.NL.px(1.4), E.NL.yy()+26); ctx.fillText('1.5', E.NL.px(1.5), E.NL.yy()+26);
      // 자릿수: D=한 자리씩, S=자동
      if(s.auto){ s.t++; if(s.t%14===0 && s.dig<ROOT2.length) s.dig++; if(s.dig>=ROOT2.length) s.auto=false; }
      var doneAll=s.dig>=ROOT2.length;
      ctx.fillStyle='#9b99a3'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('소수점 아래 '+(s.dig-2)+'자리까지 보임 — 자릿수만으로는 순환 여부를 판정할 수 없습니다(증명이 필요합니다)', E.W/2, E.NL.yy()+54);
      E.tapHint(E.W/2, E.NL.yy()+82, doneAll?'↻ 처음부터 (D)':'▶ 다음 자리 D · 자동 S', !doneAll);   // 수직선·자리 숫자 아래로
      E.big('√2 = '+ROOT2.slice(0,s.dig)+'<span style="color:#6f6e7a">…</span>', '분수로는 못 쓰는 수');
    }
  },

  // ── 실수 (완성 + 분류) ────────────────────────────────
  { id:'ch1_06',
    enter:function(E){ this.s={t:0}; E.NL.range(-5,5); E.big(null);
      this.edges=[[0,1],[0,2],[1,3],[1,4],[3,5],[2,6]]; this.layout(E); },
    layout:function(E){
      var cx=E.W/2, top=E.H*0.26, vg=Math.min(90,E.H*0.10), gap=Math.min(150,Math.max(85,E.W*0.18)), L=[];
      this.nodes=[
        {x:cx, y:top, t:'실수', c:E.COL.accent},
        {x:cx-gap, y:top+vg, t:'유리수', c:E.COL.blue},
        {x:cx+gap, y:top+vg, t:'무리수', c:E.COL.pink},
        {x:cx-gap*1.6, y:top+vg*2, t:'정수', c:E.COL.blue},
        {x:cx-gap*0.5, y:top+vg*2, t:'정수 아닌 분수', c:E.COL.blue},
        {x:cx-gap*1.6, y:top+vg*3, t:'자연수', c:E.COL.green},
        {x:cx+gap, y:top+vg*2, t:'√2, π …', c:E.COL.pink}
      ];
      for(var i=0;i<this.nodes.length;i++) L.push({x:this.nodes[i].x, y:this.nodes[i].y, r:9, col:this.nodes[i].c});
      E.setOn(L);
    },
    back:function(E){ var ctx=E.ctx;
      // 채워진 실수선 (연속 강조)
      var y=E.H*0.80; ctx.strokeStyle='rgba(255,178,122,0.35)'; ctx.lineWidth=8; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(70,y); ctx.lineTo(E.W-50,y); ctx.stroke();
      ctx.strokeStyle=E.COL.faint; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(60,y); ctx.lineTo(E.W-40,y); ctx.stroke();
      ctx.fillStyle=E.COL.txt; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('모든 점이 실수 (빈틈 없음)', E.W/2, y+28);
    },
    draw:function(E){ var ctx=E.ctx, N=this.nodes, ED=this.edges; if(!N) return;
      ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1.5;
      for(var e=0;e<ED.length;e++){ var a=N[ED[e][0]], b=N[ED[e][1]]; ctx.beginPath(); ctx.moveTo(a.x,a.y+30); ctx.lineTo(b.x,b.y-12); ctx.stroke(); }
      ctx.textAlign='center'; ctx.font='600 15px sans-serif';
      for(var i=0;i<N.length;i++){ ctx.fillStyle=N[i].c; ctx.fillText(N[i].t, N[i].x, N[i].y+30); }
    }
  },

  // ══════════ 1.2 실수의 연산과 대소 ══════════
  { id:'ch1_07',
    enter:function(E){ this.s={a:2,b:3,op:1}; E.NL.range(-10,10); E.big(null);
      E.controls('<div class="ctrl"><label>연산</label><input type="range" id="sop" min="0" max="1" step="1" value="1"><output id="oop">+</output><label style="margin-left:16px">a</label><input type="range" id="sa" min="-5" max="5" step="1" value="2"><output id="oa">2</output><label style="margin-left:16px">b</label><input type="range" id="sb" min="-5" max="5" step="1" value="3"><output id="ob">3</output></div>');
      var self=this; E.bind('#sop','input',function(e){ self.s.op=(+e.target.value)?1:-1; document.getElementById('oop').textContent=self.s.op>0?'+':'\u2212'; E.blip(self.s.op>0?520:400,0.1); });
      E.bind('#sa','input',function(e){ self.s.a=+e.target.value; document.getElementById('oa').textContent=e.target.value; E.blip(440+self.s.a*20,0.1); });
      E.bind('#sb','input',function(e){ self.s.b=+e.target.value; document.getElementById('ob').textContent=e.target.value; E.blip(440+self.s.b*20,0.1); });
      E.setOn([]); },
    back:function(E){ E.NL.step(); E.NL.draw(); },
    draw:function(E){ var s=this.s, ctx=E.ctx, y=E.NL.yy(), d=s.op*s.b, end=s.a+d, x1=E.NL.px(s.a), x2=E.NL.px(end);
      function sg(v){ return v<0?'\u2212'+(-v):''+v; }       // 음수는 \u2212 기호로
      function par(v){ return v<0?'(\u2212'+(-v)+')':''+v; }  // 연산 뒤의 음수는 괄호
      ctx.fillStyle='rgba(230,228,220,0.55)'; ctx.beginPath(); ctx.arc(x1,y,7,0,7); ctx.fill();
      ctx.fillStyle='rgba(230,228,220,0.8)'; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('a = '+sg(s.a), x1, y-16);
      var col=d>=0?E.COL.blue:E.COL.pink, mid=(x1+x2)/2, r=Math.abs(x2-x1)/2;
      var ry=Math.min(r,E.H*0.2);
      if(r>1){ ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(mid,y,r,ry,0,Math.PI,0,false); ctx.stroke();
        var dir=(d>=0?1:-1); ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x2,y); ctx.lineTo(x2-9*dir,y-6); ctx.lineTo(x2-9*dir,y+6); ctx.fill();
        ctx.fillStyle=col; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText((d>=0?'오른쪽 '+d+'칸':'왼쪽 '+(-d)+'칸'), mid, y-ry-6); }
      E.NL.marker(end, E.COL.accent, end);
      ctx.fillStyle=E.COL.txt; ctx.font='14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('a '+(s.op>0?'+':'\u2212')+' b = '+sg(s.a)+(s.op>0?' + ':' \u2212 ')+par(s.b)+' = '+sg(end), E.W/2, y+66);
      if(s.op<0) ctx.fillText('뺄셈을 덧셈으로 바꾸면 a + (\u2212b) = '+sg(s.a)+' + '+par(-s.b)+' = '+sg(end)+' — 같은 자리입니다', E.W/2, y+90);
      if(s.op<0&&s.b<0) ctx.fillText('음수를 빼면 \'왼쪽으로 걷기\'가 한 번 더 뒤집혀 오른쪽으로 갑니다', E.W/2, y+114);
      if(s.op>0&&s.b<0) ctx.fillText('음수를 더하면 왼쪽으로 걷습니다', E.W/2, y+90);
      E.big(sg(s.a)+' '+(s.op>0?'+':'\u2212')+' '+par(s.b)+' = '+sg(end), '수직선 위의 이동'); }
  },

  { id:'ch1_08',
    enter:function(E){ this.s={}; E.NL.range(-7,7); E.big(null); E.setOn([]);
      E.quiz({q:'−5 와 −3, 어느 쪽이 더 클까요?', choices:['−5','−3','같다'], answer:1, explain:'−3이 수직선에서 더 오른쪽 → 더 큽니다.'}); },
    back:function(E){ E.NL.step(); E.NL.draw(); },
    draw:function(E){ var ctx=E.ctx,y=E.NL.yy(); E.NL.dot(-5,E.COL.pink,8); E.NL.dot(-3,E.COL.blue,8);
      ctx.font='600 16px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle=E.COL.pink; ctx.fillText('−5',E.NL.px(-5),y-22);
      ctx.fillStyle=E.COL.blue; ctx.fillText('−3',E.NL.px(-3),y-22); }
  },

  // ══════════ 1.3 정수 ══════════
  { id:'ch1_09',
    enter:function(E){ this.s={n:12}; E.NL.range(0,13); E.big(null);
      E.controls('<div class="ctrl"><label>n</label><input type="range" id="sn" min="1" max="12" step="1" value="12"><output id="on">12</output></div>');
      var self=this; E.bind('#sn','input',function(e){ self.s.n=+e.target.value; document.getElementById('on').textContent=e.target.value; E.blip(300+self.s.n*30,0.12); });
      E.setOn([]); },
    back:function(E){ E.NL.step(); E.NL.draw({integers:true}); },
    draw:function(E){ var s=this.s, ctx=E.ctx, y=E.NL.yy(), divs=[], n=s.n;
      for(var k=1;k<=n;k++){ var isd=(n%k===0), x=E.NL.px(k);
        ctx.fillStyle=isd?E.COL.accent:'rgba(230,228,220,0.22)'; ctx.beginPath(); ctx.arc(x,y,isd?7:3.5,0,7); ctx.fill();
        if(isd) divs.push(k); }
      // 짝: k × (n/k) = n 인 두 약수를 호로 잇고 곱을 적는다(k ≤ √n 인 것만)
      var rmax=(n-1)/2*(E.NL.px(1)-E.NL.px(0)), pairs=[];
      for(var q=0;q<divs.length;q++){ var k2=divs[q], j2=n/k2; if(k2>j2) break; pairs.push([k2,j2]); }
      ctx.textAlign='center';
      for(var p=0;p<pairs.length;p++){ var a=pairs[p][0], b=pairs[p][1];
        if(a===b){ ctx.fillStyle=E.COL.green; ctx.font='600 13px sans-serif'; ctx.fillText(a+'\u00d7'+a+' (짝이 같은 수)', E.NL.px(a), y-20); continue; }
        var xa=E.NL.px(a), xb=E.NL.px(b), r=(xb-xa)/2, ry=E.H*(0.06+0.14*(rmax>0?r/rmax:0));
        ctx.strokeStyle=E.COL.green; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse((xa+xb)/2,y-8,r,ry,0,Math.PI,0,false); ctx.stroke();
        ctx.fillStyle=E.COL.green; ctx.font='600 13px sans-serif'; ctx.fillText(a+'\u00d7'+b+' = '+n, (xa+xb)/2, y-8-ry-6); }
      ctx.fillStyle=E.COL.txt; ctx.font='14px sans-serif'; ctx.fillText(n+'의 약수는 모두 '+divs.length+'개 — 곱이 '+n+'인 짝으로 묶입니다', E.W/2, y+54);
      E.big(divs.join('  \u00b7  '), n+'의 약수 ('+divs.length+'개)'); }
  },

  { id:'ch1_10',
    enter:function(E){ this.s={t:0,tgt:0,auto:false}; E.setOn([]);
      E.quiz({q:'다음 중 소수가 아닌 것은?', choices:['7','13','21','17'], answer:2, explain:'21 = 3 × 7 이라 소수가 아닙니다.'}); },
    tap:function(E){ var s=this.s, PH=66, END=PH*4+50, B=[0,26,PH+26,2*PH+26,3*PH+26,END];   // 설명 단위: 2·3·5·7 배수 삭제 완료 시점 → 소수 확정
      if(s.t>=END-0.5){ s.t=0; s.tgt=0; s.auto=false; E.blip(340,0.12); return; }
      var base=Math.max(s.t,s.tgt||0), nb=END; for(var i=0;i<B.length;i++){ if(B[i]>base+0.5){ nb=B[i]; break; } }
      s.tgt=nb; s.auto=false; E.blip(520,0.14); },
    draw:function(E){ var ctx=E.ctx, s=this.s, PH=66, PR=[2,3,5,7], PIDX={2:0,3:1,5:2,7:3}, END=PH*4+50;
      var tgt=s.auto?END:(s.tgt||0); if(s.t<tgt) s.t=Math.min(tgt,s.t+2); if(s.auto&&s.t>=END){ s.t=END; s.auto=false; }
      var cols=8, n0=2, N=49, cell=Math.min(52,(E.W-120)/cols,E.H*0.66/6), gw=cols*cell, ox=E.W/2-gw/2, oy=E.H*0.22;
      function spf(v){ for(var i=0;i<4;i++){ var p=PR[i]; if(v%p===0 && v!==p) return p; } return 0; }
      var curPhase=Math.floor(s.t/PH), pc=0;
      for(var v=n0;v<=N;v++){ var i2=v-n0, r=Math.floor(i2/cols), c=i2%cols, x=ox+c*cell, y=oy+r*cell;
        var sf=spf(v), d=0; if(sf>0) d=Math.max(0,Math.min(1,(s.t-PIDX[sf]*PH)/26));
        if(d<0.5) pc++;
        var R=Math.round(255+(120-255)*d), G=Math.round(178+(118-178)*d), B=Math.round(122+(110-122)*d);
        ctx.fillStyle='rgba('+R+','+G+','+B+','+(0.20-0.165*d)+')'; ctx.strokeStyle='rgba('+R+','+G+','+B+','+(0.9-0.72*d)+')'; ctx.lineWidth=1.5;
        ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x+4,y+4,cell-8,cell-8,6); else ctx.rect(x+4,y+4,cell-8,cell-8); ctx.fill(); ctx.stroke();
        ctx.fillStyle='rgba('+R+','+G+','+B+','+(1-0.72*d)+')'; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(v,x+cell/2,y+cell/2);
        if(d>0.5){ ctx.strokeStyle='rgba(226,75,74,'+((d-0.5)*2*0.55)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x+9,y+9); ctx.lineTo(x+cell-9,y+cell-9); ctx.stroke(); } }
      ctx.textBaseline='alphabetic';
      var gy=oy+6*cell+60;   // 격자 마지막 행 아래로 충분히(알약이 격자 안 가리게)
      if(s.t>=END) E.tapHint(E.W/2, gy, '↻ 처음부터 (D)', false);
      else if(!s.auto) E.tapHint(E.W/2, gy, s.t<=0?'▶ 다음 단계 D · 자동 S':'▶ 다음 단계 (D)', true);
      var ttl = (s.t<=0)?'에라토스테네스의 체' : (s.t>=END?'소수 '+pc+'개' : (curPhase<4?PR[curPhase]+'의 배수 삭제':'소수 확정!'));
      E.big(ttl, (s.t>=END)?'남은 주황색이 소수 (2~49)':(s.t<=0?'모두 주황색 — D로 한 단계씩':'배수가 어두워집니다')); }
  },

  // ══════════ 1.4 제곱근 ══════════
  { id:'ch1_11',
    enter:function(E){ this.s={A:9}; E.big(null);
      E.controls('<div class="ctrl"><label>넓이 a</label><input type="range" id="sA" min="1" max="25" step="1" value="9"><output id="oA">9</output></div>');
      var self=this; E.bind('#sA','input',function(e){ self.s.A=+e.target.value; document.getElementById('oA').textContent=e.target.value; E.blip(280+self.s.A*14,0.12); });
      E.setOn([]); },
    draw:function(E){ var s=this.s, ctx=E.ctx, side=Math.sqrt(s.A);
      var unit=Math.min(44,(E.H*0.40)/5), px=side*unit, cx=E.W/2, cy=E.H*0.56, ox=cx-px/2, oy=cy-px/2;
      ctx.fillStyle='rgba(255,178,122,0.14)'; ctx.strokeStyle=E.COL.accent; ctx.lineWidth=2.5;
      ctx.fillRect(ox,oy,px,px); ctx.strokeRect(ox,oy,px,px);
      ctx.fillStyle=E.COL.txt; ctx.font='14px sans-serif'; ctx.textAlign='center'; ctx.fillText('넓이 = '+s.A, cx, oy-14);
      ctx.fillStyle=E.COL.accent; ctx.font='600 15px sans-serif'; ctx.fillText('한 변 = √'+s.A+' = '+side.toFixed(3), cx, oy+px+24);
      E.big('√'+s.A, '정사각형 한 변의 길이'); }
  },

  { id:'ch1_12',
    enter:function(E){ this.s={step:0}; E.setOn([]);
      E.quiz({q:'√18 을 간단히 하면?', choices:['2√3','3√2','√6','9√2'], answer:1, explain:'18 = 9 × 2, √9 = 3 → 3√2'}); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(this.s.step?520:400,0.15); },
    draw:function(E){ var ctx=E.ctx, cx=E.W/2, step=this.s.step;
      var U=Math.min(92,E.W*0.12), r8=Math.sqrt(8), r2=Math.sqrt(2), h=26;
      var x0=cx-r8*U/2, yA=E.H*0.42, yB=E.H*0.58;
      if(step>=1){ ctx.fillStyle='#8fe3b5'; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.fillText('8 = 4 × 2   (4는 완전제곱수)', cx, E.H*0.30); }
      // 주황 √8 막대
      ctx.fillStyle='rgba(255,178,122,0.22)'; ctx.fillRect(x0,yA,r8*U,h);
      ctx.strokeStyle='#ffb27a'; ctx.lineWidth=2; ctx.strokeRect(x0,yA,r8*U,h);
      ctx.fillStyle='#ffb27a'; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('√8'+(step>=2?' = 2√2':''), x0+r8*U/2, yA+h/2); ctx.textBaseline='alphabetic';
      ctx.fillStyle='#9b99a3'; ctx.font='12px sans-serif'; ctx.fillText('길이 √8 ≈ '+r8.toFixed(2), x0+r8*U/2, yA-10);
      // 두 개의 √2 막대 = 2√2 (같은 길이)
      if(step>=2){ for(var k=0;k<2;k++){ var bx=x0+k*r2*U; ctx.globalAlpha=E.blink();
          ctx.fillStyle='rgba(143,227,181,0.22)'; ctx.fillRect(bx,yB,r2*U,h);
          ctx.strokeStyle='#8fe3b5'; ctx.lineWidth=2; ctx.strokeRect(bx,yB,r2*U,h);
          ctx.fillStyle='#8fe3b5'; ctx.font='600 14px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('√2', bx+r2*U/2, yB+h/2); ctx.textBaseline='alphabetic'; ctx.globalAlpha=1; }
        ctx.fillStyle='#9b99a3'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('√2 + √2 = 2√2 ≈ '+(2*r2).toFixed(2)+'  → √8과 같은 길이!', cx, yB+h+18); }
      E.tapHint(cx, E.H*0.76, step<2?'▶ 다음 단계':'↻ 처음부터', step<2);
      var EQ=['√8 = ?','√8 = √(4 × 2)','√8 = √4 · √2 = 2√2'];
      var SB=['근호 안 8을 더 간단히 — 숨은 완전제곱수를 찾습니다','√(a×b)=√a×√b 로 8=4×2 분리','√4=2 를 밖으로! 두 √2 막대가 √8과 길이가 똑같습니다'];
      E.big(EQ[step], SB[step]); }
  }

  ];

  if(window.Engine) window.Engine.addScenes(scenes);
})();
