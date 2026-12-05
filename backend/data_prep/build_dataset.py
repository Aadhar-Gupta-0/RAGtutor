"""Build the Athenix trigonometry dataset from the OpenStax Precalculus 2e source.

Why not the PDF? In the OpenStax PDF every equation is drawn as vector graphics,
so PDF text extraction (pypdf, pdfium) returns sentences with the maths missing,
e.g. "A unit circle has a center at  and radius ." The publisher also releases the
book source as CNXML with MathML, which keeps every equation as structured data.

This script turns chapters 5-8 of that source into one Markdown file per section:

* MathML is linearised to readable text: fractions as (a)/(b), powers as x^2,
  roots as sqrt(x), so equations survive chunking, embedding and keyword search.
* Kept: explanations, definitions, worked examples with solutions, "How To"
  steps, "Try It" prompts, figure descriptions (alt text), key concepts, key
  equations and the glossary.
* Dropped: end-of-section exercise sets, review exercises and practice tests.
  They are hundreds of bare practice problems without explanations; in the
  index they crowd out the passages that actually teach a concept.

Usage:
    python data_prep/build_dataset.py <cnxml_dir> <modules_list> <out_dir>
where <modules_list> has one "Chapter title|module id" line per module, in book
order, and <cnxml_dir> holds <module id>.cnxml files.

Source: OpenStax, Precalculus 2e (Abramson et al.), openstax.org, licensed
CC BY-NC-SA 4.0. Source files: github.com/openstax/osbooks-college-algebra-bundle.
"""

from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

CN = "{http://cnx.rice.edu/cnxml}"
MM = "{http://www.w3.org/1998/Math/MathML}"
MD = "{http://cnx.rice.edu/mdml}"
CHAPTER_NUMBERS = {
    "Trigonometric Functions": 5,
    "Periodic Functions": 6,
    "Trigonometric Identities and Equations": 7,
    "Further Applications of Trigonometry": 8,
}
DROP_SECTIONS = {"section-exercises", "review-exercises", "practice-test"}


# ── MathML → text ────────────────────────────────────────────────────────────
def _wrap(s: str) -> str:
    s = s.strip()
    atomic = re.fullmatch(r"[\w.°]+", s) or re.fullmatch(r"(sqrt|root\w*)\([^()]*\)", s)
    return s if len(s) <= 1 or atomic else f"({s})"


def math_text(el: ET.Element) -> str:
    tag = el.tag.replace(MM, "")
    kids = list(el)
    if tag == "mtext":
        return f" {(el.text or '').strip()} "
    if tag in ("mi", "mn", "ms"):
        return (el.text or "").strip()
    if tag == "mo":
        op = (el.text or "").strip()
        return f" {op} " if op in {"=", "+", "−", "-", "±", "≠", "≤", "≥", "<", ">", "⋅", "×", "→", "≈"} else op
    if tag == "mspace":
        return " "
    if tag == "semantics":
        return math_text(kids[0]) if kids else ""
    if tag in ("annotation", "annotation-xml", "none", "mprescripts"):
        return ""
    if tag == "mfrac" and len(kids) == 2:
        return f"{_wrap(math_text(kids[0]))}/{_wrap(math_text(kids[1]))}"
    if tag == "msup" and len(kids) == 2:
        return f"{math_text(kids[0])}^{_wrap(math_text(kids[1]))}"
    if tag == "msub" and len(kids) == 2:
        return f"{math_text(kids[0])}_{_wrap(math_text(kids[1]))}"
    if tag == "msubsup" and len(kids) == 3:
        return f"{math_text(kids[0])}_{_wrap(math_text(kids[1]))}^{_wrap(math_text(kids[2]))}"
    if tag == "msqrt":
        return f"sqrt({''.join(math_text(k) for k in kids).strip()})"
    if tag == "mroot" and len(kids) == 2:
        return f"root{_wrap(math_text(kids[1]))}({math_text(kids[0]).strip()})"
    if tag in ("mover", "munder", "munderover") and kids:
        base = math_text(kids[0])
        marks = "".join(math_text(k) for k in kids[1:]).strip()
        if marks in ("→", "⇀", "⃗"):
            return f"vec({base.strip()})"
        if marks in ("¯", "‾", "_"):
            return f"bar({base.strip()})"
        return base + marks
    if tag == "mfenced":
        opener, closer = el.get("open", "("), el.get("close", ")")
        sep = el.get("separators", ",") or ","
        return opener + f"{sep[0]} ".join(math_text(k).strip() for k in kids) + closer
    if tag == "mtable":
        return "; ".join(t for t in (math_text(k).strip() for k in kids) if t)
    if tag == "mtr":
        return "  ".join(math_text(k).strip() for k in kids)
    return "".join(math_text(k) for k in kids)


def clean_math(el: ET.Element) -> str:
    s = math_text(el)
    s = re.sub(r"[  ]+", " ", s).strip()
    s = re.sub(r"\( ", "(", s)
    return re.sub(r" \)", ")", s)


# ── CNXML → Markdown ─────────────────────────────────────────────────────────
class Renderer:
    def __init__(self) -> None:
        self.examples = 0
        self.tries = 0
        self.equations = 0
        self.figures = 0

    def inline(self, el: ET.Element) -> str:
        """Text of an element with inline maths, emphasis and terms flattened."""
        out = [el.text or ""]
        for child in el:
            tag = child.tag
            if tag == MM + "math":
                self.equations += 1
                out.append(clean_math(child))
            elif tag == CN + "link":
                out.append(self.inline(child) or ("the figure" if "Figure" in child.get("target-id", "") else "the table" if "Table" in child.get("target-id", "") else ""))
            elif tag == CN + "newline":
                out.append("\n")
            elif tag == CN + "footnote":
                pass
            elif tag in (CN + "list",):
                out.append("\n" + self.block(child, 0) + "\n")
            else:
                out.append(self.inline(child))
            out.append(child.tail or "")
        return re.sub(r"[ \t ]+", " ", "".join(out))

    def block(self, el: ET.Element, depth: int) -> str:
        tag = el.tag.replace(CN, "")
        cls = el.get("class", "")
        if tag == "section" and cls in DROP_SECTIONS:
            return ""
        if tag in ("para", "caption"):
            return self.inline(el).strip()
        if tag == "title":
            return ""
        if tag == "equation":
            maths = [clean_math(m) for m in el.iter(MM + "math")]
            self.equations += len(maths)
            return "\n".join(f"    {m}" for m in maths if m)
        if tag == "list":
            items = [self.inline(i).strip() for i in el.findall(CN + "item")]
            if el.get("list-type") == "enumerated":
                return "\n".join(f"{n}. {t}" for n, t in enumerate(items, 1))
            return "\n".join(f"- {t}" for t in items)
        if tag == "figure":
            self.figures += 1
            alts = [m.get("alt", "").strip() for m in el.iter(CN + "media")]
            cap = el.find(CN + "caption")
            text = " ".join(a for a in alts if a)
            if cap is not None:
                text = (self.inline(cap).strip() + " " + text).strip()
            return f"[Figure: {text}]" if text else ""
        if tag == "media":
            alt = el.get("alt", "").strip()
            return f"[Figure: {alt}]" if alt else ""
        if tag == "table":
            rows = []
            for row in el.iter(CN + "row"):
                rows.append(" | ".join(self.inline(e).strip() for e in row.findall(CN + "entry")))
            return "\n".join(rows)
        if tag == "definition":
            term = el.find(CN + "term")
            meaning = el.find(CN + "meaning")
            t = self.inline(term).strip() if term is not None else ""
            m = self.inline(meaning).strip() if meaning is not None else ""
            return f"- **{t}**: {m}"
        if tag == "example":
            self.examples += 1
            return self.children(el, depth, prefix=f"**Example {self.examples}.**")
        if tag == "note":
            title = el.find(CN + "title")
            label = self.inline(title).strip() if title is not None else ""
            if "try" in cls:
                self.tries += 1
                label = "Try It"
            elif "how-to" in cls:
                label = label or "How To"
            elif "qa" in cls:
                label = label or "Q & A"
            elif "media" in cls:
                return ""  # links to online videos only
            return self.children(el, depth, prefix=f"**{label}:**" if label else "")
        if tag == "problem":
            return self.children(el, depth, prefix="*Problem:*")
        if tag == "solution":
            return self.children(el, depth, prefix="*Solution:*")
        if tag in ("section", "glossary"):
            title = el.find(CN + "title")
            heading = self.inline(title).strip() if title is not None else ("Glossary" if tag == "glossary" else "")
            body = self.children(el, depth + 1)
            if not body.strip():
                return ""
            hashes = "#" * min(depth + 2, 6)
            return f"{hashes} {heading}\n\n{body}" if heading else body
        return self.children(el, depth)

    def children(self, el: ET.Element, depth: int, prefix: str = "") -> str:
        title = el.find(CN + "title")
        parts = []
        if prefix:
            head = prefix
            if title is not None and el.tag.replace(CN, "") == "example":
                head += " " + self.inline(title).strip()
            parts.append(head)
        for child in el:
            if child.tag == CN + "title":
                continue
            text = self.block(child, depth)
            if text.strip():
                parts.append(text)
        return "\n\n".join(parts)


def slug(text: str) -> str:
    return re.sub(r"[^A-Za-z0-9]+", "-", text).strip("-")


def build(cnxml_dir: Path, modules_list: Path, out_dir: Path) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    counters: dict[int, int] = {}
    manifest = []
    lines = [l.strip() for l in modules_list.read_text(encoding="utf-8").splitlines() if l.strip()]
    for line in lines:
        chapter_title, module = line.split("|")
        chapter = CHAPTER_NUMBERS[chapter_title]
        root = ET.parse(cnxml_dir / f"{module}.cnxml").getroot()
        title = root.find(CN + "title").text.strip()
        is_intro = root.get("class") == "introduction"
        number = f"{chapter}.0" if is_intro else f"{chapter}.{counters.setdefault(chapter, 0) + 1}"
        if not is_intro:
            counters[chapter] += 1
        renderer = Renderer()
        objectives = root.find(f"{CN}metadata/{MD}abstract")
        body = renderer.children(root.find(CN + "content"), 0)
        header = [f"# Precalculus 2e, Section {number}: {title}", f"Chapter {chapter}: {chapter_title}"]
        if objectives is not None and len(objectives):
            header.append("In this section, you will:\n" + renderer.block(objectives.find(CN + "list"), 0)
                          if objectives.find(CN + "list") is not None else "")
        text = "\n\n".join(h for h in header if h) + "\n\n" + body + "\n"
        text = re.sub(r"\n{3,}", "\n\n", text)
        name = f"Precalculus2e_{number}_{slug(title)}.md"
        (out_dir / name).write_text(text, encoding="utf-8")
        manifest.append({
            "file": name, "section": number, "title": title, "chapter": chapter,
            "module": module, "characters": len(text), "words": len(text.split()),
            "worked_examples": renderer.examples, "try_its": renderer.tries,
            "math_expressions": renderer.equations, "figures": renderer.figures,
        })
    (Path(__file__).resolve().parent / "dataset_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return {"files": len(manifest), "characters": sum(m["characters"] for m in manifest)}


if __name__ == "__main__":
    print(build(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])))
