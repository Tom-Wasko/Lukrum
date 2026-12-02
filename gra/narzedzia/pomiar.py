"""Pomiar wczytywania gry: czas od nawigacji do narysowanej mapy i liczba pobranych bajtów.

Chrome bez okna, w każdej próbie nowy profil (zimna pamięć podręczna). Serwer uruchom osobno,
tak jak przy `hostuj` (bez DEBUG, więc z paczką):

    LUKRUM_DEBUG=0 python -X utf8 manage.py graj --port 8793 --bez-przegladarki
    python -X utf8 narzedzia/pomiar.py --port 8793 --sciezka "/gra/1/Moja firma"
    python -X utf8 narzedzia/pomiar.py --port 8793 --sciezka "/gra/1/Moja firma" --siec fast3g

`--baza https://...` mierzy inny adres (np. link `hostuj`; wtedy `--konto LOGIN` loguje bez hasła
tylko przy serwerze na tym komputerze). `--pliki` wypisuje pobrane pliki od największego.
"""
from __future__ import annotations

import argparse
import json
import shutil
import statistics
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

from zrzuty import CHROME, Ws, sesja

# jak „Fast 3G” w narzędziach Chrome: opóźnienie 150 ms, pobieranie 1,6 Mb/s, wysyłanie 750 kb/s
SIECI = {"brak": None, "fast3g": {"latency": 150, "downloadThroughput": 200_000,
                                  "uploadThroughput": 93_750}}
# mapa jest narysowana, gdy stoją na niej klikalne żetony
SLEDZ = """new MutationObserver((_, o) => {
  if (document.querySelector('.lm-znak')) { window.__mapa = performance.now(); o.disconnect(); }
}).observe(document, {childList: true, subtree: true});"""
ZASOBY = """JSON.stringify([...performance.getEntriesByType('navigation'),
  ...performance.getEntriesByType('resource')].map(e => [e.name, e.transferSize, e.decodedBodySize]))"""


def js(ws: Ws, kod: str):
    return ws.cdp("Runtime.evaluate", expression=kod, returnByValue=True)["result"].get("value")


def proba(o, chrome: str, dbg: int) -> tuple[float, list]:
    profil = tempfile.mkdtemp(prefix="lukrum-pomiar-")
    proc = subprocess.Popen([chrome, "--headless=new", f"--remote-debugging-port={dbg}",
                             f"--user-data-dir={profil}", "--window-size=1366,820",
                             "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(100):
            try:
                strony = json.load(urllib.request.urlopen(f"http://127.0.0.1:{dbg}/json"))
                cel = next(s for s in strony if s["type"] == "page")
                break
            except (OSError, StopIteration):
                time.sleep(0.2)
        ws = Ws(cel["webSocketDebuggerUrl"])
        ws.cdp("Page.enable")
        ws.cdp("Network.enable")
        ws.cdp("Emulation.setDeviceMetricsOverride", width=1366, height=820,
               deviceScaleFactor=1, mobile=False)
        if o.konto:
            nazwa, klucz = sesja(o.konto)
            ws.cdp("Network.setCookie", name=nazwa, value=klucz, url=o.baza)
        if SIECI[o.siec]:
            ws.cdp("Network.emulateNetworkConditions", offline=False, **SIECI[o.siec])
        ws.cdp("Page.addScriptToEvaluateOnNewDocument", source=SLEDZ)
        ws.cdp("Page.navigate", url=o.baza + urllib.parse.quote(o.sciezka, safe="/?=&"))
        koniec = time.time() + o.limit
        while not (czas := js(ws, "window.__mapa || 0")):
            if time.time() > koniec:
                raise SystemExit("Mapa się nie narysowała: " + str(js(ws, "document.body.innerText"))
                                 [:300])
            time.sleep(0.1)
        # doczekać dociągnięcia reszty (fonty, grafiki), żeby policzyć wszystkie bajty
        ostatnio, spokoj = -1, 0
        while spokoj < 6 and time.time() < koniec:
            time.sleep(0.5)
            ile = js(ws, "performance.getEntriesByType('resource').length")
            spokoj = spokoj + 1 if ile == ostatnio else 0
            ostatnio = ile
        return czas / 1000, json.loads(js(ws, ZASOBY))
    finally:
        proc.terminate()
        proc.wait()
        shutil.rmtree(profil, ignore_errors=True)


def main():
    a = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    a.add_argument("--port", type=int, default=8793)
    a.add_argument("--baza", help="adres serwera, domyślnie http://127.0.0.1:PORT")
    a.add_argument("--sciezka", required=True, help='np. "/gra/1/Moja firma"')
    a.add_argument("--siec", choices=SIECI, default="brak")
    a.add_argument("--proby", type=int, default=3)
    a.add_argument("--konto")
    a.add_argument("--limit", type=int, default=90, help="sekundy na próbę")
    a.add_argument("--pliki", action="store_true")
    o = a.parse_args()
    o.baza = (o.baza or f"http://127.0.0.1:{o.port}").rstrip("/")
    chrome = next((c for c in CHROME if Path(c).exists() or shutil.which(c)), None)
    if not chrome:
        raise SystemExit("Nie ma Chrome.")
    dbg = 9300 + o.port % 100
    # pierwsze wejście po starcie serwera liczy silnik „na zimno”, więc go nie mierzymy
    proba(o, chrome, dbg)
    czasy = []
    for nr in range(o.proby):
        czas, zasoby = proba(o, chrome, dbg)
        czasy.append(czas)
        przez_siec = sum(z[1] for z in zasoby)
        po_rozpakowaniu = sum(z[2] for z in zasoby)
        print(f"próba {nr + 1}: mapa po {czas:.2f} s, żądań {len(zasoby)}, "
              f"przez sieć {przez_siec / 1024:.0f} KB, po rozpakowaniu "
              f"{po_rozpakowaniu / 1024:.0f} KB")
    print(f"średnia ({o.siec}): {statistics.mean(czasy):.2f} s")
    if o.pliki:
        for adres, siec, pelny in sorted(zasoby, key=lambda z: -z[1]):
            print(f"{siec / 1024:8.1f} KB {pelny / 1024:8.1f} KB  {adres.removeprefix(o.baza)}")


if __name__ == "__main__":
    main()
