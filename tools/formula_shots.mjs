#!/usr/bin/env node
// 사용법: node tools/formula_shots.mjs <경로 또는 글롭...> [--dark] [--out 폴더] [--base http://localhost:8077] [--port 9355] [--per 24]
// 페이지의 모든 <math> 를 잘라 찍어 접촉 시트(PNG, 한 장 per 개, 라벨 "파일:순번")로 묶는다.
// 로컬 서버(저장소 루트 기준, 예: python3 -m http.server 8077)는 사용자가 미리 띄운다.
// 결과: <out>/<파일이름>[-dark]_sheetN.png  (기본 out = /tmp/formula_shots — 임시 폴더). 외부 패키지 없음.
import {spawn} from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { reapStale, guardSignals } from './chrome_reaper.mjs';

const args = process.argv.slice(2);
const opt = {dark:false, out:path.join(os.tmpdir(),'formula_shots'), base:'http://localhost:8077', port:9355, per:24};
const targets = [];
for (let i=0;i<args.length;i++){
  const a=args[i];
  if(a==='--dark') opt.dark=true;
  else if(a==='--out') opt.out=args[++i];
  else if(a==='--base') opt.base=args[++i];
  else if(a==='--port') opt.port=+args[++i];
  else if(a==='--per') opt.per=+args[++i];
  else targets.push(a);
}
if(!targets.length){ console.error('사용: node tools/formula_shots.mjs <경로|글롭> [--dark] [--out 폴더]'); process.exit(2); }
const files = [...new Set(targets.flatMap(t => /[*?[]/.test(t) ? fs.globSync(t) : [t]))].filter(f=>f.endsWith('.html')).sort();
// 서버가 없으면 페이지가 비어 「수식 0개」로 조용히 통과하던 사고(2026-12-09) — 먼저 확인하고 멈춘다.
try { const r = await fetch(opt.base + '/home.html'); if(!r.ok) throw new Error('HTTP ' + r.status); }
catch(e){ console.error(`❌ ${opt.base} 에 서버가 없습니다(${e.message}). 저장소 루트에서 python3 -m http.server <포트> 를 띄우고 --base 로 주세요.`); process.exit(2); }
if(!files.length){ console.error('대상 파일 없음'); process.exit(2); }
fs.mkdirSync(opt.out,{recursive:true});

const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const udd=fs.mkdtempSync(path.join(os.tmpdir(),'fshots-'));
reapStale();
const chrome=spawn(CHROME,['--headless=new',`--remote-debugging-port=${opt.port}`,`--user-data-dir=${udd}`,'--hide-scrollbars','--window-size=1100,900','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function done(code){ try{chrome.kill();}catch{} process.exit(code); }
process.on('SIGINT',()=>done(130)); process.on('exit',()=>{try{chrome.kill();}catch{}}); guardSignals(()=>{try{chrome.kill();}catch{}});

// /json/version 이 응답할 때까지 최대 15초 폴링
let ok=false;
for(let t=0;t<30&&!ok;t++){ try{ ok=(await fetch(`http://127.0.0.1:${opt.port}/json/version`)).ok; }catch{} if(!ok) await sleep(500); }
if(!ok){ console.error('크롬이 15초 안에 응답하지 않았습니다'); done(1); }
const tab=(await (await fetch(`http://127.0.0.1:${opt.port}/json`)).json()).find(x=>x.type==='page');
const ws=new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const pend={};
ws.onmessage=e=>{const m=JSON.parse(e.data); if(pend[m.id]){ pend[m.id](m); delete pend[m.id]; }};
const call=(method,params={})=>new Promise(r=>{pend[++id]=r; ws.send(JSON.stringify({id,method,params}));}).then(m=>{ if(m.error) throw new Error(method+': '+m.error.message); return m.result; });
const ev=async expr=>(await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true})).result.value;
await call('Page.enable');
await call('Emulation.setDeviceMetricsOverride',{width:1100,height:900,deviceScaleFactor:1,mobile:false});

async function load(url){
  await call('Page.navigate',{url});
  for(let i=0;i<40;i++){ await sleep(250); if(await ev('document.readyState')==='complete') break; }
  await sleep(1200);   // 인라인 스크립트가 숫자 자리를 채울 시간
}

// 접촉 시트: about:blank 에서 캔버스에 그려 PNG 로 받는다
async function sheet(items,title){
  await call('Page.navigate',{url:'about:blank'}); await sleep(200);
  const COLS=3, CW=500, CH=130, LAB=18, PAD=8, rows=Math.ceil(items.length/COLS);
  const expr=`(async()=>{
    const items=${JSON.stringify(items)}; const COLS=${COLS},CW=${CW},CH=${CH},LAB=${LAB},PAD=${PAD};
    const rows=Math.ceil(items.length/COLS);
    const c=document.createElement('canvas'); c.width=COLS*(CW+PAD)+PAD; c.height=rows*(CH+LAB+PAD)+PAD+22;
    const g=c.getContext('2d'); g.fillStyle='#808080'; g.fillRect(0,0,c.width,c.height);
    g.fillStyle='#fff'; g.font='bold 13px sans-serif'; g.fillText(${JSON.stringify(title)},PAD,16);
    for(let i=0;i<items.length;i++){
      const it=items[i]; const x=PAD+(i%COLS)*(CW+PAD), y=22+PAD+Math.floor(i/COLS)*(CH+LAB+PAD);
      g.fillStyle='#fff'; g.font='12px monospace'; g.fillText(it.label,x,y+12);
      const im=new Image(); await new Promise(r=>{im.onload=r; im.onerror=r; im.src='data:image/png;base64,'+it.data;});
      g.fillStyle='#808080';
      if(im.width){ const s=Math.min(1,CW/im.width,CH/im.height); g.drawImage(im,x,y+LAB,im.width*s,im.height*s); }
    }
    return c.toDataURL('image/png').split(',')[1];
  })()`;
  return ev(expr);
}

let total=0;
for(const f of files){
  const rel=f.replace(/^\.\//,'');
  const url=`${opt.base}/${rel}${rel.includes('?')?'&':'?'}cb=${Date.now()}`;   // 서비스워커 캐시 회피
  await call('Page.navigate',{url:'about:blank'});
  await load(url);
  if(opt.dark){ await ev(`localStorage.setItem('adp_theme','dark');localStorage.setItem('agentlab_theme','dark');1`); await load(url); }
  // 고정 상단바·떠 있는 단추가 수식을 가리지 않게(캡처 전용)
  await ev(`(function(){var st=document.createElement('style');st.textContent='header,.topbar,.al-top,#topbar,.cw-wrap,.cw-fab,#xrefBar{visibility:hidden!important}';document.head.appendChild(st);return 1})()`);
  const rects=JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('math')].map((e,i)=>{const b=e.getBoundingClientRect();return {i,x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height}}))`));
  const items=[];
  for(const r0 of rects){
    if(r0.w<2||r0.h<2){ continue; }   // 접힌 팝업 등 보이지 않는 수식은 건너뜀
    // 찍기 직전에 그 수식을 화면 안으로 굴리고 다시 잰다(늦게 붙는 상단바·지연 내용으로 위치가 밀려 잘린 시트가 나오던 것, 2026-12-09)
    await ev(`document.querySelectorAll('math')[${r0.i}].scrollIntoView({block:'center'});1`); await new Promise(z=>setTimeout(z, items.length ? 150 : 900));
    const r=JSON.parse(await ev(`(function(){const e=document.querySelectorAll('math')[${r0.i}];const b=e.getBoundingClientRect();return JSON.stringify({i:${r0.i},x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height})})()`));
    const pad=4;
    const clip={x:Math.max(0,r.x-pad),y:Math.max(0,r.y-pad),width:Math.min(r.w+2*pad,1100),height:Math.min(r.h+2*pad,500),scale:1};
    const s=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});
    items.push({label:`${path.basename(rel,'.html').slice(0,28)}:${r.i}`,data:s.data});
  }
  const hidden=rects.length-items.length;
  const base=path.basename(rel,'.html')+(opt.dark?'-dark':'');
  const n=Math.ceil(items.length/opt.per)||0;
  for(let k=0;k<n;k++){
    const part=items.slice(k*opt.per,(k+1)*opt.per);
    const png=await sheet(part,`${rel} ${opt.dark?'(다크)':'(라이트)'} — 수식 ${k*opt.per}~${k*opt.per+part.length-1} / math ${rects.length}개`);
    const out=path.join(opt.out,`${base}_sheet${k+1}.png`);
    fs.writeFileSync(out,Buffer.from(png,'base64')); console.log(out);
  }
  console.log(`${rel}: math ${rects.length}개 (숨김 ${hidden}) → 시트 ${n}장`); total+=items.length;
}
console.log(`합계 ${total}개 수식`);
done(0);
