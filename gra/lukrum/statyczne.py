"""Pliki statyczne bez starych wersji w pamięci przeglądarki.

Strony wczytują pliki z `/static/v<wersja>/…`, gdzie wersja to skrót czasów zmian wszystkich
plików statycznych. Po zmianie zakładki adres jest nowy, więc przeglądarka (i Cloudflare przy
`hostuj`) nie może podać starego modułu – a moduły importowane względnie (`./zakladki/…`)
dziedziczą tę wersję. Adresy z wersją dostają `max-age=31536000, immutable` (przeglądarka nie pyta
o nie przy kolejnych wejściach), adresy bez wersji `no-cache`. `graj` i `hostuj` uruchamiają
serwer bez wbudowanej obsługi /static/, żeby szła tędy. Nagrania radia (`radio/*.mp3`) idą też
kawałkami (nagłówek Range), żeby odtwarzacz mógł wrócić do miejsca, w którym przerwano
słuchowisko. Pliki tekstowe (JS, CSS, JSON, SVG) idą spakowane gzip (`lukrum/kompresja.py`).
"""

import hashlib
import mimetypes
import os
import posixpath
import re

from django.conf import settings
from django.contrib.staticfiles import finders
from django.contrib.staticfiles.views import serve
from django.http import HttpResponse
from django.utils.cache import patch_cache_control, patch_vary_headers

from .kompresja import przyjmuje_gzip, spakowany

SPAKOWANE = (".js", ".css", ".json", ".svg", ".html", ".txt", ".map")
_pamiec: dict = {}


def _policz_wersje() -> str:
    skrot = hashlib.sha1()
    for finder in finders.get_finders():
        for sciezka, magazyn in finder.list([]):
            skrot.update(f"{sciezka}:{magazyn.get_modified_time(sciezka).timestamp()}".encode())
    return skrot.hexdigest()[:10]


def wersja() -> str:
    """Skrót czasów zmian plików statycznych. Przy `DEBUG` liczony za każdym razem (zmiany plików
    widać od razu), inaczej raz na proces (serwer `hostuj`: pliki nie zmieniają się w trakcie)."""
    if settings.DEBUG:
        return _policz_wersje()
    klucz = tuple(str(s) for s in settings.STATICFILES_DIRS)
    if _pamiec.get("klucz") != klucz:
        _pamiec.update(klucz=klucz, wersja=_policz_wersje())
    return _pamiec["wersja"]


def kontekst(request):
    """`{{ statyczne }}` w szablonach: początek adresu plików statycznych z bieżącą wersją."""
    return {"statyczne": f"/static/v{wersja()}/"}


def _kawalek(request, path):
    """Odpowiedź 206 na `Range: bytes=od-do` dla pliku MP3 albo None (wtedy cały plik)."""
    m = re.fullmatch(r"bytes=(\d*)-(\d*)", request.headers.get("Range", "").strip())
    sciezka = finders.find(path) if m and path.endswith(".mp3") else None
    if not sciezka:
        return None
    with open(sciezka, "rb") as f:
        dane = f.read()
    rozmiar = len(dane)
    if m[1]:
        od, do = int(m[1]), min(int(m[2]) if m[2] else rozmiar - 1, rozmiar - 1)
    else:   # „bytes=-N”: ostatnie N bajtów
        od, do = max(rozmiar - int(m[2] or 0), 0), rozmiar - 1
    if od > do:
        odp = HttpResponse(status=416)
        odp["Content-Range"] = f"bytes */{rozmiar}"
        return odp
    odp = HttpResponse(dane[od:do + 1], status=206, content_type="audio/mpeg")
    odp["Content-Range"] = f"bytes {od}-{do}/{rozmiar}"
    odp["Accept-Ranges"] = "bytes"
    return odp


def _gzip(request, path, odp):
    """Ten sam plik tekstowy spakowany, gdy przeglądarka to przyjmuje; inaczej `odp` bez zmian."""
    patch_vary_headers(odp, ["Accept-Encoding"])
    if odp.status_code != 200 or not przyjmuje_gzip(request):
        return odp
    # `serve` już przyjął tę ścieżkę, więc plik istnieje i leży w katalogu statycznym
    sciezka = finders.find(posixpath.normpath(path).lstrip("/"))
    dane = spakowany(sciezka, os.path.getmtime(sciezka))
    nowa = HttpResponse(dane, content_type=mimetypes.guess_type(sciezka)[0])
    for naglowek in ("Content-Type", "Last-Modified", "Vary"):
        if odp.has_header(naglowek):
            nowa[naglowek] = odp[naglowek]
    nowa["Content-Encoding"] = "gzip"
    nowa["Content-Length"] = str(len(dane))
    if plik := getattr(odp, "file_to_stream", None):
        plik.close()
    return nowa


def widok(request, path):
    odp = _kawalek(request, path) or serve(request, path, insecure=True)
    if path.endswith(SPAKOWANE):
        odp = _gzip(request, path, odp)
    if path.endswith(".mp3"):
        odp["Accept-Ranges"] = "bytes"
    if re.match(r"^/static/v[0-9a-f]+/", request.path):
        # adres z wersją zmienia się razem z plikami, więc przeglądarka może go trzymać bez pytania
        patch_cache_control(odp, max_age=31536000, immutable=True)
    else:
        patch_cache_control(odp, no_cache=True)
    return odp
