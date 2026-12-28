---
name: doc-table-layout
description: EduViz 문서형 페이지(physlab·mathlab·calclab·bda·adp·agentlab·ailab)의 표가 너무 크게 보이거나 글자가 한 줄에 한두 자씩 세로로 쌓이거나 PC 에서 가로 스크롤이 생길 때의 원인·수리·재발 방지 절차. 표가 이상하다/크다/세로로 쌓인다는 지적, 새 문서에 표를 넣을 때, 표 CSS(td·th·.route·.tbwrap)를 고칠 때 호출. 쓰지 않는 경우 - 캔버스 안에 그린 표(장면형 트랙), 수식 문제(=/formula-check).
---

> **ChatGPT(Codex) 적용 메모** — 이 스킬은 Claude Code 용 원본(`.claude/skills/`)을 옮긴 것입니다. 본문의 Claude 전용 표현은 이렇게 읽으세요.
> - `Advisor` = 지금 작업하는 메인 세션(나). `implementer`(Sonnet)·`worker`(Haiku)·`Agent` 위임 = 하위 작업 분담이 가능하면 그렇게 하고, 아니면 같은 단계를 직접 순서대로 수행합니다. 위임하라는 대목도 **검증 기준은 그대로** 지킵니다.
> - `preview_start`·`preview_eval`·`preview_screenshot` = `python3 -m http.server 8077`(저장소 루트)으로 띄운 뒤 `tools/*.mjs` 헤드리스 크롬 검사기로 대신합니다.
> - `/스킬이름` 호출 = `.agents/skills/<스킬이름>/SKILL.md` 를 읽고 따릅니다. 프로젝트 지침 전문은 `AGENTS.md` → `.agents/EDUVIZ_GUIDE.md`.

# 문서형 표 배치 — 찌그러진 칸·과대 표 방지

작업 디렉터리 /Users/quantcommander/EduViz.

## 1. 2026-12-09 사고와 원인
- 증상: 물리 25장(0026) 「지위」 표가 PC 에서도 화면보다 크게 보이고, 둘째·셋째 열이 한 줄에 한 글자씩 세로로 쌓였다.
- 원인 두 겹:
  1) `.route td:first-child{white-space:nowrap}` — 「이 장의 길」 표(첫 열 = 짧은 §N)를 위해 만든 규칙인데, 같은 `class="route"` 를
     첫 열에 **긴 문장**이 오는 표(지위 표·넘김 표·용어 표)에 다시 썼다. 줄바꿈 금지라 첫 열이 문장 길이만큼 넓어지고 나머지 열이 밀렸다.
  2) 한글은 기본적으로 **글자 단위로 줄을 바꿀 수 있어** 밀린 열의 최소 폭이 한 글자가 된다 → 세로로 쌓임.
- 검사가 놓친 까닭: `tools/ui_check.mjs` 는 겹침·페이지 가로 넘침·작은 글자만 쟀다. 표는 `.tbwrap`(가로 스크롤 상자) 안이라 넘침이 아니었고, 겹침도 없었다.
- 퍼진 범위: 이 CSS 를 문서마다 복사해 썼기 때문에 물리 30편·수학 27편·미적분 1편(58편)에 같은 규칙이 있었다. **CSS 를 문서마다 복사하는 구조에서는 한 편의 결함이 트랙 전체로 퍼진다.**

## 2. 수리(적용 완료)
- 58편: `.route td{word-break:keep-all}.route td:first-child{font-weight:700;color:var(--accent)}.route td.l:first-child{font-weight:600;color:var(--ink)}`
  (줄바꿈 금지 삭제, 긴 문장 첫 열은 본문 글자색).
- 공용 안전망 `adp/tutor.js` SAFETY_CSS 에 `th,td{word-break:keep-all;min-width:6em}` — 모든 문서형 트랙의 표 칸이 한글을 **낱말 단위**로만 접고, 칸이 6 글자 폭 밑으로 눌리지 않는다. 열이 많으면 좁은 화면에서 표 상자(.tbwrap·.tblw)가 가로로 굴러간다(모바일 허용, PC 는 검사기가 잡음). 4em 으로는 모바일에서 머리 칸이 여전히 한 줄 두 글자로 쌓여 6em 으로 올렸다.
- 검사기 `adp/uicheck.js` 에 두 항목 추가(ui_check 가 ❌ 로 보고):
  - **찌그러진 칸**: td·th·li·p·dd·dt·막대 라벨이 **실제로 3 줄 이상 접혔고 한 줄 평균 2.5 자 이하**(Range.getClientRects 로 줄 수를 셈). 폭만 보는 첫 판정은 한 줄에 들어가는 좁은 숫자 칸(0.191)까지 잡아 오탐이 수백 건이었다.
  - **PC 표 가로 스크롤**: 폭 1000px 이상에서 표를 감싼 상자가 가로 스크롤을 만듦(PC 에서 표는 폭 안에 들어와야 한다. 모바일 스크롤은 허용).

## 3. 새 표를 쓸 때 규칙
1. `white-space:nowrap` 은 **짧은 값 열에만**(§N, 숫자, 단위). 열 전체·`td:first-child` 같은 위치 선택자에 걸지 않는다 — 다른 표에 같은 클래스를 쓰는 순간 깨진다. 필요하면 칸에 직접 `class="nw"`.
2. 클래스 이름은 뜻대로: 「이 장의 길」 = `route`. 지위·넘김·용어처럼 첫 열이 문장인 표는 첫 칸에 `class="l"`(왼쪽 정렬·본문 글자색).
3. 숫자 표에 `th,td{white-space:nowrap}` 를 쓰면 열이 많을 때 PC 에서도 가로 스크롤이 난다 → 열을 줄이거나 nowrap 을 숫자 칸에만.
4. 문장이 긴 표는 열을 3 개 이하로. 4 열 이상이면 표 대신 목록(dl)·카드로.
5. 공용으로 고칠 수 있는 결함은 문서마다 고치지 말고 `adp/tutor.js` SAFETY_CSS 에 한 줄(트랙 전체 sw.js 캐시 버전 올리기).

## 4. 점검 절차
- 잠금 없이 동시에 돌리려면 `UICHECK_PORT=81xx UICHECK_DBG=93xx UICHECK_OUT=<폴더> node tools/ui_check.mjs …`(포트·출력만 다르면 서로 간섭하지 않는다).
```
until mkdir /tmp/uicheck.lockdir 2>/dev/null; do sleep 7; done; node tools/ui_check.mjs <파일…> 2>&1 | grep -E '✅|❌|찌그러|PC 에서'; rmdir /tmp/uicheck.lockdir
```
- 인자 없이 돌리면 문서형 전 트랙 전수(수십 분). ❌ 가 「찌그러진 칸」이면 그 표의 nowrap·열 수를, 「PC 에서 표가 가로 스크롤」이면 열 폭·nowrap 을 본다.
- 같은 CSS 결함이 여러 편에 복사돼 있는지 `grep -ho '<규칙>' */labs/*.html | sort | uniq -c` 로 세고 한 번에 고친다(perl -i, 개수 검증).
- 고친 뒤 대표 표를 PC·모바일 스크린샷(/tmp/uicheck/)으로 눈 확인.
