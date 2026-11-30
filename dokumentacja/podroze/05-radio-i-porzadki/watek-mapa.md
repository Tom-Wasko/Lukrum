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
<!-- Pisze wyko na końcu. -->
