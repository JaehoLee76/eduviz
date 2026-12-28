---
name: render-check
description: EduViz 문서형 학습 페이지의 표·수식·애니메이션(캔버스 실험)을 실제 브라우저에서 한꺼번에 점검·수리하는 통합 절차. "표/수식/애니메이션이 이상하다", "전체 점검해라", 새 문서형 편 제작 직후·커밋 전, 공용 CSS·tutor.js 변경 후 호출. 세부는 /doc-table-layout(표)·/formula-check(수식)로 이어진다. 쓰지 않는 경우 - 장면형 트랙(algo.html 등)의 캔버스 장면(=EDUVIZ_GUIDE.md §4 렌더 스캔), 터미널 답변 속 수식.
---

> **ChatGPT(Codex) 적용 메모** — 이 스킬은 Claude Code 용 원본(`.claude/skills/`)을 옮긴 것입니다. 본문의 Claude 전용 표현은 이렇게 읽으세요.
> - `Advisor` = 지금 작업하는 메인 세션(나). `implementer`(Sonnet)·`worker`(Haiku)·`Agent` 위임 = 하위 작업 분담이 가능하면 그렇게 하고, 아니면 같은 단계를 직접 순서대로 수행합니다. 위임하라는 대목도 **검증 기준은 그대로** 지킵니다.
> - `preview_start`·`preview_eval`·`preview_screenshot` = `python3 -m http.server 8077`(저장소 루트)으로 띄운 뒤 `tools/*.mjs` 헤드리스 크롬 검사기로 대신합니다.
> - `/스킬이름` 호출 = `.agents/skills/<스킬이름>/SKILL.md` 를 읽고 따릅니다. 프로젝트 지침 전문은 `AGENTS.md` → `.agents/EDUVIZ_GUIDE.md`.

# 표·수식·애니메이션 통합 점검 (render-check)

사령관 원칙(2026-12-09): **표·수식·애니메이션은 콘텐츠의 핵심이다. 전부 브라우저에서 직접 확인해 점검·개선한다.**
작업 디렉터리 /Users/quantcommander/EduViz. 기계 검사로 후보를 뽑고 → 브라우저에서 눈과 조작으로 진짜만 가려 → 고치고 → 같은 검사로 재확인한다.

## 도구 셋 (모두 헤드리스 크롬, 서로 다른 포트로 동시 실행 가능)
| 대상 | 도구 | 잡는 것 |
|---|---|---|
| 표·배치 | `node tools/ui_check.mjs <파일…>` (`UICHECK_PORT/DBG/OUT` 로 포트 분리) | 겹침·가로 넘침·11px 미만·화면 밖·스크립트 오류·막대 조작 중 오류·팝업 빈 계산 자리 + **찌그러진 칸(3줄 이상·한 줄 2.5자 이하)·PC 표 가로 스크롤** |
| 수식 구조 | `python3 tools/mathml_check.py` · `python3 tools/formula_flat_check.py <파일…>` | 자식 수 위반·math display 덮어쓰기 / 코드식 표기(필수 0, 판단은 사람이) |
| 수식 모양 | `node tools/formula_shots.mjs <파일…> [--dark] --port P --base http://localhost:S` | 모든 math 를 잘라 접촉 시트 — Read 로 열어 10항목 눈 검사 |
| 낱말 | `python3 tools/vocab_check.py <파일…>` (인자 없으면 8트랙 전체) | 어색한 자작·번역투 낱말(읽기 칸·단추·갚다 등)과 첫 자리 영어 병기 누락 — 위반 0 이어야 함(스킬 `/natural-korean`) |
| 애니메이션 | `node tools/anim_check.mjs <트랙|파일…> [--dark] [--pc-only|--mobile-only] --port P --base … --out …` | 상자마다 스크롤→캔버스 스크린샷: 빈 캔버스·크기 이상(0·60px 미만)·재생해도 안 움직임·멈춰도 움직임·한 칸/처음으로 무반응·막대 끝값/단추 조작 뒤 NaN·undefined·빈 계산 자리·콘솔 오류 + 캔버스 접촉 시트(라이트·다크) |

## 절차
1. **공용 원인 먼저**: 여러 편이 같은 모양으로 깨지면 공용 CSS(`adp/tutor.js` SAFETY_CSS)나 복사된 CSS 규칙을 의심 — `grep -ho '<규칙>' */labs/*.html | sort | uniq -c` 로 세고 한 번에 고친다(2026-12-09 `.route td:first-child{white-space:nowrap}` 58편).
2. 기계 검사 넷을 돌린다(트랙별로 포트를 나눠 병렬).
3. **브라우저에서 진짜 가리기** — 시트를 Read 로 열고, 의심 상자는 CDP 로 스크롤·조작·스크린샷. 알려진 오탐:
   - 단추를 눌러야 생기거나 그려지는 캔버스(크기 0·빈 캔버스), 단추로 채우는 진행 표시 span(빈 자리)
   - 본문이 가르치는 `NaN`(pandas 출력)
   - 「다음 ▶」 같은 단계 넘김 단추(안 움직임)
   - 수식 시트의 첫 칸만 아래가 잘려 보이는 것(늦게 붙는 상단바로 위치가 밀림) — 의심되면 그 `.eq` 상자를 직접 찍어 확인(2026-12-09 agentlab 0101: 페이지는 정상)
   - 시뮬이 자연스러운 끝에서 멈춘 상자 → 「처음으로」 뒤 한 칸으로 다시 확인
4. 진짜 결함 유형별 고치는 법:
   - 정적 그림에 재생·멈춤·한 칸 단추 → 단추와 안내문 언급을 함께 뺀다(또는 실제로 움직이게).
   - 한 칸·처음으로 무반응 → 멈춤 판정과 한 칸 적분 경로를 잇는다(물리 문서 Runner 구조).
   - 막대를 움직였는데 읽기 값이 멈춤 → 모든 관련 값이 함께 움직이게(EDUVIZ_GUIDE.md §5.6-E1). 일부러 고정이면 이유를 화면에.
   - 표 → /doc-table-layout. 수식 → /formula-check 2단계 표.
5. 재확인: 고친 파일에 같은 도구 넷 — ui_check PC·모바일 ✅, anim_check 는 오탐만, mathml 0, flat 필수 0, voice 0. 고친 상자는 라이트·다크 스크린샷 눈 확인.
6. sw.js 캐시 버전 올리기 → 커밋·version 범프·push.

## 트랙별 함정
- agentlab 은 테마 키가 `agentlab_theme`(나머지는 `adp_theme`) — 도구의 --dark 는 둘 다 넣는다(2026-12-09 수리 전엔 agentlab 다크 시트가 라이트로 찍혔다).
- agentlab 은 자체 상단바라 `adp/tutor.js` 의 SAFETY_CSS(표·code 줄바꿈·math 가로 스크롤 안전망)가 들어가지 않는다 — 표 찌그러짐·긴 code 넘침은 페이지 CSS 로 막는다(`@media(max-width:700px){.tbwrap>table{min-width:38rem}}`, `code{overflow-wrap:anywhere}`).
- 숫자만 든 열 많은 표(12열 등)는 안전망 `min-width:6em` 때문에 PC 가로 스크롤이 날 수 있다 → 그 표만 `min-width:0`.

## 새 편 제작 공정에 넣을 것
제작·교사 브리프의 검증 단계에 `ui_check` + `anim_check <그 파일>`(라이트, --dark --pc-only) + `formula_shots`(라이트·다크 시트 Read) 를 넣는다. 셋 다 통과해야 등록·배포.

## 위임 (Advisor 운영)
트랙별로 implementer(Sonnet)에게 나눠 맡기고(파일 겹침 없게, 포트 분리) Advisor 는 시트 표본과 고친 상자 스크린샷을 직접 열어 판정한다. 브리프 본보기: 스크래치패드 aibrief/fix.md(2026-12-09).
