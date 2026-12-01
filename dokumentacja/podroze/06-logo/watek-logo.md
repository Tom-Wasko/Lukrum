# Wątek: logo (podróż 06)

## Brief
- **Cel:** nowe logo LUKRUM wszędzie w grze (Z62, polecenie szefa 01.12 przez projekt zwzt); stare logo i stare znaki usunięte.
- **Ustalone (nie sprawdzaj ponownie):**
  - Gotowe pliki: `zwzt/materialy/logo/eksport/` (w korzeniu repo, SVG z literami jako krzywe + PNG):
    `lukrum-poziome-{jasne,ciemne}.{svg,png}`, `lukrum-dwa-pietra-{jasne,ciemne}.{svg,png}`,
    `lukrum-znak-{jasny,ciemny}.svg` + PNG 16/32/180/192/512 (`lukrum-znak-*-NNN.png`), favicona z pełnym L
    `lukrum-favicon.svg`, `lukrum-favicon-{16,32,48}.png`, `favicon.ico`. Źródło: `zwzt/materialy/logo/zrodla/eksport.py`.
    Podgląd szefa: https://claude.ai/artifact/43FH9gebjw7GGGVACcCSYT (nie musisz otwierać). Plików w `zwzt/` nie zmieniaj,
    tylko kopiuj potrzebne do `gra/panel_gracza/static/logo/` (albo podobnie).
  - Dziś: `<link rel="icon" ... favicon.svg>` (`panel_gracza/static/favicon.svg`) i nagłówek
    `<div class="logo"><div class="serce"><svg …>` w szablonach: `konta/templates/konta/_strona.html`,
    `panel_gracza/templates/panel_gracza/{_pulpit.html,gra.html,jak_grac.html}`, `panel_mg/templates/panel_mg/gra.html`
    (sprawdź też `account/login.html` i inne szablony grepem). Klik w logo w grze wraca do Planu tygodnia (INSTRUKCJA.md:128): zachowaj.
  - **Nie myl z logo firm drużyn** (`api_logo`, `logo-firmy`, `znakFirmy` w `zakladki/ogolne.js`): tego nie ruszaj.
  - Po każdej zmianie modułu JS: `python -X utf8 narzedzia/paczka.py` i paczka do tego samego commita.
- **Decyzje szefa (01.12):** logo poziome na samej górze nagłówka każdej strony; favicona i ikony (apple-touch 180, 192, manifest
  jeśli jest); ekran startowy i logowania: wersja „Dwa piętra”; panel MG; strona /jak-grac; `INSTRUKCJA.md` i `INSTRUKCJA.pdf`
  (przebuduj PDF tak, jak opisuje `dokumentacja/OPIS_GRY.md`); README; karty drużyn (drukowane kartki z loginami) i plakaty;
  ekrany wyników; stare logo i stare znaki usunąć (także nieużywane pliki). Wersja ciemna logo w motywach ciemnych
  (przełączanie razem z motywem, np. `<picture>`/dwa obrazki + CSS albo zmienna), wszystkie 3 palety × jasny/ciemny.
- **Decyzje Archiego:** logo jako plik SVG (nie wklejony kod) z `alt="LUKRUM"`; wysokość nagłówka bez zmian albo minimalna;
  na wąskim ekranie (telefon 360 px) logo się mieści (w razie potrzeby mały znak zamiast poziomego).
- **Pliki do zmiany:** szablony wyżej, `static/` (nowy folder logo, usunięte stare), CSS nagłówka (`motywy/` albo styl stron;
  nowe reguły w bloku `/* podróż 06/logo */`), miejsca drukowanych kart i plakatów, `INSTRUKCJA.md/.pdf`, `README.md`,
  test w `testy/aplikacja/` (każda strona HTML ma nową faviconę i logo w nagłówku; stary `favicon.svg` nie istnieje).
  **Nie ruszaj:** silnika, danych gry, logo firm drużyn, `zwzt/`.
- **Port serwera:** 8791.
- **Gotowe, gdy:** logo i favicona na wszystkich stronach (gracz, MG, logowanie, /jak-grac, wyniki, kartki); stare usunięte
  (`git grep` starego SVG serca w nagłówkach → pusto); test nowy przechodzi; pełne testy, `ruff check .`, `node --check`
  zmienionych modułów, `narzedzia/paczka.py --sprawdz` czyste.
- **Zrzuty ekranu:** tak, do `C:/Users/PC/Pulpit/lukrum/_robocze/06-logo/`: nagłówek gry w 6 wariantach (bar, pewex, wysoka ×
  jasny/ciemny), ekran logowania jasny i ciemny, panel MG, /jak-grac, telefon 360 px.
- **Dokumenty do poprawienia:** README, INSTRUKCJA (+PDF), `dokumentacja/Wyglad.md` (krótka sekcja „Logo”: pliki, kiedy która wersja).
- **Zasady:** commity tylko `git -c user.name=Tom-Wasko commit`, bez dopisków o AI, bez push. Teksty neutralne płciowo.
  Kolory tylko przez zmienne z `motywy/zmienne.css`. Python: `C:/Users/PC/Pulpit/lukrum/gra/.venv/Scripts/python`
  (w worktree nie ma venv). Serwer po pracy zatrzymaj. Pytanie „co i po co”: SendMessage do Archiego, reszta dalej.
- **Archi:** archi-lukrum

## Raport
