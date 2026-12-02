/* C++ 제2장 — bool·참조자(&)·참조자와 함수·new/delete·const 참조
   동작(behavior)만. 텍스트=content/cpp2.json. 엔진 js/engine.js 공유. 색: C++=블루(#5ab4e8).
   골든룰: 화면의 모든 값(참조로 바뀐 값·swap 결과·주소식별자·할당 배열)은 draw에서 실제로 계산. */
(function(){
  var CPB='#5ab4e8', CPD='#8fd0f5', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, lh=16, pad=14, top=y, n=lines.length, ht=n*lh+pad*2+(title?26:0);
    ctx.fillStyle='rgba(255,255,255,0.035)'; ctx.strokeStyle='rgba(90,180,232,0.30)'; ctx.lineWidth=1;
    roundRect(ctx,x,top,w,ht,10); ctx.fill(); ctx.stroke();
    var cy=top+pad+(title?26:0);
    if(title){ ctx.fillStyle=CPB; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(title, x+pad, top+pad+12); }
    ctx.font='13px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign='left';
    for(var i=0;i<n;i++){
      var L=lines[i], t=(typeof L==='string')?L:L.t, hl=(typeof L==='object')?L.hl:null;
      var ty=cy+i*lh+11;
      if(actLine!=null && i===actLine){ ctx.fillStyle='rgba(90,180,232,0.16)'; ctx.fillRect(x+4, cy+i*lh+1, w-8, lh-2); ctx.fillStyle=CPB; ctx.fillRect(x+4, cy+i*lh+1, 3, lh-2); }
      if(hl && t.indexOf(hl)>=0){ var a=t.split(hl), pre=a[0], post=a.slice(1).join(hl);
        ctx.fillStyle=DIM; ctx.fillText(pre, x+pad, ty); var wpre=ctx.measureText(pre).width;
        ctx.fillStyle=CPB; ctx.fillText(hl, x+pad+wpre, ty); var whl=ctx.measureText(hl).width;
        ctx.fillStyle=DIM; ctx.fillText(post, x+pad+wpre+whl, ty);
      } else { ctx.fillStyle=((typeof L==='object'&&L.dim)?DIM:'#dfeaf2'); ctx.fillText(t, x+pad, ty); }
    }
    return top+ht;
  }
  // 메모리 상자 (변수 셀)
  function cell(ctx,x,y,w,h,col,name,val){
    roundRect(ctx,x,y,w,h,8); ctx.fillStyle='rgba(90,180,232,0.07)'; ctx.fill(); ctx.strokeStyle=col; ctx.lineWidth=1.8; ctx.stroke();
    ctx.fillStyle=col; ctx.font='700 20px ui-monospace,Menlo,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(''+val, x+w/2, y+h/2+1); ctx.textBaseline='alphabetic';
    if(name){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(name, x+w/2, y+h+16); }
  }

  var scenes = [

  // ══════════ 1. bool ══════════
  { id:'cpp2_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%5; E.blip(360+this.s.step*90,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var a=7, b=4;
      // 조건식 실계산 (step 0~2 = 세 식 평가, step 3~4 = 그 값을 cout 으로 출력)
      var cases=[
        {expr:'a > b',   val:(a>b)},
        {expr:'a == b',  val:(a===b)},
        {expr:'a>b && b>0', val:(a>b && b>0)}
      ];
      var c=cases[Math.min(s.step,2)];
      var r1=cases[0].val;
      var code=[
        {t:'#include <iostream>', dim:true},
        {t:'using namespace std;', dim:true},
        {t:'int main() {', dim:true},
        {t:'  int a = 7, b = 4;', dim:true},
        {t:'  bool r1 = (a > b);', hl:'bool'},
        {t:'  bool r2 = (a == b);', hl:'bool'},
        {t:'  bool r3 = (a>b && b>0);', hl:'bool'},
        {t:'  cout << r1 << endl;', hl:'cout'},
        {t:'  cout << boolalpha << r1 << endl;', hl:'boolalpha'},
        {t:'}', dim:true}
      ];
      var act=[4,5,6,7,8][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.13, W*0.50, code, 'bool.cpp', act);

      var bx=W*0.60, cy=Math.max(H*0.11,22);
      ctx.textAlign='left'; ctx.fillStyle=CPD; ctx.font='600 15px sans-serif';
      ctx.fillText(s.step<3?'조건식 평가':'출력 (cout)', bx, cy);
      ctx.fillStyle='#e7ecda'; ctx.font='13px ui-monospace,Menlo,monospace';
      ctx.fillText('a = '+a+',  b = '+b, bx, cy+24);
      ctx.font='700 22px ui-monospace,Menlo,monospace'; ctx.fillStyle=CPD;
      ctx.fillText(c.expr, bx, cy+60);
      // 결과 = true/false 칩
      var on=c.val;
      roundRect(ctx, bx, cy+76, 160, 42, 10); ctx.fillStyle= on?'rgba(126,224,176,0.16)':'rgba(240,136,138,0.14)'; ctx.fill();
      ctx.strokeStyle= on?GRN:RED; ctx.lineWidth=2; ctx.stroke();
      ctx.fillStyle= on?GRN:RED; ctx.font='700 22px ui-monospace,Menlo,monospace'; ctx.textAlign='center';
      ctx.fillText(on?'true':'false', bx+80, cy+103);
      ctx.textAlign='left'; ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
      if(s.step<3){
        ctx.fillText('bool 값은 내부적으로 true = 1, false = 0 입니다.', bx, cy+142);
      } else {
        // 출력 형태: boolalpha 없으면 1/0, 있으면 true/false
        var shown = (s.step===3) ? String(+r1) : (r1?'true':'false');
        ctx.fillStyle=GRN; ctx.font='600 14px ui-monospace,Menlo,monospace';
        ctx.fillText('콘솔 출력:  '+shown, bx, cy+142);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText(s.step===3 ? 'boolalpha 가 없으면 true 가 숫자 1 로 찍힙니다.' : 'boolalpha 를 끼우면 1/0 대신 true/false 로 찍힙니다.', bx, cy+162);
      }

      // C 대비 — 코드패널 아래 좌측
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      var footY=Math.min(H*0.93, Math.max(codeBot+22, cy+188));
      ctx.fillText('C에는 bool이 없어 int(0/1)로 대신했지만, C++은 bool·true·false가 정식 키워드입니다.', W*0.05, footY);

      E.tapHint(W/2, H*0.95, '화면 탭 = 다음 (a>b → a==b → 논리곱 → 출력 1 → boolalpha 출력)', true);
      E.big('bool — 참과 거짓의 자료형', 'C에서는 참/거짓을 int로 흉내 냈습니다 — 0이면 거짓, 그밖은 참. C++은 아예 bool이라는 자료형과 true·false 키워드를 갖췄습니다. 값은 딱 두 가지, 내부적으로는 1과 0이지만 의미가 또렷하죠. 비교 연산(>, ==)과 논리 연산(&&, ||, !)의 결과가 모두 bool입니다. std::boolalpha를 스트림에 끼우면 1/0 대신 true/false로 예쁘게 찍혀 나와, 코드의 뜻이 화면에서도 그대로 읽힙니다.'); }
  },

  // ══════════ 2. 참조자(&) ══════════
  { id:'cpp2_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%4; E.blip(340+this.s.step*100,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 값의 변화를 순서대로 실행: x=10, ref=x, ref=99 → x도 99, 그 값을 출력
      var x=10;
      if(s.step>=2) x=99;      // ref = 99; 를 실행하면 원본도 바뀜
      var code=[
        {t:'#include <iostream>', dim:true},
        {t:'int main() {', dim:true},
        {t:'  int x = 10;', hl:'x'},
        {t:'  int& ref = x;    // ref 는 x 의 별명', hl:'int&'},
        {t:'  ref = 99;        // ref 를 바꾸면...', hl:'ref = 99'},
        {t:'  std::cout << x;  // x 를 출력', hl:'std::cout'},
        {t:'}', dim:true}
      ];
      var act=[2,3,4,5][s.step];
      codePanel(E, W*0.04, H*0.17, W*0.48, code, 'reference.cpp', act);

      // 우측: 이름 두 개(x, ref)가 한 상자를 가리키는 그림
      var bx=W*0.60, cy=Math.min(H*0.30,H-176), cw=90, ch=64;
      cy=Math.max(cy,30);
      // 상자 (하나의 메모리)
      cell(ctx, bx+70, cy, cw, ch, CPB, null, x);
      // 이름표 x
      ctx.fillStyle=CPD; ctx.font='700 16px ui-monospace,Menlo,monospace'; ctx.textAlign='right'; ctx.fillText('x', bx+2, cy-6);
      ctx.strokeStyle=CPD; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(bx+6, cy-2); ctx.lineTo(bx+70, cy+ch*0.35); ctx.stroke();
      // 이름표 ref (step>=1 부터 등장)
      if(s.step>=1){
        ctx.fillStyle=GLD; ctx.font='700 16px ui-monospace,Menlo,monospace'; ctx.textAlign='left'; ctx.fillText('ref', bx+cw+120, cy-6);
        ctx.strokeStyle=GLD; ctx.lineWidth=1.6;
        ctx.beginPath(); ctx.moveTo(bx+cw+118, cy-2); ctx.lineTo(bx+70+cw, cy+ch*0.35); ctx.stroke();
      }
      // 라벨
      ctx.textAlign='center'; ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('하나의 메모리 상자', bx+70+cw/2, cy+ch+22);

      // 설명
      var ty=cy+ch+56;
      ctx.textAlign='left';
      if(s.step===0){ ctx.fillStyle='#e7ecda'; ctx.font='13px sans-serif'; ctx.fillText('int x = 10;  —  값 10을 담은 상자 x 를 만듭니다.', bx, ty); }
      else if(s.step===1){ ctx.fillStyle=GLD; ctx.font='13px sans-serif'; ctx.fillText('int& ref = x;  —  ref 는 새 상자가 아니라 x 의 또 다른 이름(별명).', bx, ty);
        ctx.fillStyle=DIM; ctx.fillText('선언할 때 반드시 대상을 정해야 하고,', bx, ty+22); ctx.fillText('이후엔 다른 것을 가리킬 수 없습니다.', bx, ty+40); }
      else if(s.step===2){ ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.fillText('ref = 99;  →  같은 상자를 고쳤으니 x 도 '+x+' !', bx, ty);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('ref 와 x 는 완전히 같은 변수 — 주소도 값도 언제나 하나입니다.', bx, ty+24); }
      else { ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.fillText('std::cout << x;  →  콘솔에 '+x+' 가 찍힙니다.', bx, ty);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('x 에는 한 번도 대입하지 않았지만 ref 를 통해 바뀐 값을 읽습니다.', bx, ty+24); }

      E.tapHint(W/2, H*0.95, '화면 탭 = 다음 (x 선언 → 별명 ref → ref=99 → 출력)', true);
      E.big('참조자(&) — 변수의 별명', 'int& ref = x; 는 새 변수를 만드는 게 아닙니다. x가 사는 바로 그 메모리에 ref라는 두 번째 이름표를 붙이는 것이죠 — 사람으로 치면 "본명"과 "별명"이 한 사람을 가리키는 것과 같습니다. 그래서 ref를 99로 바꾸면 x도 99가 됩니다. 둘은 다른 변수가 아니라 같은 변수니까요. 포인터와 달리 참조자는 선언할 때 반드시 짝을 정해야 하고, 한 번 정하면 다른 대상으로 갈아탈 수 없으며, * 같은 역참조 기호 없이 그냥 이름처럼 씁니다.'); }
  },

  // ══════════ 3. 참조자와 함수 (call-by-reference) ══════════
  { id:'cpp2_03',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%7; E.blip(340+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // swap(int&,int&) 를 한 줄씩 실제로 실행: 상태 {x,y,t(함수 안 지역변수)} 를 단계마다 계산
      var st={x:3,y:8,t:null}, inFn=false, back=false;
      var seq=[
        function(){ /* 0: int x=3,y=8; 이미 초기화 */ },
        function(){ inFn=true; },                   // 1: swap(x,y) 호출 — a,b 가 x,y 의 별명
        function(){ st.t=st.x; },                   // 2: int t = a;
        function(){ st.x=st.y; },                   // 3: a = b;  (a 는 x 의 별명 → x 가 바뀜)
        function(){ st.y=st.t; },                   // 4: b = t;
        function(){ st.t=null; inFn=false; },       // 5: } — 함수 끝, 지역변수 t 사라짐
        function(){ back=true; }                    // 6: main 으로 복귀, 최종 상태
      ];
      for(var q=0;q<=s.step;q++) seq[q]();
      var x=st.x, y=st.y, t=st.t;
      var code=[
        {t:'void swap(int& a, int& b) {', hl:'int&'},
        {t:'    int t = a;', hl:'t = a'},
        {t:'    a = b;', hl:'a = b'},
        {t:'    b = t;', hl:'b = t'},
        {t:'}', dim:true},
        {t:'int main() {', dim:true},
        {t:'    int x = 3, y = 8;', hl:'x = 3, y = 8'},
        {t:'    swap(x, y);   // 원본이 바뀜', hl:'swap(x, y)'},
        {t:'}', dim:true}
      ];
      var act=[6,7,1,2,3,4,8][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.15, W*0.50, code, 'swap.cpp', act);

      var bx=W*0.60, cy=Math.max(H*0.12,24);
      ctx.textAlign='left'; ctx.fillStyle=CPD; ctx.font='600 15px sans-serif';
      ctx.fillText(s.step===0?'swap 호출 전':(back?'swap 호출 후 (main 으로 복귀)':'swap 실행 중'), bx, cy);

      // x, y 셀 (+ 함수 안의 지역변수 t)
      cell(ctx, bx, cy+16, 80, 60, CPB, 'x', x);
      cell(ctx, bx+110, cy+16, 80, 60, GLD, 'y', y);
      if(t!==null) cell(ctx, bx+220, cy+16, 80, 60, GRN, 't (swap 의 지역변수)', t);

      // a, b 는 x, y 의 별명임을 점선으로 (swap 안에 있는 동안만)
      if(inFn){
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
        ctx.fillText('a(별명)', bx+40, cy+110);
        ctx.fillText('b(별명)', bx+150, cy+110);
        ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.setLineDash([3,3]); ctx.lineWidth=1.2;
        ctx.beginPath(); ctx.moveTo(bx+12, cy+100); ctx.lineTo(bx+12, cy+78); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx+122, cy+100); ctx.lineTo(bx+122, cy+78); ctx.stroke();
        ctx.setLineDash([]);
      }

      var ty=cy+138;
      ctx.textAlign='left';
      var msg=[
        ['#e7ecda','x = 3, y = 8 — 두 값을 맞바꾸고 싶습니다.',null],
        [GLD,'swap(x, y) 호출: a는 x의, b는 y의 별명이 됩니다(값 복사 아님).','제어가 swap 본문으로 들어갑니다.'],
        [GLD,'int t = a;  →  a 는 x 의 별명이라 t 에 x 의 값 '+t+' 가 담깁니다.',null],
        [GLD,'a = b;  →  a 가 곧 x 이므로 x 가 '+x+' 로 바뀝니다.',null],
        [GLD,'b = t;  →  b 가 곧 y 이므로 y 가 '+y+' 로 바뀝니다.',null],
        [DIM,'} 에 닿으면 swap 이 끝나고, 지역변수 t 는 사라집니다.',null],
        [GRN,'main 으로 복귀 →  x = '+x+',  y = '+y,'call-by-reference 라서 원본이 실제로 바뀌었습니다.']
      ][s.step];
      ctx.fillStyle=msg[0]; ctx.font=(s.step===6?'600 15px sans-serif':'13px sans-serif'); ctx.fillText(msg[1], bx, ty);
      if(msg[2]){ ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText(msg[2], bx, ty+24); }

      // C 대비 (포인터 버전) — 코드패널 아래 좌측
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      var footY=Math.min(H*0.93, Math.max(codeBot+22, ty+52));
      ctx.fillText('C에서는 swap(int* a,int* b) 로 주소를 넘기고 *a 로 역참조했지만, 참조자는 * 없이 간결합니다.', W*0.05, footY);

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 줄씩 (호출 → t=a → a=b → b=t → 끝 → 복귀)', true);
      E.big('참조자와 함수 — 원본을 넘기다', '함수에 값을 그냥 넘기면(call-by-value) 사본이 복사되어, 함수 안에서 아무리 바꿔도 원본은 그대로입니다. 그래서 두 변수를 맞바꾸는 swap이 값 전달로는 불가능했죠. 매개변수를 int& a로 선언하면, a는 넘어온 인자 x의 별명이 됩니다 — 함수 안의 a를 고치는 순간 밖의 x가 고쳐지는 것이죠. C에서는 이걸 포인터(int*)와 역참조(*a)로 힘겹게 했지만, C++의 참조자는 * 하나 없이 마치 지역 변수처럼 자연스럽게 원본을 다룹니다.'); }
  },

  // ══════════ 4. new · delete ══════════
  { id:'cpp2_04',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%6; E.blip(340+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 주소는 설명용 고정 예시값(실제 실행에서는 매번 달라짐). 난수 금지(골든룰) → 고정 문자열.
      var ADDR_P='0x5f8a10', ADDR_ARR='0x5f8a40';
      var n=4, arr=[]; for(var k=0;k<n;k++) arr.push(10*(k+1));   // for 문이 채우는 값 = 10,20,30,40
      var code=[
        {t:'#include <iostream>', dim:true},
        {t:'int main() {', dim:true},
        {t:'  int* p = new int(5);   // 힙에 int 하나', hl:'new int(5)'},
        {t:'  std::cout << *p;       // *p 읽기', hl:'*p'},
        {t:'  delete p;              // 반납', hl:'delete p'},
        {t:'  int* arr = new int[4]; // 배열', hl:'new int[4]'},
        {t:'  for (int i=0;i<4;i++) arr[i] = 10*(i+1);', hl:'arr[i]'},
        {t:'  delete[] arr;          // [] 필수', hl:'delete[]'},
        {t:'}', dim:true}
      ];
      var act=[2,3,4,5,6,7][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.13, W*0.50, code, 'new_delete.cpp', act);

      var bx=W*0.58, topY=Math.max(H*0.07,16);
      ctx.textAlign='left';
      ctx.fillStyle=CPD; ctx.font='600 13px sans-serif'; ctx.fillText('스택 (지역변수)', bx, topY);
      var inArr = s.step>=3;
      var ptrName = inArr ? 'int* arr' : 'int* p';
      var freed = (s.step===2) || (s.step===5);
      cell(ctx, bx, topY+10, 120, 46, GLD, ptrName, freed ? '(dangling)' : (inArr?ADDR_ARR:ADDR_P));

      var heapY=topY+98;
      ctx.fillStyle=PNK; ctx.font='600 13px sans-serif'; ctx.fillText('힙 (new 로 빌린 메모리)', bx, heapY-10);

      if(!inArr){
        if(s.step<2){
          cell(ctx, bx+40, heapY, 80, 56, CPB, '*p', 5);
          ctx.strokeStyle='rgba(255,211,122,0.7)'; ctx.lineWidth=1.8;
          ctx.beginPath(); ctx.moveTo(bx+60, topY+56); ctx.lineTo(bx+80, heapY); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx+80,heapY); ctx.lineTo(bx+72,heapY-8); ctx.lineTo(bx+82,heapY-6); ctx.closePath(); ctx.fillStyle='rgba(255,211,122,0.7)'; ctx.fill();
          ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
          ctx.fillText(s.step===0?'new int(5) → 힙에 5를 담은 상자, 그 주소를 p 에 저장.':'*p 로 힙의 값을 읽어 콘솔에 5 가 찍힙니다.', bx, heapY+98);
        } else {
          roundRect(ctx, bx+40, heapY, 80, 56, 8); ctx.fillStyle='rgba(240,136,138,0.10)'; ctx.fill();
          ctx.strokeStyle=RED; ctx.setLineDash([5,4]); ctx.lineWidth=1.6; ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle=RED; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('반납됨', bx+80, heapY+32); ctx.textAlign='left';
          ctx.fillStyle=RED; ctx.font='12.5px sans-serif';
          ctx.fillText('delete p; → 힙 메모리를 시스템에 돌려줍니다.', bx, heapY+98);
          ctx.fillStyle=DIM; ctx.fillText('반납 후 p 는 허공을 가리킴(dangling) — 더 쓰면 위험.', bx, heapY+118);
        }
      } else {
        var ux=54, filled=(s.step>=4), gone=(s.step===5);
        for(var i=0;i<n;i++){
          if(gone){
            roundRect(ctx, bx+i*ux, heapY, ux-6, 48, 8); ctx.fillStyle='rgba(240,136,138,0.10)'; ctx.fill();
            ctx.strokeStyle=RED; ctx.setLineDash([5,4]); ctx.lineWidth=1.4; ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle=RED; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('반납', bx+i*ux+(ux-6)/2, heapY+28); ctx.textAlign='left';
          } else cell(ctx, bx+i*ux, heapY, ux-6, 48, CPB, 'arr['+i+']', filled?arr[i]:'?');
        }
        if(!gone){
          ctx.strokeStyle='rgba(255,211,122,0.7)'; ctx.lineWidth=1.8;
          ctx.beginPath(); ctx.moveTo(bx+40, topY+56); ctx.lineTo(bx+22, heapY); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx+22,heapY); ctx.lineTo(bx+16,heapY-8); ctx.lineTo(bx+26,heapY-7); ctx.closePath(); ctx.fillStyle='rgba(255,211,122,0.7)'; ctx.fill();
        }
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.textAlign='left';
        if(s.step===3) ctx.fillText('new int[4] → 연속된 상자 '+n+'칸을 힙에 할당(값은 아직 정해지지 않음 = ?).', bx, heapY+92);
        else if(s.step===4) ctx.fillText('for 문이 채운 뒤 합 = '+arr.reduce(function(a,b){return a+b;},0), bx, heapY+92);
        else { ctx.fillStyle=RED; ctx.fillText('delete[] arr; → 배열 전체를 반납합니다.', bx, heapY+92);
          ctx.fillStyle=DIM; ctx.fillText('new[] 로 얻은 것을 [] 없는 delete 로 지우면 정의되지 않은 동작입니다.', bx, heapY+112); }
      }
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('(0x… 주소는 설명용 예시이며, 실행할 때마다 달라집니다.)', bx, heapY+(inArr?136:140));

      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      var footY=Math.min(H*0.93, Math.max(codeBot+22, heapY+160));
      ctx.fillText('new 로 얻은 힙 메모리는 스스로 사라지지 않습니다 — 반드시 delete 로 짝을 맞춰 반납.', W*0.05, footY);

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 줄씩 (new → *p → delete → new[] → 채우기 → delete[])', true);
      E.big('new · delete — 힙 동적 할당', '지역 변수는 스택에 자동으로 생겼다 사라지지만, 크기를 실행 중에야 아는 데이터는 힙에서 직접 빌려 와야 합니다. new int(5)는 힙에 int 상자 하나를 만들고 5로 채운 뒤 그 주소를 포인터 p에 건네줍니다. *p로 그 값을 읽고요. 다 쓰면 delete p;로 반드시 돌려줘야 합니다. 배열은 new int[n]으로 여러 칸을 연속 할당하고, 반납은 반드시 delete[]로 [] 를 붙여야 합니다.'); }
  },

  // ══════════ 5. const 참조 · 참조 vs 포인터 정리 ══════════
  { id:'cpp2_05',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%7; E.blip(340+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var x=42;
      var code=[
        {t:'#include <iostream>', dim:true},
        {t:'#include <string>', dim:true},
        {t:'using namespace std;', dim:true},
        {t:'void print(const string& s) { cout << s; }', hl:'const string&'},
        {t:'int main() {', dim:true},
        {t:'  int x = 42;', dim:true},
        {t:'  const int& r = x;   // 읽기전용 별명', hl:'const int&'},
        {t:'  cout << r;          // 읽기 OK', hl:'<< r'},
        {t:'  // r = 99;          // 컴파일 오류!', hl:'컴파일 오류'},
        {t:'  print("hello");     // 복사 없이 전달', hl:'print("hello")'},
        {t:'}', dim:true}
      ];
      var act=[6,7,8,9,3,10,null][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.12, W*0.50, code, 'const_ref.cpp', act);

      var bx=W*0.58, cw=W*0.36, cy=Math.max(H*0.10,20);
      ctx.textAlign='left';
      if(s.step===0){
        ctx.fillStyle=CPD; ctx.font='600 15px sans-serif'; ctx.fillText('const int& r = x;', bx, cy);
        cell(ctx, bx, cy+16, 80, 56, CPB, 'x', x);
        ctx.fillStyle=GLD; ctx.font='700 15px ui-monospace,Menlo,monospace'; ctx.fillText('r', bx+130, cy+40);
        ctx.strokeStyle=GLD; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(bx+126, cy+36); ctx.lineTo(bx+80, cy+40); ctx.stroke();
        ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.fillText('읽기 전용', bx+130, cy+68);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('r 은 x 를 가리키되 "읽기만" 허용 — 별명이되 잠긴 별명.', bx, cy+110);
      } else if(s.step===1){
        ctx.fillStyle=GRN; ctx.font='600 15px sans-serif'; ctx.fillText('읽기: cout << r;  → '+x+'  (허용)', bx, cy);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('r 로 x 의 값을 볼 수 있습니다. 읽기는 막지 않습니다.', bx, cy+30);
      } else if(s.step===2){
        ctx.fillStyle=RED; ctx.font='600 15px sans-serif'; ctx.fillText('쓰기: r = 99;  → 컴파일 오류 (금지)', bx, cy);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('const 참조로는 원본을 훔쳐볼 수만 있고 바꿀 수 없습니다.', bx, cy+30);
        ctx.fillText('그래서 함수가 "이 인자는 절대 안 바꾼다"는 약속을 코드로 새길 수 있죠.', bx, cy+52);
      } else if(s.step===3){
        var lit='hello', copyBytes=lit.length;
        ctx.fillStyle=GRN; ctx.font='600 15px sans-serif'; ctx.fillText('print("hello") 호출 — const string& 로 받기', bx, cy);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('값으로 받으면 문자열('+copyBytes+'글자)이 통째로 복사되지만,', bx, cy+30);
        ctx.fillText('const 참조 s 는 복사 없이 "hello" 를 가리키는 읽기 전용 별명이 됩니다.', bx, cy+52);
        ctx.fillStyle=GLD; ctx.fillText('"hello" 같은 임시값도 const 참조는 받아 줍니다.', bx, cy+80);
        ctx.fillText('(보통 참조 string& 는 임시값을 받지 못합니다)', bx, cy+100);
      } else if(s.step===4){
        ctx.fillStyle=GRN; ctx.font='600 15px sans-serif'; ctx.fillText('print 본문 실행 — cout << s;', bx, cy);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('s 로 읽기만 하므로 허용됩니다. 콘솔에 hello 가 찍힙니다.', bx, cy+30);
        ctx.fillStyle=GRN; ctx.font='600 14px ui-monospace,Menlo,monospace'; ctx.fillText('콘솔:  '+x+'hello', bx, cy+62);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('(앞의 '+x+' 는 cout << r; 가 찍은 값)', bx, cy+84);
      } else if(s.step===5){
        ctx.fillStyle=GRN; ctx.font='600 15px sans-serif'; ctx.fillText('print 가 끝나 main 으로 복귀', bx, cy);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('별명 s 는 사라지고 원본 "hello" 는 복사된 적이 없습니다.', bx, cy+30);
        ctx.fillText('main 의 } 에 닿아 프로그램이 끝납니다.', bx, cy+52);
      } else {
        // 참조 vs 포인터 vs const참조 비교표
        ctx.fillStyle='#e7ecda'; ctx.font='600 14px sans-serif'; ctx.fillText('언제 무엇을 쓰나', bx, cy);
        var rows=[
          {k:'값 전달',       col:DIM,  d:'작은 값·원본 보호 필요 없음'},
          {k:'참조 &',        col:GLD,  d:'원본을 바꿔야 할 때(swap 등)'},
          {k:'const 참조',    col:GRN,  d:'큰 객체를 안 바꾸고 빠르게 읽기'},
          {k:'포인터 *',      col:BLU,  d:'재지정·nullptr·동적할당(new)'}
        ];
        for(var i=0;i<rows.length;i++){ var y=cy+22+i*36;
          roundRect(ctx, bx, y, cw, 30, 7); ctx.fillStyle='rgba(255,255,255,0.03)'; ctx.fill();
          ctx.strokeStyle=rows[i].col; ctx.lineWidth=1.3; ctx.stroke();
          ctx.fillStyle=rows[i].col; ctx.font='600 13px ui-monospace,Menlo,monospace'; ctx.textAlign='left'; ctx.fillText(rows[i].k, bx+12, y+20);
          ctx.fillStyle='#dfeaf2'; ctx.font='12px sans-serif'; ctx.fillText(rows[i].d, bx+130, y+20);
        }
        ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
        ctx.fillText('참조 = 반드시 초기화·재지정 불가·null 없음', bx, cy+22+4*36+14);
        ctx.fillText('포인터 = 유연하되 관리 책임 큼', bx, cy+22+4*36+34);
      }

      E.tapHint(W/2, H*0.95, '화면 탭 = 다음 (잠긴 별명 → 읽기 → 쓰기 → 호출 → print 본문 → 복귀 → 정리)', true);
      E.big('const 참조 — 읽기전용 별명, 그리고 정리', 'const int& r = x; 는 x의 별명이되 "읽기 전용"으로 잠긴 별명입니다. r로 값을 볼 수는 있어도 r = 99처럼 고치려 하면 컴파일러가 막죠. 함수에 큰 객체(긴 문자열·벡터)를 넘길 때, 값으로 넘기면 통째로 복사돼 느리고, 보통 참조로 넘기면 원본이 훼손될 위험이 있습니다. const 참조는 복사 없이(빠르게) 그리고 원본을 못 바꾸게(안전하게) — 두 마리 토끼를 잡습니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
