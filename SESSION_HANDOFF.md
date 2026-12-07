# SESSION_HANDOFF — 지금 손 위치 (덮어쓰기)

- **언제**: 2026-12-08, 사령관 「작업 이어서 해라」로 재개.
- **무엇을 하던 중**: 장면형 → 문서형 변환, 수학 트랙(mathlab). 한 장 = 제작(Sonnet) → 등록·배포 → 학습자 1라운드 → 교사 T1 → Advisor 검증·배포(2라운드 생략).
- **정확한 위치**: 수학 0~23장(0001~0024) 배포·토론 완료(23장 교사 반영 c726959, 판정 기록 debate/0024.md). 24장 집합론(0025-math24-set-theory.html) Sonnet 제작 중(아직 파일 미커밋·미등록).
- **등록 방법**: python3 tools/doc_register.py mathlab NO FILE N장 "TYPE" "TITLE" "SUB" "DESC" N "XSUB" + mathlab/labs 전체에서 ../../math.html#scene=ch24_01 링크(0024 의 160·183·421·422줄 등)를 문서로 교체하고 「아직 이 문서 모양이 아닌」 문구도 제거. 등록 스크립트가 content/chN.json·math_br.json 도 고치므로 함께 커밋. 0001 인트로의 「24장 집합론」 평문 언급 확인. 체크리스트 _content/수학/_teach/CONVERSION_TEMPLATE_MATH.md.
- **다음 한 걸음**: 0025 제작 결과 검증 → 등록·링크 교체·배포 → 학습자 → 교사. 그 뒤 25장(0026)·26장(0027), 이어 물리 → 알고리즘 → AI → 파이썬 → C++ → 산업위생.
- **열린 질문**: 사용량 — 한 장당 Sonnet 3회(각 15~30만 토큰).
