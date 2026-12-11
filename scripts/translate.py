"""Fill in Japanese and Vietnamese versions of the site with Claude.

English is the source language.
- content/**/NAME.en.md  ->  NAME.ja.md, NAME.vi.md
  A target is (re)written when it is missing or when the English file changed
  since it was last translated (tracked by `translated_from` in front matter).
  Add `translation_locked: true` to a target's front matter to keep manual edits.
- data/*.yaml: any map with an `en` key but no `ja`/`vi` key gets them filled.

Run: ANTHROPIC_API_KEY=... python scripts/translate.py
     python scripts/translate.py --stamp   # mark existing translations as up to date (no API calls)
"""
import hashlib, io, pathlib, re, sys
import anthropic
from ruamel.yaml import YAML

ROOT = pathlib.Path(__file__).resolve().parent.parent
LANGS = {"ja": "Japanese", "vi": "Vietnamese"}
MODEL = "claude-opus-5-5"

SYSTEM = (
    "You translate pages of a university research laboratory website (environmental "
    "biogeochemistry, Hiroshima University). Write natural, formal academic {lang}. "
    "Keep Markdown structure, links, numbers, chemical formulas, instrument model names, "
    "journal titles and personal names unchanged. Use standard terms of the field. "
    "Reply with the translation only, no comments."
)

def ask(text: str, lang: str) -> str:
    client = anthropic.Anthropic()
    resp = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "medium"},
        system=SYSTEM.format(lang=LANGS[lang]),
        messages=[{"role": "user", "content": text}],
    )
    if resp.stop_reason == "refusal":
        raise RuntimeError("translation declined")
    return "".join(b.text for b in resp.content if b.type == "text").strip()

FM = re.compile(r"\A---\n(.*?)\n---\n?(.*)\Z", re.S)
TRANSLATABLE_KEYS = ("title", "lead", "blurb", "description", "summary")

def split(md: str):
    m = FM.match(md)
    return (m.group(1), m.group(2)) if m else ("", md)

def stamp(src: pathlib.Path) -> None:
    digest = hashlib.sha256(src.read_text(encoding="utf-8").encode()).hexdigest()[:12]
    for lang in LANGS:
        dst = src.with_name(src.name.replace(".en.md", f".{lang}.md"))
        if not dst.exists():
            continue
        fm, body = split(dst.read_text(encoding="utf-8"))
        meta = YAML().load(fm) or {}
        meta["translated_from"] = digest
        buf = io.StringIO(); YAML().dump(meta, buf)
        dst.write_text(f"---\n{buf.getvalue()}---\n{body}", encoding="utf-8")

def translate_md(src: pathlib.Path) -> int:
    text = src.read_text(encoding="utf-8")
    digest = hashlib.sha256(text.encode()).hexdigest()[:12]
    fm, body = split(text)
    yaml = YAML()
    meta = yaml.load(fm) if fm else {}
    n = 0
    for lang in LANGS:
        dst = src.with_name(src.name.replace(".en.md", f".{lang}.md"))
        if dst.exists():
            old_meta = YAML().load(split(dst.read_text(encoding="utf-8"))[0]) or {}
            if old_meta.get("translation_locked") or old_meta.get("translated_from") == digest:
                continue
        new_meta = dict(meta or {})
        for k in TRANSLATABLE_KEYS:
            if isinstance(new_meta.get(k), str) and new_meta[k].strip():
                new_meta[k] = ask(new_meta[k], lang)
        new_body = ask(body, lang) + "\n" if body.strip() else ""
        new_meta["translated_from"] = digest

        buf = io.StringIO(); YAML().dump(new_meta, buf)
        dst.write_text(f"---\n{buf.getvalue()}---\n{new_body}", encoding="utf-8")
        print(f"  wrote {dst.relative_to(ROOT)}")
        n += 1
    return n

def fill_maps(node) -> int:
    n = 0
    if isinstance(node, dict):
        if isinstance(node.get("en"), str):
            for lang in LANGS:
                if not node.get(lang):
                    node[lang] = ask(node["en"], lang); n += 1
        for v in node.values():
            n += fill_maps(v)
    elif isinstance(node, list):
        for v in node:
            n += fill_maps(v)
    return n

def translate_data(path: pathlib.Path) -> int:
    yaml = YAML(); yaml.preserve_quotes = True; yaml.width = 4096
    data = yaml.load(path.read_text(encoding="utf-8"))
    n = fill_maps(data)
    if n:
        with path.open("w", encoding="utf-8") as f:
            yaml.dump(data, f)
        print(f"  filled {n} field(s) in {path.relative_to(ROOT)}")
    return n

def main() -> int:
    if "--stamp" in sys.argv:
        for src in sorted((ROOT / "content").rglob("*.en.md")):
            stamp(src)
        print("stamped existing translations")
        return 0
    total = 0
    for src in sorted((ROOT / "content").rglob("*.en.md")):
        total += translate_md(src)
    for path in sorted((ROOT / "data").glob("*.yaml")):
        total += translate_data(path)
    print(f"done: {total} translation(s)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
