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
**Stan: Z55 i Z54 zrobione, scalać można.** Gałąź `worktree-podroz-05-wnetrza`, 16 commitów. Gałęzi `wnetrza-cenniki` nie ruszałem.

### Z55: ceny we wnętrzach z danych
- Nowy moduł `gra/panel_gracza/static/swiat/cennik.js` (bez importów, testowalny w node): formatery i dostęp do `R.gra.kat` (`/api/katalogi`) oraz `R.gra.v` (widok drużyny). `wnetrze.js: ustawGre` przekazuje `kat` i `v`. Brak danych → „–”, nigdy liczba z makiety.
- Przerobione sceny: bank, pierzeja_bankowa, biuro_rachunkowe, kamienica_rachmistrzow, harpagon, galeria, park_handlowy, biedronka, lidl, piekarnia, ubezpieczyciel, ratusz, sanepid, pokoj_ksiegi, rozen, selgros, stokrotka, auchan, agencja_nieruchomosci, agencja_pracy, bazar, gielda, redakcja, sprzet_gastro, `rysunek.js` (ulotka bez kwoty).
- Źródła: banki `kat.mapa.banki`, biura `kat.mapa`, lokale `kat.mapa.lokale[].czynsz`, sprzęt `kat.sprzet[nazwa].ceny/utrzymanie`, polisy `v.ubezpieczenia.oferta`, dostawcy `v.dostawcy_info`, saldo `v.dashboard.saldo`, kandydaci `v.kandydaci`.
- Nie dodałem żadnej nowej wartości YAML.

**Braki w danych (tekst bez kwoty albo „–”) — do decyzji szefa, czy dodać do YAML ze `zrodlo`:**
- kara sanepidu i stawki VAT: nie ma ich w `/api/katalogi` (sanepid, ratusz pokazują tekst bez kwoty);
- bazar (licytacja), giełda (notowania), redakcja (liga): brak katalogu, kwoty zastąpione „–”, „wpisz ▾” albo tekstem;
- ceny dostawców w rundzie 1 są puste, więc stoiska hurtowni pokazują „–” (po pierwszym przeliczeniu są liczby).

**Dowód: brak kwot na sztywno**
```
grep -nE '[0-9] ?(zł|ZŁ)' sceny/*.js rysunek.js | grep -vF '${'   → (pusto)
```
Pilnuje tego `testy/swiat/test_cennik.py` (skan każdej sceny) oraz test węzła: `cenySprzetu` zmienia wynik razem z katalogiem (2 500 → 2 600 zł), brak danych daje „–”, serwis „120 / 55 / 25 zł”.
Poprawione też `testy/aplikacja/test_wnetrza_sceny.py` i `testy/swiat/rekwizyty_pomoc.mjs` (kopiują teraz `cennik.js` obok scen).

### Z54: parki.yaml (6 poprawek)
1. „Zatrudni mnie Pan?” → „Zatrudnicie mnie?”
2. „…i sam tańczysz przy wejściu” → „…i tańczysz przy wejściu osobiście”
3. „Możemy zacząć od Pana?” → „Możemy zacząć od Was?”
4. „temu panu od kebaba, który trzymał deskę” → „osobie od kebaba, która trzymała deskę”
5. „Może Pana logo?” → „Może logo Waszej firmy?”
6. „Pozwoli Pan, że go opiszę?” → „Czy mogę go opisać?”
Opisani bohaterowie (pani Teresa, pan Zbyszek…) bez zmian. Szukane: końcówki łeś/łaś, „(a)/ła”, przymiotniki sam/gotów/zadowolony, formy Pan/Pani/szef/kolego — nic więcej.

### Dowody (z `gra/`)
```
silnik.dane sprawdz  → Dane w porządku: …\gra\dane (wersja c374c4d354e6).
ruff check .         → All checks passed!
node --check swiat/*.js swiat/sceny/*.js → bez błędów
pytest (pełny)       → 1075 passed in 424.74s (0:07:04)
```
`test_mistrz_gry_widzi_klub` nie padł. Pierwszy pełny przebieg miał 4 błędy (testy kopiujące sceny bez cennik.js), naprawione w ostatnim commicie.

### Zrzuty (jasna paleta bar, poza gitem)
`C:/Users/PC/Pulpit/lukrum/_robocze/05-wnetrza/`: `bank.png` (pierzeja bankowa: kredyt 14,9% / 6,9%, leasing 7,5%, lokata 4,2% z katalogu), `hurtownia_selgros.png` (dowóz z `dostawcy_info`), `sprzet_gastro.png` (ceny z `kat.sprzet`). Gra pokazowa jest zakończona, więc sceny wyglądają „nocnie” z paskiem „Gra zakończona”; to stan gry, nie błąd. Serwer 8783 zatrzymany.

### Sprzątanie
Usunięte `$TEMP/w`. Pusty podfolder `_robocze/wnetrza/` w worktree (poza gitem) zostaje, bo polecenie usunięcia zablokowano; do skasowania przy sprzątaniu worktree.

### Propozycje
- Dodać do YAML (ze `zrodlo`) karę sanepidu i stawki VAT, żeby ratusz i sanepid pokazywały liczby.
- Katalog dla bazaru, giełdy i redakcji, jeśli te sceny mają pokazywać kwoty.
