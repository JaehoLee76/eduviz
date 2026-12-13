/* EduViz — 장면형 트랙 무료 렌더 스캔 (LLM 0토큰)
 *
 * 쓰는 법:  node tools/scene_scan.mjs bda.html                  (그 페이지의 모든 장면)
 *          node tools/scene_scan.mjs bda.html bda7_,bda12_      (장면 id 접두가 맞는 것만)
 * 하는 일:  장면마다 이동 → 프레임 대기 → D 키 6회 → 슬라이더 최소·최대·원래값 → 캔버스 클릭 1회,
 *          그 사이 난 스크립트 오류(Runtime.exceptionThrown·console.error)를 장면 id 와 함께 모은다.
 * 결과:     오류 난 장면이 있으면 종료코드 1.
 * 참고:     ui_check.mjs 와 포트가 달라(서버 8098·디버깅 9334) 동시에 돌려도 충돌하지 않는다.
 */
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import { reapStale, guardSignals } from './chrome_reaper.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 8098, DBG = 9334, PROFILE = '/tmp/scenescan-profile';
const page = process.argv[2];
const prefixes = (process.argv[3] || '').split(',').map(s => s.trim()).filter(Boolean);
if(!page){ console.log('사용법: node tools/scene_scan.mjs <페이지.html> [장면id접두,접두]'); process.exit(2); }

const sleep = ms => new Promise(r => setTimeout(r, ms));
const t0 = Date.now();
rmSync(PROFILE, { recursive: true, force: true });   // 리터럴 상수 경로(변수 아님) — 옛 캐시·서비스워커 제거
const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
reapStale();
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${DBG}`, '--disable-gpu', '--no-first-run',
  '--no-default-browser-check', `--user-data-dir=${PROFILE}`,
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  'about:blank',
], { stdio: 'ignore' });
const bye = () => { try{ server.kill(); }catch{} try{ chrome.kill(); }catch{} };
process.on('exit', bye); process.on('SIGINT', () => { bye(); process.exit(130); }); guardSignals(bye);

for(let i = 0; ; i++){
  try{ const r = await fetch(`http://localhost:${DBG}/json/version`); if(r.ok) break; }catch{}
  if(i > 60){ console.log('크롬 디버깅 포트가 열리지 않았습니다.'); process.exit(2); }
  await sleep(250);
}

const t = await (await fetch(`http://localhost:${DBG}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let mid = 0, errors = [];
const waits = new Map();
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if(m.id && waits.has(m.id)){ waits.get(m.id)(m.result); waits.delete(m.id); }
  else if(m.method === 'Runtime.exceptionThrown'){
    const d = m.params.exceptionDetails || {};
    errors.push(((d.exception && d.exception.description) || d.text || 'error').split('\n')[0]);
  } else if(m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error'){
    const txt = (m.params.args || []).map(a => a.value ?? a.description ?? '').join(' ').split('\n')[0];
    if(!/GSI_LOGGER|FedCM|Failed to load resource/.test(txt)) errors.push('console.error: ' + txt);   // 구글 로그인·네트워크 잡음은 장면 오류가 아님
  }
});
const send = (method, params = {}) => new Promise(res => { const id = ++mid; waits.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }))?.result?.value;

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
/* 페이지를 (다시) 열고 엔진이 JSON 머지 후 장면을 올릴 때까지 기다린다. 장면 수를 돌려준다. */
async function openPage(){
  await send('Page.navigate', { url: `http://localhost:${PORT}/${page}?scan=${Date.now()}` });
  for(let i = 0; i < 80; i++){
    await sleep(250);
    let c = 0; try{ c = (await ev(`window.Engine && Engine.sceneCount ? Engine.sceneCount() : 0`)) || 0; }catch{}
    if(c > 0){   // JSON 이 나눠 들어오는 동안 장면 수가 늘어나므로, 1.5초 동안 변하지 않을 때까지 기다린다
      let last = c, still = 0;
      for(let j = 0; j < 120 && still < 6; j++){ await sleep(250); let d = 0; try{ d = (await ev(`Engine.sceneCount()`)) || 0; }catch{} if(d === last) still++; else { still = 0; last = d; } }
      return last;
    }
  }
  return 0;
}
let n = await openPage();
if(!n){ console.log('❌ 엔진/장면을 찾지 못했습니다: ' + page); process.exit(2); }
await ev(`Engine._forceSize && Engine._forceSize(1280,560)`);
const loadErrors = errors.splice(0);
/* 자가 시험용: SCAN_INJECT=<장면id> 면 그 장면의 draw 를 일부러 throw 하게 바꿔 검사기가 잡는지 본다. */
if(process.env.SCAN_INJECT) await ev(`(()=>{ const i=Engine.indexOfId(${JSON.stringify(process.env.SCAN_INJECT)}); Engine.goTo(i); const sc=Engine.curScene(); sc.draw=function(){ undefinedFn_scan_test(); }; return i; })()`);

const bad = [], moved = [];
let scanned = 0;
for(let i = 0; i < n; i++){
  errors = [];
  const id = await ev(`(Engine.goTo(${i}), Engine.curId())`);
  const hit = !prefixes.length || prefixes.some(p => String(id).startsWith(p));
  if(!hit) continue;   // 이동 중 난 오류는 이 장면 소관이 아니므로 버린다
  scanned++;
  await ev(`(Engine._forceSize(1280,560), Engine._paint(true), 0)`);
  await sleep(120);
  await ev(`(async()=>{
    const w=ms=>new Promise(r=>setTimeout(r,ms));
    const key=(code)=>{ for(const type of ['keydown','keyup']) window.dispatchEvent(new KeyboardEvent(type,{code,key:code==='KeyD'?'d':'e',bubbles:true})); };
    for(let k=0;k<6;k++){ key('KeyD'); try{Engine._paint(true);}catch(e){ throw e; } await w(80); }
    for(const el of document.querySelectorAll('#controls input[type=range]')){
      const v0=el.value;
      for(const v of [el.min||0, el.max||100, v0]){ el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); try{Engine._paint(true);}catch(e){} await w(40); }
    }
    const cv=document.querySelector('#stage'); if(cv){ const r=cv.getBoundingClientRect(); const o={bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1};
      cv.dispatchEvent(new PointerEvent('pointerdown',o)); cv.dispatchEvent(new PointerEvent('pointerup',o)); }
    try{Engine._paint(true);}catch(e){}
    await w(120); return 1; })().catch(e=>{ setTimeout(()=>{throw e;},0); return 0; })`);
  await sleep(60);
  /* 캔버스 클릭으로 다른 페이지(실험실 등)로 넘어가는 장면: 원래 페이지로 돌아와 다음 장면을 이어서 검사한다. */
  let here = ''; try{ here = await ev(`location.pathname`); }catch{}
  if(!String(here).endsWith('/' + page)){
    moved.push(id);
    errors = errors.filter(m => !/navigat|context|destroyed/i.test(String(m)));
    await openPage(); await ev(`Engine._forceSize && Engine._forceSize(1280,560)`);
  }
  if(errors.length) bad.push({ i, id, msgs: [...new Set(errors)] });
}

const sec = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`${page}  전체 ${n}장면 중 검사 ${scanned}장면${prefixes.length ? ' (접두 ' + prefixes.join(',') + ')' : ''}  ·  ${sec}초`);
if(loadErrors.length) console.log(`로드 중 오류 ${loadErrors.length}건: ${loadErrors[0]}`);
if(!scanned){ console.log('❌ 접두에 맞는 장면이 없습니다(장면이 덜 올라왔거나 접두가 틀림) — 통과로 치지 않습니다.'); process.exit(1); }
if(moved.length) console.log(`↪ 클릭하면 다른 페이지로 가는 장면 ${moved.length}개(돌아와서 계속): ${moved.join(', ')}`);
if(bad.length || loadErrors.length){
  console.log(`❌ 오류 난 장면 ${bad.length}개`);
  for(const b of bad) console.log(`   #${b.i} ${b.id} — ${b.msgs[0]}${b.msgs.length > 1 ? ` (외 ${b.msgs.length - 1}종)` : ''}`);
  process.exit(1);
}
console.log('✅ 오류 0');
process.exit(0);
