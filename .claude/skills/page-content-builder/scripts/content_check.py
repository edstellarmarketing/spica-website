#!/usr/bin/env python3
"""Content check for Spica pages: readability, keyword use and on-page SEO basics.

Usage:
  python content_check.py PAGE.html --primary "ai english assessment platform" \
      --secondary "english test with certificate" "cefr english test" [--json]

Reads the visible text of an HTML page (scripts, styles, SVG and the
sample-page banner are ignored) and reports:
  * Flesch Reading Ease for the whole page and for each H2 section
  * word count, average sentence length, sentences over 25 words
  * exact-phrase counts and density for the primary and secondary keywords
  * whether the primary keyword is in <title>, meta description, H1,
    the first 100 words and at least one H2
Standard library only.
"""
import argparse
import html
import json
import re
import sys
from html.parser import HTMLParser

SKIP_TAGS = {"script", "style", "svg", "noscript", "template"}
BLOCK_TAGS = {"p", "li", "h1", "h2", "h3", "h4", "h5", "h6", "td", "th", "summary",
              "blockquote", "figcaption", "dd", "dt", "div", "section", "br", "a", "button", "label"}


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.title = ""
        self.meta_description = ""
        self.in_title = False
        self.headings = []          # (level, text)
        self.cur_heading = None
        self.blocks = []            # list of (section_heading, text)
        self.section = "(before first H2)"
        self.buf = []
        self.skip_classes = ("sample-note", "skip")
        self.class_skip_depth = []
        self.has_main = False
        self.in_main = 0
        self.block_tag = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "main":
            self.has_main = True
            self.in_main += 1
        cls = a.get("class", "") or ""
        if tag in SKIP_TAGS or any(c in cls.split() for c in self.skip_classes) or a.get("aria-hidden") == "true":
            self.skip += 1
            self.class_skip_depth.append(tag)
            return
        if self.skip:
            if tag not in ("br", "img", "input", "meta", "link", "source"):
                self.class_skip_depth.append(tag)
            return
        if tag == "title":
            self.in_title = True
        if tag == "meta" and (a.get("name") or "").lower() == "description":
            self.meta_description = a.get("content", "") or ""
        if re.fullmatch(r"h[1-6]", tag):
            self.flush()
            self.cur_heading = [int(tag[1]), []]
        elif tag in BLOCK_TAGS:
            self.flush()
            self.block_tag = tag

    def handle_endtag(self, tag):
        if tag == "main" and not self.class_skip_depth:
            self.flush()
            self.in_main -= 1
        if self.class_skip_depth:
            self.class_skip_depth.pop()
            if not self.class_skip_depth:
                self.skip = 0
            return
        if tag == "title":
            self.in_title = False
        if self.cur_heading and re.fullmatch(r"h[1-6]", tag):
            text = norm_space("".join(self.cur_heading[1]))
            self.headings.append((self.cur_heading[0], text))
            if self.cur_heading[0] == 2:
                self.section = text
            self.blocks.append((self.section, text, "h", self.in_main > 0))
            self.cur_heading = None
        elif tag in BLOCK_TAGS:
            self.flush()

    def handle_data(self, data):
        if self.in_title:
            self.title += data
            return
        if self.skip:
            return
        if self.cur_heading is not None:
            self.cur_heading[1].append(data)
        else:
            self.buf.append(data)

    def flush(self):
        text = norm_space("".join(self.buf))
        if text:
            self.blocks.append((self.section, text, self.block_tag, self.in_main > 0))
        self.buf = []


PROSE_TAGS = {"p", "li", "blockquote", "dd", "td"}


def norm_space(s):
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


WORD_RE = re.compile(r"[A-Za-z][A-Za-z'’-]*|\d+(?:[.,]\d+)*")


def words(text):
    return WORD_RE.findall(text)


def sentences(blocks_text):
    """Split each block into sentences; headings/short labels count as one sentence."""
    out = []
    for t in blocks_text:
        parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9“\"(])", t)
        out.extend(p for p in parts if words(p))
    return out


def syllables(word):
    w = word.lower().strip("'’-")
    if not w or w.isdigit():
        return 1
    if len(w) <= 3:
        return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w)
    w = re.sub(r"^y", "", w)
    groups = re.findall(r"[aeiouy]{1,2}", w)
    return max(1, len(groups))


def flesch(texts):
    sents = sentences(texts)
    ws = [w for s in sents for w in words(s)]
    if not sents or not ws:
        return None, 0, 0
    syl = sum(syllables(w) for w in ws)
    score = 206.835 - 1.015 * (len(ws) / len(sents)) - 84.6 * (syl / len(ws))
    return round(score, 1), len(ws), len(sents)


def flesch_label(score):
    if score is None:
        return "n/a"
    for lim, lab in ((90, "very easy"), (80, "easy"), (70, "fairly easy"), (60, "plain English"),
                     (50, "fairly difficult"), (30, "difficult")):
        if score >= lim:
            return lab
    return "very difficult"


def count_phrase(text, phrase):
    pat = r"(?<![A-Za-z])" + r"[\s-]+".join(re.escape(p) for p in phrase.lower().split()) + r"(?![A-Za-z])"
    return len(re.findall(pat, text.lower()))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("page")
    ap.add_argument("--primary", required=True)
    ap.add_argument("--secondary", nargs="*", default=[])
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    raw = open(args.page, encoding="utf-8").read()
    p = PageParser()
    p.feed(raw)
    p.flush()

    # Only <main> content when the page has one (skips header, menus, footer)
    blocks = [b for b in p.blocks if b[3]] if p.has_main else p.blocks
    texts = [b[1] for b in blocks]
    full = " ".join(texts)
    wc = len(words(full))
    # Readability on prose only (paragraphs, list items, quotes, cells of 5+ words);
    # buttons, tags and labels are not sentences and would inflate the score.
    prose = [b for b in blocks if b[2] in PROSE_TAGS and len(words(b[1])) >= 5]
    score, pwc, sc = flesch([b[1] for b in prose])

    sections = {}
    for b in prose:
        sections.setdefault(b[0], []).append(b[1])
    per_section = []
    for sec, ts in sections.items():
        s, w, n = flesch(ts)
        per_section.append({"section": sec, "flesch": s, "label": flesch_label(s), "words": w})

    long_sents = [s for s in sentences([b[1] for b in prose]) if len(words(s)) > 25]

    def kw_row(k):
        c = count_phrase(full, k)
        dens = round(100 * c * len(k.split()) / wc, 2) if wc else 0
        return {"keyword": k, "count": c, "density_pct": dens}

    h1 = [t for lvl, t in p.headings if lvl == 1]
    h2 = [t for lvl, t in p.headings if lvl == 2]
    first100 = " ".join(words(full)[:100])
    pk = args.primary
    placement = {
        "title": count_phrase(p.title, pk) > 0,
        "meta_description": count_phrase(p.meta_description, pk) > 0,
        "h1": any(count_phrase(t, pk) for t in h1),
        "first_100_words": count_phrase(first100, pk) > 0,
        "any_h2": any(count_phrase(t, pk) for t in h2),
    }
    report = {
        "page": args.page,
        "title": norm_space(p.title), "title_chars": len(norm_space(p.title)),
        "meta_description": p.meta_description, "meta_chars": len(p.meta_description),
        "h1": h1, "h1_count": len(h1), "h2": h2,
        "words": wc, "prose_words": pwc, "sentences": sc,
        "avg_sentence_words": round(pwc / sc, 1) if sc else 0,
        "flesch": score, "flesch_label": flesch_label(score),
        "sections": per_section,
        "long_sentences": long_sents[:15], "long_sentence_count": len(long_sents),
        "primary": kw_row(pk), "primary_placement": placement,
        "secondary": [kw_row(k) for k in args.secondary],
    }

    if args.json:
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return

    ok = lambda b: "OK " if b else "-- "
    print(f"Page: {args.page}")
    print(f"Title ({report['title_chars']} chars): {report['title']}")
    print(f"Meta  ({report['meta_chars']} chars): {report['meta_description']}")
    print(f"H1 x{len(h1)}: {h1}")
    print(f"\nWords {wc} (main content) · prose {pwc} words in {sc} sentences · avg {report['avg_sentence_words']} words/sentence")
    print(f"Flesch Reading Ease (prose): {score} ({flesch_label(score)})")
    print("\nBy section:")
    for s in per_section:
        print(f"  {str(s['flesch']):>6}  {s['label']:<16} {s['words']:>5} w  {s['section'][:70]}")
    print(f"\nPrimary: \"{pk}\"  count {report['primary']['count']}  density {report['primary']['density_pct']}%")
    for k, v in placement.items():
        print(f"  {ok(v)}{k}")
    if args.secondary:
        print("\nSecondary:")
        for r in report["secondary"]:
            print(f"  {r['count']:>3}x  {r['density_pct']:>5}%  {r['keyword']}")
    if long_sents:
        print(f"\nSentences over 25 words ({len(long_sents)}):")
        for s in long_sents[:10]:
            print(f"  - {s[:160]}")


if __name__ == "__main__":
    sys.exit(main())
