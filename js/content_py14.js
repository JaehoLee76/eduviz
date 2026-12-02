/* 파이썬 제14장 — PyTorch 신경망(MNIST 손글씨 분류): nn.Module · 데이터 로드 · 학습 루프 · 평가 · 전체 코드
   동작(behavior)만. 텍스트=content/py14.json. 엔진 js/engine.js 공유. 색: Python=골드(#ffd343).
   PyTorch 는 브라우저에서 돌지 않으므로 14.3~14.5 의 손실·정확도·시험 이미지·로짓은 python3 로 실제 실행한 값(상수 MN)이다.
   실행 조건: torch 2.11, torchvision MNIST, 14.5 의 코드 그대로(seed 0, 5에폭, lr 0.1, 배치 64), 50배치마다 손실(최근 50배치 평균)과 시험 정확도를 기록.
   MN.S = 시험 이미지 12장(앞 8장 + 오답 4장)의 28×28 픽셀(밝기 0~9)과 최종 모델의 로짓. 화면의 확률은 이 로짓의 softmax. */
(function(){
  var PYL='#ffd343', PYB='#6cb6e8', GLD='#ffd27a', GRN='#7ee0b0', BLU='#7ab8ff', PNK='#f4a0c0', DIM='#9b99a3', RED='#f0888a';

  // ───────── 등폭 코드 패널 렌더러: lines=[{t:'코드', hl:'tok', dim:true}|문자열]. hl 토큰만 노랑 강조 ─────────
  function codePanel(E, x, y, w, lines, title, actLine){
    var ctx=E.ctx, pad=14, top=y, n=lines.length, lh=Math.max(14,Math.min(20,Math.floor((E.H*0.95-y-pad*2-(title?26:0))/n))), ht=n*lh+pad*2+(title?26:0);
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
        ctx.fillStyle=((typeof L==='object'&&L.dim)?DIM:'#e7ecda'); ctx.fillText(t, x+pad, ty);
      }
    }
    return top+ht;
  }
  function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  var MN={params:101770, acc:0.9668, nTest:10000,
    b:[0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000, 1050, 1100, 1150, 1200, 1250, 1300, 1350, 1400, 1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900, 1950, 2000, 2050, 2100, 2150, 2200, 2250, 2300, 2350, 2400, 2450, 2500, 2550, 2600, 2650, 2700, 2750, 2800, 2850, 2900, 2950, 3000, 3050, 3100, 3150, 3200, 3250, 3300, 3350, 3400, 3450, 3500, 3550, 3600, 3650, 3700, 3750, 3800, 3850, 3900, 3950, 4000, 4050, 4100, 4150, 4200, 4250, 4300, 4350, 4400, 4450, 4500, 4550, 4600, 4650, 4690],
    loss:[2.3023, 1.6624, 0.7665, 0.5258, 0.4663, 0.3964, 0.4148, 0.3929, 0.3394, 0.3544, 0.3226, 0.3309, 0.3084, 0.2929, 0.311, 0.2967, 0.2763, 0.2903, 0.2743, 0.2587, 0.2545, 0.2519, 0.2429, 0.2648, 0.2271, 0.2532, 0.2336, 0.231, 0.242, 0.2054, 0.2246, 0.1912, 0.2287, 0.2145, 0.2118, 0.2002, 0.1975, 0.2077, 0.1825, 0.1904, 0.1828, 0.1539, 0.175, 0.1926, 0.1935, 0.172, 0.1684, 0.1754, 0.1745, 0.169, 0.1597, 0.162, 0.1541, 0.1481, 0.1762, 0.1467, 0.1562, 0.1462, 0.1307, 0.1478, 0.1309, 0.1532, 0.1375, 0.122, 0.1451, 0.1375, 0.1358, 0.139, 0.1335, 0.1419, 0.143, 0.1283, 0.1318, 0.1282, 0.1211, 0.1291, 0.1219, 0.1104, 0.1223, 0.1325, 0.1006, 0.1176, 0.1108, 0.1192, 0.109, 0.1168, 0.1096, 0.1122, 0.1089, 0.12, 0.1202, 0.1094, 0.0941, 0.1122, 0.0991],
    acc:[0.1043, 0.7826, 0.8618, 0.872, 0.8918, 0.893, 0.8971, 0.9064, 0.908, 0.9065, 0.9076, 0.9091, 0.9153, 0.9188, 0.9233, 0.9195, 0.9237, 0.9249, 0.9268, 0.9284, 0.9278, 0.9289, 0.9315, 0.9316, 0.9284, 0.9356, 0.9382, 0.9376, 0.9353, 0.9357, 0.9374, 0.9427, 0.9414, 0.9417, 0.945, 0.9436, 0.9464, 0.9468, 0.9446, 0.948, 0.9482, 0.9454, 0.9501, 0.9504, 0.9516, 0.9502, 0.9502, 0.9524, 0.9539, 0.9535, 0.9525, 0.9553, 0.9533, 0.9538, 0.9555, 0.9567, 0.9572, 0.9558, 0.9578, 0.9583, 0.9603, 0.9595, 0.9599, 0.961, 0.9566, 0.9607, 0.9602, 0.9591, 0.9609, 0.9619, 0.9616, 0.9629, 0.9622, 0.9631, 0.9638, 0.9643, 0.9641, 0.9636, 0.9644, 0.9636, 0.9646, 0.9641, 0.9631, 0.964, 0.9645, 0.9655, 0.966, 0.966, 0.9672, 0.9635, 0.9683, 0.969, 0.9677, 0.9666, 0.9668],
    S:[
      {i:0,y:7,pred:7,logits:[1.186, -5.575, 3.918, 5.158, -6.813, -0.93, -8.954, 11.206, -0.116, 1.371],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000376521000000000000000000000089999977777777620000000000002434689899998995000000000000000001202222189400000000000000000000000039710000000000000000000000018930000000000000000000000005982000000000000000000000002992000000000000000000000000597000000000000000000000000079200000000000000000000000049600000000000000000000000039820000000000000000000000018960000000000000000000000007981000000000000000000000001993000000000000000000000001894000000000000000000000000599200000000000000000000000299920000000000000000000000049981000000000000000000000004971000000000000000000000000000000000000000000'},
      {i:1,y:2,pred:2,logits:[2.901, 0.877, 11.358, 6.151, -10.598, 2.703, 2.002, -7.932, 2.236, -9.386],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000446995300000000000000000000699999981000000000000000000699985699400000000000000000299710007950000000000000000039710004992000000000000000000110000799200000000000000000000000499700000000000000000000000399820000000000000000000000059950000000000000000000000069960000000000000000000000018981000000000000000000000007995000000000000000000000003997000000000000000000000001799500000000000000000000000599600000000000000000000000099910000000000000000000000009992111100011155550000000000999999996569999999400000000069999999999999964420000000000444469995441000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:2,y:1,pred:1,logits:[-4.96, 7.18, 0.623, 0.288, -0.899, -0.724, -0.832, 1.527, 0.045, -2.434],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000019400000000000000000000000003930000000000000000000000000590000000000000000000000000295000000000000000000000000039200000000000000000000000007800000000000000000000000001980000000000000000000000000397000000000000000000000000059300000000000000000000000028700000000000000000000000004960000000000000000000000000693000000000000000000000000188000000000000000000000000049600000000000000000000000005950000000000000000000000000892000000000000000000000000299200000000000000000000000059700000000000000000000000008940000000000000000000000000760000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:8,y:5,pred:6,logits:[0.326, -4.659, 1.312, -3.967, 1.57, 4.146, 5.955, -7.305, 0.883, 1.471],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001222153200000000000000000035899989990000000000000001599999999999000000000000000299999998666600000000000153028886421000000000000000079300101000000000000000000069500000000000000000000000059810000000000000000000000039810000000000000000000000005960000000000000000000000000899420000000000000000000000099999534311310000000000000005999999999998600000000000000028899999999994000000000000000002379999999600000000000000000004995269960000000000000000000299979995000000000000000000006999996000000000000000000000168985000000000000000000000000351000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:3,y:0,pred:0,logits:[10.85, -6.775, 1.616, -0.334, -4.23, -0.581, 1.201, 0.604, -2.777, 0.464],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000059710000000000000000000000019994000000000000000000000017999400000000000000000000047999964200000000000000000009999999982000000000000000006999998899900000000000000002899995325994000000000000001899985000189940000000000000199971000004999100000000000019971000000179910000000000001990000000017996000000000000599000000004999100000000000089900000012899810000000000008990000005999820000000000000899000006899960000000000000089933899999990000000000000004999999999995000000000000000189999999871000000000000000002599999940000000000000000000003696331000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:4,y:4,pred:4,logits:[-0.084, -5.485, -0.029, -4.761, 7.885, -2.304, 0.591, 0.94, -1.382, 3.787],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002800000002100000000000000000480000000560000000000000000078000000037000000000000000029500000004910000000000000028800000000791000000000000006920000000199100000000000003970000000059700000000000000694000000018920000000000000189000000005970000000000000019600000000696000000000000000771000000199400000000000000069733335679940000000000000001699999889990000000000000000002333300699000000000000000000000000049920000000000000000000000005990000000000000000000000000499000000000000000000000000059900000000000000000000000008840000000000000000000000000620000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:115,y:4,pred:9,logits:[-3.644, -1.291, -0.344, -2.726, 4.85, -2.158, 1.433, -0.866, 0.381, 4.978],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000493000000000000000000000000499200000000000000000000000299300000000000000000000000189400000000000000000000000189400000000000000000000000069500000000000000000000000049600006400000000000000000018710001970000000000000000005940000697000000000000000001960000199400000000000000000496000049910000000000000000019962019950000000000000000000499869991000000000000000000003899997000000000000000000000000299100000000000000000000000029800000000000000000000000006950000000000000000000000002995000000000000000000000000299200000000000000000000000019700000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:5,y:1,pred:1,logits:[-5.597, 9.288, 0.016, 0.702, -0.653, -2.675, -3.145, 3.528, -0.044, -1.535],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003940000000000000000000000001899000000000000000000000000399600000000000000000000000079930000000000000000000000029990000000000000000000000005996000000000000000000000000799200000000000000000000000299800000000000000000000000049950000000000000000000000006981000000000000000000000002998000000000000000000000000399500000000000000000000000069820000000000000000000000019970000000000000000000000003995000000000000000000000000498100000000000000000000000069700000000000000000000000007970000000000000000000000000696000000000000000000000000016400000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:6,y:4,pred:4,logits:[-5.404, -3.773, -3.394, -1.091, 8.638, -0.062, -2.597, 1.188, 3.843, 2.59],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000017510000000013000000000000018960000000018910000000000017950000000005940000000000002991000000002960000000000001593000000002893000000000000697000000000496000000000000069600000000589000000000000006997622225799600000000000000289999999999810000000000000001259855529960000000000000000000000001971000000000000000000000000692000000000000000000000000399200000000000000000000000069600000000000000000000000008920000000000000000000000004980000000000000000000000000796001000000000000000000000079537600000000000000000000007999510000000000000000000000275100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:247,y:4,pred:2,logits:[-1.885, -2.461, 4.807, 1.855, 1.412, 0.499, 4.787, -1.586, -2.08, -5.498],img:'0000000000000000000000000000000000000000000000000000000000000000000000006500000000000000000000000001991000000000000000000000000198000000000000000000000000019500000000000000000000000005910000000000000000000000001880000000000000000000000000394000000000000000000000000188100000000000000000000000039600000000000000000000000007920671000000000000000000004970299200000000000000000002893189810000000000000000003899039981000000000000000017999999999982000000000000015999447999998400000000000005999400899752000000000000001999600399600000000000000000699810049600000000000000000189920005930000000000000000018920000120000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'},
      {i:7,y:9,pred:9,logits:[-7.044, -0.812, 0.777, 2.167, 1.887, -0.731, -5.988, 1.48, -0.855, 7.77],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000005700000000000000000000000038991000000000000000000000018999610000000000000000000005999998400000000000000000001997799981000000000000000000397003899710000000000000000039300069970000000000000000006950008995000000000000000000397136989810000000000000000018999971895000000000000000000289950059810000000000000000002650000696000000000000000000000000039810000000000000000000000000694000000000000000000000000029910000000000000000000000000496000000000000000000000000018920000000000000000000000000196000000000000000000000000007910000000000000000000000000083000000000000000000000000000000000000000000000000000000000000'},
      {i:259,y:6,pred:0,logits:[7.178, -4.108, -2.942, -1.617, -1.255, 2.065, 5.266, -0.714, -0.76, -5.314],img:'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000028920000000000000000000000069981000000000000000000000008981000000000000000000000005981000000000000000000000000892000000000000000000000000396000133100000000000000000049403789988731000000000000008913999999999710000000000003995897322225895000000000000499998100000029930000000000049998200000001895000000000004998500000000029800000000000499200000000001980000000000049910000000000298000000000004991000000000069600000000000299410000000029910000000000006998400000018960000000000000269996555369842000000000000000269999999840000000000000000000169998410000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'}
    ]};

  function softmax(z){ var m=Math.max.apply(null,z), s=0, o=[], i; for(i=0;i<z.length;i++){ o[i]=Math.exp(z[i]-m); s+=o[i]; } for(i=0;i<z.length;i++) o[i]/=s; return o; }
  function argmax(a){ var m=0; for(var i=1;i<a.length;i++) if(a[i]>a[m]) m=i; return m; }
  // 28×28 이미지(문자 0~9 = 밝기) 그리기
  function drawDigit(ctx, x, y, px, img){
    for(var r=0;r<28;r++) for(var c=0;c<28;c++){ var v=+img.charAt(r*28+c);
      ctx.fillStyle = v? 'rgba(255,233,168,'+(0.12+0.88*v/9)+')' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(x+c*px, y+r*px, px, px); }
    ctx.strokeStyle='rgba(255,211,67,0.30)'; ctx.lineWidth=1; ctx.strokeRect(x-1,y-1,28*px+1,28*px+1); }
  var ENV='python 실행 결과 · torch 2.11 · seed 0';

  var scenes = [

  // ══════════ 1. nn.Module — 신경망 클래스 정의 ══════════
  { id:'py14_01',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H;
      var code=[
        {t:'import torch', hl:'torch'},
        {t:'import torch.nn as nn', hl:'torch.nn'},
        {t:'', dim:true},
        {t:'class Net(nn.Module):', hl:'nn.Module'},
        {t:'    def __init__(self):', hl:'__init__'},
        {t:'        super().__init__()', dim:true},
        {t:'        self.fc1 = nn.Linear(784, 128)', hl:'nn.Linear'},
        {t:'        self.fc2 = nn.Linear(128, 10)', hl:'nn.Linear'},
        {t:'    def forward(self, x):', hl:'forward'},
        {t:'        x = x.view(-1, 784)   # 평탄화', hl:'view'},
        {t:'        x = torch.relu(self.fc1(x))', hl:'relu'},
        {t:'        return self.fc2(x)    # 점수(로짓) 10개', dim:true}
      ];
      var codeBot=codePanel(E, W*0.03, H*0.10, W*0.48, code, 'model.py', [9,10,11][Math.floor(E.frame/60)%3]);

      // 우측: 실제 MNIST 시험 이미지 한 장 + 층 구조
      var cx=W*0.73;
      ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('한 장의 손글씨가 신경망을 통과하는 길', cx, H*0.13);
      var px=Math.max(3, Math.min(5, H*0.0085)), imx=W*0.55, imy=H*0.20;
      drawDigit(ctx, imx, imy, px, MN.S[0].img);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
      ctx.fillText('28×28 픽셀', imx+14*px, imy+28*px+16);

      var layers=[ {n:'입력 784', col:PYB, sub:'28×28 펼침(view)'},
                   {n:'은닉 128', col:GLD, sub:'Linear + ReLU'},
                   {n:'출력 10', col:GRN, sub:'점수(로짓) 10개'} ];
      var bx=imx+28*px+22, bw=W*0.97-bx, bh=Math.min(44,H*0.10), gap=Math.min(18,H*0.04), by=imy;
      for(var i=0;i<3;i++){ var y=by+i*(bh+gap), L=layers[i];
        ctx.fillStyle='rgba(255,255,255,0.05)'; ctx.strokeStyle=L.col; ctx.lineWidth=1.6; roundRect(ctx,bx,y,bw,bh,8); ctx.fill(); ctx.stroke();
        ctx.fillStyle=L.col; ctx.font='600 14px sans-serif'; ctx.textAlign='left'; ctx.fillText(L.n, bx+12, y+bh*0.45);
        ctx.fillStyle='#cfe6d8'; ctx.font='11.5px ui-monospace,Menlo,monospace'; ctx.fillText(L.sub, bx+12, y+bh*0.82);
        if(i<2){ ctx.strokeStyle=DIM; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(bx+bw/2, y+bh); ctx.lineTo(bx+bw/2, y+bh+gap); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx+bw/2, y+bh+gap); ctx.lineTo(bx+bw/2-5, y+bh+gap-6); ctx.lineTo(bx+bw/2+5, y+bh+gap-6); ctx.closePath(); ctx.fillStyle=DIM; ctx.fill(); }
      }
      // 파라미터 수 = 층의 가중치·편향 개수(곱셈과 덧셈으로 계산)
      var params = 784*128 + 128 + 128*10 + 10;
      var py=codeBot+24;
      ctx.fillStyle=DIM; ctx.font='12.5px sans-serif'; ctx.textAlign='left';
      ctx.fillText('학습할 숫자 = 784×128 + 128 + 128×10 + 10 = '+params.toLocaleString()+'개', W*0.04, py);
      if(py+20<H*0.97) ctx.fillText('sum(p.numel() for p in Net().parameters()) 의 결과와 같습니다.', W*0.04, py+20);

      E.tapHint(W/2, H*0.97, 'nn.Module을 상속해 층을 정의하고 forward에 흐름을 적습니다', false);
      E.big('nn.Module — 신경망을 클래스로 정의', '__init__ 에 쓸 층을, forward 에 입력이 지나는 순서를 적습니다.'); }
  },

  // ══════════ 2. 데이터 로드 — datasets.MNIST + DataLoader ══════════
  { id:'py14_02',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, fr=E.frame;
      var code=[
        {t:'from torchvision import datasets, transforms', hl:'datasets'},
        {t:'from torch.utils.data import DataLoader', hl:'DataLoader'},
        {t:'', dim:true},
        {t:'tf = transforms.ToTensor()', hl:'ToTensor'},
        {t:'train = datasets.MNIST(".", train=True,', hl:'MNIST'},
        {t:'            download=True, transform=tf)', dim:true},
        {t:'test  = datasets.MNIST(".", train=False,', hl:'MNIST'},
        {t:'            download=True, transform=tf)', dim:true},
        {t:'', dim:true},
        {t:'loader = DataLoader(train, batch_size=64,', hl:'DataLoader'},
        {t:'                    shuffle=True)', hl:'shuffle'},
        {t:'print(len(train), len(test), len(loader))', hl:'len'},
        {t:'# 60000 10000 938', dim:true}
      ];
      var act=[3,4,6,9,11][Math.floor(fr/55)%5];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.48, code, 'data.py', act);

      ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='center';
      ctx.fillText('MNIST — 손으로 쓴 숫자 7만 장 중 시험 이미지 8장', W*0.75, H*0.11);
      var px=Math.max(1.6, Math.min(3, H*0.0055)), gw=28*px, gap=Math.max(8,W*0.012), pitch=gw+gap;
      var ox=W*0.56, oy=H*0.16, hi=Math.floor(fr*0.03)%8;
      for(var i=0;i<8;i++){ var col=i%4, row=(i/4|0), s=MN.S[[0,1,2,4,5,7,8,10][i]];
        var x=ox+col*pitch, y=oy+row*(gw+22);
        drawDigit(ctx, x, y, px, s.img);
        if(i===hi){ ctx.strokeStyle=GRN; ctx.lineWidth=2; ctx.strokeRect(x-3,y-3,gw+5,gw+5); }
        ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
        ctx.fillText('라벨 '+s.y, x+gw/2, y+gw+14); }

      var bx=W*0.56, by=oy+2*(gw+22)+8, bw=W*0.40, bh=Math.min(82, H*0.94-by);
      ctx.fillStyle='rgba(108,182,232,0.10)'; ctx.strokeStyle=PYB; ctx.lineWidth=1.4; roundRect(ctx,bx,by,bw,bh,9); ctx.fill(); ctx.stroke();
      ctx.fillStyle=PYB; ctx.font='600 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('배치(batch) = 한 번에 처리하는 묶음', bx+12, by+20);
      ctx.fillStyle='#dfeef0'; ctx.font='12px sans-serif';
      ctx.fillText('6만 장 ÷ 64장 = 937.5 → 938묶음(마지막은 32장)', bx+12, by+40);
      ctx.fillText('묶음마다 가중치를 한 번 고칩니다.', bx+12, by+58);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
      ctx.fillText('train=True → 학습용 6만 장, train=False → 시험용 1만 장 (서로 안 겹침)', W*0.04, codeBot+24);

      E.tapHint(W/2, H*0.97, 'datasets.MNIST가 받고, DataLoader가 배치로 잘라 줍니다', false);
      E.big('데이터 로드 — MNIST를 배치로 흘려보내기', 'datasets.MNIST 가 손글씨 7만 장을 내려받고, DataLoader 가 64장씩 묶어 꺼내 줍니다.'); }
  },

  // ══════════ 3. 학습 루프 — 실제 5에폭 학습 기록 ══════════
  { id:'py14_03',
    enter:function(E){ var self=this; this.s={k:0};
      E.controls('<div class="ctrl"><label>학습한 배치 수</label><input type="range" id="bt" min="0" max="'+(MN.b.length-1)+'" step="1" value="0"><output id="bto">0</output></div>');
      E.bind('#bt','input',function(e){ self.s.k=+e.target.value; document.getElementById('bto').textContent=MN.b[self.s.k]; E.blip(320+self.s.k*4,0.05); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, k=s.k, n=MN.b.length, bNow=MN.b[k];
      var code=[
        {t:'# 14.1 Net, 14.2 loader·test, 14.4 평가를 묶은 test_acc() 를 이어서 씁니다', dim:true},
        {t:'torch.manual_seed(0)', dim:true},
        {t:'model = Net()', hl:'Net'},
        {t:'loss_fn = nn.CrossEntropyLoss()', hl:'CrossEntropyLoss'},
        {t:'opt = torch.optim.SGD(model.parameters(),', hl:'SGD'},
        {t:'                      lr=0.1)', dim:true},
        {t:'losses, log = [], []   # 50배치마다 기록', dim:true},
        {t:'for epoch in range(5):', hl:'for'},
        {t:'  for x, y in loader:', hl:'for'},
        {t:'    pred = model(x)          # 1) 순전파', hl:'model(x)'},
        {t:'    loss = loss_fn(pred, y)  # 2) 손실', hl:'loss_fn'},
        {t:'    losses.append(loss.item())', dim:true},
        {t:'    loss.backward()          # 3) 역전파', hl:'backward'},
        {t:'    opt.step()               # 4) 한 걸음', hl:'step'},
        {t:'    opt.zero_grad()          # 5) 초기화', hl:'zero_grad'},
        {t:'    if len(losses) % 50 == 0:', hl:'% 50'},
        {t:'      log.append((sum(losses[-50:])/50, test_acc()))', hl:'log.append'}
      ];
      var codeBot=codePanel(E, W*0.03, H*0.07, W*0.48, code, 'train_loop.py', [9,10,12,13,14,16][Math.floor(E.frame/45)%6]);

      var ox=W*0.60, oy=H*0.72, pw=W*0.35, pv=H*0.34;
      var Lmax=2.4, bMax=MN.b[n-1];
      function SX(b){ return ox + b/bMax*pw; }
      function SY(L){ return oy - L/Lmax*pv; }
      ctx.strokeStyle='rgba(255,211,67,0.22)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+pw,oy); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy-pv); ctx.stroke();
      ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.textAlign='center';
      for(var e=0;e<=5;e++){ ctx.fillText(''+e, ox+e*938/bMax*pw, oy+14); if(e>0){ ctx.strokeStyle='rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(ox+e*938/bMax*pw,oy); ctx.lineTo(ox+e*938/bMax*pw,oy-pv); ctx.stroke(); } }
      ctx.textAlign='right'; ctx.fillText('에폭 →', ox+pw, oy+28);
      ctx.textAlign='right'; [0,1,2].forEach(function(v){ ctx.fillText(''+v, ox-4, SY(v)+4); });
      ctx.textAlign='left'; ctx.fillText('손실', ox+4, oy-pv-6);
      ctx.strokeStyle='rgba(255,211,67,0.30)'; ctx.lineWidth=1.6; ctx.beginPath();
      for(var i=0;i<n;i++){ var p=SY(MN.loss[i]); if(i===0)ctx.moveTo(SX(MN.b[i]),p); else ctx.lineTo(SX(MN.b[i]),p); } ctx.stroke();
      ctx.strokeStyle=PYL; ctx.lineWidth=2.6; ctx.beginPath();
      for(i=0;i<=k;i++){ var p2=SY(MN.loss[i]); if(i===0)ctx.moveTo(SX(MN.b[i]),p2); else ctx.lineTo(SX(MN.b[i]),p2); } ctx.stroke();
      ctx.fillStyle=GRN; ctx.beginPath(); ctx.arc(SX(bNow),SY(MN.loss[k]),6,0,7); ctx.fill();
      ctx.strokeStyle='#fff'; ctx.lineWidth=1.2; ctx.stroke();

      var qx=W*0.60, qy=H*0.12, epNow=Math.min(5, bNow/938);
      ctx.fillStyle=GRN; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('배치 '+bNow+' / '+bMax+'  (에폭 '+epNow.toFixed(1)+')', qx, qy);
      ctx.fillStyle='#dfeef0'; ctx.font='13px sans-serif';
      ctx.fillText('손실 '+MN.loss[k].toFixed(4)+(k===0?'  (첫 배치)':'  (최근 50배치 평균)'), qx, qy+20);
      ctx.fillText('시험 정확도 '+(MN.acc[k]*100).toFixed(1)+'%', qx, qy+40);
      ctx.fillStyle=DIM; ctx.font='11.5px sans-serif'; ctx.fillText(ENV, qx, qy+58);

      var py=codeBot+22;
      if(py<H*0.88){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        ctx.fillText('교차엔트로피 = −log(정답 클래스 확률): 확률 0.9 → '+(-Math.log(0.9)).toFixed(3)+', 0.1 → '+(-Math.log(0.1)).toFixed(3), W*0.04, py);
        ctx.fillText('찍기(확률 0.1)의 손실 2.303 이 곡선의 출발점입니다.', W*0.04, py+18); }

      E.tapHint(W/2, H*0.96, '슬라이더로 학습한 배치 수를 늘리면 손실이 내려가고 정확도가 오릅니다', true);
      E.big('학습 루프 — 다섯 줄의 반복', '순전파 → 손실 → 역전파 → 한 걸음 → 초기화를 938배치 × 5에폭 반복한 실제 기록입니다.'); }
  },

  // ══════════ 4. 평가 — no_grad + argmax, 실제 시험 이미지 ══════════
  { id:'py14_04',
    enter:function(E){ var self=this; this.s={idx:0};
      E.controls('<div class="ctrl"><label>시험 이미지</label><input type="range" id="ix" min="0" max="'+(MN.S.length-1)+'" step="1" value="0"><output id="ixo">1</output></div>');
      E.bind('#ix','input',function(e){ self.s.idx=+e.target.value; document.getElementById('ixo').textContent=(+e.target.value+1); E.blip(360,0.05); });
      E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H, s=this.s, S=MN.S[s.idx];
      var p=softmax(S.logits), guess=argmax(S.logits), ok=(guess===S.y);
      var code=[
        {t:'# 14.1~14.3 의 model, 14.2 의 test 를 이어서 씁니다', dim:true},
        {t:'model.eval()', hl:'eval'},
        {t:'ok = 0', dim:true},
        {t:'with torch.no_grad():     # 기울기 끔', hl:'no_grad'},
        {t:'  for x, y in DataLoader(test, batch_size=1000):', hl:'for'},
        {t:'    pred = model(x)', hl:'model'},
        {t:'    guess = pred.argmax(1)   # 최댓값 칸', hl:'argmax'},
        {t:'    ok += (guess == y).sum().item()', hl:'sum'},
        {t:'print(ok / len(test))  # = '+MN.acc.slice(-1)[0], hl:'print'}
      ];
      var codeBot=codePanel(E, W*0.03, H*0.08, W*0.50, code, 'evaluate.py', [1,5,6,7,8][Math.floor(E.frame/55)%5]);

      var rx=W*0.58;
      ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('학습에 쓰지 않은 시험 이미지 (시험셋 '+S.i+'번)', rx, H*0.11);
      var px=Math.max(3, Math.min(6, H*0.0105)), imx=rx, imy=H*0.17;
      drawDigit(ctx, imx, imy, px, S.img);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='center';
      ctx.fillText('정답 = '+S.y, imx+14*px, imy+28*px+16);

      var bx=imx+28*px+60, by=imy, bw=W*0.97-bx-44, bh=Math.min(18,H*0.034), gap=Math.min(7,H*0.014);
      for(var k=0;k<10;k++){ var y=by+k*(bh+gap), isMax=(k===guess);
        ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(bx,y,bw,bh);
        ctx.fillStyle = isMax? (ok?GRN:RED) : 'rgba(108,182,232,0.7)'; ctx.fillRect(bx, y, bw*p[k], bh);
        ctx.fillStyle='#e7ecda'; ctx.font='12px ui-monospace,Menlo,monospace'; ctx.textAlign='right'; ctx.fillText('숫자 '+k, bx-6, y+bh*0.78);
        ctx.fillStyle='#cfe6d8'; ctx.textAlign='left'; ctx.fillText((p[k]*100).toFixed(1)+'%', bx+bw+4, y+bh*0.78); }
      var vy=by+10*(bh+gap)+6;
      ctx.textAlign='left'; ctx.font='600 14px sans-serif'; ctx.fillStyle=ok?GRN:RED;
      ctx.fillText('argmax → 예측 '+guess+'  '+(ok?'정답':'오답 (정답은 '+S.y+')'), rx, Math.min(vy+10, H*0.93));

      var py=codeBot+24;
      ctx.fillStyle=PYL; ctx.font='600 14px sans-serif'; ctx.textAlign='left';
      ctx.fillText('시험셋 전체 정확도 = '+(MN.acc[MN.acc.length-1]*100).toFixed(2)+'%', W*0.04, py);
      ctx.fillStyle=DIM; ctx.font='12px sans-serif';
      ctx.fillText('1만 장 중 '+Math.round(MN.acc[MN.acc.length-1]*MN.nTest)+'장을 맞히고 '+(MN.nTest-Math.round(MN.acc[MN.acc.length-1]*MN.nTest))+'장을 틀림 ('+ENV+')', W*0.04, py+20);

      E.tapHint(W/2, H*0.96, '슬라이더로 시험 이미지를 넘기며 예측과 확률을 확인하세요(오답 4장 포함)', true);
      E.big('평가 — 본 적 없는 숫자로 정직하게 채점', 'model.eval() 과 no_grad() 로 평가 모드를 켜고, 가장 높은 점수의 칸(argmax)을 답으로 고릅니다.'); }
  },

  // ══════════ 5. 전체 코드 ══════════
  { id:'py14_05',
    enter:function(E){ this.s={}; E.setOn([]); },
    draw:function(E){ var ctx=E.ctx, W=E.W, H=E.H;
      var code=[
        {t:'import torch, torch.nn as nn', hl:'torch'},
        {t:'from torchvision import datasets, transforms', dim:true},
        {t:'from torch.utils.data import DataLoader', dim:true},
        {t:'torch.manual_seed(0)', dim:true},
        {t:'tf = transforms.ToTensor()', dim:true},
        {t:'tr = datasets.MNIST(".", True, download=True, transform=tf)', hl:'MNIST'},
        {t:'te = datasets.MNIST(".", False, download=True, transform=tf)', hl:'MNIST'},
        {t:'ld = DataLoader(tr, batch_size=64, shuffle=True)', hl:'DataLoader'},
        {t:'model = nn.Sequential(nn.Flatten(), nn.Linear(784,128),', hl:'Sequential'},
        {t:'                      nn.ReLU(), nn.Linear(128,10))', hl:'Linear'},
        {t:'opt = torch.optim.SGD(model.parameters(), lr=0.1)', hl:'SGD'},
        {t:'loss_fn = nn.CrossEntropyLoss()', hl:'CrossEntropyLoss'},
        {t:'for epoch in range(5):', hl:'for'},
        {t:'  for x, y in ld:', dim:true},
        {t:'    loss = loss_fn(model(x), y)', hl:'loss_fn'},
        {t:'    loss.backward(); opt.step(); opt.zero_grad()', hl:'backward'},
        {t:'model.eval(); ok = 0', hl:'eval'},
        {t:'with torch.no_grad():', hl:'no_grad'},
        {t:'  for x, y in DataLoader(te, batch_size=1000):', dim:true},
        {t:'    ok += (model(x).argmax(1) == y).sum().item()', hl:'argmax'},
        {t:'print(ok / len(te))', hl:'print'}
      ];
      var act=[5,7,10,14,15,19,20][Math.floor(E.frame/50)%7];
      var codeBot=codePanel(E, W*0.03, H*0.04, W*0.56, code, 'mnist.py', act);

      var rx=W*0.64, rw=W*0.32, y0=H*0.13;
      function card(y,h,col,t,big,sub){ ctx.fillStyle='rgba(255,255,255,0.05)'; ctx.strokeStyle=col; ctx.lineWidth=1.5; roundRect(ctx,rx,y,rw,h,9); ctx.fill(); ctx.stroke();
        ctx.fillStyle=col; ctx.font='600 12px sans-serif'; ctx.textAlign='left'; ctx.fillText(t, rx+12, y+h*0.30);
        ctx.fillStyle='#fff7df'; ctx.font='700 '+Math.round(Math.min(24,h*0.36))+'px sans-serif'; ctx.fillText(big, rx+12, y+h*0.68);
        if(sub){ ctx.fillStyle=DIM; ctx.font='11px sans-serif'; ctx.fillText(sub, rx+12, y+h*0.92); } }
      var ch=Math.min(70, H*0.15);
      card(y0, ch, PYB, '학습할 숫자', MN.params.toLocaleString()+'개', '784·128+128+128·10+10');
      card(y0+ch+12, ch, GLD, '학습한 배치', '938 × 5 = 4,690', '배치 64장 · 5에폭 · lr 0.1');
      card(y0+2*(ch+12), ch, GRN, '시험셋 정확도', (MN.acc[MN.acc.length-1]*100).toFixed(2)+'%', ENV);

      var py=Math.max(codeBot+22, y0+3*(ch+12)+4);
      if(py<H*0.94){ ctx.fillStyle=DIM; ctx.font='12px sans-serif'; ctx.textAlign='left';
        ctx.fillText('사람이 규칙을 한 줄도 안 적었는데 6만 장을 보고 규칙을 스스로 만들었습니다.', rx-W*0.02, Math.min(py, H*0.96)); }

      E.tapHint(W/2, H*0.975, '코드 전체(21줄) — 줄 커서가 실행 순서를 따라갑니다', false);
      E.big('완성 — 손글씨를 알아보는 신경망', '데이터 → 모델 → 손실·옵티마이저 → 학습 루프 → 평가가 한 파일입니다.'); }
  }

  ];
  if(window.Engine) window.Engine.addScenes(scenes);
})();
