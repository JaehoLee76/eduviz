#!/usr/bin/env node
/* EduViz — 문서형 학습 페이지의 캔버스 애니메이션·인터랙션 점검 (헤드리스 크롬, 진짜 기기 폭)
 *
 * 사용법:
 *   node tools/anim_check.mjs                          전 트랙 전수(PC 1440x900 + 모바일 390x844, 라이트)
 *   node tools/anim_check.mjs physlab                  트랙 이름(adp bda calclab mathlab physlab ailab pylab cpplab algolab agentlab) = 그 labs 전부
 *   node tools/anim_check.mjs physlab/labs/0010-*.html 파일·글롭도 된다(이동 안내 페이지는 자동 제외)
 * 옵션:
 *   --dark            다크 테마(localStorage adp_theme·agentlab_theme=dark)로 연다
 *   --pc-only | --mobile-only
 *   --port 9377       크롬 디버깅 포트(기본 9377. ui_check 의 9333 과 달라 동시에 돌려도 된다. 병렬이면 프로세스마다 다르게)
 *   --base URL        이미 떠 있는 서버(기본 http://localhost:8077). 안 떠 있으면 이 도구가 그 포트로 직접 띄우고 끝나면 끈다
 *   --out 폴더        기본 /tmp/anim_check (저장소 밖). 접촉 시트 = <out>/sheets/, JSON = <out>/json/
 *   --keep            상자별 캔버스 PNG 도 <out>/png/ 에 따로 저장
 *   --tag 이름        JSON 파일 이름에 붙임(병렬 실행 구분용)
 *
 * 하는 일(상자 = .lab, 없으면 캔버스의 부모):
 *   1) 콘솔 오류·예외 수집(단계별로 귀속)  2) 캔버스마다 스크롤→700ms→스크린샷, 빈 캔버스·크기 이상 판정
 *   3) 재생/멈춤 단추가 있으면 움직임·멈춤·한 칸·처음으로 검사
 *   4) 막대(range)를 최소·최대·원래 값으로, 단추를 하나씩 눌러 읽기 칸의 NaN·undefined·Infinity·null·[object, 빈 계산 자리
 *   5) 스크린샷을 페이지별 접촉 시트(라벨 파일:상자번호:상태)로 묶음  6) ✅/❌ 와 결함 줄 출력 + JSON
 * 종료 코드: 결함이 있으면 1.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { reapStale, guardSignals } from './chrome_reaper.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TRACKS = ['adp', 'agentlab', 'ailab', 'bda', 'calclab', 'mathlab', 'physlab', 'pylab', 'cpplab', 'algolab'];
const opt = { dark: false, pc: true, mobile: true, port: 9377, base: 'http://localhost:8077', out: '/tmp/anim_check', keep: false, tag: '' };
const targets = [];
{ const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    if (x === '--dark') opt.dark = true;
    else if (x === '--pc-only') opt.mobile = false;
    else if (x === '--mobile-only') opt.pc = false;
    else if (x === '--keep') opt.keep = true;
    else if (x === '--port') opt.port = +a[++i];
    else if (x === '--base') opt.base = a[++i];
    else if (x === '--out') opt.out = a[++i];
    else if (x === '--tag') opt.tag = a[++i];
    else targets.push(x);
  } }
const isStub = p => fs.readFileSync(path.join(ROOT, p), 'utf8').includes('http-equiv="refresh"');
const listTrack = t => fs.existsSync(path.join(ROOT, t, 'labs')) ? fs.readdirSync(path.join(ROOT, t, 'labs')).filter(f => f.endsWith('.html')).sort().map(f => `${t}/labs/${f}`) : [];
process.chdir(ROOT);
let pages = (targets.length ? targets : TRACKS).flatMap(t => TRACKS.includes(t) ? listTrack(t) : (/[*?[]/.test(t) ? fs.globSync(t) : [t]));
pages = [...new Set(pages)].filter(p => p.endsWith('.html') && fs.existsSync(path.join(ROOT, p)));
const stubs = pages.filter(isStub); pages = pages.filter(p => !stubs.includes(p));
if (!pages.length) { console.error('대상 파일 없음'); process.exit(2); }
const conds = [
  ...(opt.pc ? [{ name: 'PC', width: 1440, height: 900, mobile: false }] : []),
  ...(opt.mobile ? [{ name: '모바일', width: 390, height: 844, mobile: true }] : []),
];
for (const d of ['sheets', 'json', 'png']) fs.mkdirSync(path.join(opt.out, d), { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* 서버: 떠 있지 않으면 직접 띄운다 */
let server = null;
async function up(url) { try { return (await fetch(url)).ok; } catch { return false; } }
if (!(await up(opt.base + '/home.html'))) {
  const sp = new URL(opt.base).port || '8077';
  server = spawn('python3', ['-m', 'http.server', sp], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 40 && !(await up(opt.base + '/home.html')); i++) await sleep(250);
}
const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'animchk-'));
reapStale();
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${opt.port}`, `--user-data-dir=${udd}`, '--no-first-run',
  '--no-default-browser-check', '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows', '--window-size=1500,1000', 'about:blank'], { stdio: 'ignore' });
function bye(code) { try { chrome.kill(); } catch {} try { server && server.kill(); } catch {} if (code !== undefined) process.exit(code); }
process.on('SIGINT', () => bye(130)); process.on('exit', () => bye()); guardSignals(() => bye());
for (let i = 0, ok = false; i < 60 && !ok; i++) { try { ok = (await fetch(`http://127.0.0.1:${opt.port}/json/version`)).ok; } catch {} if (!ok) await sleep(250); }

class Tab {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.waits = new Map(); this.errs = [];
    ws.addEventListener('message', e => {
      const m = JSON.parse(e.data);
      if (m.id && this.waits.has(m.id)) { this.waits.get(m.id)(m); this.waits.delete(m.id); return; }
      const noise = /GSI_LOGGER|identity provider|accounts\.google|gsi\/|googleapis|gstatic/i;   // 로그인 부품(구글) 잡음은 제외
      if (m.method === 'Runtime.exceptionThrown') {
        const d = m.params.exceptionDetails || {};
        this.errs.push('예외: ' + (((d.exception && d.exception.description) || d.text || 'error').split('\n')[0]) + (d.lineNumber != null ? ` (줄 ${d.lineNumber + 1})` : ''));
      } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error' && !noise.test(JSON.stringify(m.params.args))) {
        this.errs.push('console.error: ' + m.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 200));
      } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url || m.params.entry.text) && !noise.test((m.params.entry.url || '') + m.params.entry.text)) {
        this.errs.push('로그: ' + m.params.entry.text.slice(0, 160) + (m.params.entry.url ? ' ' + m.params.entry.url.slice(-60) : ''));
      }
    });
  }
  call(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => { this.waits.set(id, m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result)); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  async ev(expr) {
    const r = await this.call('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0]);
    return r.result.value;
  }
  static async open() {
    const t = await (await fetch(`http://127.0.0.1:${opt.port}/json/new?about:blank`, { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise(r => ws.addEventListener('open', r, { once: true }));
    return { tab: new Tab(ws), id: t.id };
  }
}
const closeTab = async (id) => { try { await fetch(`http://127.0.0.1:${opt.port}/json/close/${id}`); } catch {} };

/* ── 페이지 안에서 도는 도우미 ── */
const HELPER = `(()=>{
  if(window.__ac) return 1;
  const A = window.__ac = {};
  A.boxes = () => { if(A._b) return A._b;
    let L=[...document.querySelectorAll('.lab')];
    if(!L.length){ const s=new Set(); document.querySelectorAll('canvas').forEach(c=>s.add(c.parentElement)); L=[...s]; }
    return A._b=L; };
  A.n = () => A.boxes().length;
  A.canv = i => [...A.boxes()[i].querySelectorAll('canvas')];
  A.focus = i => { const b=A.boxes()[i]; b.scrollIntoView({block:'center',inline:'nearest'});
    const t=b.querySelector('.labtitle'); return (t?t.textContent:'').trim().slice(0,40); };
  A.info = i => A.canv(i).map((c,k)=>{
    const r=c.getBoundingClientRect(), cs=getComputedStyle(c), p=c.parentElement, pr=p.getBoundingClientRect();
    const o={k, id:c.id||'', x:r.left+scrollX, y:r.top+scrollY, w:r.width, h:r.height, cw:c.width, ch:c.height,
      pw:p.clientWidth, vh:innerHeight, hidden:cs.display==='none'||cs.visibility==='hidden', over:Math.max(0,r.right-pr.right), overL:Math.max(0,pr.left-r.left)};
    let ctx=null; try{ ctx=c.getContext('2d'); }catch(e){}
    if(!ctx || !c.width || !c.height){ o.gl=!!c.width; o.nonbg=-1; return o; }
    try{ const d=ctx.getImageData(0,0,c.width,c.height).data, n=c.width*c.height, st=Math.max(1,Math.floor(n/60000));
      const mp=new Map(); for(let q=0;q<n;q+=st){ const j=q*4, key=(d[j]>>3)<<15|(d[j+1]>>3)<<10|(d[j+2]>>3)<<5|(d[j+3]>>3); mp.set(key,(mp.get(key)||0)+1); }
      let mk=0,mc=-1; for(const [k2,v] of mp) if(v>mc){mc=v;mk=k2;}
      let diff=0,tot=0; for(let q=0;q<n;q+=Math.max(1,st>>1||1)){ const j=q*4, key=(d[j]>>3)<<15|(d[j+1]>>3)<<10|(d[j+2]>>3)<<5|(d[j+3]>>3); tot++; if(key!==mk) diff++; }
      o.nonbg=diff/tot; o.alpha0=(mk&31)===0; }catch(e){ o.nonbg=-1; o.tainted=true; }
    return o; });
  A.sig = i => A.canv(i).map(c=>{ try{ const ctx=c.getContext('2d'); if(!ctx||!c.width) return 'x';
      const d=ctx.getImageData(0,0,c.width,c.height).data; let h=0; const step=4*Math.max(1,Math.floor(d.length/4/90000));
      for(let q=0;q<d.length;q+=step){ h=(Math.imul(h,31)+d[q]+(d[q+1]<<8)+(d[q+2]<<16))|0; } return h; }catch(e){ return 'x'; } }).join('|');
  A.scan = i => { const b=A.boxes()[i]; const t=b.innerText||''; const bad=[]; const re=/NaN|undefined|Infinity|\\bnull\\b(?! hypothesis)|\\[object/g; let m;
    while((m=re.exec(t))&&bad.length<4) bad.push(m[0]+' ← …'+t.slice(Math.max(0,m.index-24),m.index+m[0].length+10).replace(/\\s+/g,' ')+'…');
    const bl=[]; b.querySelectorAll('span[id],output,mn[id],mi[id],b[id],strong[id],em[id],td[id],div.read[id],.read').forEach(e=>{
      if(!e.getClientRects().length) return; if(e.closest('.qna,.qna-card')) return;
      if(!e.id && !e.classList.contains('read')) return;   // id 도 .read 도 없는 output 은 자리표시자가 아니라 장식·접근성용이라 제외
      if(!e.textContent.trim() && !e.querySelector('canvas,svg,img,input')) bl.push((e.tagName.toLowerCase())+(e.id?'#'+e.id:'.'+(e.className||'?'))); });
    return {bad,bl}; };
  A.sliders = i => [...A.boxes()[i].querySelectorAll('input[type=range]')].map((e,k)=>({k,id:e.id,min:e.min!==''?e.min:'0',max:e.max!==''?e.max:'100',val:e.value}));
  A.setSlider = (i,k,v) => { const e=A.boxes()[i].querySelectorAll('input[type=range]')[k]; e.value=v;
    e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); return e.value; };
  A.buttons = i => [...A.boxes()[i].querySelectorAll('button,input[type=button]')].map((e,k)=>({k,id:e.id,t:(e.textContent||e.value||'').trim().replace(/\\s+/g,' ').slice(0,40)}));
  A.btnText = (i,k) => { const e=A.boxes()[i].querySelectorAll('button,input[type=button]')[k]; return e?(e.textContent||e.value||'').trim().replace(/\\s+/g,' ')+'|'+e.getAttribute('aria-pressed'):''; };
  A.click = (i,k) => { const e=A.boxes()[i].querySelectorAll('button,input[type=button]')[k]; if(e) e.click(); return !!e; };
  window.alert=window.confirm=()=>true; window.prompt=()=>''; window.open=()=>null;
  return 1; })()`;

const PLAY = /^[\s⏸▶⏵⏯]*(?:재생|멈춤|정지|일시\s*정지|계속|다시 재생)|[⏸⏯▶⏵]/, STEP = /한 칸|⏭(?!\s*건너)|▸/, RESET = /처음으로|↺|↻|다시 보기/, SKIP = /내려받기|다운로드|download|복사|인쇄|로그인|질문/i;
const classify = t => RESET.test(t) ? 'reset' : STEP.test(t) ? 'step' : (PLAY.test(t) && !/처음 값/.test(t)) ? 'play' : SKIP.test(t) ? 'skip' : 'gen';

async function checkPage(page, cond) {
  const R = { page, cond: cond.name + (opt.dark ? '-다크' : ''), defects: [], items: [], boxes: 0, canvases: 0, theme: '' };
  const { tab, id } = await Tab.open();
  const add = (kind, box, detail, state = '') => { const key = [kind, box, detail, state].join('|'); if (!R.defects.some(d => d.key === key)) R.defects.push({ key, kind, box, detail, state }); };
  const errsSince = (mark, box, state) => { for (const e of tab.errs.slice(mark)) add('콘솔오류', box, e, state); };
  try {
    for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable']) await tab.call(m);
    await tab.call('Network.setCacheDisabled', { cacheDisabled: true });
    await tab.call('Network.setBypassServiceWorker', { bypass: true });
    await tab.call('Emulation.setDeviceMetricsOverride', { width: cond.width, height: cond.height, deviceScaleFactor: 1, mobile: cond.mobile });
    await tab.call('Emulation.setFocusEmulationEnabled', { enabled: true });
    await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: `try{ ${opt.dark ? "localStorage.setItem('adp_theme','dark');localStorage.setItem('adp_theme_ts',String(Date.now()));localStorage.setItem('agentlab_theme','dark');" : "localStorage.setItem('adp_theme','light');localStorage.setItem('agentlab_theme','light');"} }catch(e){}` });
    await tab.call('Page.navigate', { url: `${opt.base}/${page}?cb=${Date.now()}` });
    for (let i = 0; i < 80; i++) { await sleep(250); try { if (await tab.ev('document.readyState') === 'complete') break; } catch {} }
    await sleep(1200);
    await tab.call('Page.bringToFront');
    R.theme = await tab.ev(`(document.documentElement.getAttribute('data-theme')||'?')+' bg '+getComputedStyle(document.body).backgroundColor`);
    errsSince(0, '-', '로드');
    await tab.ev(HELPER);
    // 고정 상단바·떠 있는 단추가 캔버스 캡처에 겹쳐 찍히지 않게(검사 결과와 무관한 화면 요소)
    await tab.ev(`(function(){var st=document.createElement('style');st.textContent='header,.topbar,.al-top,#topbar,.cw-wrap,.cw-fab,#xrefBar{visibility:hidden!important}';document.head.appendChild(st);return 1})()`);
    const n = await tab.ev('__ac.n()');
    R.boxes = n;
    const shot = async (i, k, info, label, extra = {}) => {
      const c = info[k]; if (!c || c.w < 2 || c.h < 2) return;
      const clip = { x: Math.max(0, c.x), y: Math.max(0, c.y), width: Math.min(c.w, 1500), height: Math.min(c.h, 1000), scale: 1 };
      try { const s = await tab.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
        R.items.push({ label: `${path.basename(page, '.html').slice(0, 24)}:${i + 1}${info.length > 1 ? '.' + (k + 1) : ''}:${label}`, data: s.data, flag: !!extra.flag });
        if (opt.keep) { const d = path.join(opt.out, 'png', path.basename(page, '.html') + (opt.dark ? '-dark' : '') + '_' + cond.name); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, `${i + 1}_${k + 1}_${label}.png`), Buffer.from(s.data, 'base64')); }
      } catch (e) { add('스크린샷실패', i + 1, e.message, label); }
    };
    const sigOf = i => tab.ev(`__ac.sig(${i})`);
    const moving = async (i) => { const base = await sigOf(i); for (const w of [300, 400, 500, 600]) { await sleep(w); if (await sigOf(i) !== base) return true; } return false; };
    const still = async (i) => { const base = await sigOf(i); for (const w of [300, 400]) { await sleep(w); if (await sigOf(i) !== base) return false; } return true; };
    const scanState = async (i, state) => { const s = await tab.ev(`__ac.scan(${i})`);
      for (const b of s.bad) add('읽기값이상', i + 1, b, state);
      for (const b of s.bl) { const ex = R.defects.find(d => d.kind === '빈계산자리' && d.box === i + 1 && d.detail === b);
        if (ex) ex.n = (ex.n || 1) + 1; else add('빈계산자리', i + 1, b, state); } };   // 같은 자리는 한 줄로(처음 만난 상태 + 횟수)

    for (let i = 0; i < n; i++) {
      const bi = i + 1;
      let mark = tab.errs.length;
      await tab.ev(`__ac.focus(${i})`); await sleep(700);
      let info = await tab.ev(`__ac.info(${i})`);
      R.canvases += info.length;
      let flagged = false;
      for (const c of info) {
        const tag = info.length > 1 ? `캔버스${c.k + 1}` : '캔버스';
        if (c.hidden) continue;
        if (c.w < 2 || c.h < 2) { add('크기이상', bi, `${tag} 크기 ${c.w | 0}x${c.h | 0}`, '초기'); flagged = true; continue; }
        if (c.nonbg >= 0 && c.nonbg < 0.0008) { add('빈캔버스', bi, `${tag} 그려진 픽셀 ${(c.nonbg * 100).toFixed(3)}%${c.alpha0 ? '(완전 투명)' : ''}`, '초기'); flagged = true; }
        if (c.gl) add('참고', bi, `${tag} 2D 컨텍스트 아님(WebGL 등) — 빈 판정·움직임 판정 불가`, '초기');
        if (c.over > 2 || c.overL > 2) { add('크기이상', bi, `${tag} 부모보다 ${Math.max(c.over, c.overL) | 0}px 넘침(잘림) 폭 ${c.w | 0}/부모 ${c.pw}`, '초기'); flagged = true; }
        if (c.h > c.vh * 1.2) { add('크기이상', bi, `${tag} 높이 ${c.h | 0}px > 화면 ${c.vh}px×1.2`, '초기'); flagged = true; }
        if (c.h < 60) { add('크기이상', bi, `${tag} 높이 ${c.h | 0}px < 60`, '초기'); flagged = true; }
      }
      for (let k = 0; k < info.length; k++) await shot(i, k, info, '초기', { flag: flagged });
      await scanState(i, '초기');
      errsSince(mark, bi, '초기');

      /* 단추 분류 */
      const btns = (await tab.ev(`__ac.buttons(${i})`)).map(b => ({ ...b, c: classify(b.t) }));
      const play = btns.find(b => b.c === 'play'), step = btns.find(b => b.c === 'step'), reset = btns.find(b => b.c === 'reset');
      if (play && info.some(c => !c.hidden && !c.gl)) {
        mark = tab.errs.length;
        const txt = async () => (await tab.ev(`__ac.btnText(${i},${play.k})`)).split('|')[0];
        const isPause = t => /멈춤|정지|⏸|⏯|일시/.test(t);
        let t0 = await txt();
        if (isPause(t0)) {
          if (!(await moving(i))) add('안움직임', bi, `재생 중인데(단추 "${play.t}") 1~2초 동안 캔버스가 그대로`, '재생');
        } else {
          await tab.ev(`__ac.click(${i},${play.k})`); await sleep(200);
          if (!(await moving(i))) add('안움직임', bi, `"${play.t}" 를 눌러도 캔버스가 안 움직임`, '재생');
        }
        info = await tab.ev(`__ac.info(${i})`); await shot(i, 0, info, '재생중');
        if (isPause(await txt())) {            // 눌러서 멈추는 단추일 때만 멈춤 검사
          await tab.ev(`__ac.click(${i},${play.k})`); await sleep(250);
          if (!(await still(i))) add('안멈춤', bi, `"멈춤" 을 눌러도 캔버스가 계속 변함`, '멈춤');
          info = await tab.ev(`__ac.info(${i})`); await shot(i, 0, info, '멈춤');
        }
        /* 처음으로(없으면 그대로) → 멈춰 둔 채 한 칸 → 다시 재생. 자연스러운 끝에서 쉬는 장면을 한 칸 무반응으로 오판하지 않으려 처음으로 먼저 */
        if (reset) {
          await tab.ev(`__ac.click(${i},${reset.k})`); await sleep(300);
          await scanState(i, '처음으로');
          if (isPause(await txt())) { await tab.ev(`__ac.click(${i},${play.k})`); await sleep(150); }   // 처음으로 뒤 재생이 이어지면 멈춰 둔다
        }
        if (step) {
          const b = await sigOf(i);
          await tab.ev(`__ac.click(${i},${step.k})`); await sleep(250);
          if (await sigOf(i) === b) add('한칸무반응', bi, `처음으로 뒤 멈춘 채 "${step.t}" 를 눌러도 캔버스가 안 변함`, '한칸');
          info = await tab.ev(`__ac.info(${i})`); await shot(i, 0, info, '한칸');
        }
        if (!isPause(await txt())) {
          await tab.ev(`__ac.click(${i},${play.k})`); await sleep(300);
          if (!(await moving(i))) add('안움직임', bi, `처음으로·한 칸 뒤 다시 재생해도 안 움직임`, '재개');
          if (isPause(await txt())) { await tab.ev(`__ac.click(${i},${play.k})`); await sleep(150); }   // 이후 검사 동안 멈춰 둠
        }
        errsSince(mark, bi, '재생검사');
      }

      /* 막대 */
      const sl = await tab.ev(`__ac.sliders(${i})`);
      for (const s of sl) {
        mark = tab.errs.length;
        for (const [lab, v] of [['최소', s.min], ['최대', s.max], ['원래', s.val]]) {
          try { await tab.ev(`__ac.setSlider(${i},${s.k},${JSON.stringify(v)})`); } catch (e) { add('콘솔오류', bi, '막대 조작 실패 ' + e.message, `막대${s.k + 1}${lab}`); continue; }
          await sleep(160);
          const st = `막대${s.k + 1}${s.id ? '(' + s.id + ')' : ''} ${lab}`;
          await scanState(i, st);
          if (s.k === 0 && lab !== '원래' && info.length) { info = await tab.ev(`__ac.info(${i})`);
            const c = info[0]; if (c && c.nonbg >= 0 && c.nonbg < 0.0008 && !c.hidden) add('빈캔버스', bi, `막대1 ${lab} 에서 캔버스 비어짐`, st);
            await shot(i, 0, info, `막대${lab}`); }
        }
        errsSince(mark, bi, `막대${s.k + 1}`);
      }

      /* 단추(재생 묶음 제외) */
      for (const b of btns) {
        if (b.c !== 'gen') continue;
        mark = tab.errs.length;
        try { await tab.ev(`__ac.click(${i},${b.k})`); } catch (e) { add('콘솔오류', bi, '단추 조작 실패 ' + e.message, `단추 "${b.t}"`); continue; }
        await sleep(160);
        await scanState(i, `단추 "${b.t}"`);
        const inf = await tab.ev(`__ac.info(${i})`);
        for (const c of inf) if (!c.hidden && c.nonbg >= 0 && c.nonbg < 0.0008 && c.w >= 2) add('빈캔버스', bi, `단추 "${b.t}" 뒤 캔버스 비어짐`, `단추`);
        errsSince(mark, bi, `단추 "${b.t}"`);
      }
      /* 막대 원래 값 복구 후 다음 상자 */
      for (const s of sl) { try { await tab.ev(`__ac.setSlider(${i},${s.k},${JSON.stringify(s.val)})`); } catch {} }
    }
    if (n === 0) add('참고', '-', '상자(.lab)도 캔버스도 없음', '');
  } catch (e) {
    add('도구오류', '-', e.message.slice(0, 200), '');
  }
  try { tab.ws.close(); } catch {}
  await closeTab(id);
  R.defects.forEach(d => delete d.key);
  return R;
}

/* ── 접촉 시트 ── */
let sheetTab = null;
async function makeSheets(R) {
  if (!R.items.length) return [];
  if (!sheetTab) { sheetTab = await Tab.open(); await sheetTab.tab.call('Runtime.enable'); await sheetTab.tab.call('Page.enable'); }
  const t = sheetTab.tab; await t.call('Page.navigate', { url: 'about:blank' }); await sleep(150);
  const PER = 15, COLS = 3, CW = 470, CH = 270, LAB = 18, PAD = 8, out = [];
  for (let s = 0; s * PER < R.items.length; s++) {
    const part = R.items.slice(s * PER, (s + 1) * PER);
    const title = `${R.page} [${R.cond}] ${s * PER + 1}~${s * PER + part.length}/${R.items.length}`;
    const expr = `(async()=>{ const items=${JSON.stringify(part)}, COLS=${COLS}, CW=${CW}, CH=${CH}, LAB=${LAB}, PAD=${PAD};
      const rows=Math.ceil(items.length/COLS); const c=document.createElement('canvas'); c.width=COLS*(CW+PAD)+PAD; c.height=rows*(CH+LAB+PAD)+PAD+22;
      const g=c.getContext('2d'); g.fillStyle='#808080'; g.fillRect(0,0,c.width,c.height); g.fillStyle='#fff'; g.font='bold 13px sans-serif'; g.fillText(${JSON.stringify(title)},PAD,16);
      for(let i=0;i<items.length;i++){ const it=items[i], x=PAD+(i%COLS)*(CW+PAD), y=22+PAD+Math.floor(i/COLS)*(CH+LAB+PAD);
        g.fillStyle=it.flag?'#ffb0b0':'#fff'; g.font='12px monospace'; g.fillText((it.flag?'! ':'')+it.label,x,y+12);
        const im=new Image(); await new Promise(r=>{im.onload=r; im.onerror=r; im.src='data:image/png;base64,'+it.data;});
        if(im.width){ const sc=Math.min(1,CW/im.width,CH/im.height); g.drawImage(im,x,y+LAB,im.width*sc,im.height*sc); } }
      return c.toDataURL('image/png').split(',')[1]; })()`;
    try { const png = await t.ev(expr);
      const f = path.join(opt.out, 'sheets', `${path.basename(R.page, '.html')}_${R.cond}_sheet${s + 1}.png`);
      fs.writeFileSync(f, Buffer.from(png, 'base64')); out.push(f);
    } catch (e) { console.log('시트 실패 ' + R.page + ': ' + e.message); }
  }
  return out;
}

/* ── 실행 ── */
const all = []; let failed = 0;
console.log(`anim_check — 페이지 ${pages.length}개 × 조건 ${conds.map(c => c.name).join('·')}${opt.dark ? ' (다크)' : ' (라이트)'}${stubs.length ? ` · 이동 안내 ${stubs.length}개 제외` : ''}`);
for (const page of pages) {
  for (const cond of conds) {
    const R = await checkPage(page, cond);
    R.sheets = await makeSheets(R);
    const kinds = {}; R.defects.filter(d => d.kind !== '참고').forEach(d => kinds[d.kind] = (kinds[d.kind] || 0) + 1);
    const bad = Object.values(kinds).reduce((a, b) => a + b, 0);
    console.log(`${bad ? '❌' : '✅'} ${R.cond.padEnd(6)} ${page}  (상자 ${R.boxes}, 캔버스 ${R.canvases}${bad ? ', 결함 ' + bad : ''})`);
    for (const d of R.defects) console.log(`     [${d.kind}] 상자${d.box}${d.state ? ' · ' + d.state : ''} — ${d.detail}${d.n ? ` (${d.n}개 상태에서 반복)` : ''}`);
    if (bad) failed = 1;
    delete R.items; all.push(R);
  }
}
const jf = path.join(opt.out, 'json', `anim_${conds.map(c => c.name).join('+')}${opt.dark ? '-dark' : ''}${opt.tag ? '_' + opt.tag : ''}.json`);
fs.writeFileSync(jf, JSON.stringify({ when: new Date().toISOString(), opt, stubsSkipped: stubs, results: all }, null, 1));
const tot = {}; all.forEach(r => r.defects.forEach(d => tot[d.kind] = (tot[d.kind] || 0) + 1));
console.log(`\n요약: ${all.filter(r => r.defects.some(d => d.kind !== '참고')).length}/${all.length} 건 ❌ · 종류별 ${JSON.stringify(tot)}\nJSON: ${jf}\n시트: ${path.join(opt.out, 'sheets')}`);
bye(failed);
