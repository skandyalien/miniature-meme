#!/usr/bin/env python3
"""Cut the full ICD-11 data down to psychiatry: all of Chapter 06, plus only the entries in other
chapters that Chapter 06 text or the DSM-5-TR tab links to (with their parents for breadcrumbs and
their direct children so the pages are useful).

Usage: python3 tools/make_psych.py <full_data_dir from build_data.py> data/dsm.js data/psych.js
"""
import json
import os
import re
import sys

REF = re.compile(r"\(([0-9A-Z]{2,4}(?:\.[0-9A-Z]{1,4})?)(?:\s*[-‐‑–]\s*([0-9A-Z]{2,4}(?:\.[0-9A-Z]{1,4})?))?\)")


def load_js(path, start, end):
    s = open(path, encoding="utf-8").read()
    return s[s.index(start) + len(start):s.rindex(end)]


def main():
    full, dsm_path, out = sys.argv[1:4]
    ix = json.loads(load_js(os.path.join(full, "index.js"), "window.ICD_INDEX=", ";"))
    rows = ix["rows"]  # key, code, title, parent, kind, chapter, lid
    by_key = {r[0]: r for r in rows}
    kids = {}
    for r in rows:
        kids.setdefault(r[3], []).append(r[0])
    details = {}
    for f in os.listdir(full):
        if f.startswith("ch-"):
            s = open(os.path.join(full, f), encoding="utf-8").read()
            details.update(json.loads(s[s.index(",") + 1:s.rindex(")")]))

    # code ranges -> block, same rule as the app
    range_map = {}

    def walk(k):
        r = by_key[k]
        first = last = r[1]
        for c in kids.get(k, []):
            f, l = walk(c)
            first = first or f
            last = l or last
        if r[4] != "c" and first:
            range_map.setdefault(first + "-" + last, k)
        return first, last
    for r in rows:
        if r[4] == "h":
            walk(r[0])

    keep = {r[0] for r in rows if r[5] == "06"}
    refs = set()
    for k in list(keep):
        d = details.get(k, {})
        for field in ("d", "n", "a", "i", "x", "ce", "cn"):
            for t in d.get(field, []):
                for a, b in REF.findall(t):
                    target = range_map.get(a + "-" + b) if b else None
                    target = target or (a if a in by_key else None)
                    if target:
                        refs.add(target)
    dsm = load_js(dsm_path, "window.DSM_DATA = ", ";\n")
    for code in re.findall(r'icd: \[([^\]]*)\]', dsm):
        for k in re.findall(r'"([^"]+)"', code):
            if k in by_key:
                refs.add(k)
            else:
                sys.exit("DSM map points to unknown ICD-11 key: " + k)

    for k in refs:
        keep.add(k)
        keep.update(kids.get(k, []))
        p = by_key[k][3]
        while p:
            keep.add(p)
            p = by_key[p][3]
    keep.add("CH06")

    sub_rows = [r for r in rows if r[0] in keep]
    chapters = sorted({r[5] for r in sub_rows})
    preload = {c: {} for c in chapters}
    for r in sub_rows:
        if r[0] in details and (r[5] == "06" or r[0] in refs):
            preload[r[5]][r[0]] = details[r[0]]
    data = dict(ix, rows=sub_rows, chapters=[c for c in ix["chapters"] if c["no"] in chapters])
    with open(out, "w", encoding="utf-8") as f:
        f.write("window.ICD_INDEX=")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\nwindow.ICD_PRELOAD=")
        json.dump(preload, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    n06 = sum(1 for r in sub_rows if r[5] == "06")
    print(f"rows={len(sub_rows)} (chapter 06: {n06}, linked from elsewhere: {len(refs)}) size={os.path.getsize(out) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
