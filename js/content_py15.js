/* 파이썬 제15장 — PyTorch CNN(이미지 분류): 왜 CNN · nn.Conv2d · nn.MaxPool2d · CNN 구조 · 전체 코드
   동작(behavior)만. 텍스트=content/py15.json. 엔진 js/engine.js 공유. 색: Python=골드/노랑 테마.
   왼쪽 = 그대로 실행되는 PyTorch 코드(nn.Conv2d·nn.MaxPool2d·torchvision·학습 루프).
   오른쪽 = 시각화. 골든룰: 합성곱 내적·풀링 최댓값·특징맵 크기·파라미터 수는 JS에서 작은 격자로 실제 계산하고 PyTorch 2.11 실행 결과와 일치 확인.
   15.5 의 정확도 곡선은 CIFAR10 에서 그 코드를 실제로 실행해 기록한 값(상수 CF). */
(function(){
  var CF=[0.4954, 0.5875, 0.6034, 0.6215, 0.6593, 0.6682, 0.6645, 0.671, 0.6909, 0.6923];   // 15.5 코드의 에폭별 시험 정확도(python 실행 결과)
  var PYL='#ffd343', PYB='#6cb6e8', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  // ───────── 등폭 코드 패널 렌더러(py8과 동형): lines=[{t,hl,dim}|문자열]. hl 토큰만 노랑 강조 ─────────
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, pad=14, top=y, n=lines.length, lh=Math.max(14,Math.min(20,Math.floor((E.H*0.95-y-pad*2-(title?26:0))/n))), ht=n*lh+pad*2+(title?26:0);
    ctx.fillStyle='rgba(255,255,255,0.035)'; ctx.strokeStyle='rgba(255,211,67,0.30)'; ctx.lineWidth=1;
    roundRect(ctx,x,top,w,ht,10); ctx.fill(); ctx.stroke();
    var cy=top+pad+(title?26:0);
    if(title){ ctx.fillStyle=PYL; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(title, x+pad, top+pad+12); }
    ctx.font='12.5px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign='left';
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
        ctx.fillStyle=((typeof L==='object'&&L.dim)?DIM:'#efe7cf'); ctx.fillText(t, x+pad, ty);
      }
    }
    return top+ht;
  }
  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  // ───────── 합성곱·풀링 실계산(ai8과 동일 골든룰) ─────────
  // 결정적 6×6 명암 이미지(0~9): 왼쪽 밝음 / 오른쪽 어둠 → 가운데 세로 에지
  var IMG6 = [
    [9,9,8,2,1,1],
    [9,8,8,3,1,0],
    [8,9,7,2,2,1],
    [9,8,8,3,1,1],
    [8,8,9,2,1,0],
    [9,9,8,3,2,1]
  ];
  var EDGEV = [[1,0,-1],[2,0,-2],[1,0,-1]];   // 세로 에지검출(소벨): 왼쪽이 밝고 오른쪽이 어두운 자리에서 큰 양수
  function conv1(img,fil,r,c){ var s=0; for(var i=0;i<3;i++) for(var j=0;j<3;j++) s+=img[r+i][c+j]*fil[i][j]; return s; }
  function convMap(img,fil){ var H=img.length-2, W=img[0].length-2, out=[]; for(var r=0;r<H;r++){ out.push([]); for(var c=0;c<W;c++) out[r].push(conv1(img,fil,r,c)); } return out; }
  function maxPool(map){ var H=map.length, W=map[0].length, oH=Math.floor(H/2), oW=Math.floor(W/2), out=[]; for(var r=0;r<oH;r++){ out.push([]); for(var c=0;c<oW;c++){ var m=-1e9; for(var i=0;i<2;i++) for(var j=0;j<2;j++){ var v=map[r*2+i][c*2+j]; if(v>m)m=v; } out[r].push(m); } } return out; }

  // 명암 격자 그리기(vmin~vmax 정규화 흑백 + 옵션 숫자)
  function drawGrid(ctx,x0,y0,cell,grid,vmin,vmax,opts){ opts=opts||{}; var H=grid.length, W=grid[0].length;
    for(var r=0;r<H;r++) for(var c=0;c<W;c++){ var v=grid[r][c], t=(v-vmin)/(vmax-vmin||1); t=t<0?0:(t>1?1:t);
      var g=Math.round(t*255); ctx.fillStyle='rgb('+g+','+g+','+g+')'; ctx.fillRect(x0+c*cell,y0+r*cell,cell-1,cell-1);
      if(opts.nums){ ctx.fillStyle=t>0.5?'#111':'#ddd'; ctx.font='600 '+Math.round(cell*0.4)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(''+Math.round(v), x0+c*cell+cell/2, y0+r*cell+cell/2); } }
    ctx.textBaseline='alphabetic';
    if(opts.border){ ctx.strokeStyle=opts.border; ctx.lineWidth=1; ctx.strokeRect(x0-0.5,y0-0.5,W*cell,H*cell); }
  }

  // 같은 출력(8장 × 26 × 26 = 5408칸)을 만드는 두 층의 파라미터 수
  var OUTN=8*26*26, FC_N=784*OUTN+OUTN, CONV_N=8*1*3*3+8;

  var scenes = [

  // ══════════ 1. 왜 CNN — 완전연결의 한계 vs 합성곱 ══════════
  { id:'py15_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(360+this.s.step*100,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;

      var code=[
        {t:'# 28x28 흑백 이미지에서 8x26x26 = 5408칸을', dim:true},
        {t:'# 만드는 두 방법', dim:true},
        {t:'fc = nn.Linear(784, 5408)   # 펼쳐서 완전연결', hl:'Linear'},
        {t:'#  가중치 784*5408 + 편향 5408', dim:true},
        {t:'#   = '+FC_N.toLocaleString()+'개', dim:true},
        {t:'', dim:true},
        {t:'conv = nn.Conv2d(1, 8, 3)  # 3x3 필터 8장', hl:'Conv2d'},
        {t:'#  가중치 8*1*3*3 + 편향 8', dim:true},
        {t:'#   = '+CONV_N+'개', dim:true}
      ];
      // 단계별 실행 줄: step0=완전연결(Linear) → 줄2, step1=합성곱(Conv2d) → 줄6
      var act=[2,6][s.step];
      codePanel(E, W*0.04, H*0.13, W*0.46, code, 'why_cnn.py', act);

      var tx=W*0.53, ty=H*0.18;
      if(s.step===0){
        ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
        ctx.fillText('완전연결(FC)의 문제 ① 픽셀 폭증', tx, ty-2);
        // 작은 이미지 → 펼친 긴 벡터 → 빽빽한 연결
        var gx=tx, gy=ty+16, cs=14;
        drawGrid(ctx,gx,gy,cs, IMG6, 0,9, {border:'rgba(255,211,67,0.35)'});
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('6×6 이미지', gx, gy+6*cs+16);
        // 펼친 벡터(36칸 한 줄)
        var vy=gy+6*cs+34;
        for(var i=0;i<18;i++){ ctx.fillStyle='rgba(255,211,67,0.10)'; ctx.fillRect(gx+i*9, vy, 8, 14); ctx.strokeStyle='rgba(255,211,67,0.4)'; ctx.lineWidth=0.6; ctx.strokeRect(gx+i*9, vy, 8, 14); }
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('view(-1) → 길이 36 벡터 (옆 픽셀이라는 구조가 사라짐)', gx, vy+30);

        var by=vy+56;
        ctx.fillStyle=RED; ctx.font='600 13px sans-serif';
        ctx.fillText('실제 사진은 224×224×3 = 150,528 픽셀', tx, by);
        ctx.fillStyle='#efe7cf'; ctx.font='13px sans-serif';
        ctx.fillText('1000칸을 만드는 첫 층만 '+(224*224*3*1000).toLocaleString()+' 가중치 → 무겁고 과적합', tx, by+22);
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
        ctx.fillText('문제 ② 위치 의존: 고양이가 옆으로 옮겨가면 전혀 다른 입력', tx, by+44);
      } else {
        ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
        ctx.fillText('CNN의 해법 — 작은 필터를 모든 위치에 공유', tx, ty-2);
        var gx=tx, gy=ty+16, cs=14;
        drawGrid(ctx,gx,gy,cs, IMG6, 0,9, {border:'rgba(61,214,220,0.30)'});
        // 3×3 창을 두 위치에 같은 색으로(파라미터 공유)
        ctx.strokeStyle=GLD; ctx.lineWidth=2.5; ctx.strokeRect(gx-1, gy-1, 3*cs+1, 3*cs+1);
        ctx.strokeStyle=GLD; ctx.lineWidth=2.5; ctx.setLineDash([4,3]); ctx.strokeRect(gx+3*cs-1, gy+3*cs-1, 3*cs+1, 3*cs+1); ctx.setLineDash([]);
        ctx.fillStyle=GLD; ctx.font='12px sans-serif'; ctx.fillText('같은 3×3 필터(가중치 9개)를 전 위치에 슬라이드', gx, gy+6*cs+18);

        var by=gy+6*cs+44;
        var rows=[['지역성','가까운 픽셀끼리만 먼저 본다 (작은 필터)'],
                  ['파라미터 공유','같은 필터를 모든 위치에 → 가중치 폭증 방지'],
                  ['평행이동 불변','물체가 옮겨가도 같은 특징을 검출']];
        for(var m=0;m<3;m++){ ctx.fillStyle=GRN; ctx.font='600 13px sans-serif'; ctx.fillText('• '+rows[m][0], tx, by+m*24);
          ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.fillText(rows[m][1], tx+W*0.115, by+m*24); }
        ctx.fillStyle=PYB; ctx.font='600 13px sans-serif';
        ctx.fillText('같은 8×26×26 출력 — 가중치 '+FC_N.toLocaleString()+'개 → '+CONV_N+'개', tx, by+3*24+8);
      }
      E.tapHint(W/2, H*0.93, '화면 탭 = 다음 (완전연결의 한계 → 합성곱의 해법)', true);
      E.big('왜 CNN인가 — 이미지엔 CNN', '같은 크기의 출력을 만드는 데 완전연결은 수백만 개, 합성곱은 80개의 가중치로 충분합니다.'); }
  },

  // ══════════ 2. nn.Conv2d — 작은 이미지에 필터를 실제 합성곱 ══════════
  { id:'py15_02',
    enter:function(E){ var self=this; this.s={pos:0};
      E.controls('<div class="ctrl"><label>필터 위치 (0~15)</label><input type="range" id="pp" min="0" max="15" step="1" value="0"><output id="ppo">0</output></div>');
      E.bind('#pp','input',function(e){ self.s.pos=+e.target.value; document.getElementById('ppo').textContent=e.target.value; E.blip(340+self.s.pos*8,0.05); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var fr=Math.floor(s.pos/4), fc=s.pos%4;          // 필터 좌상단(행,열) — valid 합성곱 4×4
      var img=IMG6, fil=EDGEV;
      var fmap=convMap(img,fil);                        // 4×4 특징맵(실계산)
      var val=conv1(img,fil,fr,fc);                    // 현재 위치 내적
      var amax=0,r,c; for(r=0;r<fmap.length;r++) for(c=0;c<fmap[0].length;c++){ var a=Math.abs(fmap[r][c]); if(a>amax)amax=a; }

      var code=[
        {t:'import torch, torch.nn as nn', hl:'torch.nn'},
        {t:'img = torch.tensor([[[[9,9,8,2,1,1],', hl:'torch.tensor'},
        {t:'                      [9,8,8,3,1,0],', dim:true},
        {t:'                      [8,9,7,2,2,1],', dim:true},
        {t:'                      [9,8,8,3,1,1],', dim:true},
        {t:'                      [8,8,9,2,1,0],', dim:true},
        {t:'                      [9,9,8,3,2,1]]]]).float()', dim:true},
        {t:'conv = nn.Conv2d(in_channels=1,', hl:'nn.Conv2d'},
        {t:'    out_channels=1, kernel_size=3, bias=False)', hl:'kernel_size'},
        {t:'conv.weight.data = torch.tensor(   # 손으로 넣은 필터', hl:'conv.weight'},
        {t:'  [[[[1.,0.,-1.],[2.,0.,-2.],[1.,0.,-1.]]]])', dim:true},
        {t:'y = conv(img).detach()   # 합성곱', hl:'conv(img)'},
        {t:'print(y[0, 0])   # 4x4, 각 위치 3x3 내적', hl:'print'}
      ];
      codePanel(E, W*0.03, H*0.10, W*0.48, code, 'conv2d.py', 11);

      // 입력 이미지(6×6) + 필터 창 강조
      var cell=Math.min(W*0.052,H*0.088), ix=W*0.52, iy=H*0.20;
      ctx.fillStyle='#efe7cf'; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('입력 img 6×6', ix, iy-8);
      drawGrid(ctx,ix,iy,cell,img,0,9,{nums:true,border:'rgba(255,211,67,0.35)'});
      ctx.strokeStyle=GLD; ctx.lineWidth=3; ctx.strokeRect(ix+fc*cell-1, iy+fr*cell-1, 3*cell+1, 3*cell+1);

      // 필터(3×3) 표시
      var fx=ix+6*cell+34, fy=iy, fc2=Math.min(W*0.036,H*0.06);
      ctx.fillStyle=GLD; ctx.font='600 13px sans-serif'; ctx.fillText('필터 3×3', fx, fy-8);
      for(r=0;r<3;r++) for(c=0;c<3;c++){ var fv=EDGEV[r][c];
        ctx.fillStyle = fv<0?'rgba(240,136,138,0.20)':(fv>0?'rgba(126,224,176,0.20)':'rgba(255,255,255,0.05)');
        ctx.fillRect(fx+c*fc2,fy+r*fc2,fc2-2,fc2-2); ctx.strokeStyle=GLD; ctx.lineWidth=1; ctx.strokeRect(fx+c*fc2,fy+r*fc2,fc2-2,fc2-2);
        ctx.fillStyle = fv<0?RED:(fv>0?GRN:DIM); ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(''+fv, fx+c*fc2+fc2/2, fy+r*fc2+fc2/2); }
      ctx.textBaseline='alphabetic';

      // 계산식(현재 패치 실값)
      var terms=[], prod=[]; for(r=0;r<3;r++) for(c=0;c<3;c++){ terms.push(img[fr+r][fc+c]); prod.push(img[fr+r][fc+c]*EDGEV[r][c]); }
      var px=ix, py=iy+6*cell+30;
      ctx.fillStyle='#efe7cf'; ctx.font='12.5px sans-serif'; ctx.textAlign='left';
      ctx.fillText('합성곱(내적) = Σ 패치 × 필터', px, py);
      ctx.fillStyle=DIM; ctx.font='13.5px ui-monospace,monospace';
      ctx.fillText('패치=['+terms.join(',')+']', px, py+20);
      ctx.fillStyle=GRN; ctx.font='600 15px sans-serif';
      ctx.fillText('= '+prod.join('+').replace(/\+-/g,'−')+' = '+val, px, py+44);

      // 출력 특징맵(4×4) — |값| 밝게 + 현재 셀 강조
      var ocell=Math.min(W*0.048,H*0.08), ox=fx, oy=iy+3*fc2+44;
      ctx.fillStyle=GRN; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('특징맵 4×4', ox, oy-8);
      for(r=0;r<fmap.length;r++) for(c=0;c<fmap[0].length;c++){ var t=Math.abs(fmap[r][c])/(amax||1), g=Math.round(t*255);
        ctx.fillStyle='rgb('+g+','+g+','+g+')'; ctx.fillRect(ox+c*ocell,oy+r*ocell,ocell-1,ocell-1);
        ctx.fillStyle=t>0.5?'#111':'#bbb'; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(''+fmap[r][c], ox+c*ocell+ocell/2, oy+r*ocell+ocell/2); }
      ctx.textBaseline='alphabetic';
      ctx.strokeStyle=GLD; ctx.lineWidth=3; ctx.strokeRect(ox+fc*ocell-1, oy+fr*ocell-1, ocell, ocell);

      E.tapHint(W/2, H*0.93, '슬라이더로 필터를 슬라이드 — 각 위치의 내적이 특징맵에 채워집니다', true);
      E.big('nn.Conv2d — 합성곱 층', '3×3 필터를 한 칸씩 미끄러뜨리며 겹친 9칸과 곱해 더한 값을 특징맵에 적습니다.'); }
  },

  // ══════════ 3. nn.MaxPool2d — 2×2 max pooling 실계산 다운샘플 ══════════
  { id:'py15_03',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H;
      // 풀링 입력 = 15.2 의 특징맵에 ReLU(음수는 0)를 적용한 4×4
      var edge=convMap(IMG6,EDGEV), fmap=[], r,c;
      for(r=0;r<edge.length;r++){ fmap.push([]); for(c=0;c<edge[0].length;c++) fmap[r].push(Math.max(0,edge[r][c])); }
      var pooled=maxPool(fmap);
      var vmax=0; for(r=0;r<fmap.length;r++) for(c=0;c<fmap[0].length;c++) if(fmap[r][c]>vmax)vmax=fmap[r][c];

      var code=[
        {t:'# 15.2 의 conv, img 를 이어서 씁니다', dim:true},
        {t:'import torch.nn.functional as F', hl:'functional'},
        {t:'feat = F.relu(conv(img)).detach()', hl:'F.relu'},
        {t:'pool = nn.MaxPool2d(kernel_size=2,', hl:'nn.MaxPool2d'},
        {t:'                    stride=2)', hl:'stride'},
        {t:'y = pool(feat)             # 4x4 → 2x2', hl:'pool(feat)'},
        {t:'print(y[0, 0])   # 각 2x2 묶음의 최댓값', hl:'print'}
      ];
      codePanel(E, W*0.03, H*0.12, W*0.46, code, 'maxpool2d.py', (Math.floor(E.frame/52)%6<4)?5:6);

      var cols=[GLD,GRN,BLU,PNK];
      var cell=Math.min(W*0.062,H*0.10), ix=W*0.54, iy=H*0.24;
      ctx.fillStyle='#efe7cf'; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('ReLU 뒤 특징맵 4×4', ix, iy-10);
      drawGrid(ctx,ix,iy,cell,fmap,0,vmax,{nums:true,border:'rgba(255,211,67,0.30)'});
      // ── 풀링 창이 2×2 묶음을 하나씩 훑는 애니메이션(좌상→우상→좌하→우하) ──
      var order=[[0,0],[0,1],[1,0],[1,1]];
      var DWELL=52, step=Math.floor(E.frame/DWELL)%6;   // 0..3 처리중, 4~5 완성 후 잠깐 멈춤→반복
      var done=Math.min(step,4);                          // 결과로 확정된 묶음 수
      var blink=0.5+0.5*Math.sin(E.frame*0.26);

      // 화살표
      ctx.fillStyle=DIM; ctx.font='600 22px sans-serif'; ctx.textAlign='center'; ctx.fillText('→', ix+4*cell+30, iy+2*cell);
      ctx.font='12px sans-serif'; ctx.fillText('2×2 최댓값', ix+4*cell+30, iy+2*cell+22);

      var ocell=cell*1.25, ox=ix+4*cell+62, oy=iy+cell*0.4;
      ctx.fillStyle=GRN; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('결과 2×2', ox, oy-10);

      // 각 묶음: 확정=은은한 테두리+최댓값칸, 현재=점멸 창, 아직=대기
      for(var k=0;k<4;k++){ var pr=order[k][0], pc=order[k][1], col=cols[pr*2+pc];
        var bm=-1,bi=0,bj=0; for(var i=0;i<2;i++) for(var j=0;j<2;j++){ var v=fmap[pr*2+i][pc*2+j]; if(v>bm){bm=v;bi=i;bj=j;} }
        var gx=ix+pc*2*cell, gy=iy+pr*2*cell;
        var solved=(k<done)||(k===done&&step>=4);
        if(solved){ ctx.globalAlpha=0.5; ctx.strokeStyle=col; ctx.lineWidth=2; ctx.strokeRect(gx,gy,2*cell,2*cell);
          ctx.globalAlpha=0.85; ctx.lineWidth=3; ctx.strokeRect(ix+(pc*2+bj)*cell, iy+(pr*2+bi)*cell, cell-1, cell-1); ctx.globalAlpha=1;
        } else if(k===done){ // 처리 중 — 풀링 창 점멸
          ctx.globalAlpha=blink; ctx.strokeStyle=col; ctx.lineWidth=4; ctx.strokeRect(gx-1,gy-1,2*cell+2,2*cell+2);
          ctx.lineWidth=4.5; ctx.strokeRect(ix+(pc*2+bj)*cell, iy+(pr*2+bi)*cell, cell-1, cell-1); ctx.globalAlpha=1;
        }
        // 결과 칸(점선 대기 → 확정 시 값)
        var rx=ox+pc*ocell, ry=oy+pr*ocell;
        if(solved){ var t=pooled[pr][pc]/(vmax||1), g=Math.round(t*255);
          ctx.fillStyle='rgb('+g+','+g+','+g+')'; ctx.fillRect(rx,ry,ocell-2,ocell-2);
          ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.strokeRect(rx,ry,ocell-2,ocell-2);
          ctx.fillStyle=t>0.5?'#111':'#eee'; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
          ctx.fillText(''+pooled[pr][pc], rx+ocell/2, ry+ocell/2); ctx.textBaseline='alphabetic';
        } else if(k===done){ // 지금 채워지는 칸 — 점멸
          ctx.globalAlpha=blink; ctx.fillStyle=col; ctx.fillRect(rx,ry,ocell-2,ocell-2);
          ctx.fillStyle='#111'; ctx.font='600 15px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
          ctx.fillText(''+pooled[pr][pc], rx+ocell/2, ry+ocell/2); ctx.textBaseline='alphabetic'; ctx.globalAlpha=1;
          ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.strokeRect(rx,ry,ocell-2,ocell-2);
        } else { ctx.strokeStyle='rgba(255,255,255,0.16)'; ctx.lineWidth=1.5; ctx.setLineDash([4,4]); ctx.strokeRect(rx,ry,ocell-2,ocell-2); ctx.setLineDash([]); }
      }

      // 검산/설명 한 줄(현재 묶음을 실제로 보여줌)
      var by=iy+4*cell+34;
      ctx.fillStyle='#efe7cf'; ctx.font='13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('풀링 창이 2×2 묶음을 하나씩 훑으며 가장 큰 값만 골라냅니다.', ix, by);
      if(step<4){ var cr=order[done][0], cc=order[done][1];
        var vals=[fmap[cr*2][cc*2],fmap[cr*2][cc*2+1],fmap[cr*2+1][cc*2],fmap[cr*2+1][cc*2+1]];
        ctx.fillStyle=cols[cr*2+cc]; ctx.font='600 12.5px sans-serif';
        ctx.fillText('묶음 '+(done+1)+'/4 — max('+vals.join(', ')+') = '+pooled[cr][cc], ix, by+22);
      } else { ctx.fillStyle=GRN; ctx.font='600 12.5px sans-serif';
        ctx.fillText('네 묶음 완료 → 4×4가 2×2로. 크기 절반, 가장 강한 특징은 보존.', ix, by+22); }
      ctx.fillStyle=DIM; ctx.font='12.5px sans-serif';
      ctx.fillText('크기는 절반, 가장 강한 특징은 보존 — 계산이 가볍고 위치에 둔감.', ix, by+44);

      E.tapHint(W/2, H*0.92, '풀링 창이 2×2 묶음을 차례로 훑어 최댓값을 고릅니다', false);
      E.big('nn.MaxPool2d — 다운샘플', '2×2 묶음마다 가장 큰 값만 남겨 가로·세로를 절반으로 줄입니다.'); }
  },

  // ══════════ 4. CNN 구조 — Conv→ReLU→Pool→…→FC, 텐서 모양 변화(CIFAR10) ══════════
  { id:'py15_04',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%8; E.blip(340+this.s.step*60,0.06); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;

      var code=[
        {t:'import torch, torch.nn as nn', hl:'torch.nn'},
        {t:'import torch.nn.functional as F', dim:true},
        {t:'class Net(nn.Module):', hl:'nn.Module'},
        {t:'  def __init__(self):', hl:'__init__'},
        {t:'    super().__init__()', dim:true},
        {t:'    self.conv1 = nn.Conv2d(3, 16, 3, padding=1)', hl:'Conv2d'},
        {t:'    self.conv2 = nn.Conv2d(16, 32, 3, padding=1)', hl:'Conv2d'},
        {t:'    self.pool = nn.MaxPool2d(2, 2)', hl:'MaxPool2d'},
        {t:'    self.fc1 = nn.Linear(32*8*8, 128)', hl:'Linear'},
        {t:'    self.fc2 = nn.Linear(128, 10)', hl:'Linear'},
        {t:'  def forward(self, x):', hl:'forward'},
        {t:'    x = self.pool(F.relu(self.conv1(x)))', hl:'pool'},
        {t:'    x = self.pool(F.relu(self.conv2(x)))', hl:'pool'},
        {t:'    x = x.view(-1, 32*8*8)', hl:'view'},
        {t:'    return self.fc2(F.relu(self.fc1(x)))', hl:'fc2'}
      ];
      // 단계별 실행 줄(forward 안): 입력→def forward(10), conv1(11), conv1 뒤 pool(11), conv2(12), pool(12), view(13), fc1(14), fc2(14)
      var act=[10,11,11,12,12,13,14,14][s.step];
      codePanel(E, W*0.03, H*0.07, W*0.50, code, 'cnn_cifar10.py', act);

      // 텐서 모양 흐름 — 합성곱(padding=1, 3x3, stride 1)은 크기 유지, 풀링(2,2)은 절반: 출력 크기 = floor((n+2p-k)/stride)+1
      function osz(n,k,p,st){ return Math.floor((n+2*p-k)/st)+1; }
      var h0=32, c1=osz(h0,3,1,1), p1=osz(c1,2,0,2), c2=osz(p1,3,1,1), p2=osz(c2,2,0,2), flat=32*p2*p2;
      var stages=[
        {c:PYB, t:'입력',          sh:'3×'+h0+'×'+h0,   d:'CIFAR10 컬러'},
        {c:GLD, t:'conv1+ReLU',    sh:'16×'+c1+'×'+c1,  d:'필터 16장'},
        {c:GRN, t:'pool',          sh:'16×'+p1+'×'+p1,  d:'절반'},
        {c:GLD, t:'conv2+ReLU',    sh:'32×'+c2+'×'+c2,  d:'필터 32장'},
        {c:GRN, t:'pool',          sh:'32×'+p2+'×'+p2,  d:'또 절반'},
        {c:BLU, t:'view(펼침)',     sh:''+flat,           d:'32×'+p2+'×'+p2+' 한 줄로'},
        {c:PNK, t:'fc1+ReLU',      sh:'128',             d:'은닉층'},
        {c:PNK, t:'fc2',           sh:'10',              d:'클래스 점수'}
      ];
      var tx=W*0.56, ty=H*0.13, rh=H*0.098;
      ctx.fillStyle=PYL; ctx.font='600 13px sans-serif'; ctx.textAlign='left';
      ctx.fillText('텐서 모양 변화 (채널 × 높이 × 너비)', tx, ty-6);
      for(var i=0;i<stages.length;i++){ var st=stages[i], on=(i<=s.step), cur=(i===s.step), yy=ty+i*rh;
        ctx.globalAlpha=on?1:0.30;
        var ch=parseInt(st.sh)||1, nb=Math.min(6, Math.max(1, Math.round(Math.log2(ch+1))));
        var bx=tx, bs=Math.min(rh*0.42, 22);
        for(var k=nb-1;k>=0;k--){ ctx.fillStyle='rgba(255,255,255,0.05)'; ctx.fillRect(bx+k*4, yy+k*3, bs, bs);
          ctx.strokeStyle=st.c; ctx.lineWidth=cur?2:1; ctx.strokeRect(bx+k*4, yy+k*3, bs, bs); }
        ctx.fillStyle=st.c; ctx.font='600 13px sans-serif'; ctx.fillText(st.t, tx+bs+30, yy+13);
        ctx.fillStyle='#efe7cf'; ctx.font='600 13px ui-monospace,monospace'; ctx.fillText(st.sh, tx+bs+30, yy+30);
        ctx.fillStyle=DIM; ctx.font='11.5px sans-serif'; ctx.fillText(st.d, tx+bs+30+96, yy+30);
        if(i>0){ ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(tx+bs*0.5, yy-6); ctx.lineTo(tx+bs*0.5, yy); ctx.stroke(); }
        ctx.globalAlpha=1; }

      var by=ty+8*rh+12;
      ctx.fillStyle=GRN; ctx.font='600 12px sans-serif'; ctx.textAlign='left';
      ctx.fillText(h0+' → pool → '+p1+' → pool → '+p2+'.  fc1 입력 = 32×'+p2+'×'+p2+' = '+flat, tx, Math.min(by, H*0.95));

      E.tapHint(W/2, H*0.93, '화면 탭 = 한 층씩 (입력 → conv·pool 반복 → FC → 10클래스)', true);
      E.big('CNN 구조 — Conv·ReLU·Pool을 쌓는다', '[Conv → ReLU → Pool] 묶음을 쌓으면 채널은 늘고 가로·세로는 줄어듭니다.'); }
  },

  // ══════════ 5. 전체 코드 — CNN 이미지 분류 완성본 + 실제 정확도, 사전학습으로의 다리 ══════════
  { id:'py15_05',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(360+this.s.step*100,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var code=[
        {t:'import torch, torch.nn as nn, torchvision as tv', hl:'torchvision'},
        {t:'from torch.utils.data import DataLoader', dim:true},
        {t:'torch.manual_seed(0)', dim:true},
        {t:'tf = tv.transforms.ToTensor()', hl:'ToTensor'},
        {t:'D = tv.datasets.CIFAR10', hl:'CIFAR10'},
        {t:"tr = D('./d', True, download=True, transform=tf)", dim:true},
        {t:"te = D('./d', False, download=True, transform=tf)", dim:true},
        {t:'ld = DataLoader(tr, batch_size=64, shuffle=True)', hl:'DataLoader'},
        {t:'net = Net()                   # 15.4 의 모델', hl:'Net()'},
        {t:'opt = torch.optim.Adam(net.parameters())', hl:'Adam'},
        {t:'loss_fn = nn.CrossEntropyLoss()', hl:'CrossEntropyLoss'},
        {t:'for epoch in range(10):', hl:'for epoch'},
        {t:'  for xb, yb in ld:', dim:true},
        {t:'    opt.zero_grad(); loss = loss_fn(net(xb), yb)', hl:'loss_fn'},
        {t:'    loss.backward(); opt.step()', hl:'backward'},
        {t:'  net.eval(); ok = 0', hl:'eval'},
        {t:'  with torch.no_grad():', hl:'no_grad'},
        {t:'    for xb, yb in DataLoader(te, batch_size=1000):', dim:true},
        {t:'      ok += (net(xb).argmax(1) == yb).sum().item()', hl:'argmax'},
        {t:'  net.train()', dim:true},
        {t:'  print(epoch + 1, ok / 10000)', hl:'print'}
      ];
      var act=(s.step===0)?[3,7,8,10,13,14][Math.floor(E.frame/50)%6]:[18,20][Math.floor(E.frame/70)%2];
      codePanel(E, W*0.03, H*0.04, W*0.54, code, 'train_cnn.py', act);

      var tx=W*0.62, ty=H*0.10;
      if(s.step===0){
        ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
        ctx.fillText('5단계 한눈에', tx, ty);
        var steps=[
          [PYB,'1. 데이터','torchvision이 CIFAR10을 받아 텐서로'],
          [PYB,'2. 배치','DataLoader가 64장씩 셔플해 공급'],
          [GLD,'3. 모델','Conv·Pool·FC를 쌓은 Net()'],
          [GRN,'4. 손실·옵티마이저','CrossEntropy + Adam'],
          [PNK,'5. 학습 루프','zero_grad→forward→loss→backward→step']
        ];
        var rh=Math.min(40,H*0.085);
        for(var i=0;i<steps.length;i++){ var yy=ty+22+i*rh;
          ctx.fillStyle=steps[i][0]; ctx.font='600 13px sans-serif'; ctx.fillText(steps[i][1], tx, yy);
          ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText(steps[i][2], tx, yy+16); }
        ctx.fillStyle='#efe7cf'; ctx.font='12px sans-serif';
        ctx.fillText('이 다섯 토막이 거의 모든 PyTorch 학습의 골격입니다.', tx, ty+22+5*rh+4);
        ctx.fillStyle=DIM; ctx.fillText('탭 = 학습 결과(정확도) 보기', tx, ty+22+5*rh+22);
      } else {
        ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
        ctx.fillText('에폭마다 시험 정확도 (코드의 print 결과)', tx, ty);
        var gx=tx+34, gy=ty+16, gw=W*0.32, gh=H*0.34, n=CF.length;
        ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(gx,gy); ctx.lineTo(gx,gy+gh); ctx.lineTo(gx+gw,gy+gh); ctx.stroke();
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='right';
        [0.4,0.6,0.8,1.0].forEach(function(v){ var yv=gy+gh-(v-0.4)/0.6*gh; ctx.fillText(v.toFixed(1), gx-4, yv+4); ctx.strokeStyle='rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(gx,yv); ctx.lineTo(gx+gw,yv); ctx.stroke(); });
        ctx.textAlign='center'; for(var e=1;e<=n;e+=3) ctx.fillText(''+e, gx+(e-1)/(n-1)*gw, gy+gh+14);
        ctx.fillText('에폭 →', gx+gw-20, gy+gh+28);
        ctx.strokeStyle=GRN; ctx.lineWidth=2.5; ctx.beginPath();
        for(e=0;e<n;e++){ var X=gx+gw*e/(n-1), Y=gy+gh-(CF[e]-0.4)/0.6*gh; if(e===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke();
        ctx.fillStyle=GRN; for(e=0;e<n;e++){ ctx.beginPath(); ctx.arc(gx+gw*e/(n-1), gy+gh-(CF[e]-0.4)/0.6*gh, 2.8,0,7); ctx.fill(); }
        ctx.textAlign='left'; ctx.font='600 14px sans-serif';
        var by=gy+gh+46;
        ctx.fillText('10에폭 뒤 시험 정확도 '+(CF[n-1]*100).toFixed(1)+'%', gx-30, Math.min(by,H*0.84));
        ctx.fillStyle='#efe7cf'; ctx.font='12px sans-serif';
        ctx.fillText('무작위로 찍으면 10%, 단순한 CNN도 약 '+Math.round(CF[n-1]*100)+'%까지 갑니다.', gx-30, Math.min(by+20,H*0.89));
        ctx.fillStyle=DIM; ctx.font='11.5px sans-serif';
        ctx.fillText('python 실행 결과 · torch 2.11 · seed 0 · Adam 기본 설정', gx-30, Math.min(by+38,H*0.93));
        ctx.fillStyle=BLU; ctx.font='600 12.5px sans-serif';
        ctx.fillText('더 잘하려면 → 전이학습: models.resnet18(weights="DEFAULT")', gx-30, Math.min(by+58,H*0.97));
      }
      E.tapHint(W/2, H*0.975, '화면 탭 = 다음 (5단계 골격 → 학습 결과)', true);
      E.big('전체 코드 — CNN 분류기 완성', 'CIFAR10 을 배치로 읽고, Net() 을 Adam 으로 10에폭 학습하며 에폭마다 시험 정확도를 찍습니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
