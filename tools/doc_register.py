#!/usr/bin/env python3
"""문서형 트랙(calclab · mathlab · physlab · ailab · pylab · cpplab · algolab)에 새 문서 한 편을 등록한다.

사용법(저장소 루트에서):
  python3 tools/doc_register.py TRACK NO FILE ORDER TYPE TITLE SUB DESC CHAPNUM XSUB
    TRACK   calclab | mathlab | physlab | ailab | pylab | cpplab | algolab
    NO      파일 번호 네 자리(예 0001)           FILE  labs/ 아래 파일 이름(예 0001-math00-intro.html)
    ORDER   '0장' · 'N장' · '들어가기'            TYPE  허브·차례에 쓰는 분류 이름
    TITLE/SUB/DESC  labs.js 에 들어갈 제목·부제·설명(작은따옴표 없이)
    CHAPNUM 장면형 장 번호(0~)                    XSUB  장면 오른쪽 위 「문서형으로 읽기」 버튼의 보조 글
하는 일(이미 등록돼 있으면 건너뜀):
  1) TRACK/labs.js 에 항목 추가  2) TRACK/sw.js 의 CORE_ASSETS 에 추가하고 캐시 버전을 하나 올림
  3) 그 장의 장면 json(및 심화 json)에 xref 「문서형으로 읽기」를 맨 앞에 추가(원래 들여쓰기·끝 줄바꿈 유지)
물리 번호 규칙: 0001 = 0장 인트로, N장 = 파일 번호 N+1(29장 = 0030). 장 번호 → 원본 physN.json 은 아래 PHYS_SRC.
수학 번호 규칙: 0001 = 0장 인트로, N장 = 파일 번호 N+1(1장 = 0002 … 26장 = 0027).
"""
import sys, json, re, subprocess, os

# 물리: 이야기 순서의 장 번호 → 원본 장면 파일 번호(content/physN.json, 심화 분기는 같은 파일 안 branchOf)
PHYS_SRC = {'0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'26','7':'6','8':'7','9':'8','10':'9','11':'25','12':'10',
            '13':'11','14':'23','15':'16','16':'12','17':'13','18':'27','19':'22','20':'24','21':'15','22':'17','23':'18',
            '24':'19','25':'20','26':'21','27':'28','28':'29','29':'30'}

CFG = {
    'calclab': dict(part='미적분학', xtrack='calculus', prefix=lambda n: 'calc%s_' % n,
                    files=lambda n: ['content/calc%s.json' % n, 'content/calc_br.json', 'content/calc_br2.json'],
                    by_ch=False),
    'mathlab': dict(part='수학', xtrack='math', prefix=lambda n: ('math0_' if n == '0' else 'ch%s_' % n),
                    files=lambda n: (['content/math0.json'] if n == '0' else ['content/ch%s.json' % n]) + ['content/math_br.json'],
                    by_ch=True),   # 심화 json 은 id 가 아니라 'ch'(제N장 …)로 장을 가린다
    'physlab': dict(part='물리학', xtrack='physics', prefix=lambda n: 'phys%s_' % PHYS_SRC[n],
                    files=lambda n: ['content/phys%s.json' % PHYS_SRC[n]],
                    by_ch=False),
    # 인공지능: 파일 번호 = 장 번호 + 1(0001 = 0장 … 0017 = 16장). 장 번호 = 원본 content/aiN.json 번호 그대로.
    'ailab': dict(part='인공지능', xtrack='ai', prefix=lambda n: 'ai%s_' % n,
                  files=lambda n: ['content/ai%s.json' % n],
                  by_ch=False),
    # 파이썬: 파일 번호 = 장 번호 + 1(0001 = 0장 … 0017 = 16장). 원본 content/pyN.json.
    'pylab': dict(part='파이썬', xtrack='python', prefix=lambda n: 'py%s_' % n,
                  files=lambda n: ['content/py%s.json' % n],
                  by_ch=False),
    # C++: 파일 번호 = 장 번호 + 1(0001 = 0장 … 0018 = 17장). 원본 content/cppN.json.
    'cpplab': dict(part='C++', xtrack='cpp', prefix=lambda n: 'cpp%s_' % n,
                   files=lambda n: ['content/cpp%s.json' % n],
                   by_ch=False),
    # 알고리즘: 파일 번호 = 장 번호 + 1(0001 = 0장 … 0009 = 8장), 심화 0010~0026 은 원본 content/algo_br.json(id=섹션).
    'algolab': dict(part='알고리즘', xtrack='algo', prefix=lambda n: 'algo%s_' % n,
                    files=lambda n: ['content/algo%s.json' % n, 'content/algo_br.json'],
                    by_ch=False),
}

def main():
    if len(sys.argv) != 11 or sys.argv[1] not in CFG:
        sys.exit(__doc__)
    track, no, fn, order, typ, title, sub, desc, ch, xsub = sys.argv[1:11]
    c = CFG[track]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)

    p = '%s/labs.js' % track; s = open(p).read()
    if fn not in s:
        e = "  { no:'%s', href:'labs/%s', part:'%s', type:'%s', order:'%s',\n    title:'%s', sub:'%s',\n    desc:'%s',\n    done:true }\n];" % (no, fn, c['part'], typ, order, title, sub, desc)
        i = s.rstrip().rfind('];'); head = s[:i].rstrip(); s = head + ('' if head.endswith('[') else ',') + '\n' + e + '\n'; open(p, 'w').write(s)

    p = '%s/sw.js' % track; s = open(p).read()
    if fn not in s:
        s = re.sub(r"(  '[^'\n]+')\n\];", lambda m: m.group(1) + ",\n  './labs/%s'\n];" % fn, s, count=1)
        s = re.sub(track + r"-v(\d+)", lambda m: "%s-v%d" % (track, int(m.group(1)) + 1), s, count=1); open(p, 'w').write(s)

    href = '%s/labs/%s' % (track, fn)

    def pick(d, f):
        if c['by_ch'] and f.endswith('math_br.json'):
            return [k for k, v in d.items() if re.match(r'^제%s장(\s|$)' % ch, v.get('ch', ''))] if ch != '0' else []
        return [k for k in d if k.startswith(c['prefix'](ch))]

    for f in c['files'](ch):
        if not os.path.exists(f): continue
        d = json.load(open(f)); changed = False
        for k in pick(d, f):
            L = d[k].get('xref', [])
            if not any(i.get('href') == href for i in L):
                d[k]['xref'] = [{"href": href, "scene": "doc", "label": "문서형으로 읽기", "sub": xsub, "icon": "📖", "track": c['xtrack']}] + L
                changed = True
        if changed:
            orig = subprocess.run(['git', 'show', 'HEAD:' + f], capture_output=True, text=True).stdout or open(f).read()
            line = orig.split('\n')[1]; ind = len(line) - len(line.lstrip())
            open(f, 'w').write(json.dumps(d, ensure_ascii=False, indent=ind) + ('\n' if orig.endswith('\n') else ''))
    print('ok')

main()
