/* C++ 제4장 — 생성자·소멸자 (생성자 · 소멸자 · 멤버 이니셜라이저 리스트 · this 포인터 · 객체 배열 생성/소멸 순서)
   동작(behavior)만. 텍스트=content/cpp4.json. 엔진 js/engine.js 공유. 색: C++=파랑(#5ab4e8).
   골든룰: 화면의 모든 좌표·생성/소멸 순서·this 구분은 draw에서 실제로 계산(가짜·Math.random·Date.now 금지). 진짜 표준 C++. */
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
  // 긴 문장을 maxW 안에서 줄바꿈해 그린다(글자 단위, 한글 포함). 마지막 줄 y 를 돌려준다.
  function wrapText(ctx,t,x,y,maxW,lh){ var line='', yy=y; for(var i=0;i<t.length;i++){ var tr=line+t[i]; if(ctx.measureText(tr).width>maxW && line){ ctx.fillText(line,x,yy); yy+=lh; line=t[i]; } else line=tr; } if(line) ctx.fillText(line,x,yy); return yy; }
  function cell(ctx,x,y,w,h,txt,fill,stroke,tcol,fs){
    ctx.fillStyle=fill||'rgba(255,255,255,0.04)'; ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=stroke||'rgba(255,255,255,0.12)'; ctx.lineWidth=1; ctx.strokeRect(x,y,w,h);
    if(txt!=null){ ctx.fillStyle=tcol||'#dfeaf2'; ctx.font=(fs||13)+'px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(''+txt, x+w/2, y+h/2+1); ctx.textBaseline='alphabetic'; }
  }

  var scenes = [

  // ══════════ 1. 생성자 ══════════
  { id:'cpp4_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%6; E.blip(360+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 한 줄씩 실행: 0 Point p(3,4) 호출 / 1 생성자 진입(a,b 바인딩) / 2 x=a / 3 y=b / 4 } 복귀 / 5 cout 으로 p.x, p.y 출력
      var A=3, B=4;
      var inCtor=(s.step>=1 && s.step<=3), hasArgs=(s.step>=1 && s.step<=3);
      var xv=(s.step>=2)?A:null, yv=(s.step>=3)?B:null;
      var code=[
        {t:'#include <iostream>', dim:true},
        {t:'class Point {', hl:'class'},
        {t:'public:           // 바깥에서 x, y 를 읽을 수 있게 공개', hl:'public'},
        {t:'  int x, y;', dim:true},
        {t:'  Point(int a, int b) {  // 생성자', hl:'Point(int a, int b)'},
        {t:'    x = a;', hl:'x = a'},
        {t:'    y = b;', hl:'y = b'},
        {t:'  }', dim:true},
        {t:'};', dim:true},
        {t:'int main() {', dim:true},
        {t:'  Point p('+A+', '+B+');   // 생성 → 자동 호출', hl:'Point p('+A+', '+B+')'},
        {t:'  std::cout << p.x << \',\' << p.y;', hl:'std::cout'},
        {t:'}', dim:true}
      ];
      var act=[10,4,5,6,7,11][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.50, code, 'constructor.cpp', act);

      var bx=W*0.60, by=H*0.15, bw=W*0.34;
      ctx.textAlign='left'; ctx.fillStyle=CPB; ctx.font='600 14px sans-serif';
      ctx.fillText('Point p('+A+', '+B+')  —  태어나는 순간', bx, by);

      // 인자 알약 (생성자 안에 있는 동안만)
      if(hasArgs){
        ctx.fillStyle='rgba(122,184,255,0.14)'; ctx.strokeStyle=BLU; ctx.lineWidth=1.4;
        roundRect(ctx,bx,by+16,60,28,7); ctx.fill(); ctx.stroke();
        roundRect(ctx,bx+72,by+16,60,28,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle=BLU; ctx.font='600 13px ui-monospace,monospace'; ctx.textAlign='center';
        ctx.fillText('a = '+A, bx+30, by+34); ctx.fillText('b = '+B, bx+102, by+34);
      }

      // 객체 상자 (멤버 x,y)
      var oX=bx, oY=by+70, oW=bw*0.7;
      ctx.fillStyle='rgba(90,180,232,0.08)'; ctx.strokeStyle=CPB; ctx.lineWidth=1.8;
      roundRect(ctx,oX,oY,oW,84,9); ctx.fill(); ctx.stroke();
      ctx.fillStyle=CPD; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('객체 p', oX+12, oY+20);
      var xs = xv===null?'?':xv, ys = yv===null?'?':yv;
      cell(ctx,oX+14,oY+30,oW-28,24,'x = '+xs, xv!==null?'rgba(126,224,176,0.12)':'rgba(255,255,255,0.04)', xv!==null?GRN:'rgba(255,255,255,0.14)', xv!==null?GRN:DIM,13);
      cell(ctx,oX+14,oY+56,oW-28,24,'y = '+ys, yv!==null?'rgba(126,224,176,0.12)':'rgba(255,255,255,0.04)', yv!==null?GRN:'rgba(255,255,255,0.14)', yv!==null?GRN:DIM,13);

      if(s.step>=2 && s.step<=3 && hasArgs){ ctx.strokeStyle=GLD; ctx.lineWidth=1.8;
        var from = (s.step===2)? bx+30 : bx+102;
        var toY = (s.step===2)? oY+42 : oY+68;
        ctx.beginPath(); ctx.moveTo(from,by+44); ctx.lineTo(oX+40,toY); ctx.stroke(); }

      var oy2=oY+110;
      ctx.textAlign='left'; ctx.font='12.5px sans-serif';
      var msgs=[
        [DIM,'Point p(3, 4); 를 만나는 순간 객체 p 가 만들어지고, 그 안의 x·y 는 아직 정해지지 않았습니다.'],
        [GLD,'생성자가 자동으로 불려, 인자 3, 4 가 a, b 에 담깁니다.'],
        [GLD,'x = a; → x 에 '+A+' 을 넣습니다.'],
        [GLD,'y = b; → y 에 '+B+' 를 넣습니다.'],
        [GRN,'} 에 닿아 생성자가 끝나고, 제어가 main 으로 돌아옵니다. p 는 ('+A+', '+B+') 로 태어났습니다.'],
        [GRN,'std::cout << p.x << \',\' << p.y; → 콘솔에 '+A+','+B+' 가 찍힙니다.']
      ][s.step];
      ctx.fillStyle=msgs[0]; var ly=wrapText(ctx,msgs[1],bx,oy2,W*0.97-bx,17);
      if(s.step===5){ ctx.fillStyle=DIM; wrapText(ctx,'인자 있는 생성자를 만들었으니 Point q; (인자 없이) 는 컴파일 오류입니다.',bx,ly+22,W*0.97-bx,17); }

      E.tapHint(W/2, H*0.94, '화면 탭 = 한 줄씩 (호출 → a,b → x=a → y=b → 복귀 → 출력)', true);
      E.big('생성자 — 객체가 태어나는 의식', '객체를 만들어 놓고 초기화를 깜빡하면, 멤버변수에는 정체 모를 쓰레기값이 들어 있습니다. 생성자는 이 위험을 없앱니다 — 클래스와 같은 이름을 가진 특별한 함수로, 객체가 태어나는 바로 그 순간 자동으로 호출되죠. Point p(3, 4); 라고 쓰면 우리가 부르지 않아도 생성자가 실행되어 x에 3, y에 4를 넣어 줍니다.'); }
  },

  // ══════════ 2. 소멸자 (생명주기) ══════════
  { id:'cpp4_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%7; E.blip(340+this.s.step*50,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 0 블록 시작 / 1 File f; (생성자 호출) / 2 생성자 본문 → "open" / 3 사용 / 4 } (블록 끝, f 소멸 시작) / 5 소멸자 본문 → "close" / 6 main 끝
      var code=[
        {t:'#include <iostream>', dim:true},
        {t:'using namespace std;', dim:true},
        {t:'class File { public:', hl:'class'},
        {t:'  File()  { cout << "open\\n"; }    // 생성자', hl:'File()'},
        {t:'  ~File() { cout << "close\\n"; }   // 소멸자', hl:'~File()'},
        {t:'};', dim:true},
        {t:'int main() {', dim:true},
        {t:'  {', dim:true},
        {t:'    File f;           // 태어남', hl:'File f'},
        {t:'    cout << "use\\n";  // 사용', hl:'cout'},
        {t:'  }                   // 블록 끝 → 소멸', hl:'}'},
        {t:'}', dim:true}
      ];
      var act=[7,8,3,9,10,4,11][s.step];
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.50, code, 'destructor.cpp', act);

      // 콘솔에 찍힌 줄: 생성자 본문 실행 후 open, 사용 후 use, 소멸자 본문 실행 후 close
      var out=[]; if(s.step>=2) out.push('open'); if(s.step>=3) out.push('use'); if(s.step>=5) out.push('close');

      // 우측: 생명주기 타임라인 (생성 → 사용 → 소멸)
      var bx=W*0.60, bw=W*0.36, midY=H*0.26;
      ctx.strokeStyle='rgba(90,180,232,0.35)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(bx, midY); ctx.lineTo(bx+bw, midY); ctx.stroke();
      var stages=[
        {x:bx+bw*0.10, lab:'생성', sub:'생성자 File()', col:GRN, on:s.step>=2},
        {x:bx+bw*0.50, lab:'사용', sub:'f 로 작업', col:CPB, on:s.step>=3},
        {x:bx+bw*0.88, lab:'소멸', sub:'소멸자 ~File()', col:RED, on:s.step>=5}
      ];
      for(var i=0;i<stages.length;i++){ var g=stages[i];
        ctx.fillStyle= g.on? g.col : 'rgba(255,255,255,0.10)';
        ctx.strokeStyle= g.on? g.col : DIM; ctx.lineWidth=2;
        ctx.beginPath(); ctx.arc(g.x, midY, 11, 0,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle= g.on? g.col : DIM; ctx.font='600 13px sans-serif'; ctx.textAlign='center';
        ctx.fillText(g.lab, g.x, midY-22);
        ctx.fillStyle= g.on? '#dfeaf2' : DIM; ctx.font='12.5px sans-serif';
        ctx.fillText(g.sub, g.x, midY+30);
      }
      if(s.step>=2){ var endX = s.step>=5? stages[2].x : (s.step>=3? stages[1].x : stages[0].x);
        ctx.strokeStyle=GLD; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(stages[0].x, midY); ctx.lineTo(endX, midY); ctx.stroke(); }

      // 자원 상태 배지 (생성자가 open 을 찍은 뒤 ~ 소멸자가 close 를 찍기 전)
      var badgeY=midY+68;
      var opened = (s.step>=2 && s.step<5);
      ctx.textAlign='left'; ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText('파일 자원 상태:', bx, badgeY);
      var bcol = opened? GRN : RED;
      ctx.fillStyle= opened?'rgba(126,224,176,0.14)':'rgba(240,136,138,0.14)'; ctx.strokeStyle=bcol; ctx.lineWidth=1.5;
      roundRect(ctx,bx+120,badgeY-16,110,26,7); ctx.fill(); ctx.stroke();
      ctx.fillStyle=bcol; ctx.font='600 13px sans-serif'; ctx.textAlign='center';
      ctx.fillText(opened? 'OPEN (열림)':'CLOSED (닫힘)', bx+175, badgeY+2);

      // 콘솔 박스
      var cTop=badgeY+22, cH=76;
      ctx.fillStyle='rgba(0,0,0,0.40)'; roundRect(ctx,bx,cTop,bw*0.6,cH,8); ctx.fill(); ctx.strokeStyle='rgba(90,180,232,0.35)'; ctx.lineWidth=1; ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('콘솔 출력', bx+10, cTop+16);
      ctx.fillStyle=GRN; ctx.font='13px ui-monospace,Menlo,monospace';
      for(var o=0;o<out.length;o++) ctx.fillText(out[o], bx+10, cTop+34+o*16);

      var capY=cTop+cH+20;
      ctx.textAlign='left'; ctx.font='12.5px sans-serif';
      var caps=[
        [DIM,'블록 { 에 들어섰습니다. 아직 File 객체는 없습니다.'],
        [GRN,'File f; 를 만나면 생성자 File() 를 호출합니다.'],
        [GRN,'생성자 본문 실행 → "open" 이 찍히고 자원이 열립니다.'],
        [CPB,'블록 안에서 f 를 사용하는 동안 자원은 열려 있습니다("use").'],
        [RED,'} 에 닿았습니다. 블록이 끝나면 f 가 사라지므로 소멸자를 호출합니다.'],
        [RED,'소멸자 본문 실행 → "close" 가 찍힙니다. 우리가 부르지 않았습니다.'],
        [DIM,'소멸이 끝났고 main 도 끝납니다. open 과 close 가 짝으로 실행됐습니다.']
      ][s.step];
      ctx.fillStyle=caps[0]; wrapText(ctx,caps[1],bx,capY,W*0.97-bx,17);

      E.tapHint(W/2, H*0.94, '화면 탭 = 한 줄씩 (블록 → 생성자 → 사용 → } → 소멸자)', true);
      E.big('소멸자 — 뒷정리는 자동으로', '생성자가 객체의 탄생 의식이라면, 소멸자는 장례 의식입니다 — 이름은 클래스명 앞에 물결표(~)를 붙이고, 객체가 사라지는 순간 자동으로 호출됩니다. 지역 객체라면 그 객체가 선언된 블록 { } 이 끝나는 순간이죠. 생성자에서 자원을 얻고 소멸자에서 반납하면, 우리가 반납을 잊어도 C++이 블록 끝에서 소멸자를 반드시 불러 뒷정리해 줍니다.'); }
  },

  // ══════════ 3. 멤버 이니셜라이저 리스트 ══════════
  { id:'cpp4_03',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%5; E.blip(340+this.s.step*70,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 0~2: 몸통 대입(0 호출 → 1 x=a → 2 y=b), 3~4: 이니셜라이저 리스트(3 호출 → 4 : x(a), y(b))
      var assignMode=(s.step<=2);
      var A=3, B=4;
      var code = assignMode ? [
        {t:'// ① 몸통에서 대입 (assignment)', dim:true},
        {t:'class Point {', hl:'class'},
        {t:'  int x, y;', dim:true},
        {t:'public:', dim:true},
        {t:'  Point(int a, int b) {', hl:'Point'},
        {t:'    x = a;   // 이미 만들어진 x 에 대입', hl:'x = a'},
        {t:'    y = b;', hl:'y = b'},
        {t:'  }', dim:true},
        {t:'};', dim:true},
        {t:'int main() { Point p('+A+', '+B+'); }', hl:'Point p('+A+', '+B+')'}
      ] : [
        {t:'// ② 이니셜라이저 리스트 (initialize)', dim:true},
        {t:'class Point {', hl:'class'},
        {t:'  const int x;   // const 멤버!', hl:'const int x'},
        {t:'  int& y;        // 참조 멤버!', hl:'int& y'},
        {t:'public:', dim:true},
        {t:'  Point(int a, int& b)', hl:'Point'},
        {t:'    : x(a), y(b) {}   // 태어날 때 곧바로 초기화', hl:': x(a), y(b)'},
        {t:'};', dim:true},
        {t:'int main() { int v = '+B+'; Point p('+A+', v); }', hl:'Point p('+A+', v)'}
      ];
      var act = [9,5,6,8,6][s.step];
      codePanel(E, W*0.04, H*0.12, W*0.46, code, assignMode?'assign.cpp':'init_list.cpp', act);

      var bx=W*0.58, by=H*0.15, bw=W*0.36;
      ctx.textAlign='left';
      // 멤버 x,y 상태 셀
      function mem(label,val,x,y,col){ cell(ctx,x,y,bw*0.46,28,label+' = '+val,'rgba(255,255,255,0.04)',col,col,13); }
      if(assignMode){
        var xv = s.step>=1 ? A : '?', yv = s.step>=2 ? B : '?';
        ctx.fillStyle=GLD; ctx.font='600 14px sans-serif'; ctx.fillText('대입: 두 걸음', bx, by);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText(s.step===0 ? '① 먼저 x, y 가 만들어집니다 — int 는 값이 정해지지 않은 채로(쓰레기값).' : '② 만들어진 뒤에 몸통 { } 에서 값을 대입합니다.', bx, by+22);
        mem('x',xv,bx,by+36,s.step>=1?GRN:DIM); mem('y',yv,bx+bw*0.52,by+36,s.step>=2?GRN:DIM);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('int 같은 기본 타입은 이 두 걸음이 성능 차이를 만들지 않습니다.', bx, by+88);
        ctx.fillText('멤버가 string 같은 클래스 객체면 ‘빈 객체 만들기 + 대입’ 두 번의 일이 됩니다.', bx, by+108);
        ctx.fillStyle=RED; ctx.fillText('그리고 결정적 문제: const·참조(&) 멤버는 대입이 불가능합니다.', bx, by+136);
      } else {
        var xv2 = s.step>=4 ? A : '?', yv2 = s.step>=4 ? B : '?';
        ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.fillText('초기화: 한 걸음', bx, by);
        mem('x',xv2,bx,by+36,s.step>=4?GRN:DIM); mem('y',yv2,bx+bw*0.52,by+36,s.step>=4?GRN:DIM);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText(s.step===3 ? 'Point p(3, v); 를 만났습니다. 아직 멤버에는 값이 없습니다.' : ': x(a), y(b) — 태어나는 즉시 값이 확정됩니다.', bx, by+22);
        var badges=[['const int x','한 번만 초기화 가능'],['int& y','참조는 선언 시 결속 필수']];
        for(var i=0;i<badges.length;i++){ var byy=by+82+i*34;
          ctx.fillStyle='rgba(90,180,232,0.10)'; ctx.strokeStyle=CPB; ctx.lineWidth=1.3; roundRect(ctx,bx,byy,bw,28,6); ctx.fill(); ctx.stroke();
          ctx.fillStyle=CPD; ctx.font='12px ui-monospace,monospace'; ctx.textAlign='left'; ctx.fillText(badges[i][0], bx+10, byy+18);
          ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText(badges[i][1], bx+130, byy+18);
        }
        ctx.fillStyle=GRN; ctx.font='12.5px sans-serif';
        ctx.fillText('const·참조 멤버는 이니셜라이저 리스트로만 초기화할 수 있습니다.', bx, by+168);
        ctx.fillStyle=DIM; ctx.fillText('(몸통에서 x = a; 라고 쓰면 컴파일 오류입니다.)', bx, by+188);
      }

      E.tapHint(W/2, H*0.94, '화면 탭 = 한 줄씩 (대입 3단계 → 초기화 리스트 2단계)', true);
      E.big('멤버 이니셜라이저 리스트', '생성자 몸통에서 x = a; 라고 쓰는 건 사실 두 걸음입니다 — 먼저 x가 만들어진 뒤, 곧바로 a로 값을 넣는 것이죠. 반면 Point(int a, int b): x(a), y(b) {} 처럼 콜론(:) 뒤에 적는 멤버 이니셜라이저 리스트는 x를 처음부터 a로 초기화합니다. const 멤버와 참조(&) 멤버는 태어날 때 딱 한 번만 값을 정할 수 있어 나중에 대입이 불가능하고, 오직 이니셜라이저 리스트로만 초기화됩니다.'); }
  },

  // ══════════ 4. this 포인터 ══════════
  { id:'cpp4_04',
    enter:function(E){ var self=this; this.s={sel:1,ph:0};
      E.controls('<div class="ctrl"><label>메서드를 호출한 객체</label><input type="range" id="sel" min="0" max="2" step="1" value="1"><output id="selo">b</output></div>');
      E.bind('#sel','input',function(e){ self.s.sel=+e.target.value; self.s.ph=0; document.getElementById('selo').textContent=['a','b','c'][self.s.sel]; E.blip(360,0.05); });
      E.setOn([]); },
    tap:function(E){ this.s.ph=(this.s.ph+1)%8; E.blip(340+this.s.ph*50,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 세 객체, 서로 다른 x,y. a.grow().grow() 를 한 줄씩 실행 — this 가 누구를 가리키는지로 결과가 갈림
      var objs=[ {n:'a',x:2,y:1}, {n:'b',x:5,y:3}, {n:'c',x:8,y:6} ];
      var sel=s.sel, ph=s.ph, N=['a','b','c'][sel];
      // ph0 객체 생성 / ph1 첫 grow 호출 / ph2 this->x+=1 / ph3 return *this / ph4 두번째 grow 호출 / ph5 this->x+=1 / ph6 return *this / ph7 print
      var grows = ph>=5 ? 2 : (ph>=2 ? 1 : 0);   // 실행이 끝난 this->x += 1 의 횟수 (ph2 가 첫 번째, ph5 가 두 번째)
      var o = objs[sel], curX = o.x + grows;
      var inFn = (ph===2||ph===3||ph===5||ph===6);
      var code=[
        {t:'class Point {', hl:'class'},
        {t:'public:', dim:true},
        {t:'  int x, y;', dim:true},
        {t:'  Point& grow() {', hl:'Point&'},
        {t:'    this->x += 1;   // 나의 x', hl:'this->x'},
        {t:'    return *this;   // 나 자신', hl:'*this'},
        {t:'  }', dim:true},
        {t:'};', dim:true},
        {t:'int main() {', dim:true},
        {t:'  Point a{'+objs[0].x+','+objs[0].y+'}, b{'+objs[1].x+','+objs[1].y+'}, c{'+objs[2].x+','+objs[2].y+'};  // {x,y}', hl:'Point a'},
        {t:'  '+N+'.grow().grow();   // 체이닝', hl:'.grow()'},
        {t:'}', dim:true}
      ];
      var act=[9,10,4,5,10,4,5,11][ph];
      var codeBot=codePanel(E, W*0.04, H*0.10, W*0.50, code, 'this_pointer.cpp', act);

      // 우측: 세 객체가 하나의 코드(grow)를 공유, this 화살표가 선택 객체를 가리킴
      var codeBoxX=W*0.60, codeBoxY=H*0.14, cbw=W*0.15, cbh=Math.max(60,H*0.18);
      ctx.fillStyle= inFn?'rgba(126,224,176,0.18)':'rgba(126,224,176,0.08)'; ctx.strokeStyle=GRN; ctx.lineWidth=inFn?2.2:1.2;
      roundRect(ctx,codeBoxX,codeBoxY,cbw,cbh,9); ctx.fill(); ctx.stroke();
      ctx.fillStyle=GRN; ctx.font='600 12px sans-serif'; ctx.textAlign='center'; ctx.fillText('grow() 코드', codeBoxX+cbw/2, codeBoxY+16);
      ctx.fillStyle='#dfeaf2'; ctx.font='12.5px ui-monospace,monospace';
      ctx.fillText('this->x += 1', codeBoxX+cbw/2, codeBoxY+cbh*0.5+4);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('(한 벌, 공유)', codeBoxX+cbw/2, codeBoxY+cbh-8);

      var objX=W*0.80, objY=H*0.12, ow=W*0.16, oh=H*0.15, gap=H*0.02;
      for(var i=0;i<3;i++){
        var oy=objY+i*(oh+gap), on=(i===sel);
        var ob=objs[i];
        var dx = on? curX : ob.x, dy = ob.y;
        ctx.fillStyle= on?'rgba(90,180,232,0.14)':'rgba(255,255,255,0.04)'; ctx.strokeStyle= on?CPB:'rgba(255,255,255,0.16)'; ctx.lineWidth= on?2:1.3;
        roundRect(ctx,objX,oy,ow,oh,8); ctx.fill(); ctx.stroke();
        ctx.fillStyle= on?CPB:DIM; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('객체 '+ob.n, objX+12, oy+oh*0.30);
        ctx.fillStyle= on?'#dfeaf2':DIM; ctx.font='13px ui-monospace,monospace';
        ctx.fillText('x = '+dx, objX+12, oy+oh*0.60);
        ctx.fillText('y = '+dy, objX+12, oy+oh*0.88);
        if(on && inFn){ ctx.strokeStyle=GLD; ctx.lineWidth=2.2;
          ctx.beginPath(); ctx.moveTo(codeBoxX+cbw, codeBoxY+cbh/2); ctx.lineTo(objX-4, oy+oh/2); ctx.stroke();
          var ax=objX-4, ay=oy+oh/2;
          ctx.beginPath(); ctx.moveTo(ax-9,ay-5); ctx.lineTo(ax,ay); ctx.lineTo(ax-9,ay+5); ctx.fillStyle=GLD; ctx.fill();
          ctx.fillStyle=GLD; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText('this', (codeBoxX+cbw+objX)/2-10, (codeBoxY+cbh/2+oy+oh/2)/2-8);
        }
      }

      // 캡션: 단계별
      var capX=codeBoxX, capY1=objY+3*oh+2*gap+24;
      var caps=[
        '세 객체 a, b, c 가 만들어졌습니다. x 는 각각 '+objs[0].x+', '+objs[1].x+', '+objs[2].x+' 이고, 호출할 객체는 '+N+' 입니다.',
        N+'.grow() 를 부릅니다. 점 앞의 객체 '+N+' 의 주소가 this 로 넘어갑니다.',
        'this->x += 1;  →  this 가 '+N+' 이므로 '+N+'.x : '+o.x+' → '+(o.x+1),
        'return *this;  →  자기 자신 '+N+' (의 참조)를 돌려줍니다.',
        '돌려받은 것이 '+N+' 자신이라, 이어서 .grow() 가 같은 객체에 또 적용됩니다.',
        'this->x += 1;  →  이번에도 '+N+'.x : '+(o.x+1)+' → '+(o.x+2),
        'return *this;  →  체이닝이 끝났습니다. '+N+'.x 는 '+(o.x+2)+' 이고 다른 객체는 그대로입니다.',
        'main 이 끝났습니다. '+N+'.grow().grow() 로 '+N+'.x 가 '+o.x+' → '+(o.x+2)+' 가 되었습니다.'
      ];
      ctx.textAlign='left'; ctx.fillStyle=CPB; ctx.font='600 13px sans-serif';
      wrapText(ctx,caps[ph],capX,capY1,W*0.97-capX,17);

      E.tapHint(W/2, H*0.965, '슬라이더로 호출 객체를 고르고, 화면 탭으로 한 줄씩 실행하세요', true);
      E.big('this 포인터 — 나 자신을 가리키는 화살표', '멤버함수의 코드는 클래스마다 딱 하나뿐입니다 — a, b, c 세 객체가 있어도 grow() 코드는 한 벌을 공유하죠. 그렇다면 a.grow()를 부를 때 x += 1은 대체 누구의 x일까요? 답은 this 포인터입니다. 멤버함수가 호출되는 순간, C++은 점(.) 앞에 놓인 그 객체의 주소를 this라는 숨은 인자로 몰래 넘깁니다. 그래서 this->x는 언제나 지금 호출한 그 객체의 x가 되죠. return *this로 자기 자신을 돌려주면 a.grow().grow()처럼 메서드를 사슬로 이을 수도 있습니다.'); }
  },

  // ══════════ 5. 객체 배열·생성/소멸 순서 ══════════
  { id:'cpp4_05',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%8; E.blip(330+this.s.step*45,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 0 선언 직전 / 1~3 생성자(arr[0],arr[1],arr[2]) / 4 } 블록 끝 / 5~7 소멸자(arr[2],arr[1],arr[0])
      var N=3, st=s.step;
      var state=['none','none','none'];
      for(var k=0;k<N;k++){ if(st>=1+k) state[k]='alive'; if(st>=5+(N-1-k)) state[k]='dead'; }
      // 콘솔: 실제 호출 순서를 그대로 쌓은 로그
      var events=[]; for(var g=0; g<N; g++) events.push('생성 '+g); for(var d=N-1; d>=0; d--) events.push('소멸 '+d);
      var shown = st<=3 ? st : (st===4 ? 3 : st-1);
      var log=events.slice(0,shown);

      var code=[
        {t:'#include <iostream>', dim:true},
        {t:'using namespace std;', dim:true},
        {t:'int next_id = 0;', dim:true},
        {t:'struct Widget {', hl:'struct'},
        {t:'  int id = next_id++;', dim:true},
        {t:'  Widget()  { cout << "생성 " << id << \'\\n\'; }', hl:'Widget()'},
        {t:'  ~Widget() { cout << "소멸 " << id << \'\\n\'; }', hl:'~Widget()'},
        {t:'};', dim:true},
        {t:'int main() {', dim:true},
        {t:'  Widget arr[3];   // 배열 선언', hl:'Widget arr[3]'},
        {t:'}                  // main 끝 → 소멸', hl:'}'}
      ];
      var act = st===0 ? 9 : (st<=3 ? 5 : (st===4 ? 10 : 6));
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.52, code, 'array_lifecycle.cpp', act);

      var bx=W*0.62, by=H*0.13, cw=W*0.15, chh=Math.max(26,H*0.075), gap=H*0.018;
      ctx.textAlign='left'; ctx.fillStyle=CPB; ctx.font='600 13px sans-serif'; ctx.fillText('Widget arr[3]  —  생성/소멸 순서', bx, by);
      for(var i=0;i<N;i++){
        var ey=by+12+i*(chh+gap);
        var stt=state[i];
        var col = stt==='alive'? GRN : (stt==='dead'? RED : DIM);
        var fill = stt==='alive'? 'rgba(126,224,176,0.14)' : (stt==='dead'? 'rgba(240,136,138,0.10)' : 'rgba(255,255,255,0.03)');
        ctx.fillStyle=fill; ctx.strokeStyle=col; ctx.lineWidth= stt==='alive'?2:1.4;
        roundRect(ctx,bx,ey,cw*2.1,chh,8); ctx.fill(); ctx.stroke();
        ctx.fillStyle=col; ctx.font='600 13px ui-monospace,monospace'; ctx.textAlign='left';
        ctx.fillText('arr['+i+']', bx+10, ey+chh*0.62);
        ctx.font='12.5px sans-serif';
        var lbl = stt==='alive'? '살아 있음' : (stt==='dead'? '소멸됨' : '아직 없음');
        ctx.fillText(lbl, bx+74, ey+chh*0.62);
        if(stt==='alive'){ ctx.fillStyle=GRN; ctx.font='600 12px sans-serif'; ctx.textAlign='right'; ctx.fillText('id '+i, bx+cw*2.1-10, ey+chh*0.62); }
      }
      // 콘솔 박스
      var cTop=by+12+N*(chh+gap)+6, cH=Math.max(44,Math.min(H*0.93-cTop, 6*16+26));
      ctx.fillStyle='rgba(0,0,0,0.40)'; roundRect(ctx,bx,cTop,cw*2.1,cH,8); ctx.fill(); ctx.strokeStyle='rgba(90,180,232,0.35)'; ctx.lineWidth=1; ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('콘솔 출력', bx+10, cTop+16);
      ctx.fillStyle=GRN; ctx.font='12.5px ui-monospace,Menlo,monospace';
      var lineH=Math.min(16,(cH-26)/6);
      for(var l=0;l<log.length;l++){ ctx.fillStyle = log[l].indexOf('소멸')===0 ? RED : GRN; ctx.fillText(log[l], bx+10, cTop+34+l*lineH); }

      // 하단: 순서 요약 한 줄 (코드패널 아래)
      ctx.textAlign='left';
      var conY=Math.min(codeBot+20, H*0.95);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      var phase = st===0?'배열 선언 직전' : (st<=3? '생성 단계 '+st+'/3' : (st===4 ? 'main 끝 — 이제 소멸' : '소멸 단계 '+(st-4)+'/3'));
      ctx.fillText('현재: '+phase+'  ·  생성은 앞→뒤, 소멸은 뒤→앞 (나중에 태어난 것이 먼저 소멸, LIFO).', W*0.05, conY);

      E.tapHint(W/2, H*0.95, '화면 탭 = 한 단계씩 (생성 3 → main 끝 → 소멸 3)', true);
      E.big('객체 배열 — 생성은 순서대로, 소멸은 역순으로', 'Widget arr[3]; 라고 쓰면 객체 세 개가 한 줄로 태어납니다 — 각각의 생성자가 arr[0], arr[1], arr[2] 순서로, 앞에서 뒤로 호출되죠. 그런데 main 이 끝나 이들이 사라질 때는 순서가 뒤집힙니다: arr[2]가 먼저, 그다음 arr[1], 마지막이 arr[0] — 태어난 역순입니다. 나중에 태어난 것이 먼저 죽는다(LIFO)는 스택 규칙을 따르면, 소멸 시점에 의존 대상이 아직 살아 있음이 보장됩니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
