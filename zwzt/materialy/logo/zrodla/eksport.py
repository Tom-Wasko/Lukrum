# Eksport wybranego logo LUKRUM (Yellowtail, zestaw 1) do SVG (wszystkie litery jako krzywe) i PNG.
# Użycie (z folderu materialy/logo): python -I -X utf8 zrodla/eksport.py
# Wynik: eksport/*.svg, eksport/*.png, favicon.ico i lukrum-logo-z-nazwa.png (do formularza ZwzT).
import os
import re
import subprocess
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image

TU = os.path.dirname(os.path.abspath(__file__))
CZC = os.path.join(TU, "czcionki")
WYJ = os.path.join(TU, "..", "eksport")
CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"
os.makedirs(WYJ, exist_ok=True)

# funkcje rysujące z generatora strony (bez części, która pisze stronę)
zrodlo = open(os.path.join(TU, "strona_czcionka.py"), encoding="utf-8").read()
zrodlo = zrodlo[: zrodlo.index("# --- strona ---")]
sys.argv = ["", os.path.join(CZC, "Yellowtail.ttf"), "Yellowtail", "Apache 2.0", ""]
ns = {"__name__": "logo"}
exec(compile(zrodlo, "strona_czcionka.py", "exec"), ns)

# --- tekst jako krzywe ---
ALFA = TTFont(os.path.join(CZC, "AlfaSlabOne-Regular.ttf"))
OSW = instantiateVariableFont(TTFont(os.path.join(CZC, "Oswald-wght.ttf")), {"wght": 600})


def tekst(font, t, x, y, fs, kol, odstep=0.0, srodek=True):
    gs, cmap, hm = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]
    s = fs / font["head"].unitsPerEm
    szer = sum(hm[cmap[ord(c)]][0] * s for c in t) + odstep * (len(t) - 1)
    cx = x - szer / 2 if srodek else x
    d = ""
    for c in t:
        g = cmap[ord(c)]
        pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, cx, y)))
        d += pen.getCommands()
        cx += hm[g][0] * s + odstep
    return f'<path d="{d}" fill="{kol}"/>'


def pole(k, noc, x, y, w, h, l, meta, fs):
    st = (k["meta"] if meta else k["pola"]) if noc else k["pola"]
    fill = "none" if noc else (k["meta"] if meta else k["wn"])
    kol = (k["meta"] if meta else k["lit"]) if noc else k["lit"]
    r = max(4, w * .15)
    if noc:  # nocą litera jak neon: kontur
        lit = tekst(ALFA, l, x + w / 2, y + h * .74, fs, "none").replace(
            'fill="none"', f'fill="none" stroke="{kol}" stroke-width="1.6" stroke-linejoin="round"')
    else:
        lit = tekst(ALFA, l, x + w / 2, y + h * .74, fs, kol)
    return (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" rx="{r:.1f}" fill="{fill}" '
            f'stroke="{st}" stroke-width="2.6"/>' + lit)


def podpis(k, noc, x, y, t, fs=12):
    return tekst(OSW, t, x, y, fs, k["L"] if noc else k["pola"], odstep=2)


ns["pole"], ns["podpis"] = pole, podpis

DEFS = ('<defs><filter id="gl" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="2.2" '
        'result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/>'
        '</feMerge></filter></defs>')


def samodzielny(s, tlo=None):
    """Z <svg class=… viewBox=…> robi samodzielny plik SVG; tło tylko dla wersji ciemnych."""
    vb = re.search(r'viewBox="([^"]+)"', s).group(1)
    _, _, w, h = (float(v) for v in vb.split())
    wnetrze = s[s.index(">") + 1: s.rindex("</svg>")]
    t = f'<rect width="{w:g}" height="{h:g}" fill="{tlo}"/>' if tlo else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" width="{w:g}" height="{h:g}">'
            f'<title>LUKRUM</title>{DEFS}{t}{wnetrze}</svg>\n'), w, h


def png(plik_svg, plik_png, szer, wys):
    szer, wys = round(szer), round(wys)
    html = os.path.join(WYJ, "_tmp.html")
    open(html, "w", encoding="utf-8").write(
        f'<html><body style="margin:0;background:transparent"><img src="{os.path.basename(plik_svg)}" '
        f'style="display:block;width:{szer}px;height:{wys}px"></body></html>')
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--default-background-color=00000000", "--force-device-scale-factor=1",
                    f"--window-size={szer},{wys}", f"--screenshot={plik_png}",
                    "file:///" + os.path.abspath(html).replace("\\", "/")], capture_output=True)
    os.remove(html)
    im = Image.open(plik_png)
    if im.size != (szer, wys):
        im.crop((0, 0, szer, wys)).save(plik_png)


def zapisz(nazwa, s, szer_png, tlo=None):
    tresc, w, h = samodzielny(s, tlo)
    p = os.path.join(WYJ, nazwa + ".svg")
    open(p, "w", encoding="utf-8").write(tresc)
    png(p, os.path.join(WYJ, nazwa + ".png"), szer_png, szer_png * h / w)
    return p


DZ, NC, NOC = ns["DZ"], ns["NC"], ns["NOC"]
zapisz("lukrum-poziome-jasne", ns["poziome"](DZ, False), 1600)
zapisz("lukrum-poziome-ciemne", ns["poziome"](NC, True), 1600, NOC)
zapisz("lukrum-dwa-pietra-jasne", ns["dwa_pietra"](DZ, False), 1000)
zapisz("lukrum-dwa-pietra-ciemne", ns["dwa_pietra"](NC, True), 1000, NOC)

# mały znak: SVG + PNG 512, z niego mniejsze rozmiary i favicon.ico
for nazwa, noc in (("lukrum-znak-jasny", False), ("lukrum-znak-ciemny", True)):
    g = ' filter="url(#gl)"' if noc else ""
    zapisz(nazwa, f'<svg viewBox="0 0 100 100"><g{g}>{ns["znak"](noc)}</g></svg>', 512)
    duzy = Image.open(os.path.join(WYJ, nazwa + ".png")).convert("RGBA")
    for r in (192, 180, 32, 16):
        duzy.resize((r, r), Image.LANCZOS).save(os.path.join(WYJ, f"{nazwa}-{r}.png"))


# favicona: pełne (wypełnione) czerwone L ze złotym cieniem, bo konturowe L ginie w 16 px
fav = (ns["kw"](ns["KREM"], ns["TUSZ"], 7) + ns["m_l"](ns["ZL"], False, 72, 84, 76, dx=4, dy=4)
       + ns["m_l"](ns["CZ"], False, 72, 84, 76))
zapisz("lukrum-favicon", f'<svg viewBox="0 0 100 100">{fav}</svg>', 512)
duzy = Image.open(os.path.join(WYJ, "lukrum-favicon.png")).convert("RGBA")
for r in (48, 32, 16):
    duzy.resize((r, r), Image.LANCZOS).save(os.path.join(WYJ, f"lukrum-favicon-{r}.png"))
duzy.save(os.path.join(WYJ, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

# logo z nazwą do formularza ZwzT: logo poziome + „GRA EKONOMICZNA”, kwadrat 1000×1000, przezroczyste tło
s = ns["poziome"](DZ, False)
w, h = (float(v) for v in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s).groups())
sk = 860 / w
wn = s[s.index(">") + 1: s.rindex("</svg>")]
z = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">'
     f'<title>LUKRUM: gra ekonomiczna</title>'
     f'<g transform="translate({500 - w * sk / 2:.1f} {440 - h * sk / 2:.1f}) scale({sk:.4f})">{wn}</g>'
     + tekst(OSW, "GRA EKONOMICZNA", 500, 440 + h * sk / 2 + 90, 62, DZ["pola"], odstep=9) + "</svg>\n")
p = os.path.join(WYJ, "lukrum-logo-z-nazwa.svg")
open(p, "w", encoding="utf-8").write(z)
png(p, os.path.join(TU, "..", "lukrum-logo-z-nazwa.png"), 1000, 1000)
print("ok", sorted(os.listdir(WYJ)))
