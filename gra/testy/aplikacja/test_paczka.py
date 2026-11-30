"""Paczka panelu (Z39): aktualność względem źródeł oraz wybór paczki albo modułów w szablonie."""
import sys
from pathlib import Path

import pytest

GRA = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(GRA / "panel_gracza"))
import paczka as p  # noqa: E402


def _paczka(katalog: Path, znacznik: str) -> Path:
    plik = katalog / "app.min.js"
    plik.write_text(f"{p.PREFIKS} {znacznik} */\nconsole.log(1)\n", encoding="utf-8")
    return plik


def test_paczka_w_repo_jest_aktualna():
    """Po zmianie modułu JS: `python -X utf8 narzedzia/paczka.py` i dołącz paczkę do commita."""
    w_paczce = p.znacznik_w_paczce()
    assert w_paczce is not None, "brak panel_gracza/static/paczka/app.min.js: uruchom narzedzia/paczka.py"
    assert w_paczce == p.znacznik(), "paczka nieaktualna: uruchom python -X utf8 narzedzia/paczka.py"


def test_znacznik_czyta_pierwsza_linie(tmp_path):
    assert p.znacznik_w_paczce(tmp_path / "brak.js") is None
    assert p.znacznik_w_paczce(_paczka(tmp_path, "abc123")) == "abc123"
    (tmp_path / "zla.js").write_text("console.log(1)\n", encoding="utf-8")
    assert p.znacznik_w_paczce(tmp_path / "zla.js") is None


def test_znacznik_zmienia_sie_z_zrodlem_ale_nie_z_paczka_i_vendor(tmp_path, monkeypatch):
    kopia = tmp_path / "static"
    (kopia / "zakladki").mkdir(parents=True)
    (kopia / "paczka").mkdir()
    (kopia / "vendor").mkdir()
    (kopia / "app.js").write_text("import './zakladki/a.js';\n", encoding="utf-8")
    (kopia / "zakladki" / "a.js").write_text("export const a = 1;\n", encoding="utf-8")
    monkeypatch.setattr(p, "KORZEN", kopia)
    pierwszy = p.znacznik()
    (kopia / "paczka" / "app.min.js").write_text("x", encoding="utf-8")
    (kopia / "vendor" / "obca.js").write_text("y", encoding="utf-8")
    assert p.znacznik() == pierwszy
    (kopia / "zakladki" / "a.js").write_text("export const a = 2;\n", encoding="utf-8")
    assert p.znacznik() != pierwszy


def test_adres_paczki_tylko_gdy_aktualna_i_nie_debug(tmp_path, monkeypatch):
    kopia = tmp_path / "static"
    (kopia / "paczka").mkdir(parents=True)
    (kopia / "app.js").write_text("export {};\n", encoding="utf-8")
    monkeypatch.setattr(p, "KORZEN", kopia)
    monkeypatch.setattr(p, "_pamiec", {})
    assert p.adres_paczki() is None                      # brak pliku paczki
    monkeypatch.setattr(p, "_pamiec", {})
    _paczka(kopia / "paczka", "stary")
    assert p.adres_paczki() is None                      # znacznik inny niż źródła
    monkeypatch.setattr(p, "_pamiec", {})
    _paczka(kopia / "paczka", p.znacznik())
    assert p.adres_paczki() == p.PACZKA
    assert p.adres_paczki(debug=True) is None            # DEBUG: zawsze moduły
    assert p.adres_paczki(zapytanie={"paczka": "0"}) is None


@pytest.mark.django_db
def test_szablon_ladowanie_paczki_i_modulow(client, monkeypatch):
    """Strona gry: z paczką jeden <script> bez modulepreload; bez paczki app.js i preload jak dotąd."""
    from django.contrib.auth import get_user_model

    from gry import serwisy
    from panel_gracza import paczka as pz
    from panel_gracza import widoki

    u = get_user_model().objects.create_user("mgp", password="x", is_staff=True, is_superuser=True)
    client.force_login(u)
    wynik = {}
    monkeypatch.setattr(serwisy, "wczytaj", lambda id_: type("G", (), {"konfiguracja": {"firmy": [{"nazwa": "F"}]}})())
    monkeypatch.setattr(widoki, "moze_firme", lambda *a: True)
    for nazwa, adres in (("z", pz.PACZKA), ("bez", None)):
        monkeypatch.setattr(widoki.paczka, "adres_paczki", lambda debug=False, zapytanie=None, a=adres: a)
        wynik[nazwa] = client.get("/gra/abc/F").content.decode()
    assert "paczka/app.min.js" in wynik["z"] and "modulepreload" not in wynik["z"]
    assert 'app.js"></script>' not in wynik["z"].replace("app.min.js", "")
    assert "app.js" in wynik["bez"] and "modulepreload" in wynik["bez"]
