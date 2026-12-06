#!/usr/bin/env python3
"""Compose the one glyph Liu Jian Mao Cao lacks for scoring-luzhai.html.

麚 (U+9E9A), in 麇麚迹 ("deer tracks") of the poem, is not in Liu Jian Mao Cao
(Google Fonts; SIL OFL 1.1). This script composes it from the font's own
strokes, as a top-bottom character, the way the font sets 麇 (鹿 over 禾):
  top     the 鹿 of 麇 (U+9E87)  -- the form the font gives 鹿 over a lower part
  bottom  the 叚 of 霞 (U+971E)  -- 霞 without its 雨, where 麇 has its 禾
          (叚, U+53DA, is not in the font; 霞 is the character in which the
          font draws 叚 below another component. Beside 假, whose 叚 is a
          right-hand form, it needs no squashing to fit the place of 禾.)
Whole contours are taken (strokes and their counters), moved and scaled as a
unit; the strokes themselves are not redrawn. Which contours make a component
was found by drawing each contour in its own colour; if the font is
revised, check the indices below again.

Writes nbks/data/luzhai/liujianmaocao-supplement.woff2 and prints the
@font-face rule for nbks/custom.tmpl (the font is inlined there as a data:
URI, about 1.5 KB; it joins the Google "Liu Jian Mao Cao" faces by family
name, and its unicode-range makes it answer only for U+9E9A).

Needs: pip install fonttools brotli.   Usage: tools/luzhai_glyph.py
The Google slices are downloaded into a temporary folder.
"""
import base64, os, re, sys, tempfile, urllib.request
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

CSS = "https://fonts.googleapis.com/css2?family=Liu+Jian+Mao+Cao"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120 Safari/537.36"
OUT = os.path.join(os.path.dirname(__file__), "..", "nbks", "data", "luzhai", "liujianmaocao-supplement.woff2")
TARGET = 0x9E9A

# (source character, contour indices, transform (a, b, c, d, e, f):
#  x' = a x + c y + e, y' = b x + d y + f). Units: 1000 per em.
PARTS = [
    # 麇: 3 = the body of its 鹿, 1 = the dot, 2 = the hook. The 鹿 the
    #     font sets over a lower component, a little lower (0.88) so that
    #     the 叚 has room.
    ("麇", [3, 1, 2], (1.00, 0, 0, 0.88, 0, 102.7)),
    # 霞: 0 = 叚's body, 1, 2, 3 = its counters (4 and 5 are the 雨, left
    #     out). 叚 itself is not in the font, so this is the font's own
    #     叚 where it stands under another component, drawn to fit that
    #     place. Set where 麇 has its 禾: the same width, centred under
    #     the 鹿 (x 300 to 772), then raised 45 so that its top
    #     just engages the foot of the 鹿, a little looser than 禾 does
    #     in 麇 (y -139 to 308).
    ("霞", [0, 1, 2, 3], (0.95, 0, 0, 0.82, -27, -3.7)),
]

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA})).read()

def slice_for(css, cp, cache):
    """The font file (of the CSS's unicode-range slices) holding cp."""
    for block in re.finditer(r"@font-face\s*{(.*?)}", css, re.S):
        body = block.group(1)
        for r in re.search(r"unicode-range:\s*(.*?);", body).group(1).split(","):
            lo, _, hi = r.strip()[2:].partition("-")
            if int(lo, 16) <= cp <= int(hi or lo, 16):
                url = re.search(r"url\((.*?)\)", body).group(1)
                path = os.path.join(cache, re.sub(r"\W", "_", url[-60:]) + ".woff2")
                if not os.path.exists(path):
                    open(path, "wb").write(get(url))
                return TTFont(path)
    raise SystemExit(f"U+{cp:04X} is in no slice")

def contours(font, ch):
    glyphs = font.getGlyphSet()
    rec = RecordingPen()
    glyphs[font.getBestCmap()[ord(ch)]].draw(rec)
    out, cur = [], []
    for op, args in rec.value:
        cur.append((op, args))
        if op in ("closePath", "endPath"):
            out.append(cur); cur = []
    return out

def main():
    css = get(CSS).decode()
    # refuse to run if the font has gained the glyph (then no supplement is needed)
    for block in re.finditer(r"unicode-range:\s*(.*?);", css):
        for r in block.group(1).split(","):
            lo, _, hi = r.strip()[2:].partition("-")
            if int(lo, 16) <= TARGET <= int(hi or lo, 16):
                raise SystemExit("Liu Jian Mao Cao now has U+9E9A: remove the supplement")
    cache = tempfile.mkdtemp()
    pen = TTGlyphPen(None)
    sample = None
    for ch, idx, m in PARTS:
        font = slice_for(css, ord(ch), cache)
        sample = sample or font
        cs = contours(font, ch)
        for i in idx:
            rec = RecordingPen(); rec.value = cs[i]
            rec.replay(TransformPen(pen, m))
    glyph = pen.glyph()

    # Metrics and names follow the source font.
    hhea, os2 = sample["hhea"], sample["OS/2"]
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder([".notdef", "uni9E9A"])
    fb.setupCharacterMap({TARGET: "uni9E9A"})
    fb.setupGlyf({".notdef": TTGlyphPen(None).glyph(), "uni9E9A": glyph})
    fb.setupHorizontalMetrics({".notdef": (1024, 0), "uni9E9A": (1024, 0)})
    fb.setupHorizontalHeader(ascent=hhea.ascent, descent=hhea.descent)
    fb.setupNameTable({
        "familyName": "Luzhai Supplement", "styleName": "Regular",
        "copyright": "Composed from glyphs of Liu Jian Mao Cao. Copyright 2018 The Liu Jian Mao Cao Project Authors (https://www.github.com/googlefonts/liujianmaocao)",
        "licenseDescription": "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        "licenseInfoURL": "https://openfontlicense.org",
    })
    fb.setupOS2(sTypoAscender=os2.sTypoAscender, sTypoDescender=os2.sTypoDescender,
                usWinAscent=os2.usWinAscent, usWinDescent=os2.usWinDescent)
    fb.setupPost()
    fb.font.flavor = "woff2"
    fb.save(OUT)
    font = TTFont(OUT)                        # set the left side bearing
    g = font["glyf"]["uni9E9A"]; g.recalcBounds(font["glyf"])
    font["hmtx"]["uni9E9A"] = (1024, g.xMin)
    font.flavor = "woff2"; font.save(OUT)

    data = base64.b64encode(open(OUT, "rb").read()).decode()
    print(f"wrote {os.path.normpath(OUT)} ({os.path.getsize(OUT)} bytes); rule for custom.tmpl:\n")
    print("@font-face {\n  font-family: 'Liu Jian Mao Cao';\n  font-style: normal;\n  font-weight: 400;\n  unicode-range: U+9E9A;\n"
          f"  src: url(data:font/woff2;base64,{data}) format('woff2');\n}}")

if __name__ == "__main__":
    main()
