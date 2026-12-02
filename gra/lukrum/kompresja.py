"""Kompresja gzip odpowiedzi (Z61: słaba sieć w szkole).

Strony i API kompresuje `Kompresja` (GZipMiddleware Django, tylko typy tekstowe, więc nagrania
radia i obrazki przechodzą bez zmian). Pliki statyczne kompresuje `lukrum/statyczne.py`:
mocniej (poziom 9) i tylko raz na wersję pliku.
"""

import gzip
import re

from django.middleware.gzip import GZipMiddleware

TEKSTOWE = re.compile(r"^(text/|application/(json|javascript|xml)|image/svg\+xml)")
_pliki: dict = {}   # ścieżka -> (czas zmiany, bajty gzip)


class Kompresja(GZipMiddleware):
    def process_response(self, request, response):
        if not TEKSTOWE.match(response.get("Content-Type", "")):
            return response
        return super().process_response(request, response)


def przyjmuje_gzip(request) -> bool:
    return bool(re.search(r"\bgzip\b", request.headers.get("Accept-Encoding", "")))


def spakowany(sciezka: str, czas: float) -> bytes:
    """Treść pliku `sciezka` po gzip; liczona od nowa tylko po zmianie pliku."""
    zapamietany = _pliki.get(sciezka)
    if not zapamietany or zapamietany[0] != czas:
        with open(sciezka, "rb") as f:
            zapamietany = _pliki[sciezka] = (czas, gzip.compress(f.read(), 9, mtime=0))
    return zapamietany[1]
