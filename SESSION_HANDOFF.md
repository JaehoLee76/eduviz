# SESSION_HANDOFF — 지금 손 위치 (덮어쓰기)

- **언제**: 2026-12-08, 사령관 「작업 이어서 해라」로 재개.
- **무엇을 하던 중**: 장면형 → 문서형 변환, 수학 트랙(mathlab). 한 장 = 제작(Sonnet) → 등록·배포 → 학습자 1라운드 → 교사 T1 → Advisor 검증·배포(2라운드 생략).
- **정확한 위치**: 수학 0~26장(0001~0027) 전부 문서형 배포(242ac9b — 0장 정거장 표·옛 장면 링크까지 문서로 교체, 남은 장면 링크는 22장의 심화 math_br_cayley 하나). 0~25장 토론 완료, 26장 학습자 1라운드 진행 중(debate/0027.md).
- **등록 방법**: python3 tools/doc_register.py mathlab NO FILE N장 "TYPE" "TITLE" "SUB" "DESC" N "XSUB" + mathlab/labs 전체에서 ../../math.html#scene=ch24_01 링크(0024 의 160·183·421·422줄 등)를 문서로 교체하고 「아직 이 문서 모양이 아닌」 문구도 제거. 등록 스크립트가 content/chN.json·math_br.json 도 고치므로 함께 커밋. 0001 인트로의 「24장 집합론」 평문 언급 확인. 체크리스트 _content/수학/_teach/CONVERSION_TEMPLATE_MATH.md.
- **다음 한 걸음**: 26장 교사 T1 → Advisor 감사·배포 → 수학 트랙 마감 보고 → 물리 트랙 문서형 변환 착수(physlab 폴더, 본보기 = 물리 인트로·mathlab 틀, 템플릿 신설 필요).
- **열린 질문**: 사용량 — 한 장당 Sonnet 3회(각 15~30만 토큰).
