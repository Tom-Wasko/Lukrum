# Buduje logo-g.html: wersja D bez pola za L, zawijas wychodzi z końca litery; 5 czcionek; statyczne SVG.
import json, sys
W = json.load(open(sys.argv[1]))
DZ = dict(tlo="#e9ede3", L="#c2302a", pola="#1d2721", meta="#e0a526", wn="#f6f4ea")
NC = dict(tlo="#121815", L="#ff5a4e", pola="#62c3e6", meta="#ffd166")
OPIS = {"Yellowtail": "Szyld z lat 50., najbliżej Twojego szkicu.",
        "Norican": "Pędzlowa i mocna, zwarta pętla na dole.",
        "Grand Hotel": "Elegancka, jak kino albo hotel z lat 30.",
        "Cookie": "Lekka i miękka, cukierniana.",
        "Satisfy": "Swobodna, jak szyld malowany ręcznie."}

def wypelnij(d, k, noc, sw=2.6):
    if noc:
        return f'<path d="{d}" fill="none" stroke="{k["L"]}" stroke-width="{sw}" stroke-linejoin="round"/>'
    return f'<path d="{d}" fill="{k["L"]}"/>'

def zawijas(x0, y0, x1, y1, w, c1, c2, r1=60, r2=110):
    return (f"M{x0} {y0-w/2:.1f} C{x0+r1} {c1:.1f} {x1-r2} {c2:.1f} {x1} {y1} "
            f"C{x1-r2} {c2+w*.9:.1f} {x0+r1} {c1+w:.1f} {x0} {y0+w/2:.1f} Z")

def pionek(x, y, s, c):
    return (f'<g transform="translate({x} {y}) scale({s})"><circle cx="0" cy="-29" r="7.5" fill="{c}"/>'
            f'<path d="M-5 -21 H5 L9 -4 H-9 Z" fill="{c}"/><rect x="-12" y="-5" width="24" height="5" rx="2.5" fill="{c}"/></g>')

def poziome(w, k, noc):
    du = w["duze"]; kx, ky = du["kon"]; xt = round(max(kx + 4, 96)); o = ""
    for i, l in enumerate("UKRUM"):
        x = xt + i * 52; m = i == 4; st = k["meta"] if m else k["pola"]
        fill = "none" if noc else (k["meta"] if m else k["wn"])
        o += f'<rect x="{x}" y="44" width="46" height="56" rx="7" fill="{fill}" stroke="{st if noc else k["pola"]}" stroke-width="2.6"/>'
        kol = k["meta"] if (m and noc) else (k["L"] if noc else k["pola"])
        o += f'<text x="{x+23}" y="86" text-anchor="middle" font-family="Alfa Slab One" font-size="34" fill="{kol}">{l}</text>'
    xm = xt + 4 * 52
    o += pionek(xm + 23, 42, .82, k["meta"] if noc else k["pola"])
    o += wypelnij(du["d"], k, noc)
    o += wypelnij(zawijas(kx - 6, ky, xm + 58, 110, 6, ky + 26, 126), k, noc, 2.2)
    szer = xm + 66
    g = ' filter="url(#gl)"' if noc else ""
    return f'<svg viewBox="0 0 {szer} 136" role="img" aria-label="LUKRUM"><g{g}>{o}</g></svg>'

def maly(w, noc, px=None):
    ma = w["male"]; kx, ky = ma["kon"]
    if noc:
        o = (f'<g filter="url(#gl)"><rect x="6" y="6" width="88" height="88" rx="20" fill="#121815" stroke="{NC["pola"]}" stroke-width="3"/>'
             + wypelnij(ma["d"], NC, True, 2) + wypelnij(zawijas(kx - 3, ky, 78, ky - 1, 4, ky + 9, ky + 9, 8, 14), NC, True, 1.8) + "</g>")
    else:
        k = dict(L="#ff5a4e")
        o = (f'<rect x="6" y="6" width="88" height="88" rx="20" fill="#1d2721"/>'
             + wypelnij(ma["d"], k, False) + wypelnij(zawijas(kx - 3, ky, 78, ky - 1, 5, ky + 9, ky + 9, 8, 14), k, False))
    o += f'<circle cx="83" cy="{ky - 2:.1f}" r="6" fill="{NC["meta"]}"/>'
    st = f' style="width:{px}px;height:{px}px"' if px else ""
    return f'<svg{st} viewBox="0 0 100 100" role="img" aria-label="znak LUKRUM">{o}</svg>'

karty = ""
for i, w in enumerate(W):
    karty += f'''<article class="z"><div class="rzad">
 <div class="pole" style="background:{DZ["tlo"]}">{poziome(w, DZ, False)}</div>
 <div class="pole" style="background:{NC["tlo"]}">{poziome(w, NC, True)}</div></div>
<div class="rzad">
 <div class="znaki" style="background:{DZ["tlo"]}">{maly(w, False)}{maly(w, False, 32)}{maly(w, False, 16)}</div>
 <div class="znaki" style="background:{NC["tlo"]}">{maly(w, True)}{maly(w, True, 32)}{maly(w, True, 16)}</div></div>
<div class="o"><h2>{i+1}. {w["n"]}</h2><p>{OPIS[w["n"]]} Licencja {w["lic"]}: darmowa, wolno jej użyć w logo.</p></div></article>
'''
szablon = open(sys.argv[2], encoding="utf-8").read()
open(sys.argv[3], "w", encoding="utf-8").write(szablon.replace("@@KARTY@@", karty))
print("ok")
