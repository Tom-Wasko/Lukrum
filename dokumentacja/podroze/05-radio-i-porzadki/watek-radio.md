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
<!-- Pisze wyko na końcu. -->
