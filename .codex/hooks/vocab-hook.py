#!/usr/bin/env python3
"""PostToolUse(Edit|Write) 훅: 문서형 트랙 HTML 을 고치면 낱말 검사(tools/vocab_check.py)를 돌려
위반을 Claude 에게 돌려준다(막지 않음). 사령관 지시 2026-12-10 · CLAUDE.md §1-12 · 스킬 /natural-korean."""
import json, os, re, subprocess, sys
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)
fp = (d.get('tool_input') or {}).get('file_path') or ''
root = os.environ.get('CLAUDE_PROJECT_DIR') or d.get('cwd') or ''
if not re.search(r'/(cpplab|pylab|ailab|physlab|mathlab|calclab|bda|adp|agentlab)/(labs/)?[^/]+\.html$', fp):
    sys.exit(0)
chk = os.path.join(root, 'tools', 'vocab_check.py')
if not os.path.exists(chk) or not os.path.exists(fp):
    sys.exit(0)
try:
    r = subprocess.run([sys.executable, chk, fp], capture_output=True, text=True, timeout=30, cwd=root)
except Exception:
    sys.exit(0)
if r.returncode == 0:
    sys.exit(0)
lines = [l for l in r.stdout.splitlines() if l.strip()]
body = '\n'.join(lines[:25])
more = '' if len(lines) <= 26 else f'\n… 외 {len(lines)-26}줄'
msg = ('낱말 검사(/natural-korean, CLAUDE.md §1-12): 어색한 낱말·영어 병기 누락이 있습니다. '
       '문맥을 보고 자연스러운 한글로 고치거나 첫 자리에 「낱말(english)」로 병기하세요(사전 tools/vocab_glossary.json).\n'
       + body + more)
print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": msg}}, ensure_ascii=False))
sys.exit(0)
