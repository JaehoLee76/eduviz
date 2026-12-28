---
name: formula-check
description: EduViz 문서형 학습 페이지의 수식 이상을 찾고 고치는 절차(기계 검사 둘 + 접촉 시트 눈 검사). "수식이 이상하다/깨졌다" 요청 때, 수식을 넣거나 고친 뒤 커밋 전, 문서형 새 편 제작 직후, 공용 CSS(adp/tutor.js 등) 변경 후 호출. 쓰지 않는 경우 - 터미널 답변 속 수식(=/math-notation), 캔버스에 그리는 그림 글자(장면형 트랙).
---

> **ChatGPT(Codex) 적용 메모** — 이 스킬은 Claude Code 용 원본(`.claude/skills/`)을 옮긴 것입니다. 본문의 Claude 전용 표현은 이렇게 읽으세요.
> - `Advisor` = 지금 작업하는 메인 세션(나). `implementer`(Sonnet)·`worker`(Haiku)·`Agent` 위임 = 하위 작업 분담이 가능하면 그렇게 하고, 아니면 같은 단계를 직접 순서대로 수행합니다. 위임하라는 대목도 **검증 기준은 그대로** 지킵니다.
> - `preview_start`·`preview_eval`·`preview_screenshot` = `python3 -m http.server 8077`(저장소 루트)으로 띄운 뒤 `tools/*.mjs` 헤드리스 크롬 검사기로 대신합니다.
> - `/스킬이름` 호출 = `.agents/skills/<스킬이름>/SKILL.md` 를 읽고 따릅니다. 프로젝트 지침 전문은 `AGENTS.md` → `.agents/EDUVIZ_GUIDE.md`.

# 수식 점검·수리 (formula-check)

작업 디렉터리 **/Users/quantcommander/EduViz**. 기준은 EDUVIZ_GUIDE.md §5.6-I(수식은 교재 모양으로 — MathML).
도구: `tools/mathml_check.py`(구조) · `tools/formula_flat_check.py`(코드식 표기) · `tools/formula_shots.mjs`(접촉 시트).

## 0단계. 공용 원인 먼저
**여러 페이지에서 같은 모양으로 깨지면 개별 수식이 아니라 공용 CSS 를 의심한다**(`adp/tutor.js` 등 공용 스크립트·스타일). 수식 한 편씩 고치기 전에 두세 페이지를 시트로 찍어 공통점부터 본다.
- 실제 사례(2026-12-08): `tutor.js` 의 `math[display=block]{display:block}` 때문에 글자가 세로로 한 줄씩 쌓이고 분수선이 화면 폭까지 늘어났다 → `display:block math` 로 수정. `math` 요소의 display 는 덮어쓰지 않는다.
- 공용 원인이면 공용 파일을 한 번 고치고 1단계부터 다시 돌린다. 개별 수리는 그 뒤.

## 1단계. 기계 검사 (LLM 0토큰)
```
python3 tools/mathml_check.py                 # 구조(자식 수) + math display 덮어쓰기. 위반 0 이어야 함
python3 tools/formula_flat_check.py [파일...]  # 코드식 표기. 인자 없으면 전 트랙 전수
```
- `formula_flat_check` 출력: `파일:줄 [필수|판단:유형] 문맥`. **필수**(`^`·`_`·`e^`)는 0 이어야 통과(종료코드 1). **판단**(긴 평문 분수·근호·`sqrt(`·`exp(`·`Σ(`)은 목록만 — 사람이 보고 2단계 기준으로 결정한다.
- 제외 대상: `<pre>`·`<code>`·`<math>`·URL·태그 속성, 파이썬 코드 조각 문자열. 그래도 `c_fn` 같은 변수명이 걸릴 수 있으니 문맥을 보고 가린다.

## 2단계. 고치기 기준
| 증상 | 고치는 법 |
|---|---|
| 본문의 `x^2`·`x_i` | `<sup>`·`<sub>` (예: `x<sup>2</sup>`) |
| JS 가 `textContent` 로 넣는 문자열 | `innerHTML` 로 바꿔 `<sup>/<sub>` 사용, 또는 유니코드 위첨자(², ³, ⁻¹). **문자 아래첨자(ᵢ ⱼ ₙ) 금지** — 첨자가 필요하면 `<sub>`, 숫자 아래첨자(₀ ₁)만 허용 |
| 겹친 괄호가 있는 긴 등식 | `<div class="eq"><math display="block">` 으로 분리 |
| 짧은 평문(`1/n`, `√2`, `Σ(x − x̄)²`) | **그대로 둔다**(과잉 수정 금지) |
| 괄호가 세로로 늘어나 커짐 | `<mo stretchy="false">(</mo>` |
| 분수·행렬 옆 괄호가 작게 붙음(위첨자가 붕 뜸) | 분수(`mfrac`)·행렬(`mtable`)을 감싸는 괄호만은 `<mo>(</mo>` — 늘어나야 맞다(2026-12-09, 53곳) |
| 굵은 글자(벡터·행렬) | `mathvariant="bold"` 금지 — 유니코드 수학 굵은 글자(𝐚 𝐀 𝚺 𝛍)를 `<mi>` 에 직접 |
| `math` 의 display 덮어쓰기 | 금지(`display:block math` 선택자만) |
| 가운뎃점 `⋅`·`·` 간격이 한쪽만 벌어짐(크롬 연산자 사전) | 모든 `<mo>⋅</mo>` 에 `lspace="0.17em" rspace="0.17em"`. **근호 바로 뒤**는 근호 글리프 오른쪽 여백이 따로 있어 `lspace="0" rspace="0.2em"` |
| 함수 이름과 인자가 붙음(`sinθ`, `sin²θ`, `asinB`) | 크롬은 `&#x2061;` 에 간격을 주지 않는다 → 함수 이름(또는 `sin²` 같은 msup 덩어리) 뒤 `<mo>&#x2061;</mo><mspace width="0.17em"/>`, 변수 뒤 함수 이름 앞 `<mo>&#x2062;</mo><mspace width="0.17em"/>`. 여는 괄호 앞에는 넣지 않는다. **msup/msub 의 첫 자식 안에 넣으면 구조 위반**이므로 덩어리 밖에 넣는다 |
| 분수 속 분수가 11px 미만으로 작아짐 | 안쪽 `<mfrac>` 을 `<mstyle displaystyle="true" scriptlevel="0">` 로 감싼다 |
| lim 아래 글자가 치우침 | `<munder><mo movablelimits="false">lim</mo>…</munder>` |
| 지수 속 분수가 너무 작아짐 | 분수를 `/` 로 쓴다(`e<sup>−x/2</sup>`) |

## 3단계. 눈 검사 (접촉 시트)
로컬 서버를 저장소 루트에서 띄워 둔다(`python3 -m http.server 8077`, `.claude/launch.json` 과 동일).
```
node tools/formula_shots.mjs mathlab/labs/0008-*.html [--dark] [--out 폴더] [--base http://localhost:8077] [--port 9355]
```
- 페이지의 모든 `math` 를 잘라 찍어 한 장 24개 시트(라벨 `파일:순번`)로 묶는다. 기본 저장 위치 = 임시폴더 `formula_shots/`(저장소 밖). 서비스워커 캐시는 `?cb=` 로 피한다. 끝나면 크롬이 종료된다.
- 시트를 **Read 로 열어** 점검표를 훑는다. **라이트·다크 둘 다.**
  1) 글자가 세로로 한 줄씩 쌓임 2) 괄호가 과하게 큼 3) 첨자·지수 위치 어긋남 4) 숫자 자리가 비어 있음 5) `NaN`·`undefined` 6) 두부 글자(□) 7) 기호 사이 간격 이상 8) 글자가 11px 미만으로 작아 안 읽힘 9) 오른쪽·아래가 잘림 10) 식이 `log_b` 처럼 일부만 나오고 끊김.
- 의심 수식은 시트 라벨의 순번으로 `document.querySelectorAll('math')[순번]` 을 찾아 원문을 연다.

## 4단계. 마무리
1) `python3 tools/mathml_check.py` · `python3 tools/formula_flat_check.py` 재실행(필수 0).
2) `node tools/ui_check.mjs <파일>` — **PC·모바일 모두 ✅**(겹침·잘림·스크립트 오류).
3) 서비스워커 `CACHE_NAME` 올리기 — 공용 파일·페이지가 바뀌면 해당 트랙의 `sw.js`(adp·mathlab·calclab·bda).
4) `version.json` 범프(EDUVIZ_GUIDE.md §5) 후 커밋·push.

## 대량일 때 (Advisor 운영)
Advisor 는 직접 고치지 않는다. 트랙별(수학·미적분·빅데이터·ADP·Agent Lab)로 `implementer`(Sonnet)에게 나눠 맡기고 **검증만** 한다(전역 지침의 사용량 보호). 구간끼리 파일이 겹치지 않게 나눈다.
위임 브리프에 반드시 넣을 것:
- 이 SKILL 의 1~4단계와 2단계 표(과잉 수정 금지 포함).
- 셸 규칙: `rm` 에 변수 경로 금지(리터럴 절대경로 또는 덮어쓰기), `find -delete` 금지, `sudo`·`chmod 777`·`git push --force`·`curl | sh` 금지. 커밋은 Advisor 가 한다.
- 화면 글에 수정 흔적·제작 이야기를 쓰지 않는다(EDUVIZ_GUIDE.md §1-8).
- 반환물: 고친 파일·건수, 두 검사기 결과(필수 0), 시트 경로, ui_check 결과.
Advisor 검증: 두 검사기를 직접 재실행하고, 시트 표본(라이트·다크)을 Read 로 확인한 뒤 판정한다.
