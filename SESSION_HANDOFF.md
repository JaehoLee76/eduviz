# SESSION_HANDOFF — 지금 손 위치 (덮어쓰기)

- **언제**: 2026-12-04, 주간 사용량 보호 지시로 작업 중단·정리.
- **무엇을 하던 중**: 장면형 → 문서형 변환, 수학 트랙(mathlab) 진행 중. 한 장 = 제작(Sonnet) → 등록·배포 → 학습자 1라운드 → 교사 T1 → Advisor 검증·배포(2라운드 생략).
- **정확한 위치**: 수학 0~10장(0001~0011) 배포·토론 완료. 11장 공간도형(0012) 배포(f2cb3c4), 학습자 진행 중(debate/0012.md). 12장(0013) 미착수.
- **등록 방법**: python3 tools/doc_register.py mathlab NO FILE N장 "TYPE" "TITLE" "SUB" "DESC" N "XSUB" + mathlab/labs 전체에서 ../../math.html#scene=chN_01 링크를 문서로 교체. 등록 전 확인: 전역 후크(window.MATHLAB) 0, color-scheme 3, 「장면형」 단정 0, 파서 0x 줄·.5 정규식·π·끝 쉼표 줄. 체크리스트 _content/수학/_teach/CONVERSION_TEMPLATE_MATH.md(8장 토론 교훈까지 추가됨).
- **다음 한 걸음**: 11장 교사 → 배포 → 12장 제작(0013, content/ch12.json) → 등록 + 0012 의 ch12_01 링크 교체 → 학습자 → 교사. 한 번에 한 장씩. 26장(0027)까지, 그 뒤 물리 → 알고리즘 → AI → 파이썬 → C++ → 산업위생.
- **열린 질문**: 사용량 — 한 장당 Sonnet 3회(제작·학습자·교사, 각 15~30만 토큰). 사령관이 재개를 지시하면 한 번에 한두 장씩 진행.
