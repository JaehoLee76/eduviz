/* 파이썬 제1장 — 파이썬 첫걸음: 변수와 타입 · 산술연산자 · 문자열 · 입출력·형변환 · 첫 프로그램
   동작(behavior)만. 텍스트=content/py1.json. 엔진 js/engine.js 공유. 색: Python=골드/노랑(#ffd343).
   골든룰: 화면에 보이는 출력값(7//2·2**10·슬라이싱·구구단)은 전부 JS에서 실제로 계산 — 코드를 복사하면 Colab에서 같은 결과. */
(function(){
  var PYL='#ffd343', PYB='#6cb6e8', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  // 등폭 코드 패널: lines = [ {t:'코드줄', hl:'강조토큰', dim:false} | '문자열' ].
  // hl이 줄 안에 있으면 그 부분만 노랑(PYL) 강조. 복사하면 바로 도는 진짜 파이썬 코드.
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, lh=21, pad=14, top=y, n=lines.length, ht=n*lh+pad*2+(title?26:0);
    ctx.fillStyle='rgba(255,255,255,0.035)'; ctx.strokeStyle='rgba(255,211,67,0.30)'; ctx.lineWidth=1;
    roundRect(ctx,x,top,w,ht,10); ctx.fill(); ctx.stroke();
    var cy=top+pad+(title?26:0);
    if(title){ ctx.fillStyle=PYL; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(title, x+pad, top+pad+12); }
    ctx.font='13px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign='left';
    for(var i=0;i<n;i++){
      var L=lines[i], t=(typeof L==='string')?L:L.t, hl=(typeof L==='object')?L.hl:null;
      var ty=cy+i*lh+11;
      if(actLine!=null && i===actLine){ ctx.fillStyle='rgba(255,211,67,0.16)'; ctx.fillRect(x+4, cy+i*lh+1, w-8, lh-2); ctx.fillStyle=PYL; ctx.fillRect(x+4, cy+i*lh+1, 3, lh-2); }
      if(hl && t.indexOf(hl)>=0){
        var a=t.split(hl), pre=a[0], post=a.slice(1).join(hl);
        ctx.fillStyle=DIM; ctx.fillText(pre, x+pad, ty);
        var wpre=ctx.measureText(pre).width;
        ctx.fillStyle=PYL; ctx.fillText(hl, x+pad+wpre, ty);
        var whl=ctx.measureText(hl).width;
        ctx.fillStyle=DIM; ctx.fillText(post, x+pad+wpre+whl, ty);
      } else {
        ctx.fillStyle=((typeof L==='object'&&L.dim)?DIM:'#e8e2cf'); ctx.fillText(t, x+pad, ty);
      }
    }
    return top+ht;
  }
  // 작은 셀(변수 박스·문자 칸 공용)
  function cell(ctx,x,y,w,h,txt,fill,stroke,tcol,fs){
    ctx.fillStyle=fill||'rgba(255,255,255,0.04)'; ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=stroke||'rgba(255,255,255,0.12)'; ctx.lineWidth=1; ctx.strokeRect(x,y,w,h);
    if(txt!=null){ ctx.fillStyle=tcol||'#efe7d4'; ctx.font=(fs||13)+'px ui-monospace,Menlo,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(''+txt, x+w/2, y+h/2+1); ctx.textBaseline='alphabetic'; }
  }
  // 콘솔식 출력 줄(>>> 결과)
  function outLine(ctx,x,y,label,val,vcol){
    ctx.font='14px ui-monospace,Menlo,monospace'; ctx.textAlign='left';
    ctx.fillStyle=DIM; ctx.fillText(label, x, y);
    var lw=ctx.measureText(label).width;
    ctx.fillStyle=vcol||GRN; ctx.fillText(val, x+lw, y);
  }

  var scenes = [

  // ══════════ 1. 변수와 타입 — int · float · str · bool · 동적 타이핑 ══════════
  { id:'py1_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%5; E.blip(360+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, st=s.step;
      var code=[
        {t:'x = 5            # 정수 int', hl:'5'},
        {t:'pi = 3.14        # 실수 float', hl:'3.14'},
        {t:'name = "Guido"   # 문자열 str', hl:'"Guido"'},
        {t:'ok = True        # 불리언 bool', hl:'True'},
        {t:'y = x            # 같은 값에 이름표 하나 더', hl:'y = x'},
        {t:'print(type(x))   # 타입을 알려 줍니다', hl:'type'},
        {t:'x = "다섯"        # 이름표 x 를 다른 값으로', hl:'"다섯"'},
        {t:'print(type(x))   # 이제 str', hl:'type'}
      ];
      // 줄 커서: 0 처음 4줄 / 1 y=x / 2 type(x) / 3 x="다섯" / 4 type(x)
      var act=[3,4,5,6,7][st];
      codePanel(E, W*0.04, H*0.14, W*0.46, code, 'variables.py', act);

      // 현재 변수 상태(실제 값에서 타입을 판정)
      function pyType(v){ return typeof v==='string' ? (v==='True'||v==='False'?'bool':'str') : (v%1===0?'int':'float'); }
      var xv = st>=3 ? '"다섯"' : 5;                // x 이름표가 가리키는 값
      var vars=[
        {nm:'x',    val:xv,        c:st>=3?BLU:PYL, hot:(st===3||st===2)},
        {nm:'pi',   val:3.14,      c:GRN},
        {nm:'name', val:'"Guido"', c:BLU},
        {nm:'ok',   val:'True',    c:PNK}
      ];
      if(st>=1) vars.push({nm:'y', val:5, c:PYL, hot:(st===1)});
      function tyOf(v){ return (typeof v==='string' && v.charAt(0)==='"') ? 'str' : (v==='True'||v==='False' ? 'bool' : pyType(v)); }
      var rx=W*0.56, ry=H*0.20, rowh=Math.min(40,H*0.105), bw=120, bh=30;
      ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('변수 = 값에 붙인 이름표', rx, ry-14);
      for(var i=0;i<vars.length;i++){
        var v=vars[i], y=ry+i*rowh;
        ctx.fillStyle=v.hot?PYL:'#efe7d4'; ctx.font='600 15px ui-monospace,Menlo,monospace'; ctx.textAlign='right';
        ctx.fillText(v.nm, rx+34, y+bh/2+5);
        ctx.strokeStyle=DIM; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(rx+42,y+bh/2); ctx.lineTo(rx+64,y+bh/2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx+64,y+bh/2); ctx.lineTo(rx+58,y+bh/2-4); ctx.lineTo(rx+58,y+bh/2+4); ctx.closePath(); ctx.fillStyle=DIM; ctx.fill();
        cell(ctx, rx+70, y, bw, bh, v.val, v.hot?'rgba(255,211,67,0.16)':'rgba(255,211,67,0.06)', v.c, '#efe7d4', 14);
        ctx.fillStyle=v.c; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(tyOf(v.val), rx+70+bw+12, y+bh/2+5);
      }
      var oy=ry+vars.length*rowh+10;
      ctx.textAlign='left';
      if(st===0){
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('네 줄이 실행되어 이름표 네 개가 생겼습니다. 탭하면 이름표를 하나 더 붙입니다.', rx, oy+10);
      } else if(st===1){
        ctx.fillStyle=GLD; ctx.font='600 13.5px sans-serif';
        ctx.fillText('y = x  →  값 5 하나에 이름표가 둘 (x, y)', rx, oy+10);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('새 상자가 생긴 게 아니라, 같은 값 5 에 y 라는 이름표가 붙었습니다.', rx, oy+30);
      } else if(st===2){
        ctx.fillStyle=GLD; ctx.font='600 13.5px sans-serif'; ctx.fillText('print(type(x))  →', rx, oy+10);
        ctx.fillStyle=GRN; ctx.font='600 14px ui-monospace,Menlo,monospace'; ctx.fillText("<class '"+tyOf(xv)+"'>", rx+138, oy+10);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('type(값) 은 그 값이 어떤 타입인지 돌려줍니다.', rx, oy+30);
      } else if(st===3){
        ctx.fillStyle=GLD; ctx.font='600 13.5px sans-serif'; ctx.fillText('x = "다섯"  →  x 이름표만 "다섯" 으로 옮겨 감', rx, oy+10);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('y 는 그대로 5 — 위 표의 x 와 y 가 이제 서로 다른 값을 가리킵니다.', rx, oy+30);
      } else {
        ctx.fillStyle=GLD; ctx.font='600 13.5px sans-serif'; ctx.fillText('print(type(x))  →', rx, oy+10);
        ctx.fillStyle=GRN; ctx.font='600 14px ui-monospace,Menlo,monospace'; ctx.fillText("<class '"+tyOf(xv)+"'>", rx+138, oy+10);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('같은 이름 x 의 타입이 int 에서 str 로 바뀌었습니다(동적 타이핑).', rx, oy+30);
      }
      E.tapHint(W/2, H*0.93, '화면 탭 = 다음 (네 타입 → 이름표 하나 더 → type() → 다른 값으로 옮기기)', true);
      E.big('변수와 타입 — 값에 이름표 붙이기', '파이썬에서 변수는 ‘상자’라기보다 값에 붙인 <b>이름표</b>입니다.'); }
  },

  // ══════════ 2. 산술·연산자 — + − * / // % ** ══════════
  { id:'py1_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(340+this.s.step*100,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var code=[
        {t:'7 + 2     # 더하기', hl:'7 + 2'},
        {t:'7 - 2     # 빼기', hl:'7 - 2'},
        {t:'7 * 2     # 곱하기', hl:'7 * 2'},
        {t:'7 / 2     # 나누기(항상 float)', hl:'7 / 2'},
        {t:'7 // 2    # 몫 (내림 나눗셈)', hl:'7 // 2'},
        {t:'-7 // 2   # 음수는 더 작은 쪽으로 내림', hl:'-7 // 2'},
        {t:'7 % 2     # 나머지', hl:'7 % 2'},
        {t:'2 ** 10   # 거듭제곱', hl:'2 ** 10'}
      ];
      var act = s.step===1 ? 4 : (s.step===2 ? 5 : null);   // step1=7//2, step2=-7//2 (헷갈리는 줄)
      codePanel(E, W*0.05, H*0.14, W*0.42, code, 'arithmetic.py', act);

      // 우측: 각 연산을 실제 계산해 결과 표로
      var ops=[
        {ex:'7 + 2',   v:7+2,    note:'더하기',            c:GRN},
        {ex:'7 - 2',   v:7-2,    note:'빼기',              c:GRN},
        {ex:'7 * 2',   v:7*2,    note:'곱하기',            c:GRN},
        {ex:'7 / 2',   v:(7/2).toFixed(1), note:'/ 는 항상 실수 3.5', c:PYB},
        {ex:'7 // 2',  v:Math.floor(7/2),  note:'몫 (내림)', c:PYL},
        {ex:'-7 // 2', v:Math.floor(-7/2), note:'-3.5 보다 작은 정수', c:PYL},
        {ex:'7 % 2',   v:7%2,    note:'나머지(짝/홀 판별)', c:PYL},
        {ex:'2 ** 10', v:Math.pow(2,10),   note:'2를 10번 곱함',    c:PNK}
      ];
      var rx=W*0.55, ry=H*0.18, rh=Math.min(28,H*0.068), ew=88, vw=64;
      ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('각 식이 돌려주는 값', rx, ry-12);
      // 헤더
      cell(ctx, rx, ry, ew, rh, '식', 'rgba(255,211,67,0.14)', PYL, PYL, 12.5);
      cell(ctx, rx+ew, ry, vw, rh, '결과', 'rgba(255,211,67,0.14)', PYL, PYL, 12.5);
      for(var i=0;i<ops.length;i++){
        var o=ops[i], y=ry+rh*(i+1), hot=(s.step===1&&i===4)||(s.step===2&&i===5);
        cell(ctx, rx, y, ew, rh, o.ex, hot?'rgba(255,211,67,0.14)':'rgba(255,255,255,0.03)', hot?PYL:'rgba(255,255,255,0.12)', '#efe7d4', 13);
        cell(ctx, rx+ew, y, vw, rh, o.v, 'rgba(126,224,176,0.07)', o.c, o.c, 14);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText(o.note, rx+ew+vw+10, y+rh/2+4);
      }
      // 핵심 대비 강조: / vs // vs 음수
      var ny=ry+rh*(ops.length+1)+18;
      ctx.textAlign='left';
      if(s.step===1){
        ctx.fillStyle=GLD; ctx.font='600 13px sans-serif';
        ctx.fillText('7 / 2 = 3.5  이고  7 // 2 = 3', rx, ny);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('// 는 나눈 값(3.5)을 넘지 않는 가장 큰 정수로 내립니다.', rx, ny+20);
      } else if(s.step===2){
        var q=-7/2;
        ctx.fillStyle=GLD; ctx.font='600 13px sans-serif';
        ctx.fillText('-7 / 2 = '+q+'  →  -7 // 2 = '+Math.floor(q), rx, ny);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('소수 부분을 단순히 버리면 -3 이지만, 내림이라 -4 입니다.', rx, ny+20);
      } else {
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('탭하면 — / 와 // 의 차이, 그리고 음수에서의 // 를 짚어 줍니다.', rx, ny);
      }
      E.tapHint(W/2, H*0.93, '화면 탭 = 다음 (전체 결과 → // 내림 → 음수 //)', true);
      E.big('산술과 연산자 — 파이썬을 계산기처럼', '+ − * 는 익숙하죠. 헷갈리는 셋만 익히면 됩니다.'); }
  },

  // ══════════ 3. 문자열 — 인덱싱 · 슬라이싱 · f-string · 메서드 ══════════
  { id:'py1_03',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%4; E.blip(330+this.s.step*90,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var word='Python';
      var code=[
        {t:'s = "Python"', hl:'"Python"'},
        {t:'s[0]            # 첫 글자', hl:'s[0]'},
        {t:'s[-1]           # 마지막 글자', hl:'s[-1]'},
        {t:'s[0:3]          # 슬라이싱', hl:'s[0:3]'},
        {t:'# s[0] = "X"    → TypeError (바꿀 수 없음)', dim:true},
        {t:'name = "도형이"', hl:'"도형이"'},
        {t:'f"안녕, {name}!" # f-string', hl:'f"안녕, {name}!"'},
        {t:'s.upper()       # 대문자', hl:'s.upper()'},
        {t:'"a,b,c".split(",")', hl:'.split(",")'}
      ];
      var act = [1,3,4,6][s.step];   // 인덱싱 s[0] / 슬라이싱 s[0:3] / 불변(오류) / f-string
      codePanel(E, W*0.04, H*0.13, W*0.46, code, 'strings.py', act);

      var rx=W*0.55, ry=H*0.17;
      // 항상: 문자 칸 + 인덱스(양수/음수)
      var cw=34, ch=34, x0=rx;
      ctx.fillStyle=PYL; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('문자열 "Python" — 글자마다 번호(인덱스)', rx, ry-8);
      for(var i=0;i<word.length;i++){
        var hot = (s.step===0 && (i===0||i===word.length-1));
        cell(ctx, x0+i*cw, ry+8, cw, ch, word[i], hot?'rgba(255,211,67,0.16)':'rgba(255,255,255,0.04)', hot?PYL:'rgba(255,255,255,0.16)', '#efe7d4', 16);
        ctx.fillStyle=PYB; ctx.font='13px ui-monospace,monospace'; ctx.textAlign='center'; ctx.fillText(i, x0+i*cw+cw/2, ry+8+ch+13);      // 양수 인덱스
        ctx.fillStyle=DIM; ctx.fillText('-'+(word.length-i), x0+i*cw+cw/2, ry+8+ch+28);                                                  // 음수 인덱스
      }
      var oy=ry+8+ch+50;
      if(s.step===0){
        ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
        outLine(ctx, rx, oy+16, "s[0]  = ", "'"+word[0]+"'", GRN);
        outLine(ctx, rx, oy+40, "s[-1] = ", "'"+word[word.length-1]+"'", GRN);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('0=첫 글자, -1=마지막 글자(뒤에서부터).', rx, oy+64);
      } else if(s.step===1){
        // 슬라이싱 s[0:3] = "Pyt"
        var sl=word.slice(0,3);
        ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('s[0:3]  →  0,1,2 번 글자 (3은 제외)', rx, oy+10);
        for(i=0;i<word.length;i++){
          var inSl=(i>=0&&i<3);
          cell(ctx, x0+i*cw, oy+22, cw, ch, word[i], inSl?'rgba(126,224,176,0.18)':'rgba(255,255,255,0.02)', inSl?GRN:'rgba(255,255,255,0.10)', inSl?'#efe7d4':DIM, 16);
        }
        outLine(ctx, rx, oy+22+ch+26, "결과 = ", "'"+sl+"'", GRN);
      } else if(s.step===2){
        // 불변: s[0]='X' 는 CPython 에서 TypeError (아래 메시지는 실제 실행 결과)
        ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('문자열은 불변(immutable) — 안을 못 바꿉니다', rx, oy+10);
        cell(ctx, x0, oy+22, cw, ch, 'X', 'rgba(240,136,138,0.14)', RED, RED, 16);
        for(i=1;i<word.length;i++) cell(ctx, x0+i*cw, oy+22, cw, ch, word[i], 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.16)', '#efe7d4', 16);
        ctx.fillStyle=RED; ctx.font='13px ui-monospace,monospace'; ctx.textAlign='left';
        ctx.fillText('s[0] = "X"  →  TypeError', rx, oy+22+ch+24);
        ctx.fillStyle=DIM; ctx.font='12px ui-monospace,monospace'; ctx.fillText("'str' object does not support item assignment", rx, oy+22+ch+44);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('바꾸려면 새 문자열을 만듭니다: "X" + s[1:]  →  '+('X'+word.slice(1)), rx, oy+22+ch+66);
        ctx.fillStyle=GLD; ctx.fillText('코드 속 이 줄은 주석입니다. # 를 풀고 실행하면 여기서 멈춥니다.', rx, oy+22+ch+86);
      } else {
        // f-string + 메서드
        var name='도형이';
        ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('f-string & 메서드 (실제 출력)', rx, oy+10);
        outLine(ctx, rx, oy+34, 'f"안녕, {name}!" = ', '"안녕, '+name+'!"', BLU);
        outLine(ctx, rx, oy+58, 's.upper()         = ', "'"+word.toUpperCase()+"'", PNK);
        var parts='a,b,c'.split(',');
        outLine(ctx, rx, oy+82, '"a,b,c".split(",") = ', '['+parts.map(function(p){return "'"+p+"'";}).join(', ')+']', PYL);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('f"...{변수}..." 가 변수 값을 문자열에 끼워 넣습니다.', rx, oy+106);
      }
      E.tapHint(W/2, H*0.94, '화면 탭 = 다음 (인덱싱 → 슬라이싱 → 불변 → f-string·메서드)', true);
      E.big('문자열 — 글자들의 열', '문자열은 글자가 줄지어 선 것이고, 각 글자에 <b>번호(인덱스)</b>가 붙습니다: s[0]은 첫 글자, s[-1]은 마지막. <b>슬라이싱</b> s[0:3]은 0,1,2번만 잘라 "Pyt"(끝 번호 3은 제외!). <b>f-string</b> f"안녕, {name}!"은 중괄호 안 변수 값을 문장에 끼워 넣고, <b>.upper()·.split(",")</b> 같은 메서드로 변형합니다 — 화면의 결과는 Colab에서도 그대로 재현됩니다.'); }
  },

  // ══════════ 4. 입력·출력·형변환 — input() print() int() str() ══════════
  { id:'py1_04',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%4; E.blip(350+this.s.step*110,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, st=s.step;
      var code=[
        {t:'a = input("첫 수: ")      # 12 를 입력', hl:'input'},
        {t:'b = input("둘째 수: ")    # 30 을 입력', hl:'input'},
        {t:'', dim:true},
        {t:'print(a + b)               # 문자열 이어붙이기', hl:'a + b'},
        {t:'print(int(a) + int(b))     # 숫자로 바꿔 더하기', hl:'int'},
        {t:'', dim:true},
        {t:'print("합:", int(a) + int(b))', hl:'print'}
      ];
      var act = [1,3,4,6][st];   // 입력 완료 / a+b / int()+int() / 최종 출력
      codePanel(E, W*0.04, H*0.15, W*0.47, code, 'io_cast.py', act);

      var rx=W*0.56, ry=H*0.19;
      var A='12', B='30';        // 사용자가 키보드로 입력한 글자(input 은 글자를 돌려줍니다)
      var sum=parseInt(A,10)+parseInt(B,10);
      ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('input()은 언제나 문자열(str)을 돌려줍니다', rx, ry-12);
      // a, b 값 칸(입력이 끝난 뒤)
      cell(ctx, rx, ry, 90, 32, '"'+A+'"', 'rgba(122,184,255,0.10)', BLU, '#efe7d4', 15);
      cell(ctx, rx+104, ry, 90, 32, '"'+B+'"', 'rgba(122,184,255,0.10)', BLU, '#efe7d4', 15);
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('a = "12" (str)', rx, ry+50); ctx.fillText('b = "30" (str)', rx+104, ry+50);

      var oy=ry+72;
      ctx.textAlign='left';
      if(st===0){
        // 입력 단계: 누가·언제 입력하는가
        ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.fillText('프로그램을 실행하면 input() 에서 멈추고 입력을 기다립니다', rx, oy);
        ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(rx, oy+12, W*0.36, 56); ctx.strokeStyle='rgba(255,255,255,0.14)'; ctx.strokeRect(rx, oy+12, W*0.36, 56);
        ctx.font='14px ui-monospace,Menlo,monospace';
        ctx.fillStyle=DIM; ctx.fillText('첫 수: ', rx+10, oy+34); var w1=ctx.measureText('첫 수: ').width; ctx.fillStyle=GRN; ctx.fillText(A, rx+10+w1, oy+34);
        ctx.fillStyle=DIM; ctx.fillText('둘째 수: ', rx+10, oy+58); var w2=ctx.measureText('둘째 수: ').width; ctx.fillStyle=GRN; ctx.fillText(B, rx+10+w2, oy+58);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('초록색은 사용자가 키보드로 친 글자입니다 — 위 a, b 는 그 글자를 받은 값입니다.', rx, oy+88);
      } else if(st===1){
        // 잘못된 길: print(a + b) = 1230
        ctx.fillStyle=RED; ctx.font='600 14px sans-serif'; ctx.fillText('a + b  (문자열끼리)  →  이어붙이기!', rx, oy);
        outLine(ctx, rx, oy+26, 'print(a + b) 의 출력 = ', A+B, RED);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('숫자가 아니라 글자라서 그냥 붙습니다 (12+30 아님).', rx, oy+48);
        ctx.fillText('파일로 실행할 때는 print 로 감싸야 화면에 찍힙니다.', rx, oy+68);
      } else if(st===2){
        // 옳은 길: int(a)+int(b) = 42
        ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.fillText('int(a) + int(b)  (숫자로 변환 후)  →  덧셈!', rx, oy);
        cell(ctx, rx, oy+16, 70, 30, '"12"', 'rgba(255,255,255,0.03)', DIM, DIM, 13);
        ctx.fillStyle=PYL; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='center'; ctx.fillText('int()', rx+92, oy+16+18);
        cell(ctx, rx+118, oy+16, 50, 30, parseInt(A,10), 'rgba(255,211,67,0.10)', PYL, PYL, 14);
        cell(ctx, rx, oy+54, 70, 30, '"30"', 'rgba(255,255,255,0.03)', DIM, DIM, 13);
        ctx.fillStyle=PYL; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='center'; ctx.fillText('int()', rx+92, oy+54+18);
        cell(ctx, rx+118, oy+54, 50, 30, parseInt(B,10), 'rgba(255,211,67,0.10)', PYL, PYL, 14);
        outLine(ctx, rx, oy+108, 'print(int(a) + int(b)) 의 출력 = ', ''+sum, GRN);
      } else {
        // 마지막 줄: print("합:", ...)
        ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.fillText('print("합:", int(a) + int(b))  →  콘솔에 찍히는 모습', rx, oy);
        ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(rx, oy+12, W*0.36, 40); ctx.strokeStyle='rgba(255,255,255,0.14)'; ctx.strokeRect(rx, oy+12, W*0.36, 40);
        ctx.fillStyle=GRN; ctx.font='600 16px ui-monospace,Menlo,monospace'; ctx.fillText('합: '+sum, rx+12, oy+38);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('print 에 콤마로 값을 여러 개 주면 띄어쓰기로 이어 찍습니다.', rx, oy+72);
      }
      E.tapHint(W/2, H*0.94, '화면 탭 = 다음 (입력 → 문자열 더하기 → int() 변환 → 최종 출력)', true);
      E.big('입력·출력·형변환 — 문자열의 함정', '<b>input()</b>으로 받은 값은 숫자처럼 보여도 항상 <b>문자열(str)</b>입니다.'); }
  },

  // ══════════ 5. 첫 프로그램 — 여러 줄 코드 + 실제 출력 표 (구구단) ══════════
  { id:'py1_05',
    enter:function(E){ var self=this; this.s={dan:3,k:10};
      E.controls('<div class="ctrl"><label>구구단 단(段)</label><input type="range" id="dn" min="2" max="9" step="1" value="3"><output id="dno">3</output></div>');
      E.bind('#dn','input',function(e){ self.s.dan=+e.target.value; document.getElementById('dno').textContent=e.target.value; E.blip(300+self.s.dan*30,0.06); });
      E.setOn([]); },
    tap:function(E){ var s=this.s; s.k=(s.k>=10)?0:s.k+1; E.blip(300+s.k*30,0.06); },   // k = 지금까지 찍힌 줄 수(제목 1 + 곱셈 9)
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, dan=s.dan, k=s.k;
      var code=[
        {t:'dan = '+dan+'                  # 단 선택', hl:''+dan},
        {t:'print(f"=== {dan}단 ===")', hl:'print'},
        {t:'for i in range(1, 10):   # 1~9', hl:'for'},
        {t:'    result = dan * i', hl:'dan * i'},
        {t:'    print(f"{dan} x {i} = {result}")', hl:'f"{dan} x {i} = {result}"'}
      ];
      var iNow=k-1;   // 지금 도는 i (k>=2 일 때 1..9)
      var act = k===0 ? 0 : (k===1 ? 1 : 4);   // 제목 줄 → 반복 안의 print
      var codeBot=codePanel(E, W*0.04, H*0.15, W*0.45, code, 'gugudan.py', act);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      if(k>=2){ ctx.fillStyle=PYL; ctx.font='600 13px ui-monospace,Menlo,monospace'; ctx.fillText('i = '+iNow+'   result = '+dan+' * '+iNow+' = '+(dan*iNow), W*0.04, codeBot+24); ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('for 가 i 를 1부터 9까지 한 번씩 바꿔 가며 아래 두 줄을 반복합니다.', W*0.04, codeBot+44); }
      else ctx.fillText('화면을 탭하면 반복이 한 바퀴씩 진행됩니다. 슬라이더로 단을 바꿔도 됩니다.', W*0.04, codeBot+24);

      // 우측: 실제 실행 결과(콘솔)
      var rx=W*0.55, ry=H*0.14, lh=24;
      ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.strokeStyle='rgba(255,211,67,0.28)'; ctx.lineWidth=1;
      roundRect(ctx, rx, ry, W*0.40, lh*11+24, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle=PYL; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('▶ 출력', rx+14, ry+18);
      ctx.font='15px ui-monospace,Menlo,monospace';
      if(k>=1){ ctx.fillStyle=GLD; ctx.fillText('=== '+dan+'단 ===', rx+14, ry+18+lh); }
      for(var i=1;i<=9 && i+1<=k;i++){
        var r=dan*i;                                   // 실제 곱셈 — 골든룰
        var ty=ry+18+lh*(i+1);
        ctx.textAlign='left'; ctx.fillStyle='#cfd9e8';
        ctx.fillText(dan+' x '+i+' = ', rx+14, ty);
        var lw=ctx.measureText(dan+' x '+i+' = ').width;
        ctx.fillStyle=GRN; ctx.fillText(''+r, rx+14+lw, ty);
      }
      E.tapHint(W/2, H*0.95, '슬라이더로 단 선택 · 화면 탭 = 반복 한 바퀴씩 (i 가 1→9)', true);
      E.big('첫 프로그램 — 구구단 출력', '드디어 배운 것을 다 모았습니다: <b>변수</b>(dan)에 값을 담고, <b>곱셈</b>(dan*i)으로 계산하고, <b>f-string</b>으로 결과를 문장으로 만들고, <b>for 반복</b>으로 1~9를 한 번에 처리합니다(반복은 3장에서 자세히). 슬라이더로 단을 바꾸면 코드의 dan과 오른쪽 출력 표가 함께 바뀌죠. 여러분의 첫 프로그램, 축하합니다!'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
