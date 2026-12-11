"""Post-process a preview build so every relative link names a file (for static hosts without directory indexes)."""
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
pat = re.compile(r'href="((?:\.\./|\./)*[^":#?]*?/)"')
for f in root.rglob("*.html"):
    s = f.read_text(encoding="utf-8")
    s = pat.sub(lambda m: f'href="{m.group(1)}index.html"', s)
    s = re.sub(r'href="(\.\./)*\.?"', lambda m: f'href="{m.group(0)[6:-1] or "./"}index.html"', s)
    f.write_text(s, encoding="utf-8")
