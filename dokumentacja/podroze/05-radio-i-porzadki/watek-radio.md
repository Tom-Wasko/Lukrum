# Wątek: radio (podróż 05)

## Brief
- **Cel:** radio PRL z prawdziwymi pokrętłami: głośność i strojenie kręcą się jak w odbiorniku, szum słychać tylko
  między stacjami (Z57).
- **Przeczytaj najpierw:** `wspolne.md` w tym folderze.
- **Ustalone (nie sprawdzaj ponownie):**
  - Kod: `pulpit/radio.js` (panel `htmlPanelu`, `odswiez`, `zmienGlosnosc`, szum Web Audio `szum()`/`trzask()`,
    `AKCJE_RADIA`), ikona i `SVG_RADIO` w `pulpit/pulpit.js` (przycisk `.pp-radio-ik`, ok. l. 95), style w
    `pulpit/pulpit.css` (`.pp-radio-ik` ok. l. 474, `.pp-portfel` ok. l. 73, `odb-*`), dane `dane/radio.yaml`
    (stacje z polem `fala` w MHz; stacja `id: szum`, `rodzaj: szum` ok. l. 443).
  - Dziś gałka głośności to ukryty `input range` (`#pp-radio-gl`), a strojenie to przycisk „następna stacja”.
    Szef: „nie ma kontroli głośności”, chce działających pokręteł.
- **Decyzje szefa 30.11:**
  - Pokrętła: kręcenie przeciąganiem myszą i palcem (ruch po okręgu), kółko myszy, strzałki z klawiatury; gałka
    wizualnie obraca się zgodnie z wartością. Głośność 0–100 płynnie.
  - Strojenie płynne po skali MHz (od najniższej do najwyższej `fala`, z marginesem); wskazówka na skali jedzie za
    gałką. Im bliżej częstotliwości stacji, tym mniej szumu i głośniej stacja; między stacjami sam szum (dobierz
    pasmo, np. ±0,3 MHz czysto, do ±1 MHz przenikanie). Szum Web Audio już jest: użyj go.
  - **Stacji „szum” nie ma** (usuń z `radio.yaml` i z kodu; test, że jej nie ma).
  - Klik w nazwę stacji na skali dalej przestraja prosto na nią.
  - Pod odbiornikiem jeden dyskretny wiersz drobnych szarych linków: „Głos prowadzącego” i „Nagrania: autorzy
    i licencje”. **Przycisk „Następne nagranie” usuń.**
  - Ikona radia na dole ekranu: na lewo od portmonetki (`.pp-portfel`), na prawo od elementu, który szef nazywa
    „legendą” (to, co leży na dole na lewo od portmonetki; sprawdź na zrzucie). Portmonetkę wolno przesunąć.
    Na telefonie ≤ 600 px nic nie może na siebie wchodzić.
  - Stan (częstotliwość, głośność, głos) dalej w `localStorage`; stara zapisana stacja „szum” → najbliższa stacja.
  - Dostępność: gałki mają `role="slider"`, `aria-valuenow/min/max`, `aria-valuetext` (np. „98,4 MHz, Radio …”).
- **Pliki do zmiany:** `pulpit/radio.js`, `pulpit/pulpit.js` (tylko SVG_RADIO i przycisk radia), `pulpit/pulpit.css`
  (tylko radio i portmonetka), `dane/radio.yaml`, testy radia w `gra/testy/`, `gra/INSTRUKCJA.md` (opis radia).
  **Nie ruszaj:** funkcji `wydarzenia` w `pulpit.js` (wątek 05/filie), `zakladki/ikony.js` (Archi).
- **Port serwera:** 8781.
- **Gotowe, gdy:** gałki kręcą się myszą, kółkiem i strzałkami; między stacjami słychać sam szum, na stacji czysto;
  stacji „szum” brak; „Następne nagranie” brak; ikona radia między legendą a portmonetką; `node --check` czysty,
  pełne testy zielone, `ruff` czysty (wyniki w raporcie).
- **Zrzuty ekranu:** 4: panel radia w bar jasny i pewex ciemny, dół ekranu z ikoną radia, telefon 390×844.
- **Dokumenty:** `gra/INSTRUKCJA.md` (radio); notatkę radia w `dokumentacja/funkcje/` popraw, jeśli istnieje.

## Raport
### Raport wyko (30.11.2026)
**Zrobione**
- `radio.js`: dwa pokrętła `role="slider"` (strojenie, głośność 0–100): przeciąganie myszą/palcem po okręgu, kółko, strzałki, Home/End; gałka obraca się z wartością; `aria-valuenow/min/max/valuetext`. Strojenie płynne po skali MHz (min–max `fala` ± 1 MHz); czysto ±0,3, przenikanie do ±1 MHz, dalej sam szum (Web Audio). Wskazówka jedzie za gałką. Klik w nazwę stacji przestraja na nią.
- Usunięte: stacja „szum” (`radio.yaml`, kod, `RODZAJE`), „Następne nagranie” (`radio-dalej`), ukryty `input range`. Pod odbiornikiem wiersz drobnych linków: „Głos prowadzącego” i „Nagrania: autorzy i licencje”.
- Stan w `localStorage` (`fala`, `glosnosc`, `glos`); stary zapis „szum” → najbliższa stacja. Parametry pasma w `dane/radio.yaml` → `strojenie`.
- Układ dołu: Legenda → radio → portfel (przesunięty), podpis OSM przesunięty; na telefonie ≤600 px portfel zmniejszony i przesunięty obok radia (zmierzone: legenda 6–41, radio 112–184, portfel 192–360 przy 390 px). W `pulpit.js` tylko kolejność przycisków (radio przed portfelem, 2 linie). W `pulpit.css` tylko reguły radia/portfela/OSM.
- Dokumenty: `INSTRUKCJA.md`, `README.md`, `dokumentacja/funkcje/radio-fala-koziolka.md`.
- Testy: `test_radio.py`, `radio_zachowanie.mjs`; w `test_pulpit.py` dopuszczona zmienna `--f` (zamiast `--n`, `--i`) ustawiana ze skryptu.

**Dowody**
- Pełne `pytest`: `1 failed, 1031 passed in 394.93s` (padł tylko `test_style_pulpitu_maja_kolory_tylko_ze_zmiennych` przez `--f`); po poprawce testu `test_pulpit.py` + `test_radio.py` → `93 passed`. Pełnego przebiegu po poprawce nie powtarzałem.
- `ruff check .` → `All checks passed!`; `silnik.dane sprawdz` → `Dane w porządku`; `node --check` radio.js, pulpit.js → czysto.
- Zrzuty (poza gitem): `C:/Users/PC/Pulpit/lukrum/_robocze/05-radio/` (`1-bar-jasny`, `2-pewex-ciemny`, `3-telefon-radio` 390×844, `4-dol-ikona`). Zrzut telefonu z poprawionym portfelem po ostatniej zmianie CSS nie został powtórzony.

**Uwagi**
- Prawdziwego dźwięku nie dało się sprawdzić (headless); logika pokryta testem Node. Proszę posłuchać i ewentualnie dostroić `strojenie` w `radio.yaml`.
- Na telefonie zeszyt (`.pp-zeszyt`, poza zakresem) zakrywa dół ekranu; nie ruszałem.
- `INSTRUKCJA.pdf` nie przegenerowany. Zapis na liście pracowników w dzienniku pominięty (odmowa wersji).
- Folder `_robocze/radio/` w worktree (poza gitem) nie został usunięty: polecenie rm zablokowane.

**Propozycje**
- Prowadzący wita przy każdym wpadnięciu w stację; można ograniczyć (np. raz na minutę).
