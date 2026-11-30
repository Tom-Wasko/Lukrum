"""Paczka panelu (Z39): wszystkie moduły JS w jednym pliku `static/paczka/app.min.js`.

Plik jest w repozytorium (serwer szkoły nie ma node), buduje go `narzedzia/paczka.py`. Pierwsza
linia paczki to znacznik źródeł: skrót modułów `static/**/*.js` (bez `paczka/` i `vendor/`).
Szablon używa paczki tylko gdy plik istnieje, znacznik zgadza się ze źródłami, a adres nie ma
`?paczka=0`. Inaczej gra ładuje moduły jak dotąd (lista `modulepreload`).
Moduł bez Django, żeby narzędzie budujące mogło go zaimportować.
"""

import hashlib
from pathlib import Path

KORZEN = Path(__file__).parent / "static"
PACZKA = "paczka/app.min.js"
PREFIKS = "/* lukrum-paczka zrodla="
_pamiec: dict = {}


def znacznik() -> str:
    """Skrót ścieżek i treści wszystkich modułów JS panelu (bez paczki i vendor)."""
    skrot = hashlib.sha1()
    for plik in sorted(KORZEN.rglob("*.js")):
        sciezka = plik.relative_to(KORZEN).as_posix()
        if sciezka.startswith(("paczka/", "vendor/")):
            continue
        skrot.update(sciezka.encode() + b"\0" + plik.read_bytes().replace(b"\r\n", b"\n") + b"\0")
    return skrot.hexdigest()[:16]


def znacznik_w_paczce(sciezka: Path | None = None) -> str | None:
    """Znacznik z pierwszej linii paczki albo None, gdy pliku nie ma lub linia jest inna."""
    plik = sciezka or KORZEN / PACZKA
    if not plik.is_file():
        return None
    with plik.open(encoding="utf-8") as f:
        linia = f.readline().strip()
    if linia.startswith(PREFIKS) and linia.endswith("*/"):
        return linia[len(PREFIKS):-2].strip()
    return None


def aktualna(debug: bool = False) -> bool:
    """Czy paczka istnieje i pochodzi z bieżących źródeł. Przy `DEBUG` nigdy."""
    if debug:
        return False
    if "ok" not in _pamiec:
        w_paczce = znacznik_w_paczce()
        _pamiec["ok"] = w_paczce is not None and w_paczce == znacznik()
    return _pamiec["ok"]


def adres_paczki(debug: bool = False, zapytanie=None) -> str | None:
    """Ścieżka paczki do szablonu albo None (wtedy moduły). `?paczka=0` wyłącza paczkę."""
    if zapytanie is not None and zapytanie.get("paczka") == "0":
        return None
    return PACZKA if aktualna(debug) else None
