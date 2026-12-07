# SESSION_HANDOFF — 지금 손 위치 (덮어쓰기)

- **언제**: 2026-12-04, 주간 사용량 보호 지시로 작업 중단·정리.
- **무엇을 하던 중**: 장면형 → 문서형 변환, 수학 트랙(mathlab) 진행 중. 한 장 = 제작(Sonnet) → 등록·배포 → 학습자 1라운드 → 교사 T1 → Advisor 검증·배포(2라운드 생략).
- **정확한 위치**: 수학 0~21장(0001~0022) 배포·토론 완료. 22장 일차변환(0023) 배포(8b0c3c3, 심화 그람-슈미트 포함), 학습자 진행 중(debate/0023.md). 0023 의 다음 장 링크는 아직 ../../math.html#scene=ch23_01(「대화형 장면으로 이어집니다」 표기 — 등록 때 표기도 지울 것). ★등록 스크립트가 content/chN.json·math_br.json 도 고치므로 등록 커밋에 함께. ★등록 때 다른 편의 scene=chN_ 참조를 전 편 grep 해 문서형 절로.
- **등록 방법**: python3 tools/doc_register.py mathlab NO FILE N장 "TYPE" "TITLE" "SUB" "DESC" N "XSUB" + mathlab/labs 전체에서 ../../math.html#scene=chN_01 링크를 문서로 교체. 등록 전 확인: 전역 후크(window.MATHLAB) 0, color-scheme 3, 「장면형」 단정 0, 파서 0x 줄·.5 정규식·π·끝 쉼표 줄. 체크리스트 _content/수학/_teach/CONVERSION_TEMPLATE_MATH.md(8장 토론 교훈까지 추가됨).
- **다음 한 걸음**: 22장 교사 → 배포 → 23장 수론 제작(0024, content/ch23.json) → 등록 + 링크 교체 → 학습자 → 교사. 한 번에 한 장씩. 26장(0027)까지, 그 뒤 물리 → 알고리즘 → AI → 파이썬 → C++ → 산업위생.
- **열린 질문**: 사용량 — 한 장당 Sonnet 3회(제작·학습자·교사, 각 15~30만 토큰). 사령관이 재개를 지시하면 한 번에 한두 장씩 진행.
