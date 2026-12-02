# Wątek: instrukcja-en (podróż 06)

## Brief
- **Cel:** angielska instrukcja gry i strona „Jak grać” po angielsku (Z64), na lekcję pilotażową 7.12.
- **Decyzje szefa (02.12):** cała gra po angielsku, gracz sam wybiera język (przełącznik w ustawieniach, klucz
  `localStorage` `lukrum-jezyk` = `pl`|`en`, też `?jezyk=en` w adresie; buduje go równolegle wątek `06/jezyk`);
  realia zostają: nazwy z Lublina po polsku, instytucje z krótkim objaśnieniem, np. „ZUS (social insurance)”.
- **Słowniczek (wspólny):** drużyna = team; runda/tydzień = week (round); mistrz gry = game master; wujek = Uncle;
  Sanepid = Sanepid (health inspection); ZUS = ZUS (social insurance); Urząd Skarbowy = tax office; ratusz = city hall;
  hurtownia = wholesaler; zł zostaje; LUKRUM zostaje. Prosty angielski (B1/B2), neutralny płciowo (you / the team).
- **Zakres:**
  - `gra/INSTRUKCJA.en.md`: pełne tłumaczenie `gra/INSTRUKCJA.md` (730 linii), te same obrazki i układ; nazwy
    przycisków i ekranów tak, jak będą w grze po angielsku (jeśli nie wiesz, przetłumacz wprost i wypisz je w raporcie
    jako listę „nazwy z interfejsu” do uzgodnienia z wątkiem `jezyk`).
  - PDF: `manage.py instrukcja_pdf` buduje `INSTRUKCJA.pdf`; dodaj wariant angielski (np. `--jezyk en` →
    `INSTRUKCJA.en.pdf`), bez zmiany zachowania domyślnego.
  - `/jak-grac`: przy `?jezyk=en` albo ciasteczku/parametrze pokazuje `INSTRUKCJA.en.md`. Ponieważ wybór siedzi w
    `localStorage`, najprościej: strona w head sprawdza `localStorage['lukrum-jezyk']==='en'` i bez parametru
    przekierowuje na `?jezyk=en`; widok czyta parametr. Linki do PDF też w wersji językowej.
  - `gra/README.md` i główny `README.md`: krótka sekcja „English” (2–4 zdania: czym jest gra, jak wybrać angielski,
    gdzie instrukcja).
  - Scenariusze lekcji i panel nauczyciela zostają po polsku.
- **Pliki:** `gra/INSTRUKCJA.en.md`, `gra/INSTRUKCJA.en.pdf`, komenda `instrukcja_pdf` (szukaj w
  `panel_gracza/management/` albo `*/management/commands/instrukcja_pdf.py`), widok i szablon `jak_grac`
  (`panel_gracza/templates/panel_gracza/jak_grac.html`, widok w `panel_gracza/`), oba README, test w
  `testy/aplikacja/` (strona `/jak-grac?jezyk=en` zwraca angielski tekst, domyślnie polski bez zmian).
  **Nie ruszaj:** `static/jezyk/**`, `app.js`, `pulpit/`, `zakladki/`, `swiat/`, `dane/`, `silnik/`, `INSTRUKCJA.md`
  (poza ewentualnym jednym zdaniem o angielskiej wersji).
- **Port serwera:** 8796.
- **Gotowe, gdy:** `INSTRUKCJA.en.md` kompletna (te same nagłówki co polska: porównanie liczby nagłówków w raporcie),
  `INSTRUKCJA.en.pdf` zbudowany, `/jak-grac?jezyk=en` po angielsku, domyślnie po polsku (zrzuty obu do
  `C:/Users/PC/Pulpit/lukrum/_robocze/06-instrukcja-en/`), test, pełne testy, `ruff` czysty.
- **Zasady:** commity tylko `git -c user.name=Tom-Wasko commit`, bez dopisków o AI, bez push. Zero wzmianek o innych
  grach biznesowych. Python: `C:/Users/PC/Pulpit/lukrum/gra/.venv/Scripts/python`. Serwer po pracy zatrzymaj.
  Termin: gotowe do 04.12. Pytania „co i po co” → SendMessage do Archiego, w tym czasie rób resztę.
- **Archi:** archi-lukrum

## Raport
