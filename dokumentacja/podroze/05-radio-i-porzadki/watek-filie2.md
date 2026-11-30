# Wątek: filie2 (podróż 05, reszta Z59)

## Brief
- **Cel:** wypadek częściej trafia w lokal z większym ruchem; zrzuty tablicy ogłoszeń z wydarzeniem w filii.
- **Przeczytaj najpierw:** `wspolne.md` w tym folderze oraz raport w `watek-filie.md` (wątek 05/filie, scalony).
- **Ustalone (nie sprawdzaj ponownie):**
  - Lokal wypadku losuje `silnik/swiat/awarie.py: lokal_wypadku` (dziś równo z działających lokali drużyny,
    osobny strumień `strumien(...)`). Skutek popytu: `Efekt.lokal`, `zdarzenia.mnozniki_lokali`, `runda.py`.
  - Panel: sekcja „W lokalach” w `wydarzenia(c)` w `pulpit/pulpit.js`, nazwa lokalu tylko przy kilku lokalach.
  - Boty nie kupują drugiego lokalu, więc gra pokazowa (`manage.py gra_pokazowa`) nie ma filii.
  - **Po każdej zmianie modułu JS:** `python -X utf8 narzedzia/paczka.py` i paczka do tego samego commita
    (esbuild jest w cache npm, działa offline).
- **Do zrobienia:**
  1. Waga losowania: ruch lokalu z poprzedniej rundy (np. liczba klientów albo sprzedaż z raportu lokalu); brak danych
     (runda 1, nowy lokal) → równo. Waga zapisana w `dane/` (np. `awarie.yaml`), nie w kodzie. Losowość tylko
     przez `strumien(...)`. Test: lokal z dużym ruchem dostaje wypadek częściej (wiele ziaren).
     Jeden lokal: wyniki bez zmian (`balans.symuluj 12 sredni 7` przed i po; `dane_zamrozone` bez zmian).
  2. Gra testowa z drużyną z 2 lokalami: opcja w `gra_pokazowa` (np. `--filia`) albo osobne polecenie; wypadek
     w filii widoczny na tablicy ogłoszeń. Bez zmian w zwykłej grze pokazowej.
  3. Zrzuty: tablica ogłoszeń z wydarzeniem w filii (bar jasny, pewex ciemny) do `_robocze/05-filie2/`.
- **Pliki do zmiany:** `silnik/swiat/awarie.py`, `dane/` (waga), polecenie gry pokazowej w `gry/` albo `lukrum/`
  (`management/commands`), testy, `gra/dokumentacja/OPIS_GRY.md`, notatka `dokumentacja/funkcje/Wydarzenia-w-filiach.md`.
  **Nie ruszaj** reszty `pulpit.js` ani scen.
- **Port serwera:** 8787.
- **Gotowe, gdy:** test wagi; jeden lokal: balans bez zmian; 2 zrzuty z filią; `silnik.dane sprawdz`, `ruff`,
  `node --check`, pełne testy czyste.
- **Dokumenty:** OPIS_GRY, notatka funkcji; README tylko jeśli dochodzi nowe polecenie dla nauczyciela.

## Raport
<!-- Pisze wyko na końcu. -->
