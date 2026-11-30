# Wątek: mapa (podróż 05)

## Brief
- **Cel:** dokończyć mapę: ikona lokalu wybrana przez szefa, punkty i billboardy sprawdzone w OpenStreetMap (Z7, Z53).
- **Przeczytaj najpierw:** `wspolne.md` w tym folderze oraz raporty
  `dokumentacja/podroze/04-wyglad-i-dzwiek/watek-punkty-zrodla.md` i `przeglad-z22.md`.
- **Mapę robi też majster (gałąź `maciex`, ostatnia zmiana 16.11).** Dane mapy zmieniaj oszczędnie, każdą zmianę
  współrzędnych opisz w raporcie (Archi przekaże majstrowi).
- **Z7:**
  1. Galeria: 6 wariantów ikony lokalu (dziś 3 w `/static/mapa/podglad_lokali.html`; dorysuj brakujące do 6) na jednej
     stronie `_robocze/05-mapa/galeria-lokali.html` + zrzut PNG w 3 paletach. Wyślij Archiemu ścieżkę i **czekaj na
     wybór szefa**, robiąc w tym czasie resztę.
  2. Po wyborze: wybrana ikona w mapie, usuń `podglad_lokali.html` i nieużywane warianty.
  3. Współrzędne OSM dla 10 punktów orientacyjnych oraz Auchan, błoni i Lidla porównaj z `xy`/`geo` w danych mapy
     (próg 80 m). Nominatim był zablokowany: spróbuj Overpass API (overpass-api.de) albo Nominatim z pauzą 1 s
     i ogólnym User-Agent (bez danych osobowych). Gdy sieć nie działa po 2 próbach, opisz w raporcie i idź dalej.
  4. Potwierdź „zakrystię akustyczną” w katedrze i który most to „most Lutosławskiego” (źródła z linkami).
- **Z53:**
  1. Położenia 3 billboardów w `gra/dane/reklama.yaml` sprawdź w OSM, dopisz `zrodlo` (np. Rondo 100-lecia KUL
     ok. 3,7 km od centrum).
  2. Billboardy są niezależne od strefy kampanii (decyzja szefa 25.11): sprawdź, że tak działa; jeśli nie, popraw z testem.
  3. Test nowej ścieżki debetu z Z52 (jeśli go brak) + pomiar balansu `balans.symuluj 12 sredni 7` przed/po (liczby w raporcie).
  4. Drobne: CSS `.lm-billboard` (kolory przez zmienne, 3 palety), mina „zmęczone osoby”, notatka
     `dokumentacja/funkcje/` dla historii parkowych i billboardów (szablon w tym folderze).
- **Pliki do zmiany:** `static/mapa/*`, `gra/dane/mapa/*.yaml`, `gra/dane/reklama.yaml`, CSS billboardu, testy,
  notatka w `dokumentacja/funkcje/`. **Nie ruszaj:** `pulpit/*`, `swiat/sceny/*`, `parki.yaml`, `silnik/swiat/zdarzenia.py`.
- **Port serwera:** 8785.
- **Gotowe, gdy:** szef wybrał ikonę i jest wdrożona, podglądu nie ma; tabela punktów (nazwa, nasze geo, OSM, różnica
  w m) w raporcie, poprawione te > 80 m; billboardy z `zrodlo`; `silnik.dane sprawdz`, `node --check`, pełne testy,
  `ruff` czyste.
- **Zrzuty ekranu:** galeria ikon (dla szefa) + mapa z nową ikoną (bar jasny, pewex ciemny).

## Raport
**Stan: Z7 pkt 1–2 i Z53 gotowe; Z7 pkt 3–4 (OSM) NIEWYKONANE: brak dostępu do sieci.**

### Z7 – ikona lokalu
- Galeria 6 wariantów (już istniało 6, nic nie dorysowywano): `_robocze/05-mapa/galeria-lokali.html` (serwer:
  `python -m http.server -d` na tym folderze; `?p=bar|pewex|wysoka`) i zrzuty `galeria-lokali-{bar,pewex,wysoka}.png`.
- Szef wybrał wariant 3 „Rożen z mięsem”. Wdrożone: w `ikony.js` rysunek rożna to teraz `lokal` (usunięte: budka,
  pita, okienko, neon, rolka, `WARIANTY_LOKALU`, `IKONA_LOKALU`), `WG_RODZAJU.lokal = "lokal"`; usunięty
  `podglad_lokali.html` i nieużywana reguła `.zt .t` (tekst neonu). Dla gracza nic się nie zmienia (rożen był już na mapie).
- Zrzuty mapy z ikoną: `_robocze/05-mapa/mapa-bar-jasny.png`, `mapa-pewex-ciemny.png`.
- **Punkty orientacyjne vs OSM: nie sprawdzone.** `curl` do Overpass odmowa uprawnień (blokada sieci), 3 zapytania
  WebSearch nie zwróciły współrzędnych. Tabela porównania: brak, żadnych `xy`/`geo` nie ruszano. Do zrobienia przez Archiego/szefa
  z dostępem do sieci (10 punktów `dodatkowe` + Auchan, błonia, Lidl).
- „Zakrystia akustyczna” w katedrze i „most Lutosławskiego”: bez nowych źródeł (jak w raporcie podróży 04: niepotwierdzone).

### Z53
- **Billboardy:** `zrodlo` dopisane do 3 punktów w `dane/mapa/reklama.yaml` (wymagało pola `zrodlo: str | None` w
  `PunktBillboardu`, `silnik/schematy.py`: jedna linia, spoza briefu, konieczna). Położenia **niezweryfikowane**, napisane to wprost:
  - KUL (51.25584, 22.50721): ok. 3,7 km od centrum, wygląda na błędne; zostawione, uwaga w `zrodlo`. Do poprawy po sprawdzeniu w OSM.
  - Thatcher: nazwa ronda potwierdzona w OSM (Rondo Margaret Thatcher, uchwała RM Lublin 15.10.2020), ale OSM wiąże je z okolicą
    Bursaków/ul. Rapackiego, a nasz punkt to północny Czechów; zostawione, uwaga w `zrodlo`.
  - Dmowskiego: bez źródła współrzędnych. Współrzędnych billboardów nie zmieniałem (majster może je zmieniać na `maciex`).
- **Niezależność od strefy:** działa (`billboardy()` nie filtruje po strefie); dodany test
  `test_billboardy_na_mapie_nie_zaleza_od_strefy_kampanii`.
- **Debet (Z52):** znacznik `debet_naliczony` już był; dodany test `test_oplata_debetu_naliczana_raz_takze_gdy_minus_powstaje_po_rozliczeniu_banku`
  (minus w banku / bez minusu / minus po banku: opłata raz). Balans `balans.symuluj 12 sredni 7`: przed (nowa ścieżka wyłączona) → po:
  agresywny gotówka 3285 → 3234 (−51 zł), pozostali bez zmian, średnia poziomu 63458 → 63448. Wpływ znikomy.
- **Drobne:** CSS `.lm-billboard` złączony z `.lm-miejsce` (zmienne motywów, bez duplikatu; mniejszy kafel; ukryty przy najmniejszym
  przybliżeniu); opis miny: „Imię: zmęczenie / dobry nastrój…” (bez „osoby w zespole”, `swiat.js`);
  notatka `dokumentacja/funkcje/historie-parkowe-i-billboardy.md`. README/INSTRUKCJA bez zmian (dla gracza nic nowego).

### Dowody
- `pytest -q -p no:cacheprovider` (pełne) → `1033 passed in 422.23s (0:07:02)`
- `ruff check .` → `All checks passed!`
- `silnik.dane sprawdz` → `Dane w porządku: ... (wersja e7df3a7e0cd3).`
- `node --check` (ikony.js, swiat.js) → OK. Serwer 8785 zatrzymany.

### Propozycje
- Dokończyć porównanie z OSM z dostępem do sieci (osobne małe zadanie); najpierw billboard KUL.
- Uwaga: do worktree dopisałem niecommitowaną bazę lokalną `gra/db.sqlite3` (gra pokazowa, konto mg), jest w .gitignore.
