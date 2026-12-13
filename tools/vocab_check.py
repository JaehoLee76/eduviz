#!/usr/bin/env python3
"""문서형 콘텐츠의 어색한 낱말 검사기 (사전 = tools/vocab_glossary.json).

사용: python3 tools/vocab_check.py [파일…]   (인자가 없으면 8트랙 labs/*.html + index.html 전체)

- replace 항목: 본문에서 나오는 모든 출현을 위반으로 보고 「바꿀 말」을 제안한다.
- gloss 항목: 페이지에서 처음 나오는 자리 뒤 3자 안에 「(english」가 없으면 위반이다.
- 본문 = <script>·<style>·<pre>·<code>·주석을 뺀 텍스트 (+ data-q·data-label·title 같은 화면에 보이는 속성값).
- 사전 항목의 선택 필드: match(파이썬 정규식, 없으면 term 그대로), context_regex(앞뒤 40자 안에 이 패턴이 있을 때만),
  tracks(해당 트랙 폴더만 검사, 없으면 전체).
출력: 파일:줄: 낱말 → 제안   /  마지막 줄에 위반 수. 위반이 있으면 종료 코드 1.
"""
import bisect
import glob
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRACKS = "algolab cpplab pylab ailab physlab mathlab calclab bda adp agentlab".split()
ATTRS = ("data-q", "data-label", "title", "aria-label", "placeholder", "alt")


def blank(m):
    """지워도 줄 번호가 유지되게 줄바꿈만 남긴다."""
    return " " * 0 + "\n" * m.group(0).count("\n") + " "


def tag_to_text(m):
    tag = m.group(0)
    vals = []
    for a in ATTRS:
        for am in re.finditer(r'(?<![\w-])' + re.escape(a) + r'\s*=\s*("([^"]*)"|\'([^\']*)\')', tag):
            vals.append(am.group(2) if am.group(2) is not None else am.group(3))
    return " " + " ".join(vals) + " " + "\n" * tag.count("\n")


def body_text(path):
    s = open(path, encoding="utf-8").read()
    s = re.sub(r"<!--.*?-->", blank, s, flags=re.S)
    s = re.sub(r"<(script|style|pre|code)\b.*?</\1\s*>", blank, s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", tag_to_text, s)
    s = html.unescape(s)
    return s


def load_glossary():
    g = json.load(open(os.path.join(ROOT, "tools", "vocab_glossary.json"), encoding="utf-8"))
    out = []
    for e in g:
        e = dict(e)
        e["_re"] = re.compile(e.get("match") or re.escape(e["term"]))
        e["_ctx"] = re.compile(e["context_regex"]) if e.get("context_regex") else None
        out.append(e)
    return out


def track_of(path):
    rel = os.path.relpath(os.path.abspath(path), ROOT)
    return rel.split(os.sep)[0]


def hits_for(entry, text):
    res = []
    for m in entry["_re"].finditer(text):
        if entry["_ctx"] and not entry["_ctx"].search(text[max(0, m.start() - 40): m.end() + 40]):
            continue
        res.append(m)
    return res


def check_file(path, glossary):
    text = body_text(path)
    flat = text.replace("\n", " ")
    nl = [i for i, c in enumerate(text) if c == "\n"]
    line_of = lambda pos: bisect.bisect_left(nl, pos) + 1
    track = track_of(path)
    found = []  # (start, end, line, label)
    for e in glossary:
        if e.get("tracks") and track not in e["tracks"]:
            continue
        ms = hits_for(e, flat)
        if not ms:
            continue
        if e["action"] == "replace":
            to = e["to"] + (f" ({e['en']})" if e.get("en") else "")
            for m in ms:
                found.append((m.start(), m.end(), line_of(m.start()), f"{m.group(0)} → {to}"))
        else:  # gloss: 첫 출현만
            m = ms[0]
            glossed = lambda end: re.match(r"[^()（）]{0,3}[(（]\s*[A-Za-z]", flat[end: end + 12])
            # 병기를 달면 context_regex 문맥(「마루 사이」 등)이 깨져 다음 출현이 '첫 출현'으로 밀린다.
            # 그래서 문맥 조건 없이 찾은 같은 낱말 중 m 보다 앞(또는 같은 자리)에 병기된 것이 있으면 통과.
            pat = re.compile(e["match"]) if e.get("match") else re.compile(re.escape(e["term"]))
            if not any(p.start() <= m.start() and glossed(p.end()) for p in pat.finditer(flat)):
                found.append((m.start(), m.end(), line_of(m.start()), f"{m.group(0)} → {m.group(0)} ({e['en']}) 병기 필요(첫 출현)"))
    # 겹치는 위반은 더 긴 쪽만 남긴다.
    found.sort(key=lambda x: (-(x[1] - x[0]), x[0]))
    kept = []
    for f in found:
        if any(f[0] < k[1] and k[0] < f[1] for k in kept):
            continue
        kept.append(f)
    kept.sort()
    return kept


def main():
    args = sys.argv[1:]
    if args:
        files = args
    else:
        files = []
        for t in TRACKS:
            files += sorted(glob.glob(os.path.join(ROOT, t, "labs", "*.html")))
            idx = os.path.join(ROOT, t, "index.html")
            if os.path.exists(idx):
                files.append(idx)
    glossary = load_glossary()
    total = 0
    per_track = {}
    for p in files:
        for _, _, line, label in check_file(p, glossary):
            print(f"{os.path.relpath(os.path.abspath(p), ROOT)}:{line}: {label}")
            total += 1
            per_track[track_of(p)] = per_track.get(track_of(p), 0) + 1
    if not args and per_track:
        print("트랙별: " + ", ".join(f"{k} {v}" for k, v in sorted(per_track.items())))
    print(f"위반 {total}건")
    sys.exit(1 if total else 0)


if __name__ == "__main__":
    main()
