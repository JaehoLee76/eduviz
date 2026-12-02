/* C++ 제14장 — 스마트 포인터·RAII (RAII · unique_ptr · shared_ptr · weak_ptr · 자원관리 규칙)
   동작(behavior)만. 텍스트=content/cpp14.json. 엔진 js/engine.js 공유. 색: C++=블루(#5ab4e8).
   골든룰: 화면의 모든 값(자원 획득/반납 타임라인·소유 이동·참조 카운트·순환 누수 판정·비교표)은 draw에서 실제로 계산.
   진짜 컴파일 가능한 표준 C++(C++11/14/17) 코드 + 실계산 결과. 자원 관리 실무 기반. */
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
  function box(ctx,x,y,w,h,col,label,fs,fill){
    roundRect(ctx,x,y,w,h,8); ctx.fillStyle=fill||'rgba(255,255,255,0.05)'; ctx.fill();
    ctx.strokeStyle=col; ctx.lineWidth=1.6; ctx.stroke();
    if(label!=null){ ctx.fillStyle=col; ctx.font='600 '+(fs||13)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(label, x+w/2, y+h/2+1); ctx.textBaseline='alphabetic'; }
  }
  function arrow(ctx,x1,y1,x2,y2,col,dash){ ctx.strokeStyle=col; ctx.lineWidth=1.8; if(dash)ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.setLineDash([]);
    var a=Math.atan2(y2-y1,x2-x1); ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-9*Math.cos(a-0.4), y2-9*Math.sin(a-0.4)); ctx.lineTo(x2-9*Math.cos(a+0.4), y2-9*Math.sin(a+0.4)); ctx.closePath(); ctx.fillStyle=col; ctx.fill(); }

  var scenes = [

  // ══════════ 1. RAII — 생성자 획득 / 소멸자 반납 ══════════
  { id:'cpp14_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%4; E.blip(340+this.s.step*60,0.07); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // step 0: 스코프 진입, 1: 생성자=파일 열림(자원 획득), 2: 사용, 3: 스코프 이탈=소멸자=파일 닫힘
      var code=[
        {t:'class FileGuard {', dim:true},
        {t:'  std::FILE* f;', dim:true},
        {t:'public:', dim:true},
        {t:'  explicit FileGuard(const char* p)', dim:true},
        {t:'    : f(std::fopen(p, "r")) {}   // 획득', hl:'fopen'},
        {t:'  ~FileGuard() { if (f) std::fclose(f); }', hl:'fclose'},
        {t:'  FileGuard(const FileGuard&) = delete;', hl:'= delete'},
        {t:'  FileGuard& operator=(const FileGuard&)=delete;', hl:'=delete'},
        {t:'};', dim:true},
        {t:'{                        // 스코프 진입', dim:true},
        {t:'    FileGuard g("data.txt");  // 열림', hl:'FileGuard g'},
        {t:'    use(g);                   // 사용', hl:'use(g)'},
        {t:'}                        // 스코프 이탈 → 닫힘', dim:true}
      ];
      var actMap=[9,10,11,12];
      var codeBot=codePanel(E, W*0.04, H*0.10, W*0.46, code, 'raii.cpp', actMap[s.step]);

      // 우측: 자원 상태 + 획득/반납 타임라인 (우측영역 x∈[0.56W,0.96W])
      var bx=W*0.56, ty=H*0.09;
      var open=(s.step>=1 && s.step<=2);   // 자원(파일) 열려 있는가
      var freed=(s.step>=3);
      ctx.textAlign='center';
      // 자원 아이콘
      var rcol = open?GRN:(freed?RED:DIM);
      box(ctx, bx+W*0.12, ty, W*0.16, 40, rcol, null, 0, open?'rgba(126,224,176,0.12)':'rgba(255,255,255,0.03)');
      ctx.fillStyle=rcol; ctx.font='600 13px sans-serif';
      ctx.fillText(open?'파일 OPEN':(freed?'CLOSED':'—'), bx+W*0.20, ty+24);

      // 타임라인
      var tlY=ty+78, tlX=bx+W*0.02, tlW=W*0.36;
      ctx.strokeStyle=DIM; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(tlX, tlY); ctx.lineTo(tlX+tlW, tlY); ctx.stroke();
      var marks=[['{ 진입',0.05,DIM,0],['생성자\n(획득)',0.30,GRN,1],['사용',0.58,CPB,2],['} 이탈\n소멸자',0.90,RED,3]];
      for(var i=0;i<marks.length;i++){ var mx=tlX+tlW*marks[i][1], on=(s.step>=marks[i][3]);
        ctx.fillStyle=on?marks[i][2]:DIM; ctx.beginPath(); ctx.arc(mx, tlY, on?6:4, 0, 7); ctx.fill();
        var lines2=marks[i][0].split('\n');
        ctx.font='12.5px sans-serif'; ctx.textAlign='center';
        for(var k=0;k<lines2.length;k++) ctx.fillText(lines2[k], mx, tlY+20+k*13);
      }
      // 자원 보유 구간(획득~반납)을 초록 띠로
      var aX=tlX+tlW*0.30, bX=tlX+tlW*0.90;
      var holdEnd = s.step>=3 ? bX : (s.step>=1 ? tlX+tlW*(0.30+(s.step-1)*0.30) : aX);
      if(s.step>=1){ ctx.strokeStyle=GRN; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(aX, tlY-14); ctx.lineTo(holdEnd, tlY-14); ctx.stroke();
        ctx.fillStyle=GRN; ctx.font='12.5px sans-serif'; ctx.fillText('자원 보유 구간', (aX+bX)/2, tlY-20); }

      // 상태 캡션 (우측영역, 타임라인 아래에 세로로)
      var caps=['블록 { 에 진입 — 아직 자원 없음',
                '생성자 실행: fopen()으로 파일 획득(OPEN)',
                'g 사용 중 — 자원은 g의 수명에 묶임',
                '블록 } 이탈 → 소멸자 자동 호출 → fclose()'];
      var cx=bx, cyy=tlY+58;
      ctx.textAlign='left';
      ctx.fillStyle=(s.step>=3?RED:(s.step>=1?GRN:CPD)); ctx.font='600 12.5px sans-serif';
      ctx.fillText(caps[s.step], cx, cyy);
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
      ctx.fillText('return이든 예외든, 어떤 경로로 나가도 소멸자는 반드시 불립니다.', cx, cyy+22);
      if(s.step>=3){ ctx.fillStyle=GLD; ctx.font='600 13.5px sans-serif';
        ctx.fillText('“획득=초기화, 반납=소멸” — 자원 수명을 객체에 못 박는 RAII.', cx, cyy+44); }

      // 좌측(코드패널 아래) 요약 (공간 있을 때만)
      if(codeBot+18 <= H*0.92){ ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
        ctx.fillText('스마트 포인터 = RAII를 메모리에 적용한 표준 도구.', W*0.05, Math.min(H*0.90, Math.max(codeBot+24, H*0.86))); }

      E.tapHint(W/2, H*0.96, '화면 탭 = 다음 (진입 → 획득 → 사용 → 반납)', true);
      E.big('RAII — 자원의 수명을 객체에 묶다', 'C의 오랜 골칫거리: fopen 했으면 fclose, new 했으면 delete, lock 했으면 unlock — 짝을 손으로 맞춰야 하고, 중간에 return이나 예외가 튀면 그 뒷정리를 잊어 자원이 샙니다. C++의 해답은 우아합니다. 자원을 객체가 “소유”하게 하고, 생성자에서 획득·소멸자에서 반납하는 것 — 이것이 RAII(Resource Acquisition Is Initialization)입니다. 그러면 그 객체가 스코프를 벗어나는 순간, 언어가 소멸자를 자동으로 불러 뒷정리를 해 줍니다. return으로 나가든, 예외로 나가든, 심지어 열 갈래로 나가든 예외 없이. 파일·락·소켓·메모리… 모든 자원을 이 한 원리로 다스립니다. 스마트 포인터는 바로 이 RAII를 “메모리”에 적용한 표준 도구입니다.'); }
  },

  // ══════════ 2. unique_ptr — 독점 소유·이동 ══════════
  { id:'cpp14_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%5; E.blip(340+this.s.step*55,0.07); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // step 0: p 가 소유, 1: 복사 시도=컴파일 에러, 2: std::move, 3: *q += 1, 4: 블록 끝=해제
      // 단계마다 사건을 하나씩 적용해 소유자·값·해제 여부를 계산한다.
      var ops=[null,'copy','move','inc','end'], owner='p', val=5, alive=true, copyErr=false;
      for(var oi=0; oi<=s.step; oi++){ var op=ops[oi];
        if(op==='copy') copyErr=true;
        else if(op==='move') owner='q';
        else if(op==='inc') val+=1;
        else if(op==='end'){ alive=false; owner=null; } }
      var code=[
        {t:'{', dim:true},
        {t:'    auto p = std::make_unique<int>(5);', hl:'make_unique'},
        {t:'    // auto q = p;    ✗ 복사 불가(풀면 컴파일 에러)', hl:'auto q = p;'},
        {t:'    auto q = std::move(p);   // 소유권 이동', hl:'std::move'},
        {t:'    *q += 1;                 // p 는 이제 nullptr', hl:'*q'},
        {t:'}   // 블록 끝 → q 소멸 → delete 자동', dim:true}
      ];
      var actMap=[1,2,3,4,5];
      codePanel(E, W*0.04, H*0.11, W*0.46, code, 'unique_ptr.cpp', actMap[s.step]);

      // 우측: 소유자 p/q + 힙 객체 (우측영역 x∈[0.56W,0.96W])
      var bx=W*0.56, ty=H*0.12, heapX=bx+W*0.22, heapY=ty+70;
      box(ctx, heapX, heapY, W*0.14, 38, alive?GRN:RED, alive?('int = '+val):'해제됨', 13, alive?'rgba(126,224,176,0.10)':'rgba(240,136,138,0.10)');
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText('힙(heap)', heapX+W*0.07, heapY-8);

      var pOwns=(owner==='p'), qOwns=(owner==='q');
      box(ctx, bx, ty, W*0.12, 32, pOwns?CPB:DIM, 'p', 13, pOwns?'rgba(90,180,232,0.10)':'rgba(255,255,255,0.03)');
      var qY=heapY+70;
      box(ctx, bx, qY, W*0.12, 32, qOwns?CPB:DIM, 'q', 13, qOwns?'rgba(90,180,232,0.10)':'rgba(255,255,255,0.03)');
      if(pOwns) arrow(ctx, bx+W*0.12, ty+16, heapX, heapY+19, CPB);
      if(qOwns) arrow(ctx, bx+W*0.12, qY+16, heapX, heapY+19, CPB);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      if(s.step>=2 && alive) ctx.fillText('p = nullptr (빈손)', bx, ty+50);

      var caps=['make_unique<int>(5) — p 가 힙 객체를 홀로 소유',
                '복사 시도 — 컴파일 에러: unique_ptr 은 복사 불가',
                'std::move(p) — 소유권이 p 에서 q 로 넘어감',
                'q 로 값을 바꿈 — 5 에서 6 으로',
                '블록 끝 — q 소멸, 힙 객체 delete'];
      ctx.textAlign='left';
      if(copyErr && s.step===1){ ctx.fillStyle=RED; ctx.font='600 13px sans-serif';
        ctx.fillText('✗ 복사 불가: 소유자가 둘이면 delete가 두 번 → 금지', W*0.05, H*0.78); }
      else { ctx.fillStyle=(s.step>=2?GRN:CPD); ctx.font='600 13px sans-serif';
        ctx.fillText(caps[s.step], W*0.05, H*0.78); }
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('unique_ptr = "이 자원의 주인은 딱 하나". 복사는 막고, 이동(move)만 허용합니다.', W*0.05, H*0.84);
      ctx.fillText('크기·비용이 raw 포인터와 같아 사실상 공짜 — 기본으로 unique_ptr을 쓰세요.', W*0.05, H*0.90);

      E.tapHint(W/2, H*0.96, '화면 탭 = 다음 (소유 → 복사 금지 → move → 값 변경 → 해제)', true);
      E.big('unique_ptr — 홀로 소유하고, 넘겨주다', '가장 흔하고 가장 가벼운 스마트 포인터입니다. std::make_unique<T>(...)로 힙 객체를 만들면, 그 unique_ptr 하나만이 객체의 “유일한 주인”이 됩니다. 주인이 스코프를 벗어나면 자동으로 delete — new/delete를 손으로 짝맞출 필요가 사라지죠. 핵심 규칙은 “주인은 하나”이므로 복사가 금지된다는 것. auto q = p;는 컴파일조차 되지 않습니다(둘 다 소멸하며 같은 메모리를 두 번 지울 테니까). 대신 std::move(p)로 소유권을 넘길 수 있습니다 — 이사하듯 열쇠를 건네고 p는 빈손(nullptr)이 되죠. 함수가 소유권을 넘겨받거나 반환할 때도 unique_ptr을 값으로 주고받으면 됩니다. 크기가 raw 포인터와 같고 런타임 비용이 사실상 0이라, “동적 객체엔 일단 unique_ptr”이 현대 C++의 기본값입니다.'); }
  },

  // ══════════ 3. shared_ptr — 참조 카운트 공유 소유 ══════════
  { id:'cpp14_03',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%5; E.blip(340+this.s.step*50,0.07); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 단계마다 생성(+)·소멸(-) 사건을 코드 실행 순서대로 적용해 소유자 목록과 use_count 를 계산한다.
      // 0: auto a  1: auto b = a  2: auto c = a  3: 블록 끝(c, b 소멸)  4: a 소멸
      var events=[['+a'],['+b'],['+c'],['-c','-b'],['-a']];
      var owners=[], seq=[];
      for(var ei=0; ei<events.length; ei++){
        var cur=owners.slice();
        for(var k=0;k<events[ei].length;k++){ var nm0=events[ei][k].charAt(1);
          if(events[ei][k].charAt(0)==='+') cur.push(nm0); else cur.splice(cur.indexOf(nm0),1); }
        owners=cur; seq.push(cur.length);
        if(ei===s.step) break; }
      var count=owners.length;    // use_count()
      var freed=(count===0);
      // 전체 변화 열(막대·제목용): 모든 단계의 사건을 같은 방식으로 적용
      var allSeq=[], oo=[];
      for(var ej=0; ej<events.length; ej++){
        for(var kk=0; kk<events[ej].length; kk++){ var nm1=events[ej][kk].charAt(1);
          if(events[ej][kk].charAt(0)==='+') oo.push(nm1); else oo.splice(oo.indexOf(nm1),1); }
        allSeq.push(oo.length); }

      var code=[
        {t:'auto a = std::make_shared<Node>();  // count 1', hl:'make_shared'},
        {t:'{', dim:true},
        {t:'    auto b = a;   // 공유 → count 2', hl:'b = a'},
        {t:'    auto c = a;   // 공유 → count 3', hl:'c = a'},
        {t:'}   // 블록 끝: c, b 가 함께 소멸 → count 1', hl:'}'},
        {t:'// a 가 스코프를 나갈 때 → count 0 → delete', dim:true}
      ];
      var actMap=[0,2,3,4,5];
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.46, code, 'shared_ptr.cpp', actMap[s.step]);

      // 우측: 여러 소유자 → 한 객체 + 카운트 (우측영역 x∈[0.56W,0.96W])
      var bx=W*0.56, ty=H*0.10, objX=bx+W*0.22, objY=ty+64;
      box(ctx, objX, objY, W*0.16, 46, freed?RED:GRN, freed?'해제됨':'Node', 13, freed?'rgba(240,136,138,0.10)':'rgba(126,224,176,0.10)');
      box(ctx, objX+W*0.055, objY+52, W*0.05, 26, freed?RED:GLD, 'cnt '+count, 12, 'rgba(255,211,122,0.12)');

      var names=['a','b','c'], ys=[ty, ty+50, ty+100];
      for(var i=0;i<3;i++){ var nm=names[i], on=(owners.indexOf(nm)>=0);
        box(ctx, bx, ys[i], W*0.11, 32, on?CPB:DIM, 'shared '+nm, 11.5, on?'rgba(90,180,232,0.10)':'rgba(255,255,255,0.03)');
        if(on && !freed) arrow(ctx, bx+W*0.11, ys[i]+16, objX, objY+23, CPB);
      }

      // 카운트 히스토리 막대
      var hx=W*0.05, hy=Math.min(H*0.92-52, Math.max(codeBot+20, H*0.64));
      ctx.textAlign='left'; ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
      ctx.fillText('use_count() 변화: '+allSeq.join(' → '), hx, hy);
      var bw=24, gap=10;
      for(i=0;i<allSeq.length;i++){ var on2=(i<=s.step), bx2=hx+i*(bw+gap);
        var bh=6+allSeq[i]*7;
        ctx.fillStyle=on2?(allSeq[i]===0?RED:CPB):'rgba(255,255,255,0.06)';
        ctx.fillRect(bx2, hy+38-bh, bw, bh);
        ctx.fillStyle=on2?'#dfeaf2':DIM; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText(allSeq[i], bx2+bw/2, hy+50);
      }
      ctx.textAlign='left';
      var caps=['a 생성 — use_count() = 1',
                'b = a 복사 — 같은 객체 공유, count = 2',
                'c = a 복사 — count = 3 (셋이 공유)',
                '블록 끝 — c 와 b 가 함께 소멸, count = 1',
                '마지막 소유자 a 소멸 → count 0 → delete'];
      ctx.fillStyle=(freed?RED:GRN); ctx.font='600 12px sans-serif';
      ctx.fillText(caps[s.step], bx, ty+220);

      E.tapHint(W/2, H*0.96, '화면 탭 = 다음 (count '+allSeq.join(' → ')+')', true);
      E.big('shared_ptr — 여럿이 나눠 소유하다', '한 객체를 여러 곳에서 함께 써야 할 때가 있습니다 — 그래프 노드, 캐시된 자원, 관찰자들. unique_ptr의 “주인 하나” 규칙으론 곤란하죠. shared_ptr은 복사할 때마다 뒤에 숨은 참조 카운트를 하나 올리고, 소멸할 때마다 하나 내립니다. 그리고 카운트가 정확히 0이 되는 순간 — 마지막 소유자가 사라질 때 — 객체를 delete합니다. 편리하지만 공짜는 아닙니다: 제어 블록을 위한 원자적 카운트 증감이 unique_ptr보다 무겁고, 만든 방법은 make_shared가 객체와 제어블록을 한 번에 할당해 더 빠릅니다. “정말 공유가 필요할 때만 shared_ptr, 아니면 unique_ptr”이 원칙입니다.'); }
  },

  // ══════════ 4. weak_ptr — 순환 참조 끊기 ══════════
  { id:'cpp14_04',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%5; E.blip(360+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 0: 순환판 연결 직후  1: 순환판 지역변수 소멸 후(누수)
      // 2: weak 판 연결 직후  3: lock() 으로 잠깐 shared 를 얻음  4: 지역변수 소멸 후(정상 해제)
      var leak=(s.step<=1);
      var locals=(s.step!==1 && s.step!==4);   // a, b 지역변수가 살아 있는가
      var tempLock=(s.step===3);               // lock() 으로 얻은 임시 shared_ptr<Node> p 가 A 를 붙잡는가
      // 노드마다 강한 소유자(shared_ptr 하나)를 센다. 죽은 노드가 들고 있던 소유는 풀리므로 고정점까지 반복한다.
      var aliveA=true, aliveB=true, cA=0, cB=0;
      for(var it=0; it<4; it++){
        cA=(locals?1:0)+(tempLock?1:0)+((leak&&aliveB)?1:0);    // a(지역) + p(임시) + B.prev(순환판만 shared)
        cB=(locals?1:0)+(aliveA?1:0);                           // b(지역) + A.next
        aliveA=(cA>0); aliveB=(cB>0); }
      var freedBoth=(!aliveA && !aliveB);
      var code = leak ? [
        {t:'struct Node {', dim:true},
        {t:'    std::shared_ptr<Node> next;', hl:'shared_ptr'},
        {t:'    std::shared_ptr<Node> prev; // ✗', hl:'shared_ptr'},
        {t:'};', dim:true},
        {t:'{', dim:true},
        {t:'    auto a = std::make_shared<Node>();', hl:'make_shared'},
        {t:'    auto b = std::make_shared<Node>();', hl:'make_shared'},
        {t:'    a->next = b;  b->prev = a;', hl:'b->prev = a'},
        {t:'}   // a, b 지역변수 소멸 — 그래도', dim:true},
        {t:'// A 를 B.prev 가, B 를 A.next 가 붙잡아 count 1', dim:true}
      ] : [
        {t:'struct Node {', dim:true},
        {t:'    std::shared_ptr<Node> next;', hl:'shared_ptr'},
        {t:'    std::weak_ptr<Node>   prev; // ✓', hl:'weak_ptr'},
        {t:'};', dim:true},
        {t:'{', dim:true},
        {t:'    auto a = std::make_shared<Node>();', hl:'make_shared'},
        {t:'    auto b = std::make_shared<Node>();', hl:'make_shared'},
        {t:'    a->next = b;  b->prev = a;', hl:'b->prev = a'},
        {t:'    if (auto p = b->prev.lock())', hl:'.lock()'},
        {t:'        use(*p);  // A 의 count +1', hl:'use(*p)'},
        {t:'}   // a, b 지역변수 소멸 → count 0 → 정상 해제', dim:true}
      ];
      var actMap=[7,8,7,9,10];
      var act=actMap[s.step];
      var codeBot=codePanel(E, W*0.04, H*0.12, W*0.46, code, leak?'cycle_leak.cpp':'weak_ptr_fix.cpp', act);

      var bx=W*0.60, ay=H*0.14, byy=H*0.44, nw=W*0.13;
      var colA=aliveA?(leak?RED:GRN):DIM, colB=aliveB?(leak?RED:GRN):DIM;
      box(ctx, bx, ay, nw, 40, colA, aliveA?'Node A':'A 해제됨', 13, aliveA?(leak?'rgba(240,136,138,0.08)':'rgba(126,224,176,0.08)'):'rgba(255,255,255,0.03)');
      box(ctx, bx, byy, nw, 40, colB, aliveB?'Node B':'B 해제됨', 13, aliveB?(leak?'rgba(240,136,138,0.08)':'rgba(126,224,176,0.08)'):'rgba(255,255,255,0.03)');
      if(aliveA){ arrow(ctx, bx+nw*0.35, ay+40, bx+nw*0.35, byy, CPB);
        ctx.fillStyle=CPB; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('next (shared)', bx+nw*0.4, (ay+byy)/2); }
      if(aliveB){
        if(leak){ arrow(ctx, bx+nw*0.75, byy, bx+nw*0.75, ay+40, RED);
          ctx.fillStyle=RED; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('prev (shared) ✗', bx+nw*0.8, (ay+byy)/2+16); }
        else { arrow(ctx, bx+nw*0.75, byy, bx+nw*0.75, ay+40, GRN, [5,4]);
          ctx.fillStyle=GRN; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText('prev (weak) ✓', bx+nw*0.8, (ay+byy)/2+16); } }

      ctx.textAlign='center'; ctx.fillStyle=aliveA?(leak?RED:GRN):DIM; ctx.font='13px sans-serif';
      ctx.fillText('use_count '+cA, bx+nw+42, ay+22);
      ctx.fillStyle=aliveB?(leak?RED:GRN):DIM;
      ctx.fillText('use_count '+cB, bx+nw+42, byy+22);
      if(tempLock){ ctx.fillStyle=GLD; ctx.font='12.5px sans-serif'; ctx.fillText('p = b->prev.lock()', bx+nw+42, ay+42); }

      ctx.textAlign='left';
      var jy0=Math.min(H*0.92-42, Math.max(codeBot+22, H*0.66)), jy1=jy0+21, jy2=jy1+21;
      var t0,t1,col;
      if(s.step===0){ col=RED; t0='연결 직후 — 두 노드의 count 가 모두 2'; t1='지역 a, b 가 하나씩 + 서로 가리키는 shared 가 하나씩'; }
      else if(s.step===1){ col=RED; t0='순환 참조 → 지역 a, b 가 사라져도 count 가 1 밑으로 안 내려갑니다'; t1='서로가 서로를 붙잡아 영원히 count>0 → delete 불가 → 메모리 누수'; }
      else if(s.step===2){ col=GRN; t0='B.prev 를 weak 로 → A 의 count 는 1, B 는 2'; t1='weak_ptr 은 소유 없이 "관찰"만 해서 count 를 올리지 않습니다'; }
      else if(s.step===3){ col=GLD; t0='lock() 은 살아 있으면 shared_ptr 을 얻어 줍니다'; t1='p 가 사는 동안 A 의 count 가 잠깐 2 — 죽었다면 빈 shared_ptr (if 거짓)'; }
      else { col=GRN; t0='지역 a, b 소멸 → 강한 참조 0 → 두 노드 모두 정상 해제'; t1='A 가 먼저 풀리며 A.next 도 풀려 B 까지 따라 풀립니다'; }
      ctx.fillStyle=col; ctx.font='600 13px sans-serif'; ctx.fillText(t0, W*0.05, jy0);
      ctx.fillStyle=col; ctx.font='12px sans-serif'; ctx.fillText(t1, W*0.05, jy1);
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
      ctx.fillText('규칙: 소유는 shared_ptr, 되돌아가는(비소유) 참조는 weak_ptr.', W*0.05, jy2);

      E.tapHint(W/2, H*0.96, '화면 탭 = 순환 참조 누수 → weak_ptr 해결 (5단계)', true);
      E.big('weak_ptr — 붙잡지 않고 지켜보다', 'shared_ptr에도 함정이 있습니다. 두 객체가 shared_ptr로 서로를 가리키면 — 부모↔자식, 노드↔노드 — 각자의 참조 카운트가 서로 때문에 절대 0이 되지 않습니다. 바깥의 지역 변수가 다 사라져도, 둘이 서로의 손을 꽉 잡고 있어 아무도 delete되지 못하죠. 이것이 순환 참조로 인한 메모리 누수입니다. 해법은 weak_ptr: “나는 이 객체를 관찰하되 소유하진 않는다”. weak_ptr은 참조 카운트를 올리지 않아 사이클을 끊습니다. 대신 소유하지 않으니 그 객체가 아직 살아 있는지 보장할 수 없어, 접근할 땐 w.lock()으로 잠깐 shared_ptr을 얻어 유효한지 확인하고 씁니다(죽었으면 nullptr). 규칙은 간단합니다 — 소유 방향은 shared_ptr, 되돌아 가리키는 비소유 방향은 weak_ptr.'); }
  },

  // ══════════ 5. 자원관리 규칙 — raw new/delete vs 스마트 포인터 ══════════
  { id:'cpp14_05',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%4; E.blip(360+this.s.step*70,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 0: raw new/delete 에서 process 가 예외  1: 같은 상황에서 unique_ptr  2: 대비표  3: 규칙 요약
      // 힙 객체 수는 사건(new / throw / 풀기)을 순서대로 적용해 계산한다.
      function trace(smart){ var heap=0, log=[];
        heap+=1; log.push([smart?'make_unique<Widget>()':'new Widget()', heap]);
        log.push(['process() 안에서 예외 발생', heap]);
        if(smart){ heap-=1; log.push(['스택 풀기: ~unique_ptr → delete 자동', heap]); }
        else { log.push(['delete w 는 건너뜀 (실행되지 않음)', heap]); }
        return {log:log, heap:heap}; }
      var tr = (s.step===0) ? trace(false) : trace(true);
      var code;
      if(s.step===0) code=[
        {t:'void f() {', dim:true},
        {t:'    Widget* w = new Widget();', hl:'new Widget()'},
        {t:'    process(w);     // 예외가 나면?', hl:'process(w)'},
        {t:'    delete w;       // ← 도달 못 함', hl:'delete w'},
        {t:'}   // w 는 포인터일 뿐, 소멸자 없음', dim:true}
      ]; else if(s.step===1) code=[
        {t:'void f() {', dim:true},
        {t:'    auto w = std::make_unique<Widget>();', hl:'make_unique'},
        {t:'    process(*w);    // 예외가 나도', hl:'*w'},
        {t:'    // delete 가 없다 — 소멸자가 대신', dim:true},
        {t:'}   // w 소멸 → delete 자동', dim:true}
      ]; else if(s.step===2) code=[
        {t:'// ✗ 옛 방식: 손으로 짝맞추기', dim:true},
        {t:'Widget* w = new Widget();', hl:'new Widget()'},
        {t:'process(w);        // 예외 나면?', hl:'process(w)'},
        {t:'delete w;          // ← 도달 못 할 수', hl:'delete w'},
        {t:'                   //   있음 → 누수!', dim:true},
        {t:'', dim:true},
        {t:'// ✓ 현대 방식: 스마트 포인터', dim:true},
        {t:'auto w = std::make_unique<Widget>();', hl:'make_unique'},
        {t:'process(*w);   // 예외 나도 자동 delete', hl:'*w'}
      ]; else code=[
        {t:'auto a = std::make_unique<T>(args);', hl:'make_unique'},
        {t:'auto b = std::make_shared<T>(args);', hl:'make_shared'},
        {t:'', dim:true},
        {t:'void take(std::unique_ptr<T> p); // 소유 이전', hl:'unique_ptr'},
        {t:'void use (const T& r);           // 비소유', hl:'const T&'},
        {t:'', dim:true},
        {t:'take(std::move(a));  // 넘기면 a 는 빈손', hl:'std::move'},
        {t:'use(*b);             // 빌려줄 뿐: b 그대로', hl:'use(*b)'},
        {t:'// new/delete 를 직접 쓰지 마라', hl:'new/delete'}
      ];
      var actMap=[2,2,null,null];
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.46, code, s.step===0?'raw_leak.cpp':(s.step===1?'unique_safe.cpp':(s.step===2?'why_smart.cpp':'rules.cpp')), actMap[s.step]);

      if(s.step<=1){
        // 사건 추적 + 힙 객체 수
        var bx=W*0.56, ty=H*0.11, rw=W*0.40;
        ctx.textAlign='left'; ctx.fillStyle=DIM; ctx.font='600 13px sans-serif';
        ctx.fillText('예외가 날 때 일어나는 일', bx, ty+8);
        for(var i=0;i<tr.log.length;i++){ var y=ty+22+i*38;
          box(ctx, bx, y, rw, 32, CPB, null, 0, 'rgba(255,255,255,0.03)');
          ctx.fillStyle='#dfeaf2'; ctx.font='13px sans-serif'; ctx.textAlign='left'; ctx.fillText((i+1)+'. '+tr.log[i][0], bx+10, y+20);
          ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillText('힙 '+tr.log[i][1], bx+rw-10, y+20); }
        var fy=ty+22+tr.log.length*38+8, leaked=tr.heap>0;
        box(ctx, bx, fy, rw, 34, leaked?RED:GRN, leaked?('함수가 끝난 뒤 힙에 객체 '+tr.heap+'개 남음 — 누수'):'함수가 끝난 뒤 힙에 남은 객체 0개 — 안전', 13, leaked?'rgba(240,136,138,0.10)':'rgba(126,224,176,0.10)');
        ctx.textAlign='left';
        if(codeBot+18 <= H*0.92){ ctx.fillStyle=leaked?RED:GLD; ctx.font='600 13.5px sans-serif';
          ctx.fillText(leaked?'delete 줄에 닿기 전에 예외로 빠져나가면 정리가 건너뛰어집니다.':'정리 코드를 적지 않아도, 빠져나가는 길 어디서든 소멸자가 부릅니다.', W*0.05, Math.min(H*0.90, Math.max(codeBot+24, H*0.86))); }
      } else if(s.step===2){
        var bx=W*0.56, ty=H*0.11, cw=W*0.135, rh=32;
        var rows=[
          ['짝맞추기','new ↔ delete 손수','획득=소멸 자동'],
          ['예외 발생 시','delete 건너뛰어 누수','스코프 이탈=자동 해제'],
          ['이중 해제','실수로 delete 두 번','소유 규칙이 방지'],
          ['소유권','포인터만 봐선 불명확','타입이 소유를 말함'],
          ['런타임 비용','0','unique=0, shared=약간']
        ];
        ctx.textAlign='center';
        box(ctx, bx, ty, cw, rh, DIM, '측면', 12, 'rgba(255,255,255,0.04)');
        box(ctx, bx+cw, ty, cw, rh, RED, 'raw new/delete', 12, 'rgba(240,136,138,0.10)');
        box(ctx, bx+cw*2, ty, cw, rh, GRN, '스마트 포인터', 12, 'rgba(126,224,176,0.10)');
        for(var r=0;r<rows.length;r++){ var y=ty+rh*(r+1);
          box(ctx, bx, y, cw, rh, DIM, null, 0, 'rgba(255,255,255,0.02)');
          ctx.fillStyle='#dfeaf2'; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(rows[r][0], bx+cw/2, y+rh/2+4);
          box(ctx, bx+cw, y, cw, rh, 'rgba(240,136,138,0.4)', null, 0, 'rgba(255,255,255,0.02)');
          ctx.fillStyle=RED; ctx.font='12.5px sans-serif'; ctx.fillText(rows[r][1], bx+cw+cw/2, y+rh/2+4);
          box(ctx, bx+cw*2, y, cw, rh, 'rgba(126,224,176,0.4)', null, 0, 'rgba(255,255,255,0.02)');
          ctx.fillStyle=GRN; ctx.font='12.5px sans-serif'; ctx.fillText(rows[r][2], bx+cw*2+cw/2, y+rh/2+4); }
        ctx.textAlign='left';
        if(codeBot+18 <= H*0.92){ ctx.fillStyle=GLD; ctx.font='600 13.5px sans-serif';
          ctx.fillText('예외가 나면 raw는 누수, 스마트는 안전 — 위험이 다릅니다.', W*0.05, Math.min(H*0.90, Math.max(codeBot+24, H*0.86))); }
      } else {
        var bx=W*0.56, ty=H*0.09, rw=W*0.40;
        var rules=[
          ['자원은 객체에 담아라','생성=획득, 소멸=반납 (RAII)', CPB],
          ['소유엔 스마트 포인터','기본 unique_ptr, 공유 필요시 shared_ptr', GRN],
          ['make_ 함수를 써라','make_unique·make_shared (예외 안전·간결)', GLD],
          ['new/delete 직접 금지','손 짝맞추기 = 버그의 온상', RED],
          ['소유·비소유를 타입으로','넘기면 unique_ptr, 빌려주면 참조/포인터', BLU]
        ];
        for(var i=0;i<rules.length;i++){ var y=ty+i*40;
          box(ctx, bx, y, rw, 34, rules[i][2], null, 0, 'rgba(255,255,255,0.03)');
          ctx.fillStyle=rules[i][2]; ctx.font='600 12px sans-serif'; ctx.textAlign='left';
          ctx.fillText((i+1)+'. '+rules[i][0], bx+12, y+14);
          ctx.fillStyle='#dfeaf2'; ctx.font='13px sans-serif'; ctx.fillText(rules[i][1], bx+12, y+29); }
        if(codeBot+18 <= H*0.92){ ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
          ctx.fillText('이 규칙만 지키면 C++ 메모리 문제의 태반은 안 생깁니다.', W*0.05, Math.min(H*0.90, Math.max(codeBot+24, H*0.86))); }
      }

      E.tapHint(W/2, H*0.96, '화면 탭 = raw 예외 → 스마트 예외 → 대비표 → 규칙 요약', true);
      E.big('자원관리 규칙 — new를 직접 쓰지 마라', '이 장의 결론은 한 문장으로 압축됩니다: “동적 자원은 손으로 관리하지 말고, 관리 객체에게 맡겨라.” new Widget() 뒤에 delete를 손수 적는 순간, 그 사이에서 예외가 튀거나 이른 return이 끼면 delete는 실행되지 못하고 메모리가 샙니다. 스마트 포인터는 이 짝맞추기를 언어에 위임합니다 — make_unique/make_shared로 만들면, 어떤 경로로 스코프를 나가든 소멸자가 반드시 정리하죠. 기본은 unique_ptr(비용 0), 정말 공유가 필요할 때만 shared_ptr, 되돌아 가리키는 참조는 weak_ptr. new/delete를 코드에서 거의 볼 일이 없어지는 것이 잘 쓴 현대 C++의 표식입니다. 함수 시그니처도 정직해집니다: 소유권을 넘기면 unique_ptr을 값으로, 잠깐 빌려줄 뿐이면 참조나 raw 포인터로 — 타입만 봐도 “누가 이 자원의 주인인지”가 드러나니까요.'); }
  },

  // ══════════ 심화 1. unique_ptr로 pimpl 관용구 (branchOf cpp14_02: unique_ptr) ══════════
  { id:'cpp14_02_pimpl', branchOf:'cpp14_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(360+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      // 0: 세부 노출(헤더가 바뀜)  1: pimpl 헤더  2: pimpl 의 .cpp (소멸자 정의)
      var pimpl=(s.step>=1);
      var code;
      if(s.step===0) code=[
        {t:'// widget.h — 세부가 다 노출됨', dim:true},
        {t:'#include <heavy_lib.h>   // 무거운 의존', hl:'heavy_lib.h'},
        {t:'class Widget {', dim:true},
        {t:'    HeavyType a;   int b;', hl:'HeavyType a'},
        {t:'    std::string cache;   // 구현 세부', hl:'cache'},
        {t:'  public:', dim:true},
        {t:'    void run();', dim:true},
        {t:'};', dim:true},
        {t:'// 멤버 하나만 바꿔도 헤더 변경 → 전파', dim:true}
      ]; else if(s.step===1) code=[
        {t:'// widget.h — 세부는 숨김', dim:true},
        {t:'#include <memory>', dim:true},
        {t:'class Widget {', dim:true},
        {t:'    struct Impl;           // 전방 선언만', hl:'struct Impl;'},
        {t:'    std::unique_ptr<Impl> pImpl;', hl:'unique_ptr<Impl>'},
        {t:'  public:', dim:true},
        {t:'    Widget();', dim:true},
        {t:'    ~Widget();   // 선언만, 정의는 .cpp', hl:'~Widget()'},
        {t:'};', dim:true}
      ]; else code=[
        {t:'// widget.cpp — 여기서만 Impl 이 완전한 타입', dim:true},
        {t:'#include "widget.h"', dim:true},
        {t:'#include <heavy_lib.h>', dim:true},
        {t:'struct Widget::Impl {', dim:true},
        {t:'    HeavyType a;  int b;  std::string cache;', hl:'HeavyType a'},
        {t:'};', dim:true},
        {t:'Widget::Widget() : pImpl(new Impl) {}', hl:'new Impl'},
        {t:'Widget::~Widget() = default;  // Impl 완성 뒤', hl:'~Widget() = default'},
        {t:'// 멤버를 바꿔도 widget.h 는 그대로', dim:true}
      ];
      var actMap=[4,4,7];
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.46, code, ['widget_exposed.h','widget_pimpl.h','widget.cpp'][s.step], actMap[s.step]);

      // 의존 그래프에서 재컴파일 대상을 계산한다: 바뀐 파일을 #include 하는 사용처만 다시 컴파일된다.
      var deps={'a.cpp':['widget.h'],'b.cpp':['widget.h'],'c.cpp':['widget.h']};
      var changed = pimpl ? 'widget.cpp' : 'widget.h';
      var users=['a.cpp','b.cpp','c.cpp'], recompiled=0, hitArr=[];
      for(var ui=0; ui<users.length; ui++){ var h=(deps[users[ui]].indexOf(changed)>=0); hitArr.push(h); if(h) recompiled++; }

      var bx=W*0.56, rw=W*0.40, ty=H*0.10;
      ctx.textAlign='center';
      var hw=rw*0.5, hx=bx+rw*0.25;
      box(ctx, hx, ty, hw, 34, GLD, changed+' 변경', 12, 'rgba(255,211,122,0.10)');
      var uw=rw*0.26, uy=ty+80, gap=(rw-uw*3)/2;
      for(var i=0;i<3;i++){ var ux=bx+i*(uw+gap), hit=hitArr[i];
        box(ctx, ux, uy, uw, 32, hit?RED:GRN, users[i], 11.5, hit?'rgba(240,136,138,0.10)':'rgba(126,224,176,0.08)');
        var mx=ux+uw/2;
        if(hit) arrow(ctx, hx+hw*0.2+i*hw*0.3, ty+34, mx, uy, RED);
        else { ctx.strokeStyle=GRN; ctx.lineWidth=1.6; ctx.setLineDash([4,4]);
          ctx.beginPath(); ctx.moveTo(hx+hw*0.2+i*hw*0.3, ty+34); ctx.lineTo(mx, uy-14); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle=hit?RED:GRN; ctx.font='12.5px sans-serif';
        ctx.fillText(hit?'재컴파일':'그대로', mx, uy+32+14);
      }
      if(pimpl){ ctx.strokeStyle=GRN; ctx.lineWidth=1.4; ctx.setLineDash([6,4]);
        ctx.beginPath(); ctx.moveTo(bx, uy-26); ctx.lineTo(bx+rw, uy-26); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle=GRN; ctx.font='600 13px sans-serif'; ctx.textAlign='center';
        ctx.fillText('컴파일 방화벽 (Impl은 .cpp에)', bx+rw/2, uy-30); }

      var jy=uy+78;
      ctx.textAlign='left';
      ctx.fillStyle=(pimpl?GRN:RED); ctx.font='600 13px sans-serif';
      ctx.fillText('구현 세부 1곳 수정 → 사용처 중 재컴파일되는 파일: '+recompiled+' / '+users.length, bx, jy);
      ctx.fillStyle=DIM; ctx.font='13.5px sans-serif';
      ctx.fillText(pimpl?'다시 컴파일되는 것은 widget.cpp 하나뿐입니다.':'헤더에 세부가 노출돼 의존이 다 퍼집니다.', bx, jy+22);

      if(codeBot+18 <= H*0.92){ ctx.fillStyle=(pimpl?GLD:DIM); ctx.font='600 13.5px sans-serif';
        ctx.fillText(s.step===0?'세부가 바뀔 때마다 프로젝트 전체가 다시 빌드됩니다.':(s.step===1?'unique_ptr<Impl>이 수명을 관리 — 소멸자 정의는 .cpp로.':'Impl 이 완전해진 .cpp 에서 소멸자를 정의합니다.'),
          W*0.05, Math.min(H*0.90, Math.max(codeBot+24, H*0.85))); }

      E.tapHint(W/2, H*0.96, '화면 탭 = 세부 노출(전파) → pimpl 헤더 → widget.cpp', true);
      E.big('unique_ptr로 pimpl — 헤더 뒤에 구현을 숨기다', 'C++ 헤더에 클래스의 멤버 변수를 다 적으면, 그 세부가 사용처에 새어 나갑니다 — 무거운 라이브러리를 #include해야 하고, 구현 세부 하나만 바꿔도 그 헤더를 포함한 모든 .cpp가 다시 컴파일되죠. 큰 프로젝트에선 빌드 시간이 눈덩이처럼 불어납니다. 관용구 pimpl(pointer to implementation)은 이걸 끊습니다: 헤더에는 struct Impl; 전방 선언과 std::unique_ptr<Impl> pImpl 한 줄만 두고, 진짜 멤버들은 .cpp의 Impl 정의 안에 숨깁니다. 그러면 구현 세부를 아무리 바꿔도 헤더는 그대로라, 사용처는 재컴파일할 필요가 없습니다 — 컴파일 방화벽이죠. 수명 관리는 unique_ptr<Impl>이 맡아 자동 정리합니다(불완전 타입이라 소멸자는 반드시 .cpp에서 정의). 라이브러리의 ABI 안정성과 빌드 속도를 함께 얻는 모범 사례입니다.'); }
  },

  // ══════════ 심화 2. make_shared의 이점 (branchOf cpp14_03: shared_ptr) ══════════
  { id:'cpp14_03_makeshared', branchOf:'cpp14_03',
    enter:function(E){ var self=this; this.s={m:1};
      E.controls('<div class="ctrl"><label>생성 방식</label><input type="range" id="mk" min="0" max="1" step="1" value="1"><output id="mko">make_shared</output></div>');
      E.bind('#mk','input',function(e){ self.s.m=+e.target.value; document.getElementById('mko').textContent=self.s.m?'make_shared':'shared_ptr(new T)'; E.blip(340+self.s.m*80,0.06); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var mk=(s.m===1);
      // 실측: shared_ptr<T>(new T) = 할당 2회(객체+제어블록), make_shared = 할당 1회(합침)
      var allocList = mk ? ['객체+제어블록'] : ['객체','제어블록'];
      var allocs = allocList.length;
      var code = mk ? [
        {t:'auto p = std::make_shared<Node>(42);', hl:'make_shared'},
        {t:'// 할당 1회:', dim:true},
        {t:'//   [객체 + 제어블록] 한 덩어리', hl:'객체 + 제어블록'},
        {t:'// 장점 1: 할당 2→1 (빠르고 캐시 친화적)', dim:true},
        {t:'// 장점 2: 예외 안전 (아래 참조)', dim:true},
        {t:'f(std::make_shared<Node>(42), risky());', hl:'make_shared'},
        {t:'// 어느 표준에서든 누수 없음', dim:true}
      ] : [
        {t:'std::shared_ptr<Node> p(new Node(42));', hl:'new Node(42)'},
        {t:'// 할당 2회:', dim:true},
        {t:'//   ① new Node   ② 제어블록 따로', hl:'② 제어블록 따로'},
        {t:'// 두 번의 힙 할당 — 느리고 흩어짐', dim:true},
        {t:'', dim:true},
        {t:'f(std::shared_ptr<Node>(new Node), risky());', hl:'new Node'},
        {t:'// C++14 까지: risky() 가 끼어들면 누수', hl:'C++14 까지'}
      ];
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.46, code, mk?'make_shared.cpp':'shared_new.cpp', 0);

      // 우측: 힙 할당 시각화 (우측영역 x∈[0.56W,0.96W])
      var bx=W*0.56, rw=W*0.40, ty=H*0.10;
      ctx.textAlign='center';
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('힙 할당', bx, ty-4);
      if(mk){
        // 한 덩어리 블록
        var mw=rw*0.7, mx0=bx+rw*0.15;
        box(ctx, mx0, ty, mw, 54, GRN, null, 0, 'rgba(126,224,176,0.10)');
        ctx.strokeStyle='rgba(126,224,176,0.5)'; ctx.lineWidth=1; ctx.beginPath();
        ctx.moveTo(mx0+mw*0.5, ty+6); ctx.lineTo(mx0+mw*0.5, ty+48); ctx.stroke();
        ctx.fillStyle=GRN; ctx.font='600 12px sans-serif'; ctx.textAlign='center';
        ctx.fillText('Node', mx0+mw*0.25, ty+30);
        ctx.fillText('제어블록', mx0+mw*0.75, ty+30);
        ctx.fillStyle=GRN; ctx.font='13px sans-serif';
        ctx.fillText('한 번의 할당으로 인접 배치', mx0+mw/2, ty+54+18);
      } else {
        // 두 개의 흩어진 블록
        var bw=rw*0.34;
        box(ctx, bx, ty, bw, 44, GLD, 'Node', 12, 'rgba(255,211,122,0.10)');
        box(ctx, bx+rw-bw, ty+22, bw, 44, GLD, '제어블록', 12, 'rgba(255,211,122,0.10)');
        ctx.fillStyle=GLD; ctx.font='13px sans-serif'; ctx.textAlign='center';
        ctx.fillText('할당 ①', bx+bw/2, ty-6);
        ctx.fillText('할당 ②', bx+rw-bw/2, ty+16);
        ctx.fillStyle=DIM; ctx.font='13px sans-serif';
        ctx.fillText('멀리 떨어진 두 할당', bx+rw/2, ty+72);
      }

      // 할당 횟수 배지 (실측)
      var ay=ty+96;
      box(ctx, bx+rw*0.30, ay, rw*0.4, 30, mk?GRN:GLD, '힙 할당 '+allocs+'회', 13, mk?'rgba(126,224,176,0.10)':'rgba(255,211,122,0.10)');

      // 예외 안전 비교
      var ey=ay+50;
      ctx.textAlign='left';
      ctx.fillStyle=(mk?GRN:RED); ctx.font='600 12px sans-serif';
      ctx.fillText(mk?'예외 안전: 객체 생성과 소유가 한 호출':'C++14 까지의 위험: new 후 소유 전에 예외', bx, ey);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif';
      ctx.fillText(mk?'인자 평가 도중 예외가 나도 새는 객체가 없습니다.':'f(shared_ptr(new T), g())에서 g()가 먼저 던지면 T 누수 (C++17 부터 해소).', bx, ey+22);

      // 좌측(코드패널 아래) 요약
      if(codeBot+18 <= H*0.92){ ctx.fillStyle=(mk?GLD:DIM); ctx.font='600 13.5px sans-serif';
        ctx.fillText(mk?'할당 2→1 + 예외 안전 — 기본은 make_shared.':'C++14 까지는 new 노출이 예외 때 위험했습니다.',
          W*0.05, Math.min(H*0.90, Math.max(codeBot+24, H*0.85))); }

      E.tapHint(W/2, H*0.96, '슬라이더로 make_shared ↔ shared_ptr(new T) 비교', true);
      E.big('make_shared의 이점 — 한 번에 할당하고, 안전하게', 'shared_ptr은 두 가지를 챙겨야 합니다 — 객체 자신과, 참조 카운트가 담긴 제어 블록. std::shared_ptr<T>(new T)로 만들면 이 둘을 따로 할당합니다: 먼저 new T로 객체를, 그다음 shared_ptr 생성자가 제어 블록을 또 한 번. 힙 할당이 두 번이라 느리고, 둘이 메모리에서 떨어져 있어 캐시에도 불리하죠. std::make_shared<T>(...)는 객체와 제어 블록을 한 덩어리로 합쳐 단 한 번에 할당합니다 — 빠르고 인접해서 캐시 친화적입니다. 게다가 예외 안전까지 챙겨 줍니다: f(std::shared_ptr<T>(new T), g())처럼 인자에서 new를 드러내면, g()가 먼저 던질 때 이미 할당된 T가 소유되기 전이라 누수될 수 있습니다. make_shared는 생성과 소유를 한 호출로 묶어 그 틈을 없앱니다. 그래서 기본은 make_shared — 다만 weak_ptr이 오래 살아 제어 블록만 남기거나 커스텀 deleter가 필요하면 예외입니다. 이것이 핵심 규칙이자 모범 사례입니다.'); }
  },

  // ══════════ 심화 3. 커스텀 deleter (branchOf cpp14_05: 자원관리 규칙) ══════════
  { id:'cpp14_04_customdel', branchOf:'cpp14_05',
    enter:function(E){ var self=this; this.s={sel:0,step:0};
      E.controls('<div class="ctrl"><label>자원 종류</label><input type="range" id="rk" min="0" max="1" step="1" value="0"><output id="rko">FILE* (fclose)</output></div>');
      E.bind('#rk','input',function(e){ self.s.sel=+e.target.value; document.getElementById('rko').textContent=self.s.sel?'malloc 메모리 (free)':'FILE* (fclose)'; E.blip(340+self.s.sel*80,0.06); });
      E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(360+this.s.step*70,0.07); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var isFile=(s.sel===0);
      var acquireFn = isFile ? 'fopen("d.txt","r")' : 'malloc(1024)';
      var cleanupFn = isFile ? 'fclose' : 'free';
      var rtype     = isFile ? 'FILE' : 'void';
      // step 0: 획득, 1: 사용, 2: 스코프 종료 → 지정한 정리 함수 호출
      var code = [
        {t:'auto del = [](' + rtype + '* h){', hl:'del'},
        {t:'    if (h) ' + cleanupFn + '(h);   // 정리', hl:cleanupFn},
        {t:'};', dim:true},
        {t:'std::unique_ptr<' + rtype + ', decltype(del)>', hl:'decltype(del)'},
        {t:'    r(' + acquireFn + ', del);', hl:acquireFn},
        {t:'use(r.get());          // 사용', hl:'use'},
        {t:'}  // 스코프 끝 → del(h) 자동 호출', hl:'del(h)'}
      ];
      var actMap=[4,5,6];
      var codeBot=codePanel(E, W*0.04, H*0.11, W*0.46, code, 'custom_deleter.cpp', actMap[s.step]);

      // 우측: 자원 → 스마트 포인터 → 스코프 종료 시 정리 함수 호출 흐름 (우측영역 x∈[0.56W,0.96W])
      var bx=W*0.56, rw=W*0.40, ty=H*0.10;
      ctx.textAlign='center';
      var acquired=(s.step>=0), using=(s.step===1), cleaned=(s.step>=2);
      var rcol = cleaned?RED:GRN;
      // 자원 노드
      var resLabel = isFile ? 'FILE* 열림' : 'malloc 블록';
      box(ctx, bx+rw*0.28, ty, rw*0.44, 38, cleaned?RED:GRN, cleaned?(isFile?'파일 닫힘':'메모리 반납'):resLabel, 12,
          cleaned?'rgba(240,136,138,0.10)':'rgba(126,224,176,0.10)');
      ctx.fillStyle=DIM; ctx.font='13px sans-serif'; ctx.fillText('자원(비-new)', bx+rw*0.5, ty-8);

      // unique_ptr 소유 노드
      var uy=ty+72;
      box(ctx, bx+rw*0.20, uy, rw*0.6, 32, cleaned?DIM:CPB, 'unique_ptr r', 12, cleaned?'rgba(255,255,255,0.03)':'rgba(90,180,232,0.10)');
      if(!cleaned) arrow(ctx, bx+rw*0.5, uy, bx+rw*0.5, ty+38, CPB);

      // 정리 함수 호출 (step2)
      var dy=uy+64;
      var dcol = cleaned?RED:DIM;
      box(ctx, bx+rw*0.18, dy, rw*0.64, 32, dcol, cleaned?('deleter: '+cleanupFn+'(h)'):('deleter = '+cleanupFn), 12,
          cleaned?'rgba(240,136,138,0.10)':'rgba(255,255,255,0.03)');
      if(cleaned) arrow(ctx, bx+rw*0.5, uy+32, bx+rw*0.5, dy, RED);

      // 상태 캡션
      var caps=['커스텀 deleter를 지정해 자원 획득',
                'r.get()으로 raw 핸들을 빌려 사용',
                '스코프 종료 → delete가 아닌 ' + cleanupFn + '(h) 호출'];
      var cy=dy+52;
      ctx.textAlign='left';
      ctx.fillStyle=(cleaned?RED:(using?CPB:CPD)); ctx.font='600 12.5px sans-serif';
      ctx.fillText(caps[s.step], bx, cy);
      ctx.fillStyle=DIM; ctx.font='13px sans-serif';
      ctx.fillText('delete 대신 지정한 정리 함수(' + cleanupFn + ')를 스마트 포인터가 대신 호출합니다.', bx, cy+22);

      // 좌측(코드패널 아래) 요약
      if(codeBot+18 <= H*0.92){ ctx.fillStyle=GLD; ctx.font='600 13.5px sans-serif';
        ctx.fillText('new/delete가 아닌 자원도 RAII로 — 정리 방법만 위임하면 됩니다.',
          W*0.05, Math.min(H*0.90, Math.max(codeBot+24, H*0.85))); }

      E.tapHint(W/2, H*0.96, '슬라이더=자원 종류 · 화면 탭=획득 → 사용 → 정리', true);
      E.big('커스텀 deleter — delete가 아닌 정리를 위임하다', '스마트 포인터가 정리하는 방식은 기본적으로 delete입니다 — new로 만든 객체를 지우죠. 하지만 세상엔 new/delete로 다루지 않는 자원이 많습니다: C의 FILE*는 fclose로 닫고, malloc한 메모리는 free로 풀고, 소켓은 close로, OS 핸들은 각자의 해제 함수로 닫습니다. 이런 자원에도 RAII의 안전망을 씌우려면, 스마트 포인터에게 “정리할 땐 delete 말고 이 함수를 불러라”라고 커스텀 deleter를 건네면 됩니다. unique_ptr은 타입에 deleter를 담고(decltype(del)), shared_ptr은 생성자 인자로 받죠. 그러면 스코프가 끝나 스마트 포인터가 소멸할 때, 언어가 지정한 정리 함수(fclose·free…)를 자동으로 호출합니다 — 예외로 나가든 return으로 나가든. 손으로 fclose 짝을 맞추다 빠뜨리는 실수가 사라지는 것. 화면은 자원 종류를 바꿔 가며 스코프 종료 시 어떤 정리 함수가 불리는지 흐름으로 보여 줍니다. 이렇게 “획득=초기화, 반납=지정한 정리”로 모든 자원을 RAII 아래 둘 수 있습니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
