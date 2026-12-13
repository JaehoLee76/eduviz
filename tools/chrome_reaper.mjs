// 검사 도구(ui_check·anim_check·formula_shots·scene_scan)가 띄운 보이지 않는 크롬(headless)이
// 검사가 중간에 끊겨(timeout 의 SIGTERM, 창 닫힘의 SIGHUP, 강제 종료) 남지 않게 하는 공용 부품.
//  1) guardSignals(bye): SIGTERM·SIGHUP 에서도 정리 함수를 부르고 끝낸다(기존엔 SIGINT·정상 종료만 처리).
//  2) reapStale(): 시작할 때 이 도구들이 남긴 오래된 크롬을 찾아 끝낸다(SIGKILL 로 죽어 정리를 못 한 경우).
//     대상은 --headless 이면서 프로필 폴더 이름이 이 도구들 것인 크롬 본체뿐 — 사용자의 일반 크롬은 건드리지 않는다.
import { execFileSync } from 'node:child_process';

const MARKS = ['animchk-', 'fshots-', '/tmp/uicheck-profile-', '/tmp/scenescan-profile'];
const MAX_AGE_SEC = 60 * 60;   // 한 시간 넘게 살아 있으면 남은 찌꺼기로 본다(검사 한 번은 그보다 훨씬 짧다)

function etimeSec(s) {          // ps etime: [[dd-]hh:]mm:ss
  let d = 0; if (s.includes('-')) { const p = s.split('-'); d = +p[0]; s = p[1]; }
  const t = s.split(':').map(Number); while (t.length < 3) t.unshift(0);
  return d * 86400 + t[0] * 3600 + t[1] * 60 + t[2];
}

export function reapStale() {
  let out = '';
  try { out = execFileSync('ps', ['-axo', 'pid=,etime=,command='], { encoding: 'utf8' }); } catch { return 0; }
  let n = 0;
  for (const line of out.split('\n')) {
    const m = line.trim().match(/^(\d+)\s+(\S+)\s+(.*)$/); if (!m) continue;
    const [, pid, et, cmd] = m;
    if (!/MacOS\/Google Chrome --headless/.test(cmd) && !/chrome --headless/i.test(cmd)) continue;
    if (!MARKS.some(k => cmd.includes(k))) continue;
    if (etimeSec(et) < MAX_AGE_SEC) continue;
    try { process.kill(+pid, 'SIGTERM'); n++; } catch {}
  }
  if (n) console.error(`(남아 있던 검사용 크롬 ${n}개를 정리했습니다)`);
  return n;
}

export function guardSignals(bye) {
  for (const sig of ['SIGTERM', 'SIGHUP']) process.on(sig, () => { try { bye(); } catch {} process.exit(143); });
}
