# SESSION_HANDOFF — 지금 손 위치 한 장

- **언제**: 2026-12-10 (사령관: 반복 안내 인트로로 모으기 + 어색한 낱말·영어 병기 전 문서형 트랙 — 멈추지 말고 완료)
- **무엇을 하던 중**: 파이썬 for AI 트랙 문서형 전환(pylab). 0·1·2·3장 배포 완료. 사령관 지시 「2장 끝나면 일단 멈춰라」(Fable 작업 사용량 확보 — 전체 85% 근처) 로 정지. 4장(0005-py04-classes-modules)·5장(0006-py05-modern-python) 병렬 제작 중(브리프 pybrief/b4·b5.md, doc_register 는 /tmp/pyreg.lockdir 잠금).
- **정확한 위치**:
  - 설계서 `_content/파이썬/_teach/CONVERSION_TEMPLATE_PY.md`(§4 에 0·1·2장 교훈).
  - 공정 브리프 = 스크래치패드 `pybrief/`(build/learn/teach.md; learn 의 인물상은 코딩 처음 학습자로 고침). 스크래치패드가 지워졌으면 `aibrief` 와 같은 틀을 설계서에서 다시 만든다.
  - 틀 본보기 = `pylab/labs/0004-py03-control-functions.html`(해석기가 if·while·break·def·return·lambda·global 지원, 복귀 단계 표시).
  - 배포 순서: 감사(ui_check·anim_check·sweep) → 앞 장 다음 링크를 새 문서로(sed `../../python.html#scene=pyN_01`) → 커밋 → version 범프 → push → Pages.
- **다음 한 걸음**: 동시 진행 중 — 1) 파이썬 4·5장 제작(pybrief/b4·b5) 2) 반복 안내 → 인트로 #howto 이전(scratchpad dedup/<트랙>.md, ailab·physlab·mathlab·calclab·bda) 3) 어휘 사전·검사기·스킬 제작(vocab/glossary_brief.md → tools/vocab_glossary.json·tools/vocab_check.py·.claude/skills/natural-korean). 각 트랙 dedup 이 끝나면 그 트랙에 어휘 적용 에이전트(사전 기반) 투입 → 검증 → 트랙별 커밋. pylab·adp·agentlab 은 4·5장 배포 뒤 dedup+어휘. 그다음 파이썬 6장~.
- **열린 질문**: 없음.
