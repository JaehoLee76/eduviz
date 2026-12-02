/* C++ 제17장 — 재귀(Recursion) 특별장.
   본문 5장면(spine cpp17_01~05) + 심화학습 5문제(branch branchOf:'cpp17_05').
   동작(behavior)만. 텍스트=content/cpp17.json. 엔진 js/engine.js 공유. 색: C++=파랑(#5ab4e8).
   ★핵심: 콜 스택/메모리를 실제 시스템처럼 시각화. build()에서 재귀를 실제로 한 단계씩 돌려
   각 이벤트(호출 push / 기저 도달 / 반환 pop)마다 스택 스냅샷을 기록하고 draw는 현재 step만 렌더.
   골든룰: 표시되는 모든 값(fact 120·fib 8·hanoi 7수·순열 6·정렬결과)은 실제 계산. Math.random/Date.now 금지. */
(function(){
  var CPB='#5ab4e8', CPD='#8fd0f5', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a', VIO='#b99cff';

  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, lh=16, pad=14, top=y, n=lines.length, ht=n*lh+pad*2+(title?26:0);
    ctx.fillStyle='rgba(255,255,255,0.035)'; ctx.strokeStyle='rgba(90,180,232,0.30)'; ctx.lineWidth=1;
    roundRect(ctx,x,top,w,ht,10); ctx.fill(); ctx.stroke();
    var cy=top+pad+(title?26:0);
    if(title){ ctx.fillStyle=CPB; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(title, x+pad, top+pad+12); }
    ctx.font='13px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign='left';
    for(var i=0;i<n;i++){ var L=lines[i], t=(typeof L==='string')?L:L.t, hl=(typeof L==='object')?L.hl:null; var ty=cy+i*lh+11;
      if(actLine!=null && i===actLine){ ctx.fillStyle='rgba(90,180,232,0.16)'; ctx.fillRect(x+4, cy+i*lh+1, w-8, lh-2); ctx.fillStyle=CPB; ctx.fillRect(x+4, cy+i*lh+1, 3, lh-2); }
      if(hl && t.indexOf(hl)>=0){ var a=t.split(hl), pre=a[0], post=a.slice(1).join(hl); ctx.fillStyle=DIM; ctx.fillText(pre, x+pad, ty); var wpre=ctx.measureText(pre).width; ctx.fillStyle=CPB; ctx.fillText(hl, x+pad+wpre, ty); var whl=ctx.measureText(hl).width; ctx.fillStyle=DIM; ctx.fillText(post, x+pad+wpre+whl, ty);
      } else { ctx.fillStyle=((typeof L==='object'&&L.dim)?DIM:'#dfeaf2'); ctx.fillText(t, x+pad, ty); } }
    return top+ht;
  }

  // ── 콜 스택 렌더: frames=[{sig, info, ret}] 위→아래로 쌓임(아래가 최근 호출=top). active=top 인덱스.
  function drawStack(E, x, y, frames, active, w, fhIn){
    var ctx=E.ctx, fw=w||E.W*0.30, fh=fhIn||46, gap=6;
    ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
    ctx.fillText('콜 스택 — 호출마다 프레임 push, 반환마다 pop (오른쪽 주소는 예시값)', x, y-10);
    for(var i=0;i<frames.length;i++){ var f=frames[i], fy=y+i*(fh+gap), isTop=(i===active);
      ctx.fillStyle= isTop?'rgba(90,180,232,0.18)':(f.ret!=null?'rgba(126,224,176,0.08)':'rgba(255,255,255,0.03)');
      roundRect(ctx,x,fy,fw,fh,7); ctx.fill();
      ctx.strokeStyle= isTop?CPB:(f.ret!=null?GRN:'rgba(255,255,255,0.16)'); ctx.lineWidth=isTop?2:1; roundRect(ctx,x,fy,fw,fh,7); ctx.stroke();
      ctx.fillStyle= isTop?CPD:'#dfeaf2'; ctx.font='600 13px ui-monospace,monospace'; ctx.textAlign='left'; ctx.fillText(f.sig, x+12, fy+19);
      ctx.fillStyle=DIM; ctx.font='13px ui-monospace,monospace'; ctx.fillText(f.info||'', x+12, fy+fh-10);
      ctx.fillStyle='rgba(255,255,255,0.30)'; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='right'; ctx.fillText('0x7ffe'+(('000'+(240-i*16).toString(16)).slice(-3)), x+fw-8, fy+14);
      if(f.ret!=null){ ctx.fillStyle=GRN; ctx.font='600 12px ui-monospace,monospace'; ctx.textAlign='right'; ctx.fillText('return '+f.ret, x+fw-8, fy+fh-8); }
    }
  }
  // 하단 STEP 캡션 (겹침 방지용 헬퍼)
  function stepCap(E, x, y, i, n, cap){
    var ctx=E.ctx;
    ctx.fillStyle='#dfeaf2'; ctx.font='600 13px sans-serif'; ctx.textAlign='left';
    ctx.fillText('STEP '+(i+1)+'/'+n, x, y);
    ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText(cap||'', x, y+20);
  }

  // fact(N) 실행 흐름: 호출 줄 → 함수 첫 줄(프레임 push) → 기저 검사 → (재귀 호출 …) → 반환. 코드 패널 줄 번호와 일치.
  //   0 int fact(int n){   1 if(n <= 1) return 1;   2 return n * fact(n - 1);   3 }   4 // main 에서:   5 fact(N);
  function buildFact(N, asc){
    var st=[], stack=[];
    function snap(line,active,cap,phase){ st.push({line:line, frames:stack.map(function(x){return {sig:x.sig,info:x.info,ret:x.ret};}), active:active, cap:cap, phase:phase}); }
    snap(5,-1,'main 이 fact('+N+') 를 호출합니다 — 아직 스택에는 main 뿐','call');
    for(var n=N;n>=1;n--){
      stack.push({sig:'fact('+n+')', info:'n = '+n, ret:null});
      snap(0,stack.length-1,'fact('+n+') 진입 — 새 스택 프레임 push (n='+n+', 복귀주소)','down');
      if(n>1){
        snap(1,stack.length-1,'n <= 1 ? 아니오 (n='+n+') → 재귀사례로','down');
        snap(2,stack.length-1,'return '+n+' * fact('+(n-1)+') 를 계산하려면 fact('+(n-1)+') 가 먼저 필요 → 호출','call');
      } else {
        stack[stack.length-1].ret=1;
        snap(1,stack.length-1,'fact(1): n <= 1 → 기저사례! return 1 (더 깊이 안 감)','base');
      }
    }
    if(!asc) return st;
    stack.pop();
    var acc=1, chain=[1];
    for(var m=2;m<=N;m++){ var prev=acc; acc=m*acc; chain.unshift(m);
      stack[stack.length-1].ret=acc;
      snap(2,stack.length-1,'fact('+(m-1)+') 가 '+prev+' 을 돌려줌 → fact('+m+') = '+m+' * '+prev+' = '+acc+' 을 반환하고 pop','up');
      if(m<N) stack.pop(); }
    st.push({line:5, frames:[{sig:'main',info:'결과 수신',ret:acc}], active:0, cap:'최종: fact('+N+') = '+chain.join(' * ')+' = '+acc+' → main 의 호출 줄로 복귀', phase:'done'});
    return st;
  }
  function chainText(N,withRes){ var a=[],p=1; for(var i=N;i>=1;i--){ a.push(i); p*=i; } return a.join(' * ')+(withRes?'  =  '+p:'  =  ?'); }

  var scenes = [

  // ══════════ 1. 재귀란? — 기저사례 + 재귀사례 ══════════
  { id:'cpp17_01',
    enter:function(E){ this.s={step:0};
      // countdown(3) 을 실제로 돌려 프레임 기록. 줄 번호는 코드 패널과 같다:
      //  0 함수 첫 줄  1 기저 검사  2 출력  3 재귀 호출  4 닫는 괄호  5 // main  6 countdown(3);
      var st=[];
      function snap(line,depth,n,phase,cap){ st.push({line:line,depth:depth,n:n,phase:phase,cap:cap}); }
      snap(6,-1,3,'call','main 이 countdown(3) 을 호출합니다');
      function cd(n,depth){
        snap(0,depth,n,'enter','countdown('+n+') 진입 — 새 프레임, n='+n);
        if(n===0){ snap(1,depth,n,'base','n == 0 → 기저사례! "발사!" 를 출력하고 return'); return; }
        snap(1,depth,n,'check','n == 0 ? 아니오 (n='+n+') → 재귀사례로');
        snap(2,depth,n,'print',n+' 출력');
        snap(3,depth,n,'call','countdown('+(n-1)+') 재귀 호출 — 자기 자신을 부름');
        cd(n-1,depth+1);
        snap(3,depth,n,'back','countdown('+(n-1)+') 가 돌아옴 → 호출했던 이 줄로 복귀');
        snap(4,depth,n,'ret','countdown('+n+') 의 끝 — 반환하고 한 칸 위로');
      }
      cd(3,0);
      snap(6,-1,3,'done','모든 호출이 돌아와 main 의 호출 줄로 복귀 — 재귀 종료');
      this.steps=st; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%this.steps.length; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, f=this.steps[Math.min(s.step,this.steps.length-1)];
      var code=[
        {t:'void countdown(int n){', hl:'countdown'},
        {t:'  if(n == 0){ cout<<"발사!"; return; }', hl:'n == 0'},
        {t:'  cout << n << " ";', hl:'cout'},
        {t:'  countdown(n - 1);   // 재귀사례', hl:'countdown(n - 1)'},
        {t:'}  // 끝 → 스택에서 pop', dim:true},
        {t:'// main 에서:', dim:true},
        {t:'countdown(3);', hl:'countdown(3)'}
      ];
      codePanel(E, W*0.04, H*0.12, W*0.46, code, 'countdown.cpp', f.line);

      var gx=W*0.56, gy=H*0.15, gw=W*0.40;
      ctx.fillStyle=CPB; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('재귀 = 자기 자신을 다시 부른다', gx, gy);
      var bx=gx, by=gy+18, bw=gw, bh=H*0.44, pad=13;
      var cols=[CPB,BLU,VIO,GRN], labels=['countdown(3)','countdown(2)','countdown(1)','countdown(0)  ⟵ 기저'];
      for(var d=0;d<4;d++){
        var inX=bx+d*pad, inY=by+d*pad, inW=bw-d*pad*2, inH=bh-d*pad*2;
        var active=(f.depth===d && (f.phase!=='done'));
        var visited=(d<=f.depth) || f.phase==='done';
        ctx.strokeStyle= active?cols[d]:(visited?'rgba(122,184,255,0.35)':'rgba(255,255,255,0.10)'); ctx.lineWidth=active?2.4:1.4;
        ctx.fillStyle= active?'rgba(90,180,232,0.10)':'rgba(255,255,255,0.02)';
        roundRect(ctx,inX,inY,inW,inH,8); ctx.fill(); ctx.stroke();
        ctx.fillStyle= (d===3)?GRN:(active?cols[d]:'#dfeaf2'); ctx.font='600 12.5px ui-monospace,monospace'; ctx.textAlign='left';
        ctx.fillText(labels[d], inX+10, inY+18);
      }
      if(f.phase==='base'){ ctx.fillStyle=GRN; ctx.font='700 14px sans-serif'; ctx.textAlign='center';
        ctx.fillText('🚀 발사! — 여기서 멈춘다', bx+bw/2, by+bh-14); }

      stepCap(E, gx, gy+18+bh+30, s.step, this.steps.length, f.cap);
      ctx.fillStyle=RED; ctx.font='13.5px sans-serif'; ctx.textAlign='left';
      ctx.fillText('※ 기저사례가 없으면?', gx, gy+18+bh+72);
      ctx.fillText('n이 −1,−2,… 로 영원히 → 스택 오버플로(강제 종료)', gx, gy+18+bh+90);

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 줄씩 (호출 → 진입 → 기저/출력 → 복귀)', true);
      E.big('재귀란 무엇인가 — 자기 자신을 호출하는 함수', '재귀(recursion)는 함수가 <b>자기 자신을 다시 부르는</b> 것입니다. 얼핏 이상하게 들리지만, 큰 문제를 “똑같이 생긴 더 작은 문제”로 넘기는 아주 자연스러운 방법이죠. 두 부분이 반드시 있어야 합니다. ① <b>기저사례(base case)</b> — 더 쪼갤 수 없어 곧장 답이 나오는 가장 작은 경우(여기선 n==0). 재귀를 멈추는 브레이크입니다. ② <b>재귀사례(recursive case)</b> — 문제를 한 칸 줄여 자기 자신에게 넘기는 경우(countdown(n−1)). 만약 기저사례가 없거나 문제가 줄지 않으면, 호출이 끝없이 이어져 <b>스택 오버플로</b>로 프로그램이 죽습니다. countdown(3)은 3,2,1을 찍고 0에서 “발사!”를 외친 뒤 차례로 되돌아옵니다.'); }
  },

  // ══════════ 2. 콜 스택과 메모리 — 호출이 프레임을 쌓는다 ══════════
  { id:'cpp17_02',
    enter:function(E){ this.s={step:0};
      this.steps=buildFact(4,false);   // 하강 국면만: 호출 → 진입(push) → 기저 검사 → 다음 호출 …
      E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%this.steps.length; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, f=this.steps[Math.min(s.step,this.steps.length-1)];
      var code=[
        {t:'int fact(int n){', hl:'fact'},
        {t:'  if(n <= 1) return 1;   // 기저', hl:'return 1'},
        {t:'  return n * fact(n - 1);', hl:'fact(n - 1)'},
        {t:'}', dim:true},
        {t:'// main 에서:', dim:true},
        {t:'fact(4);', hl:'fact(4)'},
        {t:'// 호출 1번 = 스택 프레임 하나 push', dim:true},
        {t:'// 프레임 = {매개변수 n, 지역변수, 복귀주소}', dim:true}
      ];
      var codeBot=codePanel(E, W*0.04, H*0.14, W*0.46, code, 'factorial.cpp', f.line);

      var sx=W*0.58, sy=H*0.20, sw=W*0.36;
      drawStack(E, sx, sy, f.frames, f.active, sw, 48);

      var botY=sy+f.frames.length*(48+6);
      if(f.frames.length){ ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1.4; ctx.setLineDash([4,3]);
        ctx.beginPath(); ctx.moveTo(sx-14, sy); ctx.lineTo(sx-14, botY-6); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.save(); ctx.translate(sx-24, (sy+botY)/2); ctx.rotate(-Math.PI/2); ctx.textAlign='center'; ctx.fillText('push ↓ (스택이 자라는 방향)', 0,0); ctx.restore(); }

      stepCap(E, W*0.04, codeBot+20, s.step, this.steps.length, f.cap);

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 줄씩 (fact(4) → fact(1) 프레임 쌓기)', true);
      E.big('콜 스택과 메모리 — 함수 호출은 어떻게 기억될까', '재귀가 “마법”이 아닌 이유는 바로 <b>콜 스택(call stack)</b> 덕분입니다. 함수를 부를 때마다 시스템은 메모리 한 구석(스택 영역)에 <b>스택 프레임</b>을 하나 쌓습니다. 프레임 안에는 그 호출만의 <b>매개변수·지역변수</b>와, 끝나면 <b>어디로 돌아갈지(복귀주소)</b>가 들어 있죠. fact(4)를 부르면 fact(4)·fact(3)·fact(2)·fact(1) 프레임이 차곡차곡 쌓입니다 — 각 프레임의 n은 4,3,2,1로 <b>서로 완전히 독립</b>입니다(같은 이름 n이지만 다른 주소!). 그래서 fact(2) 안의 n이 fact(3) 안의 n을 건드리지 않죠. 스택은 보통 높은 주소에서 낮은 주소로 자랍니다. fact(1)에서 기저사례에 닿아 1을 반환하면, 이제 위 프레임들이 하나씩 pop 되며 값을 계산합니다 — 다음 장면에서 그 “상승”을 봅니다.'); }
  },

  // ══════════ 3. 하강과 상승 — 실행 시퀀스 전체 ══════════
  { id:'cpp17_03',
    enter:function(E){ this.s={step:0};
      this.steps=buildFact(4,true);   // 하강(push) → 기저 → 상승(곱셈·pop) 전체
      E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%this.steps.length; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, f=this.steps[Math.min(s.step,this.steps.length-1)];
      var code=[
        {t:'int fact(int n){', hl:'fact'},
        {t:'  if(n <= 1) return 1;', hl:'return 1'},
        {t:'  return n * fact(n - 1);', hl:'n * fact(n - 1)'},
        {t:'}', dim:true},
        {t:'// main 에서:', dim:true},
        {t:'fact(4);', hl:'fact(4)'}
      ];
      var codeBot=codePanel(E, W*0.04, H*0.13, W*0.46, code, 'factorial.cpp', f.line);

      var badge = (f.phase==='down'||f.phase==='call')?['하강 ↓ (호출·push)',CPB]: f.phase==='base'?['기저 도달',GLD]: f.phase==='up'?['상승 ↑ (반환·pop·곱셈)',GRN]:['완료',GRN];
      ctx.fillStyle=badge[1]; ctx.font='700 13px sans-serif'; ctx.textAlign='left';
      roundRect(ctx, W*0.04, codeBot+16, 200, 26, 6); ctx.globalAlpha=0.12; ctx.fill(); ctx.globalAlpha=1; ctx.strokeStyle=badge[1]; ctx.lineWidth=1.2; roundRect(ctx, W*0.04, codeBot+16, 200, 26, 6); ctx.stroke();
      ctx.fillStyle=badge[1]; ctx.fillText(badge[0], W*0.055, codeBot+33);

      ctx.fillStyle=DIM; ctx.font='12.5px ui-monospace,monospace';
      ctx.fillText(chainText(4, f.phase==='done'), W*0.055, codeBot+64);

      var sx=W*0.58, sy=H*0.19, sw=W*0.36;
      drawStack(E, sx, sy, f.frames, f.active, sw, 44);

      stepCap(E, W*0.04, codeBot+98, s.step, this.steps.length, f.cap);
      if(f.phase==='done'){ ctx.fillStyle=GRN; ctx.font='700 17px sans-serif'; ctx.textAlign='left'; ctx.fillText('✓ fact(4) = '+f.frames[0].ret, W*0.04, codeBot+128); }

      E.tapHint(W/2, H*0.95, '화면 탭 = 시퀀스 재생 (하강 → 기저 → 상승)', true);
      E.big('하강과 상승 — 재귀 실행의 두 국면', '재귀 함수의 실행은 <b>두 방향</b>으로 흐릅니다. 먼저 <b>하강(내려가기)</b>: fact(4)는 “4 * fact(3)”을 계산하려는데 fact(3)을 아직 모릅니다. 그래서 곱셈을 <b>보류한 채</b> fact(3)을 부르고, fact(3)은 다시 fact(2)를… 이렇게 프레임을 쌓으며 fact(1)까지 내려갑니다. fact(1)은 기저사례라 곧장 <b>1</b>을 답하죠. 이제 <b>상승(올라오기)</b>: 보류했던 곱셈들이 역순으로 완성됩니다 — fact(2)=2*1=2, fact(3)=3*2=6, fact(4)=4*6=24. 각 프레임은 반환하며 pop 되고, 값이 위로 전달됩니다. 핵심 통찰: <b>곱셈은 “올라올 때” 일어난다</b>는 것 — 하강 때 쌓아 둔 문맥(각 n) 덕분에 상승 때 정확히 4*3*2*1이 됩니다. 이것이 재귀가 순서를 “거꾸로” 처리할 수 있는 비결입니다.'); }
  },

  // ══════════ 4. 재귀 vs 반복 · 스택 오버플로 ══════════
  { id:'cpp17_04',
    enter:function(E){ var self=this; this.s={which:0, step:0};
      E.controls('<div class="ctrl"><label>구현 (재귀 ↔ 반복)</label><input type="range" id="w" min="0" max="1" step="1" value="0"><output id="wo">재귀(recursive)</output></div>');
      E.bind('#w','input',function(e){ self.s.which=+e.target.value; self.s.step=0; document.getElementById('wo').textContent=(+e.target.value?'반복(iterative)':'재귀(recursive)'); E.blip(340,0.06); });
      E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%12; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, isRec=(s.which===0);
      var NN=8;           // sum(8) = 1+2+…+8 = 36
      var LIM=6;          // 그림 속 스택 한계: 프레임 6개 (모형)
      var depth=Math.floor(s.step/2)+1;   // 지금까지 쌓인 호출 수 (걸음마다: 기저 검사 줄 → 호출 줄)
      var overflow=(depth===LIM && s.step%2===1);   // 한계 프레임에서 다음 호출을 하려는 순간
      var code = isRec ? [
        {t:'// 재귀: sum(n) = n + sum(n-1)', dim:true},
        {t:'long sum(int n){', hl:'sum'},
        {t:'  if(n == 0) return 0;   // 기저', hl:'return 0'},
        {t:'  return n + sum(n - 1);', hl:'sum(n - 1)'},
        {t:'}   // 깊이 n → 메모리 O(n)', dim:true},
        {t:'// 꼬리재귀 형태 (acc 에 합을 들고 내려감)', dim:true},
        {t:'long sumT(int n, long acc){', hl:'sumT'},
        {t:'  if(n == 0) return acc;', dim:true},
        {t:'  return sumT(n-1, acc+n);', hl:'sumT(n-1'},
        {t:'}', dim:true}
      ] : [
        {t:'// 반복: 같은 문제를 루프로', dim:true},
        {t:'long sum(int n){', hl:'sum'},
        {t:'  long acc = 0;', hl:'acc = 0'},
        {t:'  for(int i = 1; i <= n; ++i)', hl:'i <= n'},
        {t:'    acc += i;', hl:'acc += i'},
        {t:'  return acc;', hl:'return acc'},
        {t:'}', dim:true}
      ];
      var act = isRec ? (s.step%2===0?2:3) : (s.step===0?2:4);
      var codeBot = codePanel(E, W*0.04, H*0.10, W*0.47, code, isRec?'recursive.cpp':'iterative.cpp', act);

      var gx=W*0.55, gy=H*0.13, gw=W*0.40;
      ctx.fillStyle=CPB; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText(isRec?'재귀 sum(8) — 스택이 깊이만큼 쌓인다':'반복 sum(8) — 프레임은 딱 하나', gx, gy);

      if(isRec){
        var fh=30, gap=3;
        for(var d=0; d<Math.min(depth,LIM); d++){ var fy=gy+16+d*(fh+gap);
          ctx.fillStyle='rgba(90,180,232,0.14)'; ctx.strokeStyle=CPB; ctx.lineWidth=1.2;
          roundRect(ctx,gx,fy,gw,fh,5); ctx.fill(); ctx.stroke();
          ctx.fillStyle=CPD; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='left';
          ctx.fillText('sum('+(NN-d)+')', gx+10, fy+19); }
        var limY=gy+16+LIM*(fh+gap);
        ctx.strokeStyle=RED; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(gx-6,limY); ctx.lineTo(gx+gw+6,limY); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=RED; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('▲ 스택 한계 (그림에서는 프레임 '+LIM+'개로 줄인 모형)', gx, limY+16);
        if(overflow){ ctx.fillStyle=RED; ctx.font='700 15px sans-serif'; ctx.textAlign='center'; ctx.fillText('STACK OVERFLOW — sum('+(NN-LIM)+') 를 부르려는 순간', gx+gw/2, limY+42);
          ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.fillText('한계를 넘으면 프로그램이 강제 종료됩니다', gx+gw/2, limY+62); }
        else { ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('탭할수록 더 깊이 — 깊이 = 메모리 O(n) (지금 '+Math.min(depth,LIM)+'개)', gx, limY+38); }
      } else {
        var fy2=gy+40, fh2=52;
        ctx.fillStyle='rgba(126,224,176,0.12)'; ctx.strokeStyle=GRN; ctx.lineWidth=1.6;
        roundRect(ctx,gx,fy2,gw,fh2,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle=GRN; ctx.font='600 13px ui-monospace,monospace'; ctx.textAlign='left'; ctx.fillText('sum(n)  프레임 1개', gx+12, fy2+20);
        var i=Math.min(s.step+1, NN), acc=0; for(var q=1;q<=i;q++) acc+=q;
        ctx.fillStyle='#dfeaf2'; ctx.font='12px ui-monospace,monospace'; ctx.fillText('i = '+i+',  acc = '+acc, gx+12, fy2+40);
        ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.fillText('루프 '+i+'회 진행 → 1+2+…+'+i+' = '+acc+' (프레임은 그대로 1개)', gx, fy2+fh2+26);
        ctx.fillStyle=GRN; ctx.font='13.5px sans-serif'; ctx.fillText('메모리 O(1) — 아무리 커도 스택 오버플로 없음', gx, fy2+fh2+48);
      }

      var ty=codeBot+28;
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.textAlign='left';
      ctx.fillText('재귀: 코드 간결·트리형에 자연스러움 · 메모리 O(깊이) · 깊으면 오버플로 위험', W*0.04, ty);
      ctx.fillText('반복: 메모리 O(1)·빠름 · 하지만 하노이·순열처럼 갈래가 많으면 코드가 복잡', W*0.04, ty+18);
      ctx.fillStyle=GRN; ctx.fillText('꼬리재귀(sumT)는 -O2 에서 반복으로 바뀔 수 있습니다. sum 도 -O2 면 루프로 바뀌어 안 넘칠 수 있어요(재현은 -O0).', W*0.04, ty+38);

      E.tapHint(W/2, H*0.95, '슬라이더=재귀↔반복 · 화면 탭=한 줄씩(깊이 쌓기)', true);
      E.big('재귀 vs 반복 · 스택 오버플로', '같은 문제를 재귀로도, 반복(루프)으로도 풀 수 있습니다. 1부터 n까지의 합을 봅시다. <b>재귀</b> sum(n)=n+sum(n−1)은 사람의 정의를 그대로 옮겨 우아하지만, 깊이 n만큼 스택 프레임이 쌓여 <b>메모리 O(n)</b>을 씁니다. n이 수십만이면 스택 한계(보통 ~1MB)를 넘어 <b>스택 오버플로</b>로 죽죠. <b>반복</b>은 프레임 하나에서 acc에 계속 더해 <b>메모리 O(1)</b>, 오버플로 걱정이 없습니다. 그렇다면 왜 재귀를 쓸까요? <b>트리처럼 갈래가 여러 개인 문제</b>(하노이 탑·순열·병합정렬)에서는 재귀가 압도적으로 간결하고 자연스럽기 때문입니다 — 반복으로 바꾸면 직접 스택을 관리해야 해 오히려 복잡해집니다. 한 가지 절충: <b>꼬리재귀(tail call)</b> — 함수의 마지막 동작이 “순수한 자기 호출”뿐이면, 컴파일러(-O2)가 이를 반복으로 바꿔 스택을 늘리지 않게 최적화할 수 있습니다.'); }
  },

  // ══════════ 5. 재귀적 사고법 + 5문제 지도 ══════════
  { id:'cpp17_05',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H;
      // 좌: 재귀적 사고 3원칙
      var lx=W*0.06, ly=H*0.16;
      ctx.fillStyle=CPB; ctx.font='700 16px sans-serif'; ctx.textAlign='left';
      ctx.fillText('재귀적으로 생각하는 법 — 신뢰의 도약', lx, ly);
      var steps=[
        ['① 기저사례를 정한다','가장 작아 답이 뻔한 경우는? (n==0, n==1, 원소 1개…)',GRN],
        ['② 더 작은 같은 문제로 쪼갠다','문제를 “한 조각 떼고 남은, 나와 똑같이 생긴 문제”로 표현',CPB],
        ['③ 작은 문제는 이미 풀렸다고 믿는다','재귀 호출이 정답을 준다고 “가정”하고, 그 답을 조립만 한다',GLD]
      ];
      for(var i=0;i<3;i++){ var y=ly+30+i*72;
        ctx.fillStyle='rgba(255,255,255,0.03)'; ctx.strokeStyle=steps[i][2]; ctx.lineWidth=1.4;
        roundRect(ctx, lx, y, W*0.40, 60, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle=steps[i][2]; ctx.font='600 13.5px sans-serif'; ctx.fillText(steps[i][0], lx+14, y+22);
        ctx.fillStyle='#dfeaf2'; ctx.font='12px sans-serif'; ctx.fillText(steps[i][1], lx+14, y+43); }
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
      ctx.fillText('“작은 문제는 마법처럼 풀린다고 믿어라” — 이 신뢰의 도약이 재귀의 핵심입니다.', lx, ly+30+3*72+16);

      // 우: 5문제 지도
      var rx=W*0.54, ry=H*0.16, rw=W*0.42;
      ctx.fillStyle=GLD; ctx.font='700 15px sans-serif'; ctx.textAlign='left';
      ctx.fillText('📚 심화학습 — 재귀로 푸는 5문제', rx, ry);
      var probs=[
        ['1. 팩토리얼','선형 재귀 · fact(5)=120','콜스택 하강/상승',CPB],
        ['2. 피보나치','트리 재귀 · fib(6)=8','중복 호출 25→11 (메모)',VIO],
        ['3. 하노이 탑','원반 이동 · 3개=7수','3기둥 실제 이동',GLD],
        ['4. 순열 생성','백트래킹 · [1,2,3]→6개','선택→탐색→취소',GRN],
        ['5. 병합정렬','분할정복 · 2재귀+병합','[…]→[1,2,3,5,8,9]',BLU]
      ];
      for(i=0;i<5;i++){ var py=ry+22+i*62;
        ctx.fillStyle='rgba(255,255,255,0.03)'; ctx.strokeStyle=probs[i][3]; ctx.lineWidth=1.3;
        roundRect(ctx, rx, py, rw, 52, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle=probs[i][3]; ctx.font='600 14px sans-serif'; ctx.fillText(probs[i][0], rx+14, py+21);
        ctx.fillStyle='#dfeaf2'; ctx.font='13.5px sans-serif'; ctx.fillText(probs[i][1], rx+14, py+40);
        ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='right'; ctx.fillText(probs[i][2], rx+rw-14, py+34); ctx.textAlign='left';
      }
      ctx.fillStyle=GRN; ctx.font='600 12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('▸ 아래 “심화학습(5)” 버튼에서 5문제를 정복하세요.', lx, ly+30+3*72+40);

      E.big('재귀적 사고법 — 더 작은 나에게 맡겨라', '재귀를 잘 쓰는 비결은 “컴퓨터처럼 스택을 끝까지 따라가며” 생각하지 않는 것입니다 — 그건 금세 머리가 터집니다. 대신 <b>세 가지</b>만 정하세요. ① <b>기저사례</b>: 더 쪼갤 수 없는 가장 작은 경우의 답. ② <b>분할</b>: 문제를 “한 조각 떼어 낸, 나와 똑같이 생긴 더 작은 문제”로 표현. ③ <b>신뢰의 도약</b>: 그 작은 문제는 <b>이미 올바르게 풀렸다고 믿고</b>, 돌아온 답을 조립만 합니다. fact(n)을 짤 때 fact(n−1)이 어떻게 계산되는지 파고들지 마세요 — “fact(n−1)은 (n−1)!을 정확히 준다”고 믿고 n을 곱하면 끝. 이 믿음이 맞다면(기저사례 + 매 호출마다 문제가 작아짐) 재귀는 반드시 옳습니다. 이제 이 사고법으로 다섯 고전 문제 — 팩토리얼·피보나치·하노이 탑·순열·병합정렬 — 를 콜 스택과 함께 완전히 마스터해 봅시다.'); }
  },

  // ══════════════════ 심화학습 (branchOf:'cpp17_05') ══════════════════

  // ─── 1. 팩토리얼 (선형 재귀) ───
  { id:'cpp17_05_fact', branchOf:'cpp17_05', ord:1,
    enter:function(E){ this.s={step:0};
      this.steps=buildFact(5,true);
      E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%this.steps.length; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, f=this.steps[Math.min(s.step,this.steps.length-1)];
      var code=[
        {t:'int fact(int n){', hl:'fact'},
        {t:'  if(n <= 1) return 1;', hl:'return 1'},
        {t:'  return n * fact(n - 1);', hl:'n * fact(n - 1)'},
        {t:'}', dim:true},
        {t:'// main 에서:', dim:true},
        {t:'fact(5);', hl:'fact(5)'}
      ];
      var codeBot=codePanel(E, W*0.04, H*0.14, W*0.46, code, 'factorial.cpp', f.line);
      ctx.fillStyle=DIM; ctx.font='12.5px ui-monospace,monospace'; ctx.textAlign='left';
      ctx.fillText(chainText(5, f.phase==='done'), W*0.055, codeBot+30);
      var sx=W*0.58, sy=H*0.16, sw=W*0.36;
      drawStack(E, sx, sy, f.frames, f.active, sw, 36);
      stepCap(E, W*0.04, codeBot+64, s.step, this.steps.length, f.cap);
      if(f.phase==='done'){ ctx.fillStyle=GRN; ctx.font='700 18px sans-serif'; ctx.textAlign='left'; ctx.fillText('✓ fact(5) = '+f.frames[0].ret, W*0.04, codeBot+96); }
      E.tapHint(W/2, H*0.95, '화면 탭 = 한 줄씩 (하강 → 기저 → 상승)', true);
      E.big('심화 1 · 팩토리얼 — 가장 순수한 선형 재귀', 'fact(n) = n × fact(n−1), 기저 fact(1)=1. 한 호출이 <b>정확히 하나</b>의 재귀 호출을 낳는 <b>선형 재귀</b>입니다. 스택 깊이는 n, 상승할 때 곱셈이 하나씩 완성돼 5*4*3*2*1 = <b>120</b>. 콜 스택이 한 줄로 곧게 쌓였다 곧게 풀리는 — 재귀의 가장 깨끗한 표본입니다.'); }
  },

  // ─── 2. 피보나치 (트리 재귀 + 메모이제이션) ───
  { id:'cpp17_05_fib', branchOf:'cpp17_05', ord:2,
    enter:function(E){ var self=this; this.s={memo:0, step:0};
      // 두 방식의 호출 트리를 실제로 돌려 만든다. 노드 순서 = 호출된 순서(전위 순회).
      function run(useMemo){
        var memoT={}, nodes=[], fv={};
        function go(n){ var node={n:n, children:[], kind:'', order:nodes.length};
          nodes.push(node);
          if(n<2){ node.kind='base'; node.val=n; return node; }
          if(useMemo && memoT[n]!==undefined){ node.kind='hit'; node.val=memoT[n]; return node; }
          node.kind='calc';
          node.children.push(go(n-1)); node.children.push(go(n-2));
          node.val=node.children[0].val+node.children[1].val;
          if(useMemo) memoT[n]=node.val;
          return node; }
        var root=go(6);
        // 레이아웃: 잎의 순서대로 x 배치, 부모는 자식의 가운데
        var leafX=0, maxD=0;
        (function place(node,depth){ node._d=depth; if(depth>maxD) maxD=depth;
          if(!node.children.length){ node._x=leafX++; }
          else { node.children.forEach(function(c){ place(c,depth+1); }); node._x=(node.children[0]._x+node.children[node.children.length-1]._x)/2; } })(root,0);
        return {root:root, nodes:nodes, leaves:leafX, maxD:maxD}; }
      this.T=[run(false), run(true)];
      this.naiveCalls=this.T[0].nodes.length;   // 순수 재귀 호출 수
      this.memoCalls=this.T[1].nodes.length;    // 메모이제이션 호출 수
      E.controls('<div class="ctrl"><label>방식 (순수 ↔ 메모이제이션)</label><input type="range" id="m" min="0" max="1" step="1" value="0"><output id="mo">순수 재귀</output></div>');
      E.bind('#m','input',function(e){ self.s.memo=+e.target.value; self.s.step=0; document.getElementById('mo').textContent=(+e.target.value?'메모이제이션':'순수 재귀'); E.blip(340,0.06); });
      E.setOn([]); },
    tap:function(E){ var n=this.T[this.s.memo].nodes.length; this.s.step=(this.s.step+1)%n; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, memo=(s.memo===1), T=this.T[s.memo];
      var cur=T.nodes[Math.min(s.step,T.nodes.length-1)];
      var code = memo ? [
        {t:'// 메모이제이션 — 답을 표에 저장', dim:true},
        {t:'int memo[7];  // 전부 -1 로 채워 둠', dim:true},
        {t:'int fib(int n){', hl:'fib'},
        {t:'  if(n < 2) return n;', hl:'return n'},
        {t:'  if(memo[n] != -1) return memo[n];', hl:'memo[n]'},
        {t:'  return memo[n] = fib(n-1)+fib(n-2);', hl:'memo[n] ='},
        {t:'}  // 각 n 딱 한 번만 계산', dim:true}
      ] : [
        {t:'// 순수 재귀 — 트리처럼 두 갈래', dim:true},
        {t:'int fib(int n){', hl:'fib'},
        {t:'  if(n < 2) return n;   // 기저', hl:'return n'},
        {t:'  return fib(n-1) + fib(n-2);', hl:'fib(n-1) + fib(n-2)'},
        {t:'}  // 같은 값을 몇 번씩 다시 계산!', dim:true}
      ];
      var act = memo ? (cur.kind==='base'?3:(cur.kind==='hit'?4:5)) : (cur.kind==='base'?2:3);
      codePanel(E, W*0.04, H*0.10, W*0.46, code, memo?'fib_memo.cpp':'fib_naive.cpp', act);

      var gx=W*0.52, gy=H*0.12, gw=W*0.46, gh=H*0.52;
      ctx.fillStyle=CPB; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('fib(6) 호출 트리 — 호출된 순서대로 한 노드씩', gx, gy);
      var maxDepth=Math.max(T.maxD,1), totLeaf=Math.max(T.leaves-1,1);
      var seenN={};   // 앞서 호출돼 이미 계산된 n (같은 n 을 또 부르면 중복)
      function px(node){ return gx+18+(node._x/totLeaf)*(gw-36); }
      function py(node){ return gy+22+node._d*((gh-30)/maxDepth); }
      // 선
      T.nodes.forEach(function(node){ node.children.forEach(function(c){
        ctx.strokeStyle='rgba(122,184,255,0.22)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(px(node),py(node)); ctx.lineTo(px(c),py(c)); ctx.stroke(); }); });
      // 노드: 호출 순서(order)가 현재 단계 이하면 호출된 노드
      T.nodes.forEach(function(node){
        var called=(node.order<=s.step), isCur=(node.order===s.step);
        var dup=(seenN[node.n]!==undefined);
        if(called) seenN[node.n]=true;
        var col, fill;
        if(!called){ col='rgba(255,255,255,0.18)'; fill='rgba(255,255,255,0.02)'; }
        else if(memo && node.kind==='hit'){ col=PNK; fill='rgba(244,160,192,0.20)'; }
        else if(!memo && dup){ col=RED; fill='rgba(240,136,138,0.18)'; }
        else { col=memo?GRN:CPB; fill='rgba(90,180,232,0.15)'; }
        ctx.fillStyle=fill; ctx.strokeStyle=isCur?GLD:col; ctx.lineWidth=isCur?2.6:1.4;
        ctx.beginPath(); ctx.arc(px(node),py(node),12,0,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle=called?'#dfeaf2':DIM; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(node.n, px(node), py(node)+1); ctx.textBaseline='alphabetic';
      });
      var ny=gy+gh+6;
      if(memo){ ctx.fillStyle=GRN; ctx.font='13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('● 처음 계산', gx, ny); ctx.fillStyle=PNK; ctx.fillText('● 표에서 즉시 조회(재계산 안 함)', gx+80, ny); }
      else { ctx.fillStyle=CPB; ctx.font='13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('● 계산', gx, ny); ctx.fillStyle=RED; ctx.fillText('● 이미 계산한 값을 또 계산(낭비!)', gx+56, ny); }
      var note = cur.kind==='base' ? 'fib('+cur.n+') — n < 2 → '+cur.n+' 을 그대로 반환(기저)'
               : cur.kind==='hit' ? 'fib('+cur.n+') — memo['+cur.n+']='+cur.val+' 이 이미 있음 → 계산 없이 바로 반환'
               : 'fib('+cur.n+') — fib('+(cur.n-1)+') + fib('+(cur.n-2)+') 를 부르러 내려감';
      ctx.fillStyle='#dfeaf2'; ctx.font='600 13px sans-serif';
      ctx.fillText('STEP '+(s.step+1)+'/'+T.nodes.length+' — '+note, gx, ny+24);
      ctx.fillStyle=GRN; ctx.font='600 13px sans-serif';
      ctx.fillText('순수 재귀 호출 수: '+this.naiveCalls+'회   vs   메모: '+this.memoCalls+'회   (fib(6) = '+T.root.val+')', gx, ny+46);

      E.tapHint(W/2, H*0.95, '슬라이더 = 순수 재귀 ↔ 메모이제이션 · 화면 탭 = 호출 하나씩', true);
      E.big('심화 2 · 피보나치 — 트리 재귀와 중복의 함정', 'fib(n)=fib(n−1)+fib(n−2)는 한 호출이 <b>두 개</b>의 재귀 호출을 낳는 <b>트리 재귀</b>입니다. 그런데 함정이 있습니다 — fib(4)를 계산하며 fib(2)를 여러 번, fib(1)을 훨씬 더 여러 번 <b>똑같이 다시</b> 계산하죠. fib(6)의 순수 재귀 호출은 무려 <b>25회</b>, n이 커지면 O(2ⁿ)로 폭발합니다(빨간 노드가 중복). 해법은 <b>메모이제이션</b>: 한 번 구한 fib(n)을 표에 적어 두고, 다시 필요하면 계산 대신 <b>표에서 즉시 꺼냅니다</b>. 그러면 각 n을 딱 한 번만 계산해 호출이 <b>11회</b>로 줄고 O(n)이 됩니다. 결과는 물론 같은 <b>fib(6)=8</b> — 하지만 재귀 + 표 하나로 지수 시간이 선형 시간이 됩니다.'); }
  },

  // ─── 3. 하노이 탑 ───
  { id:'cpp17_05_hanoi', branchOf:'cpp17_05', ord:3,
    enter:function(E){ this.s={step:0};
      // hanoi(3, A, C, B) 를 실제로 돌려 호출·진입·이동·복귀를 줄 번호와 함께 기록
      //  0 함수 첫 줄  1 n==1 검사  2 기저의 move  3 }  4 ①호출  5 ②move  6 ③호출  7 }  8 // main: hanoi(3,'A','C','B')
      var st=[], pegs={A:[3,2,1], B:[], C:[]}, stack=[];
      function pg(){ return {A:pegs.A.slice(),B:pegs.B.slice(),C:pegs.C.slice()}; }
      function snap(line,cap,move){ st.push({pegs:pg(), move:move||null, frames:stack.slice(), active:stack.length-1, cap:cap, line:line}); }
      function hanoi(n,from,to,aux,callLine){
        snap(callLine,'hanoi('+n+', '+from+'→'+to+') 호출');
        stack.push('hanoi('+n+','+from+'→'+to+')');
        if(n===1){
          snap(1,'n == 1 → 기저사례: 원반 하나는 바로 옮길 수 있음');
          var d=pegs[from].pop(); pegs[to].push(d);
          snap(2,'원반 '+d+'번을 '+from+' → '+to+' 로 옮김 (기저)',[from,to,d]);
          stack.pop(); snap(callLine,'return → 호출했던 줄로 복귀');
          return; }
        snap(1,'n = '+n+' > 1 → 아래 세 줄로 쪼갭니다: ① 위 '+(n-1)+'개 → '+aux+'  ② 큰 원반 → '+to+'  ③ '+(n-1)+'개 → '+to);
        hanoi(n-1,from,aux,to,4);
        var dd=pegs[from].pop(); pegs[to].push(dd);
        snap(5,'가장 큰 원반 '+dd+'번을 '+from+' → '+to+' 로 옮김',[from,to,dd]);
        hanoi(n-1,aux,to,from,6);
        snap(7,'hanoi('+n+') 의 끝 — 반환');
        stack.pop(); snap(callLine,'return → 호출했던 줄로 복귀');
      }
      hanoi(3,'A','C','B',8);
      st.push({pegs:pg(), move:null, frames:[], active:-1, cap:'완료! 원반 3개를 정확히 2³−1 = 7수만에 옮겼습니다', line:8, done:true});
      this.steps=st;
      this.moveCount=st.filter(function(x){return x.move;}).length;
      E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%this.steps.length; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, f=this.steps[Math.min(s.step,this.steps.length-1)];
      var code=[
        {t:'void hanoi(int n,char from,char to,char aux){', hl:'hanoi'},
        {t:'  if(n == 1){', hl:'n == 1'},
        {t:'    move(from, to); return;   // 기저', hl:'move'},
        {t:'  }', dim:true},
        {t:'  hanoi(n-1, from, aux, to);  // ①위 n-1개', hl:'hanoi(n-1, from, aux'},
        {t:'  move(from, to);             // ②큰 원반', hl:'move(from, to)'},
        {t:'  hanoi(n-1, aux, to, from);  // ③다시 n-1개', hl:'hanoi(n-1, aux, to'},
        {t:'}', dim:true},
        {t:"hanoi(3,'A','C','B');   // main 에서", hl:'hanoi(3'}
      ];
      var codeBot=codePanel(E, W*0.04, H*0.10, W*0.46, code, 'hanoi.cpp', f.line);

      var gx=W*0.52, gy=H*0.12, gw=W*0.46, baseY=gy+H*0.30, pegW=gw/3;
      var names=['A','B','C'], cols={1:GRN,2:GLD,3:PNK};
      for(var p=0;p<3;p++){ var cx=gx+pegW*p+pegW/2;
        ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx,baseY); ctx.lineTo(cx,gy+20); ctx.stroke();
        ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillRect(gx+pegW*p+8, baseY, pegW-16, 6);
        ctx.fillStyle=CPB; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText(names[p], cx, baseY+22);
        var stackp=f.pegs[names[p]];
        for(var k=0;k<stackp.length;k++){ var disk=stackp[k], dw=14+disk*16, dh=15, dx=cx-dw/2, dy=baseY-6-(k+1)*dh;
          var moving = f.move && f.move[2]===disk && (f.move[1]===names[p]);
          ctx.fillStyle= moving?'rgba(255,255,255,0.9)':cols[disk]; ctx.globalAlpha= moving?1:0.85;
          roundRect(ctx,dx,dy,dw,dh,4); ctx.fill(); ctx.globalAlpha=1;
          ctx.strokeStyle= moving?'#fff':'rgba(0,0,0,0.3)'; ctx.lineWidth=1; roundRect(ctx,dx,dy,dw,dh,4); ctx.stroke();
          ctx.fillStyle='#0b1016'; ctx.font='700 13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(disk, cx, dy+dh/2); ctx.textBaseline='alphabetic'; }
      }
      if(f.move){ ctx.fillStyle=GLD; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('원반 '+f.move[2]+'번 :  '+f.move[0]+' → '+f.move[1], gx+gw/2, gy+16); }

      var sx=gx, sy=baseY+40;
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('콜 스택 (재귀 호출 중첩):', sx, sy);
      for(var i=0;i<f.frames.length;i++){ var fy=sy+8+i*17, isTop=(i===f.active);
        ctx.fillStyle= isTop?CPD:DIM; ctx.font=(isTop?'600 ':'')+'13.5px ui-monospace,monospace';
        ctx.fillText('  '.repeat(i)+'▸ '+f.frames[i], sx+4, fy+12); }

      var doneMoves=this.steps.slice(0,s.step+1).filter(function(x){return x.move;}).length;
      ctx.fillStyle=GRN; ctx.font='600 13px sans-serif'; ctx.textAlign='right'; ctx.fillText('이동 수: '+doneMoves+' / '+this.moveCount, gx+gw, gy+16);

      stepCap(E, W*0.04, codeBot+24, s.step, this.steps.length, f.cap);
      if(f.done){ ctx.fillStyle=GRN; ctx.font='700 15px sans-serif'; ctx.textAlign='left'; ctx.fillText('✓ 최소 이동 수 = 2³ − 1 = '+this.moveCount, W*0.04, codeBot+74); }

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 줄씩 (호출 → 진입 → 이동 → 복귀)', true);
      E.big('심화 3 · 하노이 탑 — 재귀가 빛나는 순간', '기둥 A의 원반 3개(작은 게 위)를 C로 옮기되, ① 한 번에 하나씩 ② 큰 원반을 작은 원반 위에 놓지 못한다는 규칙. 반복으로 짜면 머리가 아프지만 재귀로는 <b>세 줄</b>이면 끝납니다. 통찰: “n개를 A→C로 옮기기”는 곧 ① 위 <b>n−1개를 A→B</b>로(재귀) → ② <b>가장 큰 원반을 A→C</b>로 → ③ <b>n−1개를 B→C</b>로(재귀). 작은 문제(n−1개 옮기기)가 이미 풀린다고 <b>믿기만</b> 하면 되죠 — 이것이 신뢰의 도약입니다. 원반 3개는 정확히 <b>2³−1 = 7수</b>가 필요하고(수학적 최소). 콜 스택이 깊어졌다 얕아지는 리듬을 보세요.'); }
  },

  // ─── 4. 순열 생성 (백트래킹) ───
  { id:'cpp17_05_perm', branchOf:'cpp17_05', ord:4,
    enter:function(E){ this.s={step:0};
      // permute([1,2,3]) 백트래킹 전체 기록: 선택/탐색/취소 + 완성된 순열 수집
      var st=[], results=[]; var used=[false,false,false], path=[]; var arr=[1,2,3], stack=[];
      //  0 함수 첫 줄  1 기저 검사  2 저장·return  5 used 건너뜀  6 선택  7 재귀 호출  8 취소  10 }  11 main 의 호출 줄
      function snap(line,cap,type){ st.push({path:path.slice(), used:used.slice(), results:results.map(function(r){return r.slice();}), line:line, cap:cap, type:type, stack:stack.slice()}); }
      function go(callLine){
        snap(callLine,'permute(['+path.join(',')+']) 호출','call');
        stack.push('['+path.join(',')+']');
        snap(0,'permute 진입 — 경로 ['+path.join(',')+'] (깊이 '+stack.length+')','enter');
        if(path.length===3){ results.push(path.slice());
          snap(1,'path.size() == n → 기저: 경로가 다 찼습니다','base');
          snap(2,'순열 ['+path.join(',')+'] 을 저장('+results.length+'/6)하고 return','found');
          stack.pop(); snap(callLine,'return → 호출했던 줄로 복귀','back'); return; }
        snap(1,'path.size() == n ? 아니오 ('+path.length+' < 3) → 후보를 하나씩 고릅니다','check');
        for(var i=0;i<3;i++){ if(used[i]) continue;
          used[i]=true; path.push(arr[i]);
          snap(6,'선택: '+arr[i]+' → 경로 ['+path.join(',')+'] (used['+i+']=1)','choose');
          go(7);
          used[i]=false; path.pop();
          snap(8,'취소(백트래킹): '+arr[i]+' 되돌림 (used['+i+']=0) → ['+(path.length?path.join(','):'∅')+']','undo');
        }
        stack.pop(); snap(callLine,'후보를 다 시도함 → return, 호출했던 줄로 복귀','back');
      }
      go(11);
      snap(11,'완료 — 서로 다른 순열 '+results.length+'개 모두 생성','done');
      this.steps=st; this.results=results; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%this.steps.length; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, f=this.steps[Math.min(s.step,this.steps.length-1)];
      var code=[
        {t:'void permute(vector<int>& path){', hl:'permute'},
        {t:'  if(path.size() == n){', hl:'path.size() == n'},
        {t:'    results.push_back(path); return;', hl:'push_back'},
        {t:'  }', dim:true},
        {t:'  for(int i=0;i<n;++i){', hl:'i<n'},
        {t:'    if(used[i]) continue;', hl:'used[i]'},
        {t:'    used[i]=1; path.push_back(a[i]); // 선택', hl:'push_back(a[i])'},
        {t:'    permute(path);                  // 탐색', hl:'permute(path)'},
        {t:'    used[i]=0; path.pop_back();      // 취소', hl:'pop_back'},
        {t:'  }', dim:true},
        {t:'}   // 전역: n=3, a={1,2,3}, used[3]={}, results', dim:true},
        {t:'permute(path);   // main 에서 (path 는 빈 벡터)', hl:'permute(path)'}
      ];
      codePanel(E, W*0.04, H*0.10, W*0.46, code, 'permute.cpp', f.line);

      var gx=W*0.52, gy=H*0.13, gw=W*0.44;
      ctx.fillStyle=CPB; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('[1,2,3]의 순열 — 선택 → 탐색 → 취소', gx, gy);

      // 현재 경로 (선택된 것/후보)
      var py=gy+22;
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('현재 경로:', gx, py+16);
      for(var k=0;k<3;k++){ var bx=gx+80+k*44, has=(k<f.path.length);
        ctx.fillStyle= has?(f.type==='found'?'rgba(126,224,176,0.22)':'rgba(90,180,232,0.18)'):'rgba(255,255,255,0.03)';
        ctx.strokeStyle= has?(f.type==='found'?GRN:CPB):'rgba(255,255,255,0.14)'; ctx.lineWidth=1.4;
        roundRect(ctx,bx,py,36,36,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle= has?'#dfeaf2':DIM; ctx.font='700 16px ui-monospace,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(has?f.path[k]:'·', bx+18, py+19); ctx.textBaseline='alphabetic'; }
      // 사용 가능 후보
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('남은 후보:', gx, py+62);
      for(k=0;k<3;k++){ var av=!f.used[k], cx2=gx+80+k*30;
        ctx.fillStyle= av?BLU:'rgba(255,255,255,0.10)'; ctx.font='13px ui-monospace,monospace'; ctx.textAlign='center';
        ctx.fillText(av?[1,2,3][k]:'✗', cx2, py+66); }

      // 수집된 순열 (실제 결과)
      var ry=py+92;
      ctx.fillStyle=GLD; ctx.font='600 12.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('생성된 순열 ('+f.results.length+'/6):', gx, ry);
      for(k=0;k<f.results.length;k++){ var rrx=gx+(k%3)*100, rry=ry+18+Math.floor(k/3)*28;
        ctx.fillStyle='rgba(126,224,176,0.12)'; ctx.strokeStyle=GRN; ctx.lineWidth=1; roundRect(ctx,rrx,rry,88,22,5); ctx.fill(); ctx.stroke();
        ctx.fillStyle=GRN; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='center'; ctx.fillText('['+f.results[k].join(',')+']', rrx+44, rry+15); }

      var sy2=ry+18+2*28+16;
      ctx.fillStyle=BLU; ctx.font='12.5px ui-monospace,monospace'; ctx.textAlign='left';
      ctx.fillText('스택(깊이 '+f.stack.length+'): '+(f.stack.length?f.stack.join(' > '):'비어 있음'), gx, sy2);

      // 이벤트 타입 배지
      var tb = f.type==='choose'?['▸ 선택',CPB]: f.type==='undo'?['◂ 취소',PNK]: f.type==='found'?['✓ 완성',GRN]:['',DIM];
      if(tb[0]){ ctx.fillStyle=tb[1]; ctx.font='700 12px sans-serif'; ctx.textAlign='right'; ctx.fillText(tb[0], gx+gw, gy); }

      stepCap(E, W*0.04, H*0.10+12*16+28+14, s.step, this.steps.length, f.cap);

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 단계 (선택→탐색→취소)', true);
      E.big('심화 4 · 순열 생성 — 백트래킹의 정석', '[1,2,3]으로 만들 수 있는 순서(순열)는 몇 개일까요? 3! = <b>6개</b>입니다. 재귀 + <b>백트래킹</b>으로 하나도 빠짐없이, 중복 없이 만듭니다. 규칙은 세 박자: ① <b>선택</b> — 아직 안 쓴 수 하나를 골라 경로에 넣고 “썼다” 표시. ② <b>탐색</b> — 그 상태에서 재귀로 나머지 자리를 채운다. ③ <b>취소(back-track)</b> — 돌아온 뒤 방금 넣은 수를 <b>빼고</b> 표시를 지워, 다음 선택지를 시도할 수 있게 원상복구. 경로 길이가 3에 닿으면 완성된 순열을 저장하죠. 핵심은 ③ — 재귀가 “한 갈래를 다 파 본 뒤 반드시 원래 상태로 되돌린다”는 점입니다. 이 되돌림 덕에 결정 트리의 모든 가지를 깔끔히 훑어 정확히 <b>6개</b>가 나옵니다. N-Queens·미로·스도쿠가 전부 이 백트래킹 뼈대입니다.'); }
  },

  // ─── 5. 병합정렬 (분할정복) ───
  { id:'cpp17_05_merge', branchOf:'cpp17_05', ord:5,
    enter:function(E){ this.s={step:0};
      // msort([5,2,8,1,9,3]) 를 실제로 돌려 호출·분할·병합·복귀를 줄 번호와 함께 기록
      //  0 함수 첫 줄  1 기저  2 mid  3 왼쪽 호출  4 오른쪽 호출  5 merge  6 }  7 // main: msort(a,0,5)
      var input=[5,2,8,1,9,3], st=[], stack=[];
      var a=input.slice();
      function snap(line,act,cap,type){ st.push({line:line, active:act, cap:cap, type:type, snapshot:a.slice(), stack:stack.slice()}); }
      function ms(lo,hi,callLine){
        snap(callLine,[lo,hi],'msort(a, '+lo+', '+hi+') 호출','call');
        stack.push('['+lo+'..'+hi+']');
        if(lo>=hi){ snap(1,[lo,hi],'구간 ['+lo+'] = '+a[lo]+' 원소 1개 → 이미 정렬됨 (기저), 바로 return','base');
          stack.pop(); snap(callLine,null,'return → 호출했던 줄로 복귀','back'); return; }
        var mid=(lo+hi)>>1;
        snap(2,[lo,hi],'['+lo+'..'+hi+'] 의 mid = '+mid+' → 반으로 분할','split');
        ms(lo,mid,3); ms(mid+1,hi,4);
        var tmp=[], p=lo, q=mid+1;
        while(p<=mid&&q<=hi){ if(a[p]<=a[q]) tmp.push(a[p++]); else tmp.push(a[q++]); }
        while(p<=mid) tmp.push(a[p++]); while(q<=hi) tmp.push(a[q++]);
        for(var k=0;k<tmp.length;k++) a[lo+k]=tmp[k];
        snap(5,[lo,hi],'merge: ['+lo+'..'+mid+'] + ['+(mid+1)+'..'+hi+'] 을 합침 → ['+a.slice(lo,hi+1).join(',')+']','merge');
        stack.pop(); snap(callLine,null,'['+lo+'..'+hi+'] 끝 → return, 호출했던 줄로 복귀','back');
      }
      ms(0,5,7);
      snap(7,null,'완료 → 정렬 결과 ['+a.join(',')+']','done');
      this.steps=st; this.input=input; this.sorted=a.slice();
      E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%this.steps.length; E.blip(360,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, f=this.steps[Math.min(s.step,this.steps.length-1)];
      var code=[
        {t:'void msort(int a[],int lo,int hi){', hl:'msort'},
        {t:'  if(lo >= hi) return;    // 기저: 1개', hl:'lo >= hi'},
        {t:'  int mid = (lo+hi)/2;', hl:'mid'},
        {t:'  msort(a, lo, mid);      // 왼쪽 절반', hl:'msort(a, lo, mid)'},
        {t:'  msort(a, mid+1, hi);    // 오른쪽 절반', hl:'msort(a, mid+1, hi)'},
        {t:'  merge(a, lo, mid, hi);  // 두 정렬본 합치기', hl:'merge'},
        {t:'}  // merge = 16장 병합정렬의 tmp 합치기 부분', dim:true},
        {t:'msort(a, 0, 5);   // main 에서', hl:'msort(a, 0, 5)'}
      ];
      var codeBot=codePanel(E, W*0.04, H*0.14, W*0.46, code, 'mergesort.cpp', f.line);

      var gx=W*0.53, gy=H*0.16, gw=W*0.44;
      ctx.fillStyle=CPB; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('분할정복 — 반으로 쪼갰다가 정렬하며 병합', gx, gy);

      var arr=f.snapshot, n=arr.length, cw=Math.min(gw/n, 52), ay=gy+22, ch=40;
      var act=f.active;
      for(var i=0;i<n;i++){ var inSeg=(act && i>=act[0] && i<=act[1]);
        var fill = f.type==='merge'&&inSeg?'rgba(126,224,176,0.20)': (f.type==='split'||f.type==='call')&&inSeg?'rgba(90,180,232,0.20)': inSeg?'rgba(255,210,122,0.16)':'rgba(255,255,255,0.03)';
        var stroke = f.type==='merge'&&inSeg?GRN: (f.type==='split'||f.type==='call')&&inSeg?CPB: inSeg?GLD:'rgba(255,255,255,0.12)';
        ctx.fillStyle=fill; ctx.strokeStyle=stroke; ctx.lineWidth=inSeg?1.8:1;
        roundRect(ctx,gx+i*cw+2,ay,cw-4,ch,5); ctx.fill(); ctx.stroke();
        ctx.fillStyle= inSeg?'#dfeaf2':DIM; ctx.font='700 15px ui-monospace,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(arr[i], gx+i*cw+cw/2, ay+ch/2); ctx.textBaseline='alphabetic';
        ctx.fillStyle=DIM; ctx.font='11.5px sans-serif'; ctx.fillText(i, gx+i*cw+cw/2, ay+ch+12); }

      if(act){ var bx0=gx+act[0]*cw+2, bx1=gx+(act[1]+1)*cw-2, by=ay+ch+22;
        var bcol=f.type==='merge'?GRN:((f.type==='split'||f.type==='call')?CPB:GLD);
        ctx.strokeStyle=bcol; ctx.lineWidth=2;
        ctx.beginPath(); ctx.moveTo(bx0,by); ctx.lineTo(bx0,by+5); ctx.lineTo(bx1,by+5); ctx.lineTo(bx1,by); ctx.stroke();
        var lab = f.type==='split'?'분할':(f.type==='merge'?'병합(정렬)':(f.type==='base'?'1개=정렬됨':(f.type==='call'?'호출':'')));
        ctx.fillStyle=bcol; ctx.font='600 13px sans-serif'; ctx.textAlign='center';
        ctx.fillText(lab, (bx0+bx1)/2, by+18); }

      var oy=ay+ch+52;
      ctx.fillStyle=DIM; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='left';
      ctx.fillText('입력:  ['+this.input.join(', ')+']', gx, oy);
      ctx.fillStyle=GRN; ctx.fillText('정렬:  ['+this.sorted.join(', ')+']', gx, oy+20);
      ctx.fillStyle=BLU; ctx.fillText('호출 스택(깊이 '+f.stack.length+'): '+(f.stack.length?f.stack.join(' > '):'비어 있음'), gx, oy+40);

      stepCap(E, W*0.04, codeBot+22, s.step, this.steps.length, f.cap);
      if(f.type==='done'){ ctx.fillStyle=GRN; ctx.font='700 15px sans-serif'; ctx.textAlign='left'; ctx.fillText('✓ 정렬 완료 · 항상 O(n log n)', W*0.04, codeBot+72); }

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 줄씩 (호출 → 분할 → 기저 → 병합 → 복귀)', true);
      E.big('심화 5 · 병합정렬 — 분할정복의 정수', '병합정렬은 <b>분할정복(divide & conquer)</b>의 교과서입니다. ① <b>분할</b>: 배열을 반으로 쪼갠다 → 두 번의 재귀 호출. ② 계속 쪼개다 <b>원소가 1개</b>가 되면 그건 이미 정렬된 상태(기저사례). ③ <b>정복·병합</b>: 정렬된 두 조각을 <b>지퍼처럼 맞물려</b> 하나의 정렬된 조각으로 합친다(양쪽 앞을 비교해 작은 것부터 뽑기). [5,2,8,1,9,3]이 낱개까지 흩어졌다가 [1,2,3,5,8,9]로 되맞춰집니다. 핵심 통찰: <b>병합은 “올라올 때(상승)” 일어난다</b> — 하강 때 쪼개기만 하고, 상승 때 정렬하며 합칩니다(팩토리얼의 곱셈이 상승 때 일어난 것과 같은 리듬!). 매 단계 절반씩 log n 층, 각 층 병합에 n → <b>항상 O(n log n)</b>, 입력이 아무리 고약해도 보장됩니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
