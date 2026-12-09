# SESSION_HANDOFF — 지금 손 위치 한 장

- **언제**: 2026-12-09 (인공지능 트랙 0~16장 문서형 완료·배포 직후, 커밋 bf77498·9fb19db)
- **무엇을 하던 중**: 다음 트랙 = 파이썬 for AI 문서형 전환 착수. 표·수식·애니메이션 전 트랙 점검은 완료(스킬 /render-check·/doc-table-layout·/formula-check).
- **정확한 위치**:
  - 설계서 `_content/파이썬/_teach/CONVERSION_TEMPLATE_PY.md`(핵심 = 코드 추적 상자, 화면 출력은 CPython 과 글자 단위 일치, 코드 블록은 실행한 것만).
  - 공정 브리프 = 스크래치패드 `pybrief/`(build/learn/teach.md, AI 브리프에서 sed 로 파생). AI 쪽 `aibrief/`(swap_links.py·stage_ai.py 는 ailab 전용 — 파이썬용은 경로만 바꿔 복제 필요).
  - 진행: pylab 뼈대(허브·labs.js·sw.js·tutor.js 배선·tools 트랙 목록) + 0장 인트로(귀도) 제작 중 / 1장 변수·타입 제작 중(0장 완성 후 착수).
  - 배포 때 Advisor 할 일: home.html 파이썬 카드 → pylab/index.html, 장면형 링크 ../../python.html#scene=pyN 교체.
- **다음 한 걸음**: 0·1장 제작 보고 → 학습자 → 교사 → 감사 → 배포 → 2장부터 차례로.
- **열린 질문**: 없음.
