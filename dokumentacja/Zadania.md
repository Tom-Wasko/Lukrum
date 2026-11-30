# Zadania
Następny numer: Z60

Kolejność ustalona 22.11: najpierw lekkie poprawki, potem ważne, potem mniej ważne. Zrobione dawniej:
`historia/postep.md`. Pytania do zadań: `Stan.md`, „Czeka na szefa”. Uwagi z gier testowych 20 i 22.11 (szef,
majster) w nawiasach: numer z listy szefa albo „m” (majster).

## W toku

## Następnie
Podróż 05-radio-i-porzadki (start 30.11):
- Z55 · ceny i oferty na rysunkach wnętrz z danych gry (`/api/katalogi`), nie przepisane z makiet (dziś np. `sceny/bank*.js`: „14,9%”, „35 ZŁ”); wzór w gałęzi `wnetrza-cenniki` (`swiat/cennik.js`, 22.11, sprzed przeniesienia repo, nie do scalenia wprost; gałąź usunąć po zrobieniu)
- Z54 · przegląd pozostałych nowych historii (`parki.yaml`) pod kątem neutralności płciowej (2 formy męskie poprawione 25.11)
- Z39 · moduły panelu w jednym pliku (paczka), jeśli preload z 03/wydajnosc nie wystarczy przez hostuj/Cloudflare; najpierw zmierzyć. Pomiar 25.11 (statyczny): app.js ładuje 75 modułów (1164 KB), łańcuch importów ma 11 poziomów; czas przez hostuj/Cloudflare niezmierzony; paczka wymaga kroku budowania (nowe narzędzie): decyzja szefa

## Zrobione w tej podróży
- Z57 · radio: pokrętła głośności i strojenia (mysz, palec, kółko, strzałki), płynne strojenie z szumem między stacjami, bez stacji „szum” i „Następne nagranie”, ikona między Legendą a portfelem ✓
- Z7 · ikona lokalu: rożen z mięsem (wybór szefa 30.11), podgląd usunięty ✓
- Z53 · billboardy: zrodlo, niezależne od strefy (test), test debetu, CSS, mina, notatka funkcji; KUL i Thatcher zgodne z OSM (≤ 40 m) ✓
- Z14 · wypadki i ich skutki w konkretnym lokalu (filii), nazwa lokalu w panelu; raport `wiedza/analizy/popyt-z-mapy.md` (3 warianty, do decyzji szefa) ✓
- Z58 · ikona „Wydarzenia” (Tablica ogłoszeń): kartka z pinezką (szef 30.11) ✓
- Z24 · nazwa w UPRP i znaki towarowe (zwłaszcza poza szkołami), publikacja za zgodą szefa ✓ (raport `wiedza/analizy/uprp-lukrum.md`)

## Zaplanowane
- Z59 · mapa w OSM (reszta Z7/Z53): 10 punktów orientacyjnych + Auchan, błonia, Lidl i billboard Dmowskiego porównać z OSM (próg 80 m; Overpass bywa przeciążony, działa overpass.kumi.systems); „zakrystia akustyczna” i most Lutosławskiego; zrzuty tablicy ogłoszeń z filią (gra testowa z 2 lokalami); lokal wypadku ważony ruchem lokalu

### Lekkie poprawki

### Ważne

### Mniej ważne

## Odłożone
- Z27 · wersja na telefon (układ razem z majstrem); pilot w szkole prowadzi projekt zwzt (Z4) (odłożone przez szefa 30.11)
- Z20, Z56 · przeniesione 30.11 do projektu zwzt (`zwzt/`, tam Z1 i Z2)
- Z19 · (czeka na powrót kolegi) serwer szkoły: szef z kolegą ustawia LUKRUM na serwerze szkoły (FTP) 23.11; osoba od `manage.py zamykaj_rundy`, dane uczniów (RODO) i notka w instrukcji
- Z48 · zeszyt wujka na telefonie (dziś tylko ekran ≥ 901 px); późna przyszłość
- Z26 · niestabilny test kasyna (dziś `test_mistrz_gry_widzi_klub`): 22.11 nie powtórzył się w 2 pełnych przebiegach; wrócić, gdy się pojawi
- Z2 · gry testowe: znajomi 20 i 22.11 za nami; dalej 4–6 osób ze stoperem, potem klasa; balans jest dotąd tylko z botów;
  w najbliższej grze sprawdzić poprawki z podróży 02 (sklepy, Park, mapa, drobne), kategorie w rzędzie (1) i „Jak grać” w zakładkach (3)
