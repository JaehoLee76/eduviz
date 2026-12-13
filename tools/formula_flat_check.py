#!/usr/bin/env python3
# 사용법: python3 tools/formula_flat_check.py [파일...]
# 인자 없으면 calclab·mathlab·physlab·ailab·pylab·cpplab·algolab·bda·agentlab 의 labs/*.html, adp/labs/00{01..13}-*.html, adp/topics/*.js 전수.
# 화면에 나가는 본문(과 script 안 화면용 문자열)에서 코드식 수식 표기(x^2, x_i, e^x …)를 찾는다.
# 제외: <pre>·<code>·<math>·<style>·<textarea>, 태그 속성(href/src 등), URL.
# 출력: 파일:줄 [유형] 문맥.  '필수' 가 하나라도 있으면 종료코드 1, '판단' 은 목록만(종료코드 무관).
import sys, re, glob, html

ROOT = __file__.rsplit('/tools/', 1)[0] if '/tools/' in __file__ else '.'
REQ = [  # 필수: 반드시 0
    ('caret', re.compile(r'[A-Za-z0-9)\]²]\^[\w(−\-]')),
    ('under', re.compile(r'(?<![\w.])[A-Za-zσμβαδ]_(?:\{|[\wσμ]{1,2}(?![A-Za-z]))')),
    ('exp^',  re.compile(r'\be\^(?!\{)')),  # ^{…} 는 캔버스 T() 위첨자 문법(정상)
]
JUDGE = [  # 판단: 사람이 보고 결정
    ('sqrt',   re.compile(r'sqrt\(|√\(')),
    ('exp()',  re.compile(r'\bexp\(')),
    ('longfrac', re.compile(r'\([^()\n]{3,}\)\s*/\s*\([^()\n]{3,}\)|\)\s*/\s*\(|[A-Za-z0-9²]\s*/\s*\([^()\n]{4,}\)')),
    ('sum',    re.compile(r'Σ\s*\(|∑')),
]
BLOCK = re.compile(r'<(pre|code|math|style|textarea)\b.*?</\1>', re.S | re.I)
SCRIPT = re.compile(r'<script\b[^>]*>(.*?)</script>', re.S | re.I)
STR = re.compile(r"""'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`""", re.S)
HANGUL = re.compile(r'[가-힣]')
CODEISH = re.compile(r'\\n|\bprint\(|\bimport \w|\bdef \w+\(|\bsns\.|\bplt\.|\bnp\.|\bpd\.|\bstats\.|\bsm\.|\bsklearn')
JSLINE = re.compile(r'>>>|Math\.|\bfunction\b|=>|\bvar \w|\bconst \w')
URL = re.compile(r'https?://\S+')

def default_files():
    fs = []
    for t in ('calclab', 'mathlab', 'physlab', 'ailab', 'pylab', 'cpplab', 'algolab', 'bda', 'agentlab'):
        fs += glob.glob(f'{ROOT}/{t}/labs/*.html')
    fs += [f for f in glob.glob(f'{ROOT}/adp/labs/*.html') if re.search(r'/00(0\d|1[0-3])-', f)]
    fs += glob.glob(f'{ROOT}/adp/topics/*.js')
    return sorted(fs)

def clean(frag):
    frag = BLOCK.sub(lambda m: ' ' * len(m.group(0)), frag)   # 길이 유지(줄 번호 보존 위해 개행은 아래서 복원)
    frag = re.sub(r'<[^>]*>', ' ', frag)
    return URL.sub(' ', html.unescape(frag))

def blank_keep_nl(s):
    return re.sub(r'[^\n]', ' ', s)

def scan_text(text, base_line, out, path, kind):
    for i, line in enumerate(text.split('\n')):
        if JSLINE.search(line):                 # topics/*.js 안의 실제 JS 코드 줄
            continue
        for sev, pats in (('필수', REQ), ('판단', JUDGE)):
            for name, p in pats:
                for m in p.finditer(line):
                    ctx = line[max(0, m.start() - 30):m.end() + 30].strip()
                    out.append((sev, path, base_line + i, name, ctx))

def check(path):
    out = []
    raw = open(path, encoding='utf-8').read()
    if path.endswith('.js'):
        # 주제 파일: 문자열 안에 HTML 이 들어 있다 — 전체를 본문처럼 본다
        body = BLOCK.sub(lambda m: blank_keep_nl(m.group(0)), raw)
        body = re.sub(r'<[^>]*>', ' ', body)
        scan_text(URL.sub(' ', html.unescape(body)), 1, out, path, 'js')
        return out
    # 1) 본문: script·block 을 개행만 남기고 지운 뒤 태그 제거
    body = SCRIPT.sub(lambda m: blank_keep_nl(m.group(0)), raw)
    body = BLOCK.sub(lambda m: blank_keep_nl(m.group(0)), body)
    body = re.sub(r'<[^>]*>', lambda m: blank_keep_nl(m.group(0)), body)  # 속성 제외
    scan_text(URL.sub(' ', html.unescape(body)), 1, out, path, 'html')
    # 2) script 안 화면용 문자열(한글 또는 ' = ' 포함)
    for sm in SCRIPT.finditer(raw):
        start = raw.count('\n', 0, sm.start(1)) + 1
        for m in STR.finditer(sm.group(1)):
            s = next(g for g in m.groups() if g is not None)
            if not (HANGUL.search(s) or ' = ' in s) or len(s) < 4:
                continue
            if re.fullmatch(r'[\w./#:\-?=&]+', s):   # 경로·키 이름
                continue
            if CODEISH.search(s):                      # 파이썬 코드 조각(pre 로 보여 주는 것)
                continue
            line0 = start + sm.group(1).count('\n', 0, m.start())
            scan_text(clean(s), line0, out, path, 'js')
    return out

def main():
    files = sys.argv[1:] or default_files()
    allv = []
    for f in files:
        try:
            allv += check(f)
        except OSError as e:
            print(f'읽기 실패 {f}: {e}', file=sys.stderr)
    allv.sort(key=lambda v: (v[0] != '필수', v[1], v[2]))
    for sev, p, ln, name, ctx in allv:
        rel = p[len(ROOT) + 1:] if p.startswith(ROOT + '/') else p
        print(f'{rel}:{ln} [{sev}:{name}] …{ctx}…')
    nreq = sum(1 for v in allv if v[0] == '필수')
    print(f'\n검사 {len(files)}개 파일 · 필수 {nreq}건 · 판단 {len(allv) - nreq}건', file=sys.stderr)
    sys.exit(1 if nreq else 0)

main()
