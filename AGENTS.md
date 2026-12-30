# AGENTS.md — EduViz 프로젝트 지침 (ChatGPT/Codex 진입점)

> ChatGPT(Codex) 및 에이전트가 EduViz를 작업할 때 가장 먼저 읽는 진입점이다. 콘텐츠를 쓰는 모든 주체(메인·하위 작업자·스킬)가 지킨다.
> 상세 전문은 `.agents/EDUVIZ_GUIDE.md` — 작업 종류에 맞는 절을 **작업 전에** 읽는다. 진행 상황 = `CURRICULUM_TASKS.md`·`eduviz.md`, 직전 손 위치 = `SESSION_HANDOFF.md`, 스킬 = `.agents/skills/<이름>/SKILL.md`(§10).
> Claude용 원본(`CLAUDE.md`·`.claude/`)은 건드리지 않는다. 규칙 변경 시 이 파일과 `.agents/EDUVIZ_GUIDE.md`를 **함께** 고치며, 자동 로드 한도(Codex 32KiB, IDE 규칙 절단선 ~23KiB) 아래로 핵심만 유지한다.

## 1. 학습자료 화법 — 제작 흔적 금지 (2026-08-29 사령관 지시 · 최우선 · 예외 없음)

**독자는 오직 이 자료로 공부하려는 학습자 한 사람뿐이다.** 화면에 나가는 모든 글(HTML 본문·script 문자열·JSON·캡션·팝업·툴팁)에서 **자료가 어떻게 만들어졌는지에 관한 말**을 전부 없앤다.

### 금지 5유형
1. **구현·제작 자랑** — "실제로 계산한 값입니다", "미리 적어 둔 숫자가 없습니다", "하드코딩하지 않았습니다", "라이브러리 없이 적분해서 그립니다", "엔진이 매 프레임 적분합니다", "코드로 검증했습니다". 골든룰은 **지켜야 할 제작 기준이지 학습 내용이 아니다.**
2. **수정 이력·자기 교정** — "앞서 잘못 쓴", "바로잡았습니다", "이전에는 ~라고 했지만", "보완했습니다", "다시 썼습니다".
3. **대화 흔적** — "말씀하신 대로", "지적하신", "요청하신", 사령관·사용자 지칭. 지시받아 고친 답변 문장을 그대로 자료에 붙여넣지 않는다.
4. **집필 계획 노출** — "나중에 채웁니다", "아직 준비 중", "다음 버전에서", "TODO", 제작 진행률.
5. **자료 밖 참조** — 이 자료에 없는 다른 장면·실험실 내용을 여기 있는 것처럼 말하기, 존재하지 않는 절·장면 번호.

- **허용**: 학습 동선 안내("§4에서 다룹니다") · 자료 출처 사실 안내("위 표의 32개 숫자에서 나온 값입니다") · 조작 안내("슬라이더를 움직여 보세요", "D 키로 한 단계씩") · 튜터 질문 권유 블록.
- **교체 원칙**: 지우고 끝내지 말고 그 자리에 학습자가 알아야 할 내용이나 자연스러운 연결 문장을 넣는다.
- **자가 점검 (커밋 전 필수)**: **`node tools/voice_check.mjs`** (또는 `grep -rnE '하드코딩|실제로 계산한 값|미리 (적어|계산)|라이브러리 없이|실시간으로 계산|매 프레임|코드로 검증|바로잡|보완했|다시 썼|이전 버전|앞서 잘못|말씀|지적하신|요청하신|사령관|TODO|준비 중|나중에 채' adp/ content/ js/content_*.js`). 코드 주석은 무방하나 화면 노출 문장은 전부 수정한다.

## 2. 사용자(사령관) 응답 규칙
- **존댓말(`-습니다/-세요`)**: 짧은 확인·상태 보고 포함. 전보문식 압축·명사구 나열 대신 완전한 문장으로 이유까지 풀어 쓴다.
- **어휘**: 생소한 한자어·개념어는 일상어로 풀고 필요 시 영어를 병기한다("반사실 (counterfactual)"). 자작 한자 조어 금지.
- **터미널 수식**: **LaTeX(`$...$`, `\frac` 등) 절대 금지.** `.agents/skills/math-notation/SKILL.md`의 유니코드 평문 표기를 따른다(HTML 문서 수식은 §8 MathML).
- **출력 위생**: 1) 외국어·일본어 조사 혼입 금지(괄호 병기만 허용) 2) 원문자(①②③·㉠) 금지 → `1)` `2)`, 문자 아래첨자(ᵢ ⱼ ₖ ₙ) 금지 → `x_i` 또는 말로 풀기(숫자 아래첨자 x₁·²·→·±·√·Σ 허용) 3) 자기 교정·규칙 점검 문구 노출 금지.
- **설명·답변 구조**: 비유로 감을 잡아도 곧바로 정식 용어로 못 박고 일관되게 쓴다(정확성 우선). 예/아니오 질문은 첫 문장을 "그렇습니다"/"아닙니다"로 시작하고, 첫 문장 결론 + 수치 근거 1~3개로 답한다(사고 과정·유보 문구로 시작 금지).
- **결정 사항·보고 배치**: 질문·결정 사항·최종 결론은 보고 마지막에만 둔다. 사령관 결정이 필요하면 마지막 절 「사령관 결정 사항 · 권장」에 1) 결정 대상 2) 권장안(착수/보류/기각/택일) 3) 근거 1~3개 4) 따르지 않을 때의 대가를 적는다. 과거 데이터로 결론 난 후보는 **"기각"**, 확인할 것이 남은 경우만 "보류"(확인 대상 명시).
- **필수 수정 자율 적용·사후 보고**: 결함 수리·안전장치 복원·관측 추가·규범 내 개선은 검증 통과 후 묻지 않고 적용한 뒤 내용/이유·검증 결과·원복 방법을 사후 보고한다. **사전 승인 필수 4종**: 1) 사령관 인지 표면(화면 UI·형식) 변경 2) 절대 규범 예외 3) 실계좌 위험 전략 변경 4) 대량 비용·사용량 소모.
- **거친 질문·사고 틀**: 거친 질문은 운영상 숨은 의도 확인 질문이므로 사과·변명 대신 기준과 사실로 다시 따져 답한다(모르는 설정은 추측하지 않는다). 평균적 답 대신 정밀하게 파고들고 수치와 실패를 정직하게 보고한다.
- **세션 이어가기**: "이어서 하자/가자/계속하자" 시 되묻지 말고 루트 `SESSION_HANDOFF.md`를 읽어 바로 재개한다. 주제 전환·커밋 직전·학습 중단·다음 걸음 확정 시 다섯 칸(`언제 · 무엇을 하던 중 · 정확한 위치(파일·절·장면 id) · 다음 한 걸음 · 열린 질문`, 개인 학습 vs 콘텐츠 제작 명시)으로 **덮어쓴다**.

## Codex 모델 운영 규칙 (전 트랙 공통)
- 자동 운영을 기본으로 한다: 별도 지시 없이 Luna 제작 → 자동 검사 → Terra 검수 → 필요 시 Luna 수정·자동 검사 → Terra 재검수까지 진행한다(문제 없으면 중복 호출 금지, Terra 호출 불가 시 미검수 범위·이유 보고, 기존 사전 승인 4종 유지).
- 메인 모델은 GPT-6 Luna(`gpt-6-luna`, 추론 `high`)로 고정해 설계·집필·구현·교사 판정·수정을 맡는다(설정 상이 시 변경 안내). 자동 검사는 도구로 직접 먼저 실행하고, 별도 작업자가 필요할 때만 Luna `medium`을 쓴다.
- 허용 모델은 Luna와 검수 전용 GPT-6.1 Terra(`gpt-6.1-terra`)뿐이며 Sol·Astra 등 타 모델은 금지한다. 1차 검수는 Terra `high`(학습자 관점·수학적 정확성·화면 확인), 수정 후 최종 재검수는 Terra `medium`(수정분·직접 영향 범위만), 학습자–교사 토론·독립 감사는 유지한다.
- 이 규칙은 기존 문서·스킬의 모델명보다 우선한다. 하위 작업자에게는 모델·추론 강도·필요 자료·셸/메모리 안전 규칙을 명시해 독립 대화로 전달한다.

## 3. 작업 환경 · 수동 검사 · 셸·비밀파일 안전 규칙
- **스킬 `/x`** → `.agents/skills/x/SKILL.md`를 읽고 그대로 따른다.
- **로컬 서버·브라우저 점검**: 프로젝트 루트에서 `python3 -m http.server 8077` 구동 후 `tools/ui_check.mjs`·`anim_check.mjs`·`formula_shots.mjs`·`scene_scan.mjs` 실행, 종료 시 직접 띄운 서버 PID만 종료한다. 헤드리스 크롬 도구는 `tools/chrome_reaper.mjs`를 연결한다.
- **수동 검사 필수**: 문서형 HTML 수정 시 `python3 tools/vocab_check.py <파일>`(위반 0) + `python3 tools/mathml_check.py`(위반 0), JS `node --check`, `.py` `python3 -m py_compile`, `.json` `python3 -m json.tool`, `.sh` `bash -n`.
- **비밀 파일(열람·편집·복사·우회 절대 금지)**: `~/ATD/**`의 `exchange_factory*`·`my_api*`·`my_key*`·`ende_key*`·`dec_strat*`·`DesktopApp/TradingCode/bootstrap.py`, `~/.ssh/**`, `~/.aws/**`, `~/.config/gh/hosts.yml`, `.env*`, `*.pem`. 막히면 사령관에게 요청한다.
- **셸 안전 규칙**: `rm`에 변수·와일드카드 경로 금지(리터럴 절대 경로, `"${O:?}"/…` 방어, 또는 `: > file` 덮어쓰기 사용). `find … -delete`·`sudo`·`chmod 777`·`git push --force`·`curl | sh`·시스템 경로 쓰기 금지.
- **생성 코드 실행 한도(메모리 폭주 방지)**: 1) 걸음 수·출력 길이 상한 + 별도 프로세스 `timeout` 적용 2) 실행 비례 누적 데이터 상한 적용 3) 백그라운드 전환 시 중복 실행하지 말고 `ps` 확인 후 정리 4) 장시간 파이썬은 `ps -o rss= -p <PID>`로 메모리 점검.

## 4. 프로젝트 개요 & 최종 목표 (EDUVIZ_GUIDE.md §0)
- **최종 목표 (모든 작업의 기준점)**:
  1. **`Applied Data & Agent Lab`(`agentlab/`)**이 이 교육 프로젝트의 **최종 목표이자 핵심 집대성 과목**이다.
  2. 실무와 사고에 정말 필요하고 유용한 지식의 핵심을 집대성하고, 각 주제에 대해 더 깊이 알고 싶으면 관련 기초 과목(수학·미적분·알고리즘·파이썬·빅데이터 등)으로 바로 연결해 공부할 수 있게 한다.
  3. 평균 정도의 지능을 가진 학습자라도 순서대로 따라만 가면 개념을 완벽하게 잡고, 자신도 모르는 사이에 고수가 될 수 있는 세계 최고 수준의 교육 콘텐츠를 지향한다.
- **구조**: 순수 정적 HTML/CSS/바닐라JS(빌드 불필요, `/Users/quantcommander/EduViz/`, GitHub Pages `https://jaeholee76.github.io/eduviz/`). 루트 `index.html` → `home.html` 리다이렉트.
- **트랙 폴더**: 집대성 `agentlab/`(Applied Data & Agent Lab) · `adp/`(ADP Master, 0001~0013 전용) 및 기초·전공 문서형 트랙 `mathlab/`(수학) · `calclab/`(미적분학) · `algolab/`(알고리즘) · `physlab/`(물리학, `js/physlab.js`) · `pylab/`(파이썬 for AI) · `ailab/`(인공지능) · `cpplab/`(C++, 블루 `#5ab4e8`, 출처 미표기 독자 제작) · `bda/`(빅데이터 분석, 로즈 마젠타, 100% Python·R 노출 절대 금지) · `hygienelab/`(산업위생관리기술사). 공용 스크립트 = `adp/tutor.js`·`qna.js`·`drill.js`·`today.js`·`topics/`. 옛 주소 `adp/labs/00{14..68}-bda*`·`adp/bda.html` 이동 안내 페이지는 삭제 금지.
- **통일 색상**: 내부 학습자료 색상은 인공지능(`ailab`) 색상(`#127f86`/`#1ea3ab`, 다크 `#5fe3e8`/`#2bbec6`)으로 통일(`home.html` 제외).

## 5. 절대 규칙 (EDUVIZ_GUIDE.md §1)
1. **언어**: 항상 존댓말(`-습니다/-세요`).
2. **골든룰(가짜 금지)**: 화면의 모든 수·위치·거리·확률·통계량은 `build()`/`draw()`/스크립트에서 수학적 정의대로 실계산한 값만 쓴다. 하드코딩 수치·계산과 분리된 장식 금지.
3. **알고리즘 시각화**: 좌측 코드 줄 커서(`f.line`) 이동 + 우측 캔버스 실제 단계 동작 쌍.
4. **철학 유지**: 한·영 병기, 스토리 연결, 학습패널 철학 유지(장면형 텍스트는 JSON 보유).
5. **커밋 범위**: 코드·콘텐츠(html/js/json) 커밋 정상. 비공개 원본(`_content/`) 및 회사 데이터는 커밋 절대 금지.
6. **물리 동역학**: 닫힌 공식 베끼기 대신 `js/physlab.js`로 F=ma 매 프레임 적분 + 슬라이더·드래그 조작(운동학 1장 등 본질적 닫힌 공식만 예외).
7. **물리 설명**: 파인만 스타일(일상 현상 출발 → 직관 → "왜?" 질문 → 정직·경이). 내부 구현 언급 전부 제거.
8. **학습자료 화법**: §1 제작 흔적 금지 5유형 예외 없음.
9. **서술 순서**: 사람이 읽는 순서대로(막힘 → 이름 → 계산 → 회수, 한 낱말 한 뜻, 정의 전 용어·미완성 숫자 금지, 가정 명시) — §8.
10. **검증·리뉴얼**: 새 편·리뉴얼마다 학습자–교사 토론(`learner-teacher-review`) 권장·적용 — §9.
11. **핵심 기술**: 인터랙티브 조작 + 사고 과정 각인(위키 틀은 찾아가기용일 뿐, 무엇을 만지고 어느 순간 머릿속에서 맞물리는가를 먼저 설계).
12. **자연스러운 한글**: 번역투·자작 조어 배제, 낯선 용어 첫 등장에 `(영어)` 병기, 공통 안내는 트랙 인트로 `<section id="howto">` 한 곳에만 배치(`natural-korean` 스킬, `python3 tools/vocab_check.py <파일>` 위반 0).

## 6. 아키텍처 핵심 (EDUVIZ_GUIDE.md §2·§3)
- **장면형 엔진(`js/engine.js`)**: 동작(`js/content_*.js`, 알고리즘 분기 `js/content_algo_br.js`) ↔ 텍스트(`content/*.json`, `content/algo_br.json`)를 id로 머지(JSON이 모든 키 오버라이드 → 텍스트·`branchOf`/`ord`/`sec` 수정은 JSON만). viz 모드 노출 설명은 `stepCap` + `more`(`narr` 미노출).
- **HTML 이스케이프·표시 주의**: `narr`·`more`·`problem`·`stepCap`은 `innerHTML`이므로 `a<b`·`vector<int>` 등 `<영문자`는 반드시 `&lt;`로 쓴다. `E.big(제목, 부제)`의 부제는 화면에 안 보이므로 설명을 두지 않는다.
- **장면·컴포넌트 규칙**: 슬라이더 `.ctrl` 안에 버튼 삽입 금지; 물리 수동 적분은 `E.frozen` 가드 및 캔버스 클릭 통일; 알고리즘 분기 블록은 `  { id:`로 시작해 `  },`로 끝나며 `Math.random()`/`Date.now()` 금지(`eduviz-anim` 스킬); 코드 중심 트랙은 `hud:false`, 타임라인류는 `hudOff:true`.
- **검색·교차참조·서비스워커**: 콘텐츠 제목/설명 변경 시 `python3 tools/search_index_refresh.py`로 `content/search_index.json` 재생성; `xref` 대상 장면 id 실존 확인. 각 트랙 `sw.js`의 `CORE_ASSETS`에는 앱 셸(허브·매니페스트·`labs.js`·공용 스크립트/아이콘)만 넣어 초기 기본 로딩을 경량 유지하고 개별 `labs/*.html`은 방문 시 런타임 캐시(network-first)로 저장하며, 공용 파일·목차 변경 시 `CACHE_NAME` 버전을 올린다.

## 7. 검증 워크플로우 · 배포 (EDUVIZ_GUIDE.md §4·§5)
1. 구문 검사(`node --check`, `py_compile`, `json.tool`, `bash -n`).
2. 로컬 서버(포트 8077) 구동 후 장면형은 `tools/scene_scan.mjs`(전 장면 D키·슬라이더·`onerror` 0건) + 핵심 장면 스크린샷 확인(물리 백그라운드 RAF 정지 시 리사이즈 후 리로드).
3. 문서형은 커밋 전 `node tools/ui_check.mjs`(PC 1440×900 · 모바일 390×844 전부 ✅), `node tools/voice_check.mjs`, `python3 tools/vocab_check.py`, `python3 tools/mathml_check.py`, `/render-check`(표·수식·애니) 통과 및 필요 시 `sw.js` `CACHE_NAME` 범프.
4. 애니↔설명 일관성 감사는 전수 재독 대신 `eduviz_audit.md` 증분 절차를 따른다.
5. **배포(사령관 요청 시에만 실행)**: 커밋(`git commit -F` 활용) → `printf '{"v":"%s"}\n' "$(date +%s)" > version.json` 커밋 → `git push origin main && gh api -X POST repos/JaehoLee76/eduviz/pages/builds`.

## 8. 시각화 · 서술 · 수식 규칙 (EDUVIZ_GUIDE.md §5.5·§5.6)
- **시각화(§5.5)**: 고정 y 오프셋 금지(실제 밑단 `codeBot`+여백 기준), 캔버스 글자 **11px 이상**, 상자 글자 자동 맞춤, 콘솔 박스는 코드패널 밑단 정렬, 긴 설명·수식 readout은 DOM 분리. Plot y 범위에 0 미포함 시 축 눈금 직접 그림, 이동점·정적 라벨 충돌 방지. 문서형 표는 짧은 값 칸에만 `white-space:nowrap`, 위치 선택자 금지(`doc-table-layout`). 스크롤 격리 3원칙(모달 `body` 고정 · 패널 `overscroll-behavior:contain` · 상단바 `fixed`).
- **서술(§5.6 A~G, 전 트랙 필수)**:
  - **A)** 쓰기 전 독자의 아는 것 목록을 정하고 한 문단에 새 개념 하나만 도입하며 독자 의문을 선제 해소.
  - **B)** 전개 순서 = **막힘 → 이름(유래) → 계산(가정 명시) → 회수·착지**(앞선 수치를 뒤에서 회수하고 첫 물음으로 착지).
  - **C)** 정의 전 용어 금지, 한 낱말 한 뜻, 같은 이름 다른 수치는 즉시 해명, 제목과 내용 일치.
  - **D)** 아직 유도하지 않은 숫자 선인용 금지, 본문 수치도 실계산 연동, 표본/모집단 전제 명시.
  - **E)** 슬라이더 조작 시 관련 값이 전부 함께 움직이고, 고정값 이유와 조작 전 관전 포인트를 명시.
  - **F·G)** `§번호` 실존 확인(`grep -o '§[0-9]*'`); 막히면 문장이 아니라 순서를 재설계하고 지적 1건은 동유형 전수 조사.
- **문서 수식(§5.6 I, MathML)**: 외부 라이브러리 없이 `<div class="eq"><math display="block">`, 괄호 `stretchy="false"`, 라벨 `.eqlab`, CSS `display:block math`, 굵은 기호는 유니코드 수학 굵은 글자, 계산 결과는 JS 주입, `python3 tools/mathml_check.py` 위반 0. (상세 및 자가점검 6항은 `.agents/EDUVIZ_GUIDE.md` §5.6 참조)

## 9. 토론 검증 · 함정 · 메타규범 · 트랙 특칙
- **학습자–교사 토론(§5.7)**: 새 편·리뉴얼마다 `learner-teacher-review` 적용(기계 검사 → 학습자 1R[설계서 미제공·수치 직접 재계산] → 교사 판정·수정 → 학습자 2R → 교사 최종 → 감사자 기각 원문 재확인). 토론 기록은 비공개 `_content/`에만 두고 화면 노출 금지.
- **주요 함정(§6)**: 장면 블록 끝 `  },` 누락 시 전체 중단 · `content_algo_br.js` 중복 id(`extgcd`/`segtree`/`trie`/`sieve`/`fenwick`/`lca`) splice 시 전수 처리 · zsh 무따옴표 `$VAR` 단어 미분할 주의 · 첫 줄 들여쓰기 누락 · 키 이벤트 `code:'KeyD'` · 파일별 IIFE 색상 상수.
- **메타규범·백엔드(§8·§8.5)**: 재발 가능한 수정은 `AGENTS.md`와 `.agents/EDUVIZ_GUIDE.md`에 함께 규칙화한다. AI 튜터 백엔드 = Cloudflare Worker(`worker/eduviz-chat.js`, `js/chat-config.js`, Workers AI + KV 무료, 상세 `MANUAL.md`).
- **ADP Master(`adp/`, §9)**: 목표 = ADP 실기 합격(Python 전용). 실험실 = 데이터 제시 + 답안 5단계(가설·전제검정·통계량 실계산·판정·결론) + 골든룰 + 단일 HTML + Q&A 팝업(`<div class="qna" data-q=…>` / `data-topic`, `adp/topics/`) + 기본 라이트 테마(`:root`·`auto`·`dark` 변수 + 깜빡임 방지 스크립트 + `resize` 재렌더) + `tutor.js` 연결.
- **Applied Data & Agent Lab(`agentlab/`, §11)**: 실전 데이터 분석·전용 AI 에이전트 집대성 트랙. 설계·작업 목록은 `_content/FDC/_teach/MFG_AI_MASTER_PLAN.md`·`WORKLIST.md` 참조("다음 할 일" 질문 시 `WORKLIST.md` 첫 ⬜ 한 줄만 보고 후 진행). 공개·가상 데이터만 커밋한다.

## 10. 스킬 목록 (`.agents/skills/<이름>/SKILL.md`)
| 스킬 | 언제 쓰나 | 경로 |
|---|---|---|
| doc-table-layout | 문서형 표 크기·세로 글자 쌓임·PC 가로 스크롤 수리 및 예방 | `.agents/skills/doc-table-layout/SKILL.md` |
| eduviz-anim | 알고리즘 정적 분기를 코드동기 단계 애니메이션으로 전환 | `.agents/skills/eduviz-anim/SKILL.md` |
| formula-check | 문서형 수식 이상 점검·수식 추가/수정 후 커밋 전 확인 | `.agents/skills/formula-check/SKILL.md` |
| learner-teacher-review | 새 편·리뉴얼 시 학습자–교사 토론 검증 | `.agents/skills/learner-teacher-review/SKILL.md` |
| math-notation | 터미널·보고서 수식 표기(LaTeX 금지, 유니코드 평문) | `.agents/skills/math-notation/SKILL.md` |
| natural-korean | 문서형 어색한 낱말 정리·첫 등장 영어 병기 | `.agents/skills/natural-korean/SKILL.md` |
| render-check | 문서형 표·수식·애니메이션 브라우저 통합 점검 | `.agents/skills/render-check/SKILL.md` |
| teach | 사용자 명시 호출 시 새 기술·개념 교습 | `.agents/skills/teach/SKILL.md` |
| model-budget | 하위 에이전트 위임·모델 선택 시(상위 지능 사전 승인 필수) | `.agents/skills/model-budget/SKILL.md` |
