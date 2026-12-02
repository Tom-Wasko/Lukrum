"""Odchudzanie fontów panelu (`static/fonty/*.woff2`): tylko znaki używane po polsku i w grze.

Uruchamiane ręcznie po dodaniu albo podmianie fontu. Potrzebuje `fontTools` i `brotli`
(`pip install fonttools brotli`), których sama gra nie wymaga:

    python -X utf8 narzedzia/fonty.py            # przycina pliki w miejscu
    python -X utf8 narzedzia/fonty.py --proba    # tylko pokazuje rozmiary

Zostają: łacina z literami zachodnimi i środkowoeuropejskimi (U+0000–017F, więc polskie,
francuskie i niemieckie), interpunkcja, euro, strzałki i znaczki używane w tekstach gry.
Hinting zostaje, żeby małe litery na Windows wyglądały jak dotąd; wypada tabela `hdmx`
(przeglądarki jej nie czytają) i warianty ozdobne, których style gry nie włączają.
"""
from __future__ import annotations

import argparse
import io
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

KATALOG = Path(__file__).resolve().parents[1] / "panel_gracza" / "static" / "fonty"
ZNAKI = [
    (0x0000, 0x017F), (0x0218, 0x021B), (0x02BB, 0x02BC), (0x02C6, 0x02C7), (0x02D8, 0x02DD),
    (0x0300, 0x0308), (0x1E9E, 0x1E9E), (0x2000, 0x206F),(0x20AC, 0x20AC), (0x2122, 0x2122), (0x2153, 0x2154),
    (0x2190, 0x2194), (0x2212, 0x2215), (0x221A, 0x221A), (0x2248, 0x2248), (0x2260, 0x2265),
    (0x25A0, 0x25D1), (0x2600, 0x2717), (0xFEFF, 0xFEFF), (0xFFFD, 0xFFFD),
]
CECHY = ["tnum", "pnum", "lnum", "onum"]   # poza domyślnymi: cyfry równej szerokości w tabelach


def przytnij(plik: Path) -> bytes:
    opcje = subset.Options()
    opcje.flavor = "woff2"
    opcje.layout_features += CECHY
    opcje.name_IDs = ["*"]            # nazwy i licencja (OFL) zostają w pliku
    opcje.name_languages = ["*"]
    opcje.notdef_outline = True
    opcje.drop_tables += ["hdmx", "VDMX", "LTSH", "FFTM"]
    font = TTFont(plik, recalcTimestamp=False)
    wycinek = subset.Subsetter(opcje)
    wycinek.populate(unicodes=[z for od, do in ZNAKI for z in range(od, do + 1)])
    wycinek.subset(font)
    font.flavor = "woff2"
    bufor = io.BytesIO()
    font.save(bufor)
    return bufor.getvalue()


def main():
    a = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    a.add_argument("--proba", action="store_true")
    o = a.parse_args()
    przed = po = 0
    for plik in sorted(KATALOG.glob("*.woff2")):
        stary, nowy = plik.stat().st_size, przytnij(plik)
        if len(nowy) >= stary:
            nowy = None
        print(f"{plik.name:50} {stary:6} -> {len(nowy) if nowy else stary:6}")
        przed += stary
        po += len(nowy) if nowy else stary
        if nowy and not o.proba:
            plik.write_bytes(nowy)
    print(f"razem {przed} -> {po} bajtów")


if __name__ == "__main__":
    main()
