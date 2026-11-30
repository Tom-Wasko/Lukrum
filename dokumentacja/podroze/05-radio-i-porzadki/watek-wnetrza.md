# Wątek: wnetrza (podróż 05)

## Brief
- **Cel:** ceny i oferty narysowane we wnętrzach (cenniki, tablice, szyldy z kwotami) biorą się z danych gry, nie
  z makiet (Z55); do tego przegląd neutralności płciowej historii w parkach (Z54).
- **Przeczytaj najpierw:** `wspolne.md` w tym folderze.
- **Ustalone (nie sprawdzaj ponownie):**
  - Dziś liczby są wpisane na sztywno w rysunkach scen, np. `swiat/sceny/bank*.js`: „14,9%”, „35 ZŁ”. Znajdź
    wszystkie takie miejsca (grep kwot, „zł”, „%” w `swiat/sceny/*.js` i `swiat/rysunek.js`).
  - Dane są dostępne w panelu z `/api/katalogi` (katalogi sklepów, hurtowni, banków, sprzętu).
  - Wzór sprzed przeniesienia repo: gałąź lokalna `wnetrza-cenniki` (commit 4e53940: `swiat/cennik.js`,
    `swiat/sceny/bank.js`, `swiat/wnetrze.js`). Obejrzyj `git show wnetrza-cenniki` jako pomysł; **nie scalaj jej
    wprost** (kod się zmienił). Gałęzi nie usuwaj: zrobi to Archi.
  - Gdy danej liczby nie ma w danych, nie wymyślaj jej: napis bez kwoty albo nowa wartość w YAML z polem `zrodlo`;
    opisz w raporcie.
- **Z54:** przejrzyj wszystkie historie w `gra/dane/zdarzenia/parki.yaml` (z ciągami dalszymi) pod kątem
  neutralności płciowej tekstów dla gracza: formy bezosobowe, bez „zrobiłeś/zrobiłaś”. 25.11 poprawiono 2 formy;
  popraw resztę. Opisane postacie (np. pani Halina) mogą mieć swoją płeć; chodzi o zwroty do gracza i do grup osób.
- **Pliki do zmiany:** `swiat/sceny/*.js`, nowy `swiat/cennik.js` (pomocnik formatujący kwoty z katalogów),
  ewentualnie `swiat/wnetrze.js` (przekazanie katalogów do sceny), `gra/dane/zdarzenia/parki.yaml`, testy.
  **Nie ruszaj:** `pulpit/*` (wątki radio i filie), `mapa/*`, `dane/mapa/*` (wątek mapa).
- **Port serwera:** 8783.
- **Gotowe, gdy:** w scenach nie ma kwot na sztywno (grep w raporcie); rysunki pokazują ceny z katalogów i zmieniają
  się po zmianie YAML (test albo zrzut przed/po); `parki.yaml` bez form męskich/żeńskich w zwrotach do gracza
  (lista poprawek w raporcie); `silnik.dane sprawdz`, `node --check`, pełne testy, `ruff` czyste.
- **Zrzuty ekranu:** 3: bank, hurtownia, jedno inne wnętrze z cenami (bar jasny).
- **Dokumenty:** README/INSTRUKCJA tylko, jeśli zmienia się coś tam opisanego.

## Raport
<!-- Pisze wyko na końcu. -->
