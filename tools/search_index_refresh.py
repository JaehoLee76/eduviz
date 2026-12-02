#!/usr/bin/env python3
"""홈 검색 인덱스(content/search_index.json)에서 이미 있는 항목의 글을 현재 content/*.json 으로 새로 채운다.
사용: python3 tools/search_index_refresh.py [접두 ...]   예) calc bda   (생략하면 전체)
규칙: ti=title, se=sec, ch=ch, nr=narr 앞 220자. 항목 추가·삭제는 하지 않는다(장면 id 기준 갱신만)."""
import json, glob, sys, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
pre = sys.argv[1:]
scenes = {}
for f in glob.glob('content/*.json'):
    if f.endswith('search_index.json'): continue
    try: d = json.load(open(f, encoding='utf-8'))
    except Exception: continue
    if isinstance(d, dict):
        for k, v in d.items():
            if isinstance(v, dict): scenes[k] = v
idx = json.load(open('content/search_index.json', encoding='utf-8'))
n = 0
for e in idx:
    s = e.get('s')
    if pre and not any(str(s).startswith(p) for p in pre): continue
    v = scenes.get(s)
    if not v: continue
    new = dict(e, ti=v.get('title', e.get('ti')), se=v.get('sec', e.get('se')), ch=v.get('ch', e.get('ch')), nr=(v.get('narr') or '')[:220])
    if new != e: e.clear(); e.update(new); n += 1
json.dump(idx, open('content/search_index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'갱신 {n}건 / 전체 {len(idx)}건')
