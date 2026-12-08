# SESSION_HANDOFF — 지금 손 위치 (덮어쓰기)

- **언제**: 2026-12-08 밤.
- **무엇을 하던 중**: 전 문서형 트랙 수식 수리 끝 → 물리 문서형 변환 착수 직전. 수식 수리 = 1) 공용 CSS `math[display=block]{display:block}` → `block math`(글자 세로 쌓임 원인, b86a957) 2) 본문 코드식 표기 `^`·`_` 전수 → sup/sub·display 블록 3) 화면 감사 7항목(가운뎃점 간격·분수 속 분수·함수 이름 간격·lim·크기·줄 간격) 4) 스킬 `/formula-check` + tools/formula_flat_check.py·formula_shots.mjs 신설.
- **정확한 위치**: 수식 쪽 남은 것 — agentlab 0205:902·961 `C_FA` 는 그 페이지의 정의된 용어 이름이라 의도적으로 유지(검사기 필수 2건). agentlab 0210 모바일 ui_check 상단바 넘침(수식과 무관, 이번 변경 전부터).
- **다음 한 걸음**: 물리 트랙 문서형 변환 착수 — physlab/ 폴더 신설(bda·mathlab 방식, CLAUDE.md §2 「문서형 트랙 위치」), tools/doc_register.py 에 physlab 설정 추가, 수학 템플릿(_content/수학/_teach/CONVERSION_TEMPLATE_MATH.md)을 바탕으로 CONVERSION_TEMPLATE_PHYS.md 작성(PhysLab 엔진 적분·파인만 화법 §1-6·7, 인트로는 시네마틱·엔드카드 보존 — 메모리 intro-pages-keep), 그다음 0장 인트로 → 1장부터 한 장씩. 새 편마다 `/formula-check` 도 돌린다.
- **열린 질문**: 사용량 — 한 장당 Sonnet 3회(각 15~35만 토큰). 물리는 14장 70장면 + 심화 29.
