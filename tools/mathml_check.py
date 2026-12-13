#!/usr/bin/env python3
# 사용법: python3 tools/mathml_check.py [파일...]  (인자 없으면 calclab·mathlab·physlab·ailab·pylab·cpplab·algolab·adp·bda·agentlab 의 labs/*.html 과 adp/topics/*.js 전수) — msub/msup/mfrac/mroot/munder/mover 는 자식 2개, msubsup/munderover 는 3개여야 하며 위반이 있으면 종료코드 1.
import sys, re, glob
from html.parser import HTMLParser
TWO = {'msub','msup','mfrac','mroot','munder','mover'}
THREE = {'msubsup','munderover'}
VOID = {'br','img','hr','input','meta','link'}

class P(HTMLParser):
    def __init__(s, base):
        super().__init__(convert_charrefs=True); s.stack=[]; s.bad=[]; s.base=base
    def _open(s, tag):
        if s.stack: s.stack[-1][1]+=1
        s.stack.append([tag,0,s.getpos()])
    def _close(s, tag):
        # 맞는 태그를 찾을 때까지 닫음
        for i in range(len(s.stack)-1,-1,-1):
            if s.stack[i][0]==tag:
                while len(s.stack)>i: s._fin(s.stack.pop())
                return
    def _fin(s, e):
        tag,n,pos=e
        need = 2 if tag in TWO else 3 if tag in THREE else None
        if need and n!=need: s.bad.append((tag,n,pos))
    def handle_starttag(s, tag, attrs):
        if tag in VOID: return
        s._open(tag)
    def handle_startendtag(s, tag, attrs):
        if s.stack: s.stack[-1][1]+=1
    def handle_endtag(s, tag): s._close(tag)

def scan(path):
    txt=open(path,encoding='utf-8').read(); out=[]
    for m in re.finditer(r'<math\b.*?</math>', txt, re.S):
        blk=m.group(0); p=P(m.start()); p.feed(blk); p.close()
        while p.stack: p._fin(p.stack.pop())
        for tag,n,(ln,col) in p.bad:
            line=txt.count('\n',0,m.start())+ln
            seg=blk.split('\n')[ln-1][max(0,col-5):col+160]
            if n==0 and ("'+" in seg or "+'" in seg): continue  # JS 문자열 이어붙임으로 자식을 채우는 자리(정적 스캔 불가 — 렌더된 DOM 으로 확인)
            out.append((path,line,tag,n,seg.strip()))
    return out

files=sys.argv[1:] or sorted(sum([glob.glob(f'{d}/labs/*.html') for d in ('calclab','mathlab','physlab','ailab','pylab','cpplab','algolab','adp','bda','agentlab')],[])+glob.glob('adp/topics/*.js'))
bad=[]
for f in files: bad+=scan(f)
# 수식 표시 방식 덮어쓰기 검사: math 에 display:block/inline 을 주면 크롬이 수식 배치를 멈추고 글자를 한 줄씩 쌓는다(2026-12-08 사고). 반드시 'block math'/'inline math'.
for f in sorted(set(glob.glob('adp/*.js')+glob.glob('js/*.js')+files)):
    src=open(f,encoding='utf-8').read()
    for m in re.finditer(r'math[^{}<>\n]{0,40}\{[^}]*?display\s*:\s*(block|inline|inline-block|flex|grid)\s*[;}!]',src):
        bad.append((f,src.count('\n',0,m.start())+1,'css-display',0,m.group(0)[:120]))
for b in bad: print(f'{b[0]}:{b[1]} <{b[2]}> 자식 {b[3]}개 | {b[4]}')
print(f'위반 {len(bad)}건 / 파일 {len(files)}개')
sys.exit(1 if bad else 0)
