/* 파이썬 제16장 — 전이학습·실무 마무리 (사전학습 ResNet 전이학습 · 🤗 transformers pipeline · 모델 저장/배포 · AI 워크플로 · 마무리)
   동작(behavior)만. 텍스트=content/py16.json. 엔진 js/engine.js 공유. 색: Python=골드/노랑 테마.
   골든룰: 파라미터 수는 층 크기에서 계산하고, 곡선·확률·토큰 후보는 python3 로 실제 실행한 결과를 상수로 두었다(환경: torch 2.11, torchvision, transformers, scikit-learn 1.8).
     TL = ResNet18 전이학습 vs 처음부터(CIFAR10 고양이·강아지, 훈련 200장·시험 2000장, 배치 20, Adam 1e-3, 8에폭, seed 0).
     GEN = gpt2 다음 토큰 확률(상위 5)과 greedy 생성 결과, SENT = distilbert 감정분석 점수, SD = ResNet18 state_dict 실제 키·모양.
   왼쪽=그대로 실행되는 코드(torchvision ResNet, transformers pipeline, torch.save/load), 오른쪽=그 코드의 결과.
   파이썬 트랙의 대미 — "거인의 어깨 위에서: 전이학습·생태계, 그리고 당신의 첫 AI". */
(function(){
  var PYL='#ffd343', PYB='#6cb6e8', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  // ───────── 등폭 코드 패널 렌더러: lines=[{t:'코드', hl:'tok'}|문자열]. hl 토큰만 노랑 강조 ─────────
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, pad=14, top=y, n=lines.length, lh=Math.max(14,Math.min(21,Math.floor((E.H*0.95-y-pad*2-(title?26:0))/n))), ht=n*lh+pad*2+(title?26:0);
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
        ctx.fillStyle=((typeof L==='object'&&L.dim)?DIM:'#efe7cf'); ctx.fillText(t, x+pad, ty);
      }
    }
    return top+ht;
  }
  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  // 작은 셀/막대 공용
  function cell(ctx,x,y,w,h,txt,fill,stroke,tcol,fs){
    ctx.fillStyle=fill||'rgba(255,255,255,0.04)'; ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=stroke||'rgba(255,255,255,0.12)'; ctx.lineWidth=1; ctx.strokeRect(x,y,w,h);
    if(txt!=null){ ctx.fillStyle=tcol||'#efe7cf'; ctx.font=(fs||13)+'px ui-monospace,Menlo,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(''+txt, x+w/2, y+h/2+1); ctx.textBaseline='alphabetic'; }
  }

  var TL={pre:[0.5835, 0.594, 0.608, 0.6175, 0.617, 0.6215, 0.633, 0.6315, 0.642], scratch:[0.4995, 0.5, 0.514, 0.538, 0.542, 0.5395, 0.551, 0.511, 0.558]};
  var SENT={pos:{t:'This course is really great!', p:[0.99987,0.00013]}, neg:{t:'I wasted my whole afternoon on this.', p:[0.00021,0.99979]}};  // [POSITIVE, NEGATIVE]
  var GEN={prompt:['In',' the',' future',',',' AI',' will'], out:'In the future, AI will be able to do things like search for',
    steps:[
      [[' be',0.279],[' become',0.064],[' have',0.0452],[' also',0.0243],[' not',0.02]],
      [[' able',0.5],[' used',0.0678],[' a',0.0313],[' the',0.0258],[' more',0.0177]],
      [[' to',0.9926],[',',0.0005],[' create',0.0002],[' be',0.0002],[' do',0.0002]],
      [[' do',0.0477],[' learn',0.034],[' predict',0.0324],[' create',0.0272],[' make',0.0223]],
      [[' things',0.1931],[' more',0.0813],[' a',0.0502],[' the',0.0408],[' everything',0.0323]],
      [[' like',0.4138],[' that',0.1411],[' in',0.0311],[' such',0.0273],[' much',0.0223]],
      [[' search',0.0243],[' make',0.0232],[' create',0.0211],[' predict',0.02],[' detect',0.0171]],
      [[' for',0.4293],[',',0.148],[' and',0.0931],[' the',0.0227],[' in',0.016]]]};
  var SD=[['conv1.weight','[64, 3, 7, 7]'],['bn1.running_mean','[64]'],['layer1.0.conv1.weight','[64, 64, 3, 3]'],['fc.weight','[2, 512]'],['fc.bias','[2]']];
  var SD_N=122, SD_MB=44.8, RES_TOTAL0=11689512;
  var ENV='python 실행 결과';

  var scenes = [

  // ══════════ 1. 전이학습 — 사전학습 ResNet 불러와 마지막 층만 교체 ══════════
  { id:'py16_01',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(340+this.s.step*90,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var code=[
        {t:'import torch, torch.nn as nn', hl:'torch'},
        {t:'from torchvision import models', hl:'torchvision'},
        {t:'net = models.resnet18(', hl:'resnet18'},
        {t:'        weights="IMAGENET1K_V1")', hl:'IMAGENET1K_V1'},
        {t:'for p in net.parameters():', hl:'parameters'},
        {t:'    p.requires_grad = False   # 동결', hl:'requires_grad = False'},
        {t:'net.fc = nn.Linear(512, 2)    # 새 층', hl:'nn.Linear(512, 2)'},
        {t:'opt = torch.optim.Adam(net.fc.parameters(),', hl:'Adam'},
        {t:'                       lr=1e-3)  # fc 만 갱신', dim:true},
        {t:'# 데이터: CIFAR10 고양이(3)·강아지(5), 훈련 각 100장', dim:true},
        {t:'# 전처리: Resize(64)→ToTensor→Normalize(ImageNet 통계)', dim:true},
        {t:'# 14.3 과 같은 루프(배치 20, 8에폭), 시험 2000장', dim:true},
        {t:'# 처음부터: weights=None, 파라미터 전부 학습', dim:true}
      ];
      var act=[5,6,7][s.step];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.50, code, 'transfer_learning.py', act);

      var gx=W*0.57, gw=W*0.39;
      if(s.step===0){
        ctx.fillStyle=PYL; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('ResNet18 — ImageNet 120만 장으로 미리 학습됨', gx, H*0.13);
        var labs=['conv1','layer1','layer2','layer3','layer4','fc'];
        var bw=gw, bh=Math.min(30,H*0.06), by=H*0.19, gap=Math.min(10,H*0.02);
        for(var i=0;i<labs.length;i++){ var y=by+i*(bh+gap), isFc=(i===labs.length-1);
          ctx.fillStyle=isFc?'rgba(244,160,192,0.12)':'rgba(122,184,255,0.10)';
          ctx.strokeStyle=isFc?PNK:BLU; ctx.lineWidth=isFc?2:1.4; roundRect(ctx,gx,y,bw,bh,7); ctx.fill(); ctx.stroke();
          ctx.fillStyle=isFc?PNK:BLU; ctx.font='600 13px ui-monospace,Menlo,monospace'; ctx.textAlign='left'; ctx.fillText(labs[i], gx+12, y+bh*0.66);
          ctx.fillStyle='#cfe6e8'; ctx.font='13px sans-serif'; ctx.textAlign='right';
          ctx.fillText(isFc?'출력층(교체 대상)':'특징 추출(동결)', gx+bw-12, y+bh*0.66); }
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        var ty=by+labs.length*(bh+gap)+4;
        ctx.fillText('앞 층들은 선·질감·모양 같은 ‘보편 특징’을 이미 안다 → 그대로 빌린다.', gx, Math.min(ty,H*0.95));
      } else if(s.step===1){
        ctx.fillStyle=PYL; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('학습하는 파라미터는 극소수 — 새 fc 층만', gx, H*0.13);
        var fcNew=512*2+2, fcOld=512*1000+1000, total=RES_TOTAL0-fcOld+fcNew, frozen=total-fcNew, frac=fcNew/total;
        var bx=gx, byy=H*0.26, bwid=gw, bh2=34;
        ctx.fillStyle='rgba(122,184,255,0.10)'; ctx.strokeStyle=BLU; ctx.lineWidth=1.4; roundRect(ctx,bx,byy,bwid,bh2,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle=PNK; ctx.fillRect(bx, byy, Math.max(3, bwid*frac), bh2);
        ctx.fillStyle=BLU; ctx.font='600 12.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('동결 '+frozen.toLocaleString()+'개', bx, byy-8);
        ctx.fillStyle=PNK; ctx.textAlign='right'; ctx.fillText('학습 '+fcNew.toLocaleString()+'개', bx+bwid, byy-8);
        ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
        ctx.fillText('전체 '+total.toLocaleString()+'개 중 '+(frac*100).toFixed(4)+'%만 학습', bx, byy+bh2+26);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif';
        ctx.fillText('새 fc = 512×2 가중치 + 2 편향 = '+fcNew+'개', bx, byy+bh2+48);
        ctx.fillText('원래 fc(1000클래스) = 512×1000 + 1000 = '+fcOld.toLocaleString()+'개는 버려집니다.', bx, byy+bh2+66);
        ctx.fillText('원래 전체 '+RES_TOTAL0.toLocaleString()+'개 → 교체 후 '+total.toLocaleString()+'개 ('+ENV+'와 일치)', bx, byy+bh2+84);
      } else {
        ctx.fillStyle=PYL; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('적은 데이터에서 격차 — 시험 정확도', gx, H*0.13);
        var ox=gx+30, oy=H*0.74, pw=gw-44, pv=H*0.46, E8=TL.pre.length-1;
        ctx.strokeStyle='rgba(255,211,67,0.22)'; ctx.lineWidth=1; ctx.beginPath();
        ctx.moveTo(ox,oy); ctx.lineTo(ox+pw,oy); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy-pv); ctx.stroke();
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='right';
        [0.5,0.75,1].forEach(function(v){ var yy=oy-(v-0.4)/0.6*pv; ctx.fillText(v.toFixed(2), ox-4, yy+4); ctx.strokeStyle='rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(ox,yy); ctx.lineTo(ox+pw,yy); ctx.stroke(); });
        ctx.textAlign='center'; for(var e=0;e<=E8;e+=2) ctx.fillText(''+e, ox+e/E8*pw, oy+14);
        ctx.fillText('에폭 →', ox+pw/2, oy+28);
        function curve(arr,col,lab,ly){ ctx.strokeStyle=col; ctx.lineWidth=2.4; ctx.beginPath();
          for(var q=0;q<=E8;q++){ var px=ox+q/E8*pw, py=oy-(arr[q]-0.4)/0.6*pv; if(q===0)ctx.moveTo(px,py); else ctx.lineTo(px,py); } ctx.stroke();
          ctx.fillStyle=col; for(q=0;q<=E8;q++){ ctx.beginPath(); ctx.arc(ox+q/E8*pw, oy-(arr[q]-0.4)/0.6*pv, 2.6,0,7); ctx.fill(); }
          ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(lab+' '+(arr[E8]*100).toFixed(1)+'%', ox+8, ly); }
        curve(TL.pre, GRN, '전이학습', oy-pv+14);
        curve(TL.scratch, PNK, '처음부터', oy-pv+32);
        ctx.fillStyle=DIM; ctx.font='11.5px sans-serif'; ctx.textAlign='left';
        ctx.fillText('초록=사전학습 빌림(fc만 학습), 분홍=무작위 초기화(전부 학습)', gx, oy+46);
        ctx.fillText('CIFAR10 고양이·강아지, 훈련 200장 · 시험 2000장 · 8에폭 ('+ENV+')', gx, oy+62);
      }
      E.tapHint(W/2, H*0.95, '화면 탭 = 다음 (층 동결 → 학습 파라미터 → 학습 곡선)', true);
      E.big('전이학습 — 거인의 어깨 위에서', '앞부분을 통째로 빌려 동결하고, 마지막 분류층 하나만 우리 문제에 맞게 갈아 끼웁니다.'); }
  },

  // ══════════ 2. 🤗 Transformers pipeline — 몇 줄로 LLM 추론 ══════════
  { id:'py16_02',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%3; E.blip(360+this.s.step*80,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var S=(s.step===1)?SENT.neg:SENT.pos, lab=['POSITIVE','NEGATIVE'], pr=S.p;
      var code=[
        {t:'from transformers import pipeline', hl:'transformers'},
        {t:'clf = pipeline("sentiment-analysis")', hl:'sentiment-analysis'},
        {t:'text = "'+S.t+'"', dim:true},
        {t:'clf(text, top_k=None)  # 두 라벨 점수 모두', hl:'top_k'},
        {t:'gen = pipeline("text-generation",', hl:'text-generation'},
        {t:'               model="gpt2")', hl:'gpt2'},
        {t:'gen("In the future, AI will",', hl:'gen'},
        {t:'    max_new_tokens=8, do_sample=False)', hl:'do_sample'}
      ];
      var act=[3,3,7][s.step];
      var codeBot=codePanel(E, W*0.03, H*0.10, W*0.50, code, 'huggingface_pipeline.py', act);

      var gx=W*0.57, gw=W*0.39;
      if(s.step<2){
        ctx.fillStyle=PYL; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('sentiment-analysis — 라벨 + 확률', gx, H*0.14);
        ctx.fillStyle='#cfe6e8'; ctx.font='12.5px sans-serif'; ctx.fillText('입력: "'+S.t+'"', gx, H*0.14+22);
        var bx=gx, by=H*0.30, bwid=gw, bh=30, gap=22;
        var rows=[{l:lab[0],p:pr[0],c:GRN},{l:lab[1],p:pr[1],c:RED}];
        for(var i=0;i<2;i++){ var y=by+i*(bh+gap), q=rows[i];
          ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=1; roundRect(ctx,bx,y,bwid,bh,6); ctx.fill(); ctx.stroke();
          ctx.fillStyle=q.c; ctx.globalAlpha=0.85; roundRect(ctx,bx,y,Math.max(3,bwid*q.p),bh,6); ctx.fill(); ctx.globalAlpha=1;
          ctx.fillStyle='#1a1a1a'; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText(q.l, bx+10, y+bh*0.66);
          ctx.fillStyle=q.c; ctx.textAlign='right'; ctx.font='600 12.5px ui-monospace,Menlo,monospace'; ctx.fillText(q.p.toFixed(5), bx+bwid, y-5); }
        var ty=by+2*(bh+gap);
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        ctx.fillText('두 확률의 합 = '+(pr[0]+pr[1]).toFixed(3)+' (softmax) — 큰 쪽 라벨이 답', bx, ty);
        ctx.fillText('기본 모델은 영어 문장용(distilbert)이라 영어로 넣었습니다.', bx, ty+20);
        ctx.fillText(ENV+' · transformers · distilbert-sst-2', bx, ty+38);
      } else {
        // text-generation — 다음 토큰을 하나씩 고르는 자기회귀(실제 gpt2 확률)
        ctx.fillStyle=PYL; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('text-generation — 다음 토큰을 한 개씩', gx, H*0.14);
        var nst=GEN.steps.length, cur=Math.floor(E.frame/70)%nst;
        var x=gx, y0=H*0.19, chh=24;
        ctx.font='12.5px ui-monospace,Menlo,monospace';
        function chip(word, col, fill){ var wd=ctx.measureText(word.replace(/^ /,'·')).width+14;
          if(x+wd>gx+gw){ x=gx; y0+=chh+6; }
          ctx.fillStyle=fill; ctx.strokeStyle=col; ctx.lineWidth=1.3; roundRect(ctx,x,y0,wd,chh,6); ctx.fill(); ctx.stroke();
          ctx.fillStyle=col; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(word.replace(/^ /,'·'), x+wd/2, y0+chh/2+1); ctx.textBaseline='alphabetic'; ctx.textAlign='left';
          x+=wd+5; }
        GEN.prompt.forEach(function(w){ chip(w, BLU, 'rgba(122,184,255,0.10)'); });
        for(var q=0;q<=cur;q++) chip(GEN.steps[q][0][0], GRN, 'rgba(126,224,176,0.14)');
        var cy=y0+chh+18;
        ctx.fillStyle='#e7ecda'; ctx.font='600 12.5px sans-serif'; ctx.textAlign='left';
        ctx.fillText((cur+1)+'번째 토큰 후보 (상위 5개, 확률)', gx, cy);
        var cand=GEN.steps[cur];
        for(var k=0;k<5;k++){ var yy=cy+8+k*21;
          ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(gx+88,yy,gw*0.55,14);
          ctx.fillStyle=(k===0)?GRN:'rgba(108,182,232,0.7)'; ctx.fillRect(gx+88,yy,Math.max(2,gw*0.55*cand[k][1]),14);
          ctx.fillStyle='#e7ecda'; ctx.font='12px ui-monospace,Menlo,monospace'; ctx.textAlign='right'; ctx.fillText('"'+cand[k][0].replace(/^ /,'·')+'"', gx+82, yy+12);
          ctx.textAlign='left'; ctx.fillStyle='#cfe6d8'; ctx.fillText((cand[k][1]*100).toFixed(1)+'%', gx+88+gw*0.55+6, yy+12); }
        var ly=cy+8+5*21+8;
        ctx.fillStyle=DIM; ctx.font='11.5px sans-serif'; ctx.textAlign='left';
        ctx.fillText('파랑 = 프롬프트(토큰 6개), 초록 = 확률 1위를 고른 토큰(·는 앞 공백).', gx, Math.min(ly, H*0.93));
        ctx.fillText('do_sample=False 라 매번 확률 1위를 고릅니다 · '+ENV+' · gpt2', gx, Math.min(ly+16, H*0.97));
        if(codeBot+22<H*0.93){ ctx.fillStyle=GRN; ctx.font='12px sans-serif'; ctx.fillText('출력: "'+GEN.out+'"', W*0.04, codeBot+22); }
      }
      E.tapHint(W/2, H*0.96, '화면 탭 = 다음 (긍정 문장 → 부정 문장 → 텍스트 생성)', true);
      E.big('🤗 Transformers — LLM을 몇 줄로', 'pipeline 한 줄이 토크나이저 → 모델 → 후처리를 묶어 라벨·확률과 생성 문장을 돌려줍니다.'); }
  },

  // ══════════ 3. 모델 저장·불러오기·배포 — torch.save(state_dict) / load ══════════
  { id:'py16_03',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(340+this.s.step*100,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var code=[
        {t:'# 1) 학습이 끝난 모델 저장', dim:true},
        {t:'torch.save(net.state_dict(), "model.pth")', hl:'state_dict'},
        {t:'', dim:true},
        {t:'# 2) 새 환경에서 불러오기', dim:true},
        {t:'net = models.resnet18()   # 같은 구조', hl:'resnet18'},
        {t:'net.fc = nn.Linear(512, 2)', hl:'nn.Linear'},
        {t:'net.load_state_dict(', hl:'load_state_dict'},
        {t:'    torch.load("model.pth"))', hl:'torch.load'},
        {t:'net.eval()        # 추론 모드', hl:'eval'}
      ];
      var act=[1,6][s.step];
      var codeBot=codePanel(E, W*0.03, H*0.10, W*0.50, code, 'save_load_serve.py', act);

      var gx=W*0.57, gw=W*0.39;
      if(s.step===0){
        ctx.fillStyle=PYL; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('state_dict — 모델의 ‘배운 숫자’만 저장', gx, H*0.14);
        var x=gx, y=H*0.20, cw0=Math.min(190,gw*0.58), cw1=gw-cw0, ch=Math.min(28,H*0.055);
        cell(ctx,x,y,cw0,ch,'키(층 이름)','rgba(255,211,67,0.16)',PYL,PYL,12);
        cell(ctx,x+cw0,y,cw1,ch,'모양','rgba(255,211,67,0.16)',PYL,PYL,12);
        for(var i=0;i<SD.length;i++){
          cell(ctx,x,y+ch*(i+1),cw0,ch,SD[i][0],'rgba(122,184,255,0.08)',BLU,'#cfe6e8',11.5);
          cell(ctx,x+cw0,y+ch*(i+1),cw1,ch,SD[i][1],'rgba(126,224,176,0.08)',GRN,GRN,11.5); }
        var ty=y+ch*(SD.length+1)+20;
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        ctx.fillText('ResNet18(fc 교체) 전체 키 '+SD_N+'개, model.pth 파일 약 '+SD_MB+'MB', x, Math.min(ty,H*0.9));
        ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.fillText(ENV+' · torch 2.11 · torchvision 0.26', gx, H*0.172); ctx.font='12px sans-serif';
        ctx.fillText('구조는 코드가, 값은 .pth 가 맡습니다. bn1.running_mean 같은 키는', x, Math.min(ty+20,H*0.94));
        ctx.fillText('배치정규화가 학습 중 쌓아 둔 통계입니다.', x, Math.min(ty+38,H*0.98));
      } else {
        ctx.fillStyle=PYL; ctx.font='600 13.5px sans-serif'; ctx.textAlign='left'; ctx.fillText('서빙 — 저장한 모델을 API 뒤에 둔다', gx, H*0.14);
        var stages=[
          {t:'학습 (Colab/GPU)', d:'net 학습 완료', c:GLD},
          {t:'model.pth', d:'state_dict 저장', c:BLU},
          {t:'서버 (FastAPI 등)', d:'load → net.eval()', c:GRN},
          {t:'POST /predict', d:'입력 → JSON 응답', c:PNK}
        ];
        var by=H*0.20, bw=gw, bh=Math.min(42,H*0.085), gap=Math.min(16,H*0.032);
        for(var j=0;j<stages.length;j++){ var yy=by+j*(bh+gap), st=stages[j];
          ctx.fillStyle='rgba(255,255,255,0.05)'; ctx.strokeStyle=st.c; ctx.lineWidth=1.4; roundRect(ctx,gx,yy,bw,bh,8); ctx.fill(); ctx.stroke();
          ctx.fillStyle=st.c; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText((j+1)+'. '+st.t, gx+14, yy+bh*0.45);
          ctx.fillStyle='#cfe6e8'; ctx.font='11.5px ui-monospace,Menlo,monospace'; ctx.fillText(st.d, gx+14, yy+bh*0.82);
          if(j<stages.length-1){ ctx.strokeStyle=st.c; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(gx+bw/2,yy+bh); ctx.lineTo(gx+bw/2,yy+bh+gap); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(gx+bw/2-4,yy+bh+gap-6); ctx.lineTo(gx+bw/2,yy+bh+gap); ctx.lineTo(gx+bw/2+4,yy+bh+gap-6); ctx.fillStyle=st.c; ctx.fill(); } }
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        ctx.fillText('eval() — 14.4절에서 쓴 그 평가 모드입니다.', gx, Math.min(by+stages.length*(bh+gap)+4, H*0.94));
      }
      if(codeBot+22<H*0.95){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        ctx.fillText('저장·불러오기 후 같은 입력에 같은 출력이 나옵니다(실행 확인).', W*0.04, codeBot+22); }
      E.tapHint(W/2, H*0.96, '화면 탭 = 다음 (state_dict 내용 → 배포 흐름)', true);
      E.big('저장 · 불러오기 · 배포', 'torch.save(net.state_dict()) 로 배운 숫자만 저장하고, 같은 구조를 만든 뒤 load_state_dict 로 부어 넣습니다.'); }
  },

  // ══════════ 4. AI 개발 워크플로 — 수집→전처리→학습→평가→배포→모니터링 ══════════
  { id:'py16_04',
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%6; E.blip(300+this.s.step*60,0.08); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      var steps=[
        {t:'1. 데이터 수집', d:'문제 정의 · 라벨링 · 수집', c:GLD, tool:'pandas.read_csv · 파일 읽기(웹 수집은 이 트랙 밖)'},
        {t:'2. 전처리', d:'정제 · 결측치 · 정규화 · 분할', c:BLU, tool:'pandas · NumPy · sklearn(Pipeline)'},
        {t:'3. 학습', d:'모델 선택 · fit · 전이학습', c:PYL, tool:'scikit-learn · PyTorch · 전이학습'},
        {t:'4. 평가', d:'검증/시험셋 · 정확도 · 과적합', c:GRN, tool:'metrics · 교차검증 · 시험셋'},
        {t:'5. 배포', d:'save · 서빙 · API', c:PNK, tool:'torch.save / load_state_dict'},
        {t:'6. 모니터링', d:'성능 추적 · 재학습', c:'#c8a8ff', tool:'로그 · 드리프트 감시(이 트랙 밖)'}
      ];
      // 좌측: 사이클(원형 배치). 우측 현재 단계 상세.
      var cx=W*0.30, cy=H*0.48, R=Math.min(W*0.20,H*0.32);
      // 연결 화살(원형)
      for(var i=0;i<6;i++){
        var a0=-Math.PI/2 + i*Math.PI/3, a1=-Math.PI/2 + (i+1)*Math.PI/3;
        var on=(i<=s.step);
        ctx.strokeStyle=on?'rgba(255,211,67,0.55)':'rgba(255,255,255,0.12)'; ctx.lineWidth=on?2.2:1.2;
        ctx.beginPath(); ctx.arc(cx,cy,R, a0+0.22, a1-0.22); ctx.stroke();
        // 화살촉
        var ae=a1-0.22, hx=cx+Math.cos(ae)*R, hy=cy+Math.sin(ae)*R, tang=ae+Math.PI/2;
        ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx-7*Math.cos(tang-0.5),hy-7*Math.sin(tang-0.5)); ctx.lineTo(hx-7*Math.cos(tang+0.5),hy-7*Math.sin(tang+0.5)); ctx.closePath();
        ctx.fillStyle=on?'rgba(255,211,67,0.7)':'rgba(255,255,255,0.15)'; ctx.fill();
      }
      for(i=0;i<6;i++){
        var ang=-Math.PI/2 + i*Math.PI/3, nx=cx+Math.cos(ang)*R, ny=cy+Math.sin(ang)*R;
        var cur=(i===s.step), done=(i<s.step);
        ctx.globalAlpha=(done||cur)?1:0.5;
        ctx.fillStyle=cur?'rgba(255,255,255,0.10)':'rgba(255,255,255,0.04)'; ctx.strokeStyle=steps[i].c; ctx.lineWidth=cur?2.6:1.4;
        ctx.beginPath(); ctx.arc(nx,ny,22,0,7); ctx.fill(); ctx.stroke();
        ctx.fillStyle=steps[i].c; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(''+(i+1), nx, ny+1); ctx.textBaseline='alphabetic';
        ctx.globalAlpha=1;
      }
      ctx.fillStyle=PYL; ctx.font='600 13px sans-serif'; ctx.textAlign='center'; ctx.fillText('AI 개발', cx, cy-4); ctx.fillText('사이클', cx, cy+14);

      // 우측 상세 패널
      var st=steps[s.step], px=W*0.56, py=H*0.26, pw=W*0.40;
      ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.strokeStyle=st.c; ctx.lineWidth=1.6; roundRect(ctx,px,py,pw,H*0.40,12); ctx.fill(); ctx.stroke();
      ctx.fillStyle=st.c; ctx.font='600 20px sans-serif'; ctx.textAlign='left'; ctx.fillText(st.t, px+18, py+34);
      ctx.fillStyle='#efe7cf'; ctx.font='14px sans-serif'; ctx.fillText(st.d, px+18, py+62);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('주요 도구:', px+18, py+96);
      ctx.fillStyle=PYB; ctx.font='12.5px ui-monospace,Menlo,monospace'; ctx.fillText(st.tool, px+18, py+116);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.fillText('단계 '+(s.step+1)+' / 6', px+18, py+H*0.40-18);

      E.tapHint(W/2, H*0.94, '화면 탭 = 다음 단계 (수집 → 전처리 → 학습 → 평가 → 배포 → 모니터링)', true);
      E.big('AI 개발 워크플로 — 한 바퀴 도는 사이클', '수집 → 전처리 → 학습 → 평가 → 배포 → 모니터링, 그리고 다시 수집으로 돌아가는 사이클입니다.'); }
  },

  // ══════════ 5. 마무리 — 여정 회고 + 다음 발걸음 ══════════
  { id:'py16_05', hudOff:true,
    enter:function(E){ this.s={step:0,auto:false}; E.setOn([]); },
    tap:function(E){ this.s.step=(this.s.step+1)%2; E.blip(380+this.s.step*120,0.09); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s;
      if(s.step===0){
        // 여정 회고 — 기초부터 딥러닝까지 계단(점점 올라감)
        ctx.fillStyle=PYL; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.fillText('당신이 오른 계단 — 파이썬 기초에서 딥러닝까지', W/2, H*0.14);
        var stairs=[
          {t:'문법·자료구조', c:DIM},
          {t:'함수·클래스·모듈', c:PYB},
          {t:'NumPy·pandas', c:BLU},
          {t:'시각화·전처리', c:GLD},
          {t:'머신러닝(sklearn)', c:GRN},
          {t:'신경망·PyTorch', c:PNK},
          {t:'전이학습·Transformers', c:'#c8a8ff'}
        ];
        var n=stairs.length, bx=W*0.14, bottom=H*0.86, sw=(W*0.72)/n, sh=H*0.085;
        for(var i=0;i<n;i++){ var x=bx+i*sw, h=(i+1)*sh, y=bottom-h;
          ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.strokeStyle=stairs[i].c; ctx.lineWidth=1.6; roundRect(ctx,x,y,sw-8,h,6); ctx.fill(); ctx.stroke();
          // 라벨이 자기 계단 상자 안에 들어가도록 폭 맞춰 폰트 자동 축소(최소 11px) + 홀/짝 시작점 지그재그로 인접 계단과 안 겹치게
          var txt=stairs[i].t, fs=13.5, avail=Math.max(1,h-16);
          ctx.font='600 '+fs+'px sans-serif'; var tw=ctx.measureText(txt).width;
          if(tw>avail) fs=Math.max(11, fs*avail/tw);
          var zig=(i%2===0)?8:16;
          ctx.save(); ctx.translate(x+(sw-8)/2, y+zig); ctx.fillStyle=stairs[i].c; ctx.font='600 '+fs.toFixed(1)+'px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
          ctx.rotate(Math.PI/2); ctx.fillText(txt, 0, 0); ctx.restore();
        }
        ctx.textBaseline='alphabetic';
        // 오르는 사람(도형이) 위치 = 맨 위 계단
        var topx=bx+(n-1)*sw+(sw-8)/2, topy=bottom-n*sh-22;
        ctx.fillStyle='#c8a8ff'; ctx.beginPath(); ctx.arc(topx,topy,11,0,7); ctx.fill();
        ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.textAlign='center';
        ctx.fillText('한 칸씩 쌓아 올린 16장 — 이제 도구가 손에 익었습니다.', W/2, H*0.93);
      } else {
        // 다음 발걸음 — 세 갈래 길
        ctx.fillStyle=PYL; ctx.font='600 16px sans-serif'; ctx.textAlign='center'; ctx.fillText('다음 발걸음 — 어디로 갈까요?', W/2, H*0.14);
        var paths=[
          {t:'논문 구현', d:'관심 분야 논문 한 편을\n골라 직접 코드로 재현', c:GRN, ic:'📄'},
          {t:'Kaggle 도전', d:'실전 대회 데이터로\n전 과정을 끝까지 경험', c:BLU, ic:'🏆'},
          {t:'오픈소스 기여', d:'좋아하는 라이브러리에\n작은 PR부터 보내 보기', c:PNK, ic:'🌱'}
        ];
        var cw=W*0.26, gap=W*0.04, total=cw*3+gap*2, x0=(W-total)/2, cy=H*0.30, chh=H*0.40;
        for(var i=0;i<3;i++){ var x=x0+i*(cw+gap), p=paths[i];
          ctx.fillStyle='rgba(255,255,255,0.04)'; ctx.strokeStyle=p.c; ctx.lineWidth=1.8; roundRect(ctx,x,cy,cw,chh,12); ctx.fill(); ctx.stroke();
          ctx.font='30px sans-serif'; ctx.textAlign='center'; ctx.fillText(p.ic, x+cw/2, cy+50);
          ctx.fillStyle=p.c; ctx.font='600 17px sans-serif'; ctx.fillText(p.t, x+cw/2, cy+88);
          ctx.fillStyle='#cfe6e8'; ctx.font='13px sans-serif';
          var lines=p.d.split('\n'); for(var k=0;k<lines.length;k++) ctx.fillText(lines[k], x+cw/2, cy+118+k*20);
        }
        ctx.fillStyle='#c8a8ff'; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
        ctx.fillText('무엇을 고르든, 가장 좋은 배움은 ‘직접 만들어 보는 것’입니다.', W/2, H*0.82);
        ctx.fillStyle=DIM; ctx.font='13px sans-serif';
        ctx.fillText('축하합니다 — 당신의 첫 AI를 만들 모든 도구가 이제 손안에 있습니다.', W/2, H*0.89);
      }
      E.tapHint(W/2, H*0.95, '화면 탭 = 다음 (여정 회고 → 다음 발걸음)', true);
      E.big('마무리 — 거인의 어깨 위에서, 당신의 첫 AI로', '파이썬의 첫 print()부터 전이학습까지, 한 사이클 전체가 손에 익었습니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
