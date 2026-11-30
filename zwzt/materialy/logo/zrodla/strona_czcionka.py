# Pełna strona logo dla jednej czcionki L (wersja D bez pola i bez kreski), zestaw kolorów 1, jasne i ciemne.
# Użycie: python -I -X utf8 strona_czcionka.py <plik.ttf> "<Nazwa>" "<licencja>" <wyjście.html>
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen

PLIK, NAZWA, LIC, WYJ = sys.argv[1:5]
f = TTFont(PLIK); GS = f.getGlyphSet(); G = GS[f.getBestCmap()[ord("L")]]
bp = BoundsPen(GS); G.draw(bp); XMIN, YMIN, XMAX, YMAX = bp.bounds
rp = RecordingPen(); G.draw(rp)
DOLNE = [p for _, a in rp.value for p in a if p[1] < YMIN + 0.28 * (YMAX - YMIN)]
KX = max(p[0] for p in DOLNE)                       # koniec dolnej kreski

DZ = dict(L="#c2302a", pola="#1d2721", lit="#1d2721", meta="#e0a526", pion="#1d2721", wn="#f6f4ea", tlo="#e9ede3")
NC = dict(L="#ff5a4e", pola="#62c3e6", lit="#ff5a4e", meta="#ffd166", pion="#ffd166", wn="none", tlo="#121815")

def litera(k, noc, x0, dol, wys, maxszer=999, sw=2.6):
    """Zwraca (svg, prawa krawędź, x końca dolnej kreski, szerokość)."""
    s = min(wys / (YMAX - YMIN), maxszer / (XMAX - XMIN))
    dx, dy = x0 - XMIN * s, dol + YMIN * s
    pen = SVGPathPen(GS); G.draw(TransformPen(pen, (s, 0, 0, -s, dx, dy)))
    d = pen.getCommands()
    el = (f'<path d="{d}" fill="none" stroke="{k["L"]}" stroke-width="{sw}" stroke-linejoin="round"/>' if noc
          else f'<path d="{d}" fill="{k["L"]}"/>')
    return el, dx + XMAX * s, dx + KX * s, (XMAX - XMIN) * s

def szer_l(wys, maxszer=999):
    return min(wys / (YMAX - YMIN), maxszer / (XMAX - XMIN)) * (XMAX - XMIN)

def pionek(x, y, s, c):
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({s})"><circle cx="0" cy="-29" r="7.5" fill="{c}"/>'
            f'<path d="M-5 -21 H5 L9 -4 H-9 Z" fill="{c}"/><rect x="-12" y="-5" width="24" height="5" rx="2.5" fill="{c}"/></g>')

def pole(k, noc, x, y, w, h, l, meta, fs):
    st = (k["meta"] if meta else k["pola"]) if noc else k["pola"]
    fill = "none" if noc else (k["meta"] if meta else k["wn"])
    kol = (k["meta"] if meta else k["lit"]) if noc else k["lit"]
    r = max(4, w * .15)
    return (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" rx="{r:.1f}" fill="{fill}" stroke="{st}" stroke-width="2.6"/>'
            f'<text x="{x+w/2:.1f}" y="{y+h*.74:.1f}" text-anchor="middle" font-family="Alfa Slab One" font-size="{fs}" fill="{kol}">{l}</text>')

def podpis(k, noc, x, y, t, fs=12):
    return (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="middle" font-family="Oswald" font-weight="600" font-size="{fs}" '
            f'letter-spacing="2" fill="{k["L"] if noc else k["pola"]}">{t}</text>')

def svg(vb, o, noc, kl):
    g = ' filter="url(#gl)"' if noc else ""
    return f'<svg class="{kl}" viewBox="{vb}" role="img" aria-label="LUKRUM"><g{g}>{o}</g></svg>'

# --- logo poziome ---
def poziome(k, noc):
    el, prawo, kon, _ = litera(k, noc, 10, 112, 104, 132)
    xt = max(kon + 4, 92); o = ""
    for i, l in enumerate("UKRUM"):
        o += pole(k, noc, xt + i * 52, 44, 46, 56, l, i == 4, 34)
    xm = xt + 4 * 52
    o += pionek(xm + 23, 42, .82, k["pion"]) + el
    return svg(f"0 0 {xm + 56:.0f} 124", o, noc, "poz")

# --- układy pionowe ---
def dwa_pietra(k, noc):
    el, prawo, kon, _ = litera(k, noc, 12, 86, 84, 92)
    xt = max(kon + 4, prawo - 8, 70); o = el
    for i, l in enumerate("UK"):
        o += pole(k, noc, xt + i * 64, 26, 58, 64, l, False, 42)
    for i, l in enumerate("RUM"):
        o += pole(k, noc, xt - 64 + i * 64, 102, 58, 64, l, i == 2, 42)
    xm = xt + 64
    o += pionek(xm + 76, 166, .9, k["pion"]) + podpis(k, noc, (xt - 64 + xm + 58) / 2, 196, "GRA EKONOMICZNA", 13)
    return svg(f"0 0 {xm + 96:.0f} 206", o, noc, "pion")

def znak_nad(k, noc):
    sz = szer_l(112, 130); el, prawo, kon, _ = litera(k, noc, 120 - sz / 2, 128, 112, 130); o = el
    o += pionek(min(prawo + 18, 214), 128, 1.0, k["pion"])
    for i, l in enumerate("UKRUM"):
        o += pole(k, noc, 28 + i * 38, 144, 32, 38, l, i == 4, 24)
    o += podpis(k, noc, 120, 204, "GRA EKONOMICZNA", 13)
    return svg("0 0 240 214", o, noc, "pion")

def kolumna(k, noc):
    sz = szer_l(84, 110); el, prawo, kon, _ = litera(k, noc, 90 - sz / 2, 96, 84, 110); o = el
    for i, l in enumerate("UKRUM"):
        o += pole(k, noc, 70, 108 + i * 46, 40, 42, l, i == 4, 30)
    o += pionek(132, 108 + 4 * 46 + 42, .7, k["pion"])
    return svg("0 0 180 344", o, noc, "pion")

PION = [("Dwa piętra", "L i dwa pierwsze pola na górze, RUM pod spodem; pionek stoi na mecie.", dwa_pietra),
        ("Znak nad napisem", "Duże L z pionkiem, pod nim reszta nazwy w małych polach. Najlepsze na ekran startowy gry.", znak_nad),
        ("Kolumna", "L na górze, pola jedno pod drugim jak trasa w dół planszy. Na wąski pasek boczny.", kolumna)]

# --- małe znaki (to samo czerwone L) ---
def m_l(k, noc, wys=64, x0=None, dol=78, maxszer=66):
    sz = szer_l(wys, maxszer); x0 = 50 - sz / 2 if x0 is None else x0
    return litera(k, noc, x0, dol, wys, maxszer, 2.2)

def maly1(noc):
    k = NC if noc else dict(DZ, L="#ff5a4e")
    el = m_l(k, noc)[0]
    return (f'<rect x="6" y="6" width="88" height="88" rx="20" fill="{NC["tlo"] if noc else DZ["pola"]}" '
            f'stroke="{NC["pola"] if noc else DZ["pola"]}" stroke-width="3"/>' + el
            + f'<circle cx="80" cy="78" r="6" fill="{NC["meta"]}"/>')

def maly2(noc):
    k = NC if noc else DZ
    el = m_l(k, noc)[0]
    return (f'<rect x="6" y="6" width="88" height="88" rx="20" fill="{"none" if noc else DZ["wn"]}" '
            f'stroke="{k["pola"]}" stroke-width="{3 if noc else 5}"/>' + el
            + f'<circle cx="80" cy="78" r="6" fill="{k["meta"]}"/>')

def maly3(noc):
    k = NC if noc else dict(DZ, L="#ff5a4e")
    el = m_l(k, noc, 60, 14, 80, 54)[0]
    return (f'<rect x="6" y="6" width="88" height="88" rx="20" fill="{NC["tlo"] if noc else DZ["pola"]}" '
            f'stroke="{NC["pola"] if noc else DZ["pola"]}" stroke-width="3"/>' + el + pionek(76, 80, .95, NC["meta"]))

def maly4(noc):
    k = NC if noc else DZ
    el = m_l(k, noc, 52, None, 60, 56)[0]
    o = (f'<rect x="6" y="6" width="88" height="88" rx="20" fill="{"none" if noc else DZ["wn"]}" '
         f'stroke="{k["pola"]}" stroke-width="{3 if noc else 5}"/>' + el)
    for i in range(3):
        meta = i == 2; st = (k["meta"] if meta else k["pola"]) if noc else k["pola"]
        fill = "none" if noc else (k["meta"] if meta else DZ["wn"])
        o += f'<rect x="{19 + i * 22}" y="68" width="18" height="14" rx="3" fill="{fill}" stroke="{st}" stroke-width="2.4"/>'
    return o

MALE = [("Ciemne pole i meta", "Czerwone L i złota kropka mety. Najmocniejszy kontrast.", maly1),
        ("Jasne pole", "Krem z ciemną ramką, jak pole planszy.", maly2),
        ("L i pionek", "Ciemne pole, L i złoty pionek obok.", maly3),
        ("L nad rundami", "L stoi nad trzema polami, ostatnie to złota meta.", maly4)]

def maly_svg(fn, noc, px=None):
    st = f' style="width:{px}px;height:{px}px"' if px else ""
    g = ' filter="url(#gl)"' if noc else ""
    return f'<svg{st} viewBox="0 0 100 100" role="img" aria-label="znak LUKRUM"><g{g}>{fn(noc)}</g></svg>'

# --- strona ---
pion_html = "".join(
    f'<article class="k"><div class="dn"><div class="pole" style="background:{DZ["tlo"]}">{fn(DZ, False)}</div>'
    f'<div class="pole" style="background:{NC["tlo"]}">{fn(NC, True)}</div></div>'
    f'<div class="o"><h3>{n}</h3><p>{o}</p></div></article>' for n, o, fn in PION)
male_html = "".join(
    f'<article class="k"><div class="dn">'
    f'<div class="zn" style="background:{DZ["tlo"]}">{maly_svg(fn, False)}{maly_svg(fn, False, 32)}{maly_svg(fn, False, 16)}</div>'
    f'<div class="zn" style="background:{NC["tlo"]}">{maly_svg(fn, True)}{maly_svg(fn, True, 32)}{maly_svg(fn, True, 16)}</div></div>'
    f'<div class="o"><h3>{i+1}. {n}</h3><p>{o}</p></div></article>' for i, (n, o, fn) in enumerate(MALE))

html = f'''<title>Logo LUKRUM: {NAZWA}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Oswald:wght@600&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet">
<style>
/* VOICE everyday: pełny zestaw logo dla jednej czcionki L; wolne L, bez pola i bez kreski
   IDEA jedna rodzina: poziome, 3 pionowe, 4 małe znaki; kolory zestaw 1, jasne i ciemne
   PICTURE pasma: poziome, pionowe, małe; każde w dzień i w nocy
   COLOUR zestaw 1 (czerwone L, tusz, niebieski neon, złota meta)   TYPE Alfa Slab One (pola), Oswald, PT Sans
   LAYOUT pasma jedno pod drugim; karty auto-fit */
:root{{color-scheme:light dark;--bg:light-dark(#f4f3ee,#141614);--ink:light-dark(#1b1d1b,#ecebe5);--ink2:light-dark(#54574f,#b4b6ad);--line:light-dark(#d9d8cf,#2e312d);--card:light-dark(#fff,#1c1f1c)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{background:var(--bg);color:var(--ink);font:16px/1.55 'PT Sans','Segoe UI',sans-serif;margin:0;overflow-x:clip}}
.band{{padding-block:clamp(18px,3vw,34px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px));max-width:1400px;margin:0 auto}}
h1{{font:400 clamp(32px,5vw,48px)/1.05 'Alfa Slab One',serif;margin:0}}
h2{{font:600 26px/1.2 Oswald,sans-serif;margin:0}}
h3{{font:600 19px/1.2 Oswald,sans-serif;margin:0}}
.lead{{color:var(--ink2);max-width:70ch;margin:8px 0 0}}
.z,.k{{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}}
.z{{margin-top:14px}}
.dn{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}}
.z .dn{{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}}
.pole{{padding:22px 14px;display:grid;place-items:center}}
svg.poz{{width:100%;max-width:440px;height:auto}}
svg.pion{{width:100%;max-width:200px;max-height:300px;height:auto}}
.siatka{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px;margin-top:14px}}
.zn{{display:flex;align-items:center;justify-content:center;gap:12px;padding:18px 10px}}
.zn svg{{width:72px;height:72px}}
.o{{padding:12px 18px 16px}}.o p{{margin:4px 0 0;color:var(--ink2)}}
</style>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="gl" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs></svg>
<header class="band">
 <h1>Logo LUKRUM: {NAZWA}</h1>
 <p class="lead">Pełny zestaw z L z czcionki {NAZWA} (licencja {LIC}, darmowa, wolno jej użyć w logo). L stoi wolno, bez pola i bez kreski. Kolory z zestawu 1, każda wersja na jasne i na ciemne tło.</p>
</header>
<section class="band"><h2>Logo poziome</h2>
 <div class="z"><div class="dn"><div class="pole" style="background:{DZ["tlo"]}">{poziome(DZ, False)}</div>
 <div class="pole" style="background:{NC["tlo"]}">{poziome(NC, True)}</div></div></div></section>
<section class="band"><h2>Logo pionowe (do gry)</h2><div class="siatka">{pion_html}</div></section>
<section class="band"><h2>Małe znaki</h2><p class="lead">Ikonka aplikacji, karta przeglądarki, awatar. Każdy w 72, 32 i 16 pikselach.</p><div class="siatka">{male_html}</div></section>
'''
open(WYJ, "w", encoding="utf-8").write(html)
print("ok", WYJ)
