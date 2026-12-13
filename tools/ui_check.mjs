/* EduViz — 화면 겹침·잘림 자동 검사 (PC·모바일 진짜 폭으로)
 *
 * 왜 이 파일인가: 헤드리스 크롬은 --window-size 로 500px 미만을 만들지 못한다.
 *   그래서 "모바일 검사"가 실제로는 500px에서 돌아 잘림을 놓친다.
 *   여기서는 크롬을 디버깅 포트로 띄우고 기기 화면 크기를 직접 지정(에뮬레이션)해 정확히 잰다.
 *
 * 쓰는 법:  node tools/ui_check.mjs                     (기본: adp 전 페이지)
 *          node tools/ui_check.mjs adp/index.html       (특정 페이지만)
 * 결과:     겹침·가로넘침·11px 미만 글자·화면밖 요소가 있으면 종료코드 1.
 *          스크린샷은 /tmp/uicheck/ 에 저장(눈으로도 확인 가능).
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readdirSync, rmSync, readFileSync } from 'node:fs';
import { reapStale, guardSignals } from './chrome_reaper.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// 다른 검사와 동시에 돌릴 때는 UICHECK_PORT·UICHECK_DBG·UICHECK_OUT 으로 포트·출력 폴더를 바꾸면 잠금이 필요 없다
const PORT = +process.env.UICHECK_PORT || 8099, DBG = +process.env.UICHECK_DBG || 9333, OUT = process.env.UICHECK_OUT || '/tmp/uicheck';
const SIZES = [
  { name: 'PC',     width: 1440, height: 900, dpr: 2, mobile: false },
  { name: '모바일', width: 390,  height: 844, dpr: 3, mobile: true  },
];
/* 옛 주소 안내 페이지(새 주소로 넘기는 자리)는 검사 대상이 아니다. */
const isStub = p => readFileSync(new URL('../' + p, import.meta.url).pathname, 'utf8').includes('http-equiv="refresh"');
const PAGES = process.argv.slice(2).length ? process.argv.slice(2) : [
  'adp/index.html', 'adp/topics.html',
  ...readdirSync(new URL('../adp/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().filter(f => !isStub('adp/labs/' + f)).map(f => 'adp/labs/' + f),
  'bda/index.html',
  ...readdirSync(new URL('../bda/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'bda/labs/' + f),
  'calclab/index.html',
  ...readdirSync(new URL('../calclab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'calclab/labs/' + f),
  'mathlab/index.html',
  ...readdirSync(new URL('../mathlab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'mathlab/labs/' + f),
  'physlab/index.html',
  ...readdirSync(new URL('../physlab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'physlab/labs/' + f),
  'ailab/index.html',
  ...readdirSync(new URL('../ailab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'ailab/labs/' + f),
  'pylab/index.html',
  ...readdirSync(new URL('../pylab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'pylab/labs/' + f),
  'cpplab/index.html',
  ...readdirSync(new URL('../cpplab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'cpplab/labs/' + f),
  'algolab/index.html',
  ...readdirSync(new URL('../algolab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'algolab/labs/' + f),
  'agentlab/index.html',
  ...readdirSync(new URL('../agentlab/labs', import.meta.url).pathname).filter(f => f.endsWith('.html')).sort().map(f => 'agentlab/labs/' + f),
];

const sleep = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

/* 프로필을 매번 비운다 — 남아 있으면 서비스워커 캐시가 옛 페이지를 내어 줘 수정 전 화면을 검사하게 된다. */
const PROF = '/tmp/uicheck-profile-' + DBG;   // 포트마다 따로(병렬 실행끼리 ENOTEMPTY 충돌 방지, 2026-12-09)
rmSync(PROF, { recursive: true, force: true });
const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
reapStale();
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${DBG}`, '--disable-gpu', '--no-first-run',
  '--no-default-browser-check', '--user-data-dir=' + PROF, 'about:blank',
], { stdio: 'ignore' });
const bye = () => { try{ server.kill(); }catch{} try{ chrome.kill(); }catch{} };
process.on('exit', bye); process.on('SIGINT', () => { bye(); process.exit(130); }); guardSignals(bye);

async function ready(){
  for(let i = 0; i < 60; i++){
    try{ const r = await fetch(`http://localhost:${DBG}/json/version`); if(r.ok) return; }catch{}
    await sleep(250);
  }
  throw new Error('크롬 디버깅 포트가 열리지 않았습니다.');
}

class Tab {
  constructor(ws){ this.ws = ws; this.id = 0; this.waits = new Map(); this.events = []; this.errors = [];
    ws.addEventListener('message', e => {
      const m = JSON.parse(e.data);
      if(m.id && this.waits.has(m.id)){ this.waits.get(m.id)(m.result); this.waits.delete(m.id); }
      else if(m.method){ this.events.push(m.method);
        if(m.method === 'Runtime.exceptionThrown'){ const d = m.params.exceptionDetails || {};
          this.errors.push(((d.exception && d.exception.description) || d.text || 'error').split('\n')[0] + (d.lineNumber != null ? ` (줄 ${d.lineNumber + 1})` : '')); } }
    });
  }
  send(method, params = {}){
    const id = ++this.id;
    return new Promise(res => { this.waits.set(id, res); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  static async open(url){
    const r = await fetch(`http://localhost:${DBG}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
    const t = await r.json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise(res => ws.addEventListener('open', res, { once: true }));
    return { tab: new Tab(ws), target: t };
  }
}

let failed = 0;
await ready();

for(const page of PAGES){
  for(const s of SIZES){
    const url = `http://localhost:${PORT}/${page}?uicheck=1`;
    const { tab, target } = await Tab.open('about:blank');
    await tab.send('Page.enable');
    await tab.send('Runtime.enable');
    await tab.send('Emulation.setDeviceMetricsOverride', {
      width: s.width, height: s.height, screenWidth: s.width, screenHeight: s.height, deviceScaleFactor: s.dpr, mobile: s.mobile,
    });
    await tab.send('Page.navigate', { url });
    // 검사 시간은 페이지마다 다르다(Q&A 팝업이 많을수록 길어진다) → 결과가 나올 때까지 기다린다.
    let result = { value: 'NO-REPORT' };
    for(let w = 0; w < 60; w++){
      await sleep(500);
      ({ result } = await tab.send('Runtime.evaluate', {
        expression: `(document.getElementById('uicheck-report')||{}).textContent || 'NO-REPORT'`,
        returnByValue: true,
      }));
      if(result.value !== 'NO-REPORT') break;
    }
    // 조작 검사(PC 한 번): 슬라이더를 끝에서 끝까지 움직여 스크립트 오류가 나는지, Q&A 팝업 안 계산 자리가 비어 있는지.
    if(s.name === 'PC'){
      const { result: pr } = await tab.send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async()=>{
        const w=ms=>new Promise(r=>setTimeout(r,ms)); const out={blank:[],err:[]}; addEventListener('error',ev=>out.err.push(String(ev.message)));
        for(const el of document.querySelectorAll('input[type=range]')){ const v0=el.value;
          for(const v of [el.min||0, el.max||100, v0]){ el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); await w(30); } }
        for(const b of document.querySelectorAll('.qna-btn')){ b.click(); await w(120);
          const card=document.querySelector('.qna-card');
          if(card) for(const e of card.querySelectorAll('span[id],mn[id],b[id],td[id]')) if(!e.textContent.trim()) out.blank.push((b.textContent||'').trim().slice(0,30)+' → #'+e.id);
          document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await w(60); }
        return JSON.stringify(out); })()` });
      try{ const o = JSON.parse(pr.value);
        for(const x of o.err) tab.errors.push('조작 중 ' + x);
        if(o.blank.length){ console.log(`❌ ${s.name}  ${page} — 팝업 안 빈 계산 자리 ${o.blank.length}건`); for(const x of o.blank.slice(0,8)) console.log(`     빈 자리: ${x}`); failed = 1; tab.probeFail = true; } }catch(e){ console.log(`⚠️  조작 검사 실행 실패: ${e.message}`); }
    }
    const tag = `${page.replace(/[/.]/g, '_')}_${s.name}`;
    const shot = await tab.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    if(shot?.data) writeFileSync(`${OUT}/${tag}.png`, Buffer.from(shot.data, 'base64'));

    const text = result.value || 'NO-REPORT';
    // 페이지 스크립트 오류(정의 없는 함수 등)는 겹침 검사로 잡히지 않는다 → 따로 실패 처리.
    if(tab.errors.length){
      console.log(`❌ ${s.name}  ${page} — 스크립트 오류 ${tab.errors.length}건`);
      for(const e of tab.errors.slice(0, 5)) console.log(`     JS 오류: ${e}`);
      failed = 1;
    }
    if(text.startsWith('UICHECK OK')){
      if(!tab.errors.length && !tab.probeFail)
      console.log(`✅ ${s.name}  ${page}`);
    } else if(text.startsWith('UICHECK FAIL')){
      console.log(`❌ ${s.name}  ${page}`);
      const r = JSON.parse(text.slice(text.indexOf('\n') + 1));
      for(const st of r.states){
        const n = st.overlaps.length + st.tinyFont.length + st.offscreen.length + (st.squeezed ? st.squeezed.length : 0) + (st.overflowX ? 1 : 0);
        if(!n) continue;
        console.log(`   [${st.state}]`);
        for(const o of st.overlaps.slice(0, 10)) console.log(`     겹침 ${o.area}px²: ${o.a}  ↔  ${o.b}`);
        if(st.overflowX) console.log(`     가로 넘침: 내용 ${st.overflowX.scrollWidth}px > 폭 ${st.overflowX.viewport}px`);
        if(st.overflowX) for(const c of (st.overflowX.culprits || [])) console.log(`        주범: ${c.el} (right ${c.right})`);
        for(const t of st.tinyFont.slice(0, 8)) console.log(`     작은 글자 ${t.px}px: ${t.el}`);
        for(const o of st.offscreen.slice(0, 8)) console.log(`     화면 밖: ${o.el} (left ${o.left}, right ${o.right})`);
        for(const q of (st.squeezed || []).slice(0, 8)) console.log(q.codeMinus ? `     코드 블록에 수학 마이너스(−) ${q.codeMinus}줄 — 복사하면 SyntaxError: ${q.el} 「${q.sample}」` : q.pcScroll ? `     PC 에서 표가 가로 스크롤: ${q.el} (상자 ${q.width}px, 표 ${q.pcScroll}px)` : `     찌그러진 칸(글자가 세로로 쌓임): ${q.el} (내용 폭 ${q.width}px, ${q.chars}자, ${q.lines}줄)`);
      }
      failed = 1;
    } else {
      console.log(`⚠️  ${s.name}  ${page} — 검사기가 실행되지 않았습니다(uicheck.js 연결 확인)`);
      failed = 1;
    }
    await fetch(`http://localhost:${DBG}/json/close/${target.id}`);
  }
}

console.log(`스크린샷: ${OUT}`);
bye();
process.exit(failed);
