# Wyciąga L z czcionek jako ścieżkę SVG (już przeskalowaną) i znajduje koniec dolnej kreski (początek zawijasu).
import json, sys, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen

FONTY = [("Yellowtail", "Yellowtail.ttf", "Apache 2.0"), ("Norican", "Norican-Regular.ttf", "OFL"),
         ("Grand Hotel", "GrandHotel-Regular.ttf", "OFL"), ("Cookie", "Cookie-Regular.ttf", "OFL"),
         ("Satisfy", "Satisfy-Regular.ttf", "OFL")]

def litera(plik, x0, dol, wys, maxszer):
    f = TTFont(plik); gs = f.getGlyphSet(); g = gs[f.getBestCmap()[ord("L")]]
    bp = BoundsPen(gs); g.draw(bp); xmin, ymin, xmax, ymax = bp.bounds
    s = min(wys / (ymax - ymin), maxszer / (xmax - xmin))
    dx, dy = x0 - xmin * s, dol + ymin * s          # y w SVG = dy - y*s
    pen = SVGPathPen(gs); g.draw(TransformPen(pen, (s, 0, 0, -s, dx, dy)))
    rp = RecordingPen(); g.draw(rp)
    pkt = [p for _, a in rp.value for p in a if p[1] < ymin + 0.28 * (ymax - ymin)]
    kx, ky = max(pkt, key=lambda p: p[0])            # najdalej w prawo w dolnej części = koniec kreski
    return {"d": pen.getCommands(), "kon": [round(dx + kx * s, 1), round(dy - ky * s, 1)],
            "prawo": round(dx + xmax * s, 1)}

kat = sys.argv[1]; wynik = []
for nazwa, plik, lic in FONTY:
    p = os.path.join(kat, plik)
    wynik.append({"n": nazwa, "lic": lic, "duze": litera(p, 10, 116, 104, 132), "male": litera(p, 12, 80, 64, 60)})
json.dump(wynik, open(sys.argv[2], "w"))
for w in wynik: print(w["n"], w["duze"]["kon"], w["duze"]["prawo"], w["male"]["kon"])
