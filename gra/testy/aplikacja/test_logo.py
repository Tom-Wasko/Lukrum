"""Podróż 06, wątek „logo”: nowe logo i favicona na każdej stronie HTML, stare znaki usunięte."""
from pathlib import Path

GRA = Path(__file__).resolve().parents[2]
STATIC = GRA / "panel_gracza" / "static"
SZABLONY = [p for d in ("konta", "panel_gracza", "panel_mg") for p in (GRA / d / "templates").rglob("*.html")]
STRONY = [p for p in SZABLONY if "<head>" in p.read_text(encoding="utf-8")]   # pełne dokumenty, bez dziedziczących


def test_stary_znak_i_stara_favicona_nie_istnieja():
    assert not (STATIC / "favicon.svg").exists()
    for p in SZABLONY:
        t = p.read_text(encoding="utf-8")
        assert 'class="serce"' not in t, p
        assert "{{ statyczne }}favicon.svg" not in t, p


def test_kazda_strona_html_ma_nowa_favicone_i_style_logo():
    assert len(STRONY) >= 6
    for p in STRONY:
        t = p.read_text(encoding="utf-8")
        assert "logo/lukrum-favicon.svg" in t and "logo/favicon.ico" in t, p
        assert "apple-touch-icon" in t and "lukrum-znak-jasny-180.png" in t, p
        assert "motywy/logo.css" in t, p


def test_naglowek_ma_logo_poziome_w_obu_wersjach():
    for p in SZABLONY + []:
        t = p.read_text(encoding="utf-8")
        if '<header class="naglowek' in t:
            assert "logo/lukrum-poziome-ciemne.svg" in t and "logo/lukrum-poziome-jasne.svg" in t, p
            assert t.count('alt="LUKRUM"') >= 2, p


def test_pliki_logo_sa_w_static():
    for n in ("poziome-jasne", "poziome-ciemne", "dwa-pietra-jasne", "dwa-pietra-ciemne", "znak-jasny", "znak-ciemny",
              "favicon", "znak-jasny-180", "znak-jasny-192", "favicon-16", "favicon-32"):
        assert list((STATIC / "logo").glob(f"lukrum-{n}.*")), n
    assert (STATIC / "logo" / "favicon.ico").exists()
    for wersja in ("poziome-ciemne", "dwa-pietra-ciemne"):   # w nagłówku logo leży na tle motywu, bez własnego tła
        assert "#121815" not in (STATIC / "logo" / f"lukrum-{wersja}.svg").read_text(encoding="utf-8")


def test_logowanie_i_start_maja_dwa_pietra(client):
    login = (GRA / "konta" / "templates" / "account" / "login.html").read_text(encoding="utf-8")
    start = (GRA / "panel_gracza" / "templates" / "panel_gracza" / "start.html").read_text(encoding="utf-8")
    for t in (login, start):
        assert "lukrum-dwa-pietra-jasne.svg" in t and "lukrum-dwa-pietra-ciemne.svg" in t


def test_wyrenderowane_strony_publiczne_maja_logo(client):
    for adres in ("/jak-grac", "/zrodla"):
        html = client.get(adres).content.decode()
        assert "logo/lukrum-poziome-jasne.svg" in html and "logo/lukrum-favicon.svg" in html, adres
        assert 'class="serce"' not in html, adres


def test_instrukcja_ma_logo_na_wydruku_a_linia_z_obrazem_nie_trafia_do_tresci(client):
    assert (GRA / "INSTRUKCJA.md").read_text(encoding="utf-8").count("<picture>") == 1
    html = client.get("/jak-grac").content.decode()
    assert 'class="logo-druk"' in html and "&lt;picture&gt;" not in html and "<picture>" not in html
