"""Buduje paczkę panelu: `panel_gracza/static/paczka/app.min.js` (wszystkie moduły JS w jednym pliku, Z39).

    python -X utf8 narzedzia/paczka.py            # z folderu gra/; potrzebny node i npx (esbuild z npm)
    python -X utf8 narzedzia/paczka.py --sprawdz  # tylko: czy paczka jest aktualna (kod wyjścia 0/1)

Po każdej zmianie modułu JS w `panel_gracza/static/` przebuduj paczkę i dołącz ją do commita.
Test `testy/aplikacja/test_paczka.py` pada, gdy paczka jest nieaktualna. Bez paczki gra działa
(moduły jak dotąd), tylko wolniej przez link.

esbuild nie jest zależnością projektu: wołany przez `npx` (wersja przypięta niżej), nic w requirements.txt.
`import.meta.url` w modułach (mapa, grafiki) liczy się od pliku modułu, a w paczce od `paczka/app.min.js`,
więc w kopii roboczej zamieniamy go na adres liczony od korzenia `static/` (modułów w repo nie zmieniamy).
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

GRA = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GRA / "panel_gracza"))
import paczka as p  # noqa: E402  (panel_gracza/paczka.py, bez Django)

ESBUILD = "esbuild@0.25.5"


def buduj() -> Path:
    cel = p.KORZEN / p.PACZKA
    with tempfile.TemporaryDirectory() as tmp:
        kopia = Path(tmp) / "static"
        shutil.copytree(p.KORZEN, kopia, ignore=shutil.ignore_patterns("paczka", "vendor", "*.map"))
        for plik in kopia.rglob("*.js"):
            tekst = plik.read_text(encoding="utf-8")
            if "import.meta.url" in tekst:
                wzgledna = plik.relative_to(kopia).as_posix()
                zamiana = f'new URL("{wzgledna}", new URL("../", import.meta.url)).href'
                plik.write_text(tekst.replace("import.meta.url", zamiana), encoding="utf-8")
        cel.parent.mkdir(exist_ok=True)
        znacznik = p.znacznik()
        polecenie = ["npx", "--yes", ESBUILD, str(kopia / "app.js"), "--bundle", "--minify", "--format=esm",
                     "--target=es2022", f"--banner:js={p.PREFIKS} {znacznik} */", f"--outfile={cel}",
                     "--log-level=warning"]
        subprocess.run(polecenie, check=True, shell=sys.platform == "win32")
    return cel


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--sprawdz", action="store_true", help="tylko sprawdź aktualność")
    arg = ap.parse_args()
    if arg.sprawdz:
        aktualna = p.znacznik_w_paczce() == p.znacznik()
        print("paczka aktualna" if aktualna else "paczka NIEAKTUALNA: python -X utf8 narzedzia/paczka.py")
        return 0 if aktualna else 1
    cel = buduj()
    print(f"paczka: {cel} ({cel.stat().st_size // 1024} KB), znacznik {p.znacznik_w_paczce()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
