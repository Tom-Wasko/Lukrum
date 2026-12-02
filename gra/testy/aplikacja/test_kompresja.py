"""Kompresja gzip odpowiedzi i plików statycznych (Z61)."""

import gzip

from lukrum import statyczne
from panel_gracza import paczka

GZ = {"HTTP_ACCEPT_ENCODING": "gzip, deflate, br"}
STATIC = paczka.KORZEN


def _tresc(r):
    return b"".join(r.streaming_content) if r.streaming else r.content


def test_pliki_statyczne_ida_spakowane(client):
    for plik in ("styl.css", "paczka/app.min.js", "mapa/lublin.json", "grafiki/zestaw.svg"):
        r = client.get(f"/static/v{statyczne.wersja()}/{plik}", **GZ)
        assert r.status_code == 200, plik
        assert r["Content-Encoding"] == "gzip", plik
        assert "Accept-Encoding" in r["Vary"]
        assert "immutable" in r["Cache-Control"]
        tresc = _tresc(r)
        assert int(r["Content-Length"]) == len(tresc)
        pelny = (STATIC / plik).read_bytes()
        assert gzip.decompress(tresc) == pelny
        assert len(tresc) < len(pelny) / 2, plik


def test_bez_accept_encoding_plik_idzie_zwyczajnie(client):
    r = client.get("/static/styl.css")
    assert not r.has_header("Content-Encoding")
    assert _tresc(r) == (STATIC / "styl.css").read_bytes()


def test_fonty_nie_sa_pakowane_drugi_raz(client):
    r = client.get("/static/fonty/oswald-400-latin.woff2", **GZ)
    assert r.status_code == 200
    assert not r.has_header("Content-Encoding")


def test_niezmieniony_plik_daje_304(client):
    pierwsza = client.get("/static/styl.css", **GZ)
    r = client.get("/static/styl.css", HTTP_IF_MODIFIED_SINCE=pierwsza["Last-Modified"], **GZ)
    assert r.status_code == 304


def test_strona_i_api_ida_spakowane(client):
    for adres in ("/jak-grac", "/api/katalogi"):
        r = client.get(adres, **GZ)
        assert r.status_code == 200, adres
        assert r["Content-Encoding"] == "gzip", adres
        assert gzip.decompress(r.content)
