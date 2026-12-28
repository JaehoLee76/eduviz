---
name: natural-korean
description: EduViz 문서형 학습 페이지(pylab·ailab·physlab·mathlab·calclab·bda·adp·agentlab)에 글을 쓰거나 고칠 때 어색한(번역투·자작 조어·은유) 낱말을 자연스러운 한글로 바꾸고, 낯선 용어는 처음 나오는 자리에 영어를 병기하는 절차. 새 편 제작·수정 때 글을 쓰기 전과 커밋 전, 사령관이 「어색한 낱말」「영어 병기」를 지적할 때 호출. 쓰지 않는 경우 - 터미널 답변 속 수식(=math-notation), 캔버스 안 그림 글자, 코드·출력 블록.
---

> **ChatGPT(Codex) 적용 메모** — 이 스킬은 Claude Code 용 원본(`.claude/skills/`)을 옮긴 것입니다. 본문의 Claude 전용 표현은 이렇게 읽으세요.
> - `Advisor` = 지금 작업하는 메인 세션(나). `implementer`(Sonnet)·`worker`(Haiku)·`Agent` 위임 = 하위 작업 분담이 가능하면 그렇게 하고, 아니면 같은 단계를 직접 순서대로 수행합니다. 위임하라는 대목도 **검증 기준은 그대로** 지킵니다.
> - `preview_start`·`preview_eval`·`preview_screenshot` = `python3 -m http.server 8077`(저장소 루트)으로 띄운 뒤 `tools/*.mjs` 헤드리스 크롬 검사기로 대신합니다.
> - `/스킬이름` 호출 = `.agents/skills/<스킬이름>/SKILL.md` 를 읽고 따릅니다. 프로젝트 지침 전문은 `AGENTS.md` → `.agents/EDUVIZ_GUIDE.md`.

# 자연스러운 한글 + 영어 병기 (natural-korean)

사령관 지시(2026-12-10): 어색한 한글 낱말은 자연스러운 한글로 바꾸고, 꼭 써야 하는 낯선 한글 용어는 영어를 병기한다(예: 낱말 가방 (bag of words)).
전역 지침 「어휘」 절(일상어 우선, 써야 하면 영어 병기)의 문서형 적용판이다.

## 원칙
1. 자연스러운 한국어로 쓴다. 한국 개발자·교과서가 실제로 쓰는 말을 따른다(리스트·인덱스·슬라이더 같은 음차 포함).
2. 표준 용어가 있으면 표준 용어를 쓴다(표준편차·기울기·오차·임계값). 쉬운 설명은 새 이름이 아니라 기본 용어 위에서 한다.
3. 자작 비유어·은유(읽기 칸·갚다·재는 자·손잡이·착지)로 표준 용어 자리를 채우지 않는다. 비유는 다리일 뿐 이름이 아니다.
4. 낯선 용어는 각 페이지에서 처음 나오는 자리에 「낱말 (english)」로 병기한다. 한 페이지에 한 번이면 된다.
5. 같은 것을 트랙마다·절마다 다른 이름으로 부르지 않는다(§5.6 C2).

## 절차
1. 쓰기 전: `tools/vocab_glossary.json` 을 훑어 그 편에서 쓸 개념의 항목이 있는지 본다(replace=바꿀 말, gloss=병기할 영어).
2. 쓴 뒤: `python3 tools/vocab_check.py <파일>` 이 위반 0 이어야 한다(인자 없이 돌리면 8트랙 전체).
3. 사전에 없는 어색한 낱말을 만나면(독자가 뜻을 물을 법한 말, 자작 은유, 표준어가 따로 있는 풀이말) `tools/vocab_glossary.json` 에 항목을 추가한다. 필드: term · action(replace|gloss) · to 또는 en · tracks · note · 선택 match(정규식)·context_regex(앞뒤 40자 조건).
4. 뜻이 둘 이상인 낱말(막대=슬라이더/막대그래프, 문턱=임계값/문턱 진동수)은 match·context_regex·tracks 로 좁혀 오탐을 막는다. 표준어는 사전에 넣지 않는다.
5. 화면 단추 글자·JS 문자열도 같은 규칙이다(예: 「한 칸 앞으로」 단추 글자는 JS 안에 있어 검사기가 못 본다 — 바꿀 때 함께 고친다).

## 위치
- 사전: `tools/vocab_glossary.json` · 검사기: `tools/vocab_check.py` (표준 라이브러리만, 위반 시 종료 코드 1).
- 검사 대상 본문 = script·style·pre·code 를 뺀 텍스트 + 화면에 보이는 속성값(data-q·title 등).
