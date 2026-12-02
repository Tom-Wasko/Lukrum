"""Bazar, redakcja i giełda (Z60): liczby z prawdziwego widoku drużyny, a gdy mechaniki albo danych brak – „–”."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest
from pomocnicze import _gra, _lokal, _runda

from api.prezentacja import katalogi, widok

SWIAT = Path(__file__).resolve().parents[2] / "panel_gracza" / "static" / "swiat"
HUMMUS = {"dostawca": "Makro", "zasob": "Hummus", "jakosc": 2, "ilosc": 80, "dzien": 3}
OGLOSZENIE = {"typ": "towar", "zasob": "Hummus", "jakosc": 2, "ilosc": 20, "cena_min": 900}
pytestmark = pytest.mark.dane_gry

# sceny z atrapą biblioteki rysunku: R.t i cenówki oddają sam napis, reszta pomocników nic
POMIAR = """
import fs from "fs";
const dane = JSON.parse(fs.readFileSync("dane.json", "utf8"));
const wynik = {};
for (const [nazwa, gra] of Object.entries(dane)) {
  wynik[nazwa] = {};
  for (const id of ["bazar", "redakcja", "gielda", "sanepid", "ratusz"]) {
    const R = new Proxy({ q: new URLSearchParams(), KOL: Array(12).fill("kolor"), gra: gra || undefined, esc: (x) => x,
      t: (x, y, s) => `|${s}`, cenowka: (x, y, s) => `|${s}`,
      kartka: (x, y, w, h, linie) => `|${linie.join("|")}`,
      literki: (x, y, w, h, tytul, wiersze) => `|${tytul}|${wiersze.map((w) => w.join(" ")).join("|")}` },
      { get: (t, k) => (k in t ? t[k] : () => "") });
    const S = (await import(`./sceny/${id}.mjs`)).default(R);
    const punkty = typeof S.punkty === "function" ? S.punkty(R) : S.punkty;
    wynik[nazwa][id] = { rysunek: S.rysuj(R), opisy: punkty.map((p) => p.teczka?.wstep || "").join("\\n"),
      punkty: JSON.stringify(punkty) };
  }
}
console.log(JSON.stringify(wynik));
"""


@pytest.fixture(scope="module")
def sceny(tmp_path_factory):
    if not shutil.which("node"):
        pytest.skip("brak node")
    g = _gra(("A", None), ("B", None), odblokowanie={"handel": 2})
    start = {"v": widok(g, "B"), "kat": katalogi(g.dane)}
    _runda(g, A=_lokal("centrum_3"), B=_lokal("centrum_2"))
    _runda(g, A={"zamowienia": [HUMMUS], "handel_wystaw": [OGLOSZENIE]})
    po = {"v": widok(g, "B"), "kat": katalogi(g.dane)}
    kat = tmp_path_factory.mktemp("widok")
    (kat / "sceny").mkdir()
    (kat / "package.json").write_text('{"type":"module"}', encoding="utf-8")
    shutil.copy(SWIAT / "cennik.js", kat / "cennik.js")
    for n in ("bazar", "redakcja", "gielda", "sanepid", "ratusz"):
        shutil.copy(SWIAT / "sceny" / f"{n}.js", kat / "sceny" / f"{n}.mjs")
    (kat / "dane.json").write_text(json.dumps({"pusto": None, "start": start, "po": po}, default=str), encoding="utf-8")
    (kat / "pomiar.mjs").write_text(POMIAR, encoding="utf-8")
    w = subprocess.run(["node", "pomiar.mjs"], cwd=kat, capture_output=True, text=True, encoding="utf-8", timeout=60)
    assert w.returncode == 0, w.stderr
    wynik = json.loads(w.stdout.replace(chr(0xa0), " ").replace(chr(0x202f), " "))
    zle = [(stan, id_, czesc, tekst[max(0, tekst.find(x) - 90):tekst.find(x) + 20])
           for stan, ss in wynik.items() for id_, s in ss.items() for czesc, tekst in s.items()
           for x in ("undefined", "NaN", "[object") if x in tekst]
    assert not zle, zle
    return wynik, po["v"]


def test_sanepid_i_ratusz_pokazuja_kwoty_na_rysunku_i_pod_scena(sceny):
    w, _ = sceny
    san, rat = w["start"]["sanepid"], w["start"]["ratusz"]
    assert "zł" in san["rysunek"] and "MANDAT" in san["rysunek"] and "zł" in san["opisy"]
    assert "%" in rat["rysunek"] and "%" in rat["opisy"]


def test_bazar_pokazuje_prawdziwe_ogloszenia_i_limity(sceny):
    w, v = sceny
    po = w["po"]["bazar"]
    od = v["handel"]["ogloszenia"][0]["od_nazwa"]
    assert f"|{od}|Hummus" in po["rysunek"] and "od 900 zł" in po["rysunek"]
    assert "od 900 zł" in po["opisy"] and "wartości" in po["opisy"] and "%" in po["opisy"]
    assert "wolny stragan" in w["pusto"]["bazar"]["rysunek"] and "zł" not in w["pusto"]["bazar"]["rysunek"]


def test_redakcja_pokazuje_ranking_i_tydzien_z_widoku(sceny):
    w, v = sceny
    red = w["po"]["redakcja"]
    assert "(Wy)" in red["rysunek"] and "wydanie po tygodniu 2" in red["rysunek"]
    assert "zł" in red["rysunek"] and "pkt" in red["opisy"]
    assert "pierwsze wydanie" in w["start"]["redakcja"]["rysunek"] and "zł" not in w["start"]["redakcja"]["rysunek"]
    assert v["runda"] == 3


def test_gielda_bez_mechaniki_nie_pokazuje_kursow(sceny):
    for stan in sceny[0].values():
        g = stan["gielda"]
        assert "zł" not in g["rysunek"] + g["punkty"] and "▲" not in g["rysunek"] + g["punkty"]
