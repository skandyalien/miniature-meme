#!/usr/bin/env python3
"""Bundle the ICD-11 Explorer into ONE self-contained HTML file (CSS, JS and all data inlined).

Usage (from the icd11/ folder):  python3 tools/build_single.py ICD-11-Explorer.html
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(*p):
    with open(os.path.join(HERE, *p), encoding="utf-8") as f:
        return f.read()


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "ICD-11-Explorer.html")
    html = read("index.html")
    data_dir = os.path.join(HERE, "data")
    chapters = sorted(f for f in os.listdir(data_dir) if f.startswith("ch-") and f.endswith(".js"))
    preload = ["window.ICD_PRELOAD={};", "function ICD_LOAD_CHAPTER(n,d){window.ICD_PRELOAD[n]=d;}"]
    for f in chapters:
        preload.append(read("data", f).strip())
    # "</script" inside JSON strings would end the inline script early; escape it.
    safe = lambda s: s.replace("</script", "<\\/script")
    html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + read("styles.css") + "</style>")
    html = html.replace('<script src="data/index.js"></script>',
                        "<script>\n" + safe(read("data", "index.js")) + "</script>\n<script>\n" + safe("\n".join(preload)) + "\n</script>")
    # Inline every other local script (DSM data, app, glass effect); CDN scripts stay as links.
    html = re.sub(r'<script src="((?!https?:)[^"]+)"></script>',
                  lambda m: "<script>\n" + safe(read(*m.group(1).split("/"))) + "</script>", html)
    assert not re.search(r'<script src="(?!https?:)', html)
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"wrote {out} ({os.path.getsize(out) / 1e6:.1f} MB, {len(chapters)} chapters embedded)")


if __name__ == "__main__":
    main()
