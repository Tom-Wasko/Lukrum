"""Ceny we wnętrzach (Z55): sceny nie mają kwot na sztywno, a `swiat/cennik.js` bierze je z katalogów gry."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest
from pomocnicze import DANE_GRY

from api.prezentacja import cennik_startowy, katalogi
from silnik.dane import Dane
from silnik.kuchnia import magazyn as mag
from silnik.kuchnia.dostawcy import ceny_rundy

STATIC = Path(__file__).resolve().parents[2] / "panel_gracza" / "static"
SWIAT = STATIC / "swiat"
KWOTA = re.compile(r"\d\s?zł|\d\s?ZŁ")


def _pliki_scen():
    return sorted((SWIAT / "sceny").glob("*.js")) + [SWIAT / "rysunek.js"]


@pytest.mark.parametrize("plik", _pliki_scen(), ids=lambda p: p.name)
def test_scena_nie_ma_kwot_na_sztywno(plik):
    """Kwota w złotych to albo wyrażenie z danych (`${…}`), albo jej w ogóle nie ma."""
    zle = [(i, w.strip()[:100]) for i, w in enumerate(plik.read_text(encoding="utf-8").splitlines(), 1)
           if KWOTA.search(w) and "${" not in w]
    assert not zle, zle


POMIAR = """
import * as c from "./cennik.mjs";
const kat = (ceny) => ({ kat: { sprzet: { "Rożen": { ceny, utrzymanie: { 1: 120, 2: 55, 3: 25 } } } }, v: {} });
const R = (ceny) => ({ gra: kat(ceny) });
console.log(JSON.stringify({
  a: c.cenySprzetu(R({ 1: 2500, 2: 4500, 3: 10000 }), "Rożen"),
  b: c.cenySprzetu(R({ 1: 2600, 2: 4700, 3: 10500 }), "Rożen"),
  brak: c.cenySprzetu({ gra: { kat: {}, v: {} } }, "Rożen"),
  serwis: c.serwisySprzetu(R({ 1: 1, 2: 2, 3: 3 }), "Rożen"),
  start: c.cenaNapis(c.cenaDostawcy({ gra: { v: { ceny_dostawcow: {}, cennik_startowy: { ceny: { X: { Sos: { 2: 7.5 } } } } } } }, "X", "Sos")),
  mandat: c.widelkiMandatu({ gra: { kat: { sanepid: { mandat_min: 300, mandat_max: 3000 } } } }),
  higiena: c.poziomyHigieny({ gra: { kat: { sanepid: { poziomy: [{ id: "a", nazwa: "A", koszt_rundy: 27.69, mandat: 400, odbior: false }] } } } })[0],
  podatki: c.stawkiPodatkow({ gra: { kat: { uslugi: { napoj: { nazwa: "Napój" } }, podatki: { vat_sprzedazy: 0.08, vat_uslug: { napoj: 0.23 }, vat_zasobow: 0.05, vat_zasobow_inne: {}, pit_liniowy: 0.19, zdrowotna: 0.049 } } } }),
  bez: c.stawkiPodatkow({ gra: { kat: {} } }),
}));
"""


@pytest.fixture(scope="module")
def wynik_js(tmp_path_factory):
    if not shutil.which("node"):
        pytest.skip("brak node")
    kat = tmp_path_factory.mktemp("cennik")
    shutil.copy(SWIAT / "cennik.js", kat / "cennik.mjs")
    (kat / "pomiar.mjs").write_text(POMIAR, encoding="utf-8")
    w = subprocess.run(["node", "pomiar.mjs"], cwd=kat, capture_output=True, text=True, encoding="utf-8",
                       timeout=60)
    assert w.returncode == 0, w.stderr
    return json.loads(w.stdout)


def test_ceny_zmieniaja_sie_razem_z_katalogiem(wynik_js):
    assert wynik_js["a"] != wynik_js["b"]
    assert "2 600" in wynik_js["b"].replace(" ", " ")


def test_brak_danych_to_kreska_a_nie_liczba_z_makiety(wynik_js):
    assert wynik_js["brak"] == "–"


def test_serwis_z_katalogu(wynik_js):
    assert wynik_js["serwis"].replace(" ", " ") == "120 / 55 / 25 zł"


@pytest.mark.dane_gry
def test_katalog_sprzetu_ma_ceny_dla_trzech_jakosci():
    """Scena sprzętu czyta kat.sprzet[nazwa].ceny[1..3] i .utrzymanie[1..3]; dane muszą je mieć."""
    d = Dane(DANE_GRY)
    for nazwa in ("Rożen", "Frytownica", "Lodówka na napoje", "Szafa chłodnicza", "Zamrażarka",
                  "Kasa fiskalna", "Lada z witryną", "Tablica menu"):
        assert set(d.sprzet[nazwa]["ceny"]) >= {"1", "2", "3"} or set(d.sprzet[nazwa]["ceny"]) >= {1, 2, 3}


def test_cennik_startowy_i_nowe_katalogi_w_pomocniku(wynik_js):
    plasko = lambda x: x.replace(" ", " ")  # noqa: E731
    assert wynik_js["start"] == "7,50"
    assert plasko(wynik_js["mandat"]) == "300–3 000 zł"
    assert plasko(wynik_js["higiena"]["koszt"]) == "27,69 zł za lokal na tydzień"
    assert plasko(wynik_js["higiena"]["mandat"]) == "400 zł"
    st = {k: plasko(x) for k, x in wynik_js["podatki"].items()}
    assert st == {"vatSprzedazy": "8% (napój: 23%)", "vatZakupow": "5%", "pit": "19%", "zdrowotna": "4,9%"}
    assert set(wynik_js["bez"].values()) == {"–"}


@pytest.mark.dane_gry
def test_katalog_sanepidu_i_podatkow_z_tych_samych_danych_co_silnik():
    d = Dane(DANE_GRY)
    k = katalogi(d)
    z = mag.zasady_sanepidu(d)
    assert (k["sanepid"]["mandat_min"], k["sanepid"]["mandat_max"]) == (z["mandat_min"], z["mandat_max"])
    poziomy = d.zdarzenia["urzad"]["higiena"]["poziomy"]
    assert {p["id"]: p["koszt_rundy"] for p in k["sanepid"]["poziomy"]} ==         {i: d.na_runde(p["koszt"]) for i, p in poziomy.items()}
    assert k["podatki"]["vat_sprzedazy"] == d.podatki["vat"]["sprzedaz"]["domyslna"]
    assert k["podatki"]["vat_zasobow_inne"] == d.podatki["vat"]["zasoby"]["zasoby"]
    assert k["podatki"]["pit_liniowy"] == d.podatki["pit_liniowy"]


@pytest.mark.dane_gry
def test_cennik_startowy_to_ceny_pierwszych_zakupow():
    d = Dane(DANE_GRY)
    start = cennik_startowy(d, 7, 1, "dane")
    assert start["ceny"] and start["ceny"] == ceny_rundy(d, 7, 2, "dane")
    assert set(start["info"]) == set(start["ceny"])
    assert cennik_startowy(d, 7, 2, "dane") is None
