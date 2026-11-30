# Zadania
Następny numer: Z62

Kolejność ustalona 22.11: najpierw lekkie poprawki, potem ważne, potem mniej ważne. Zrobione dawniej:
`historia/postep.md`. Pytania do zadań: `Stan.md`, „Czeka na szefa”. Uwagi z gier testowych 20 i 22.11 (szef,
majster) w nawiasach: numer z listy szefa albo „m” (majster).

## W toku

## Następnie
Podróż 05-radio-i-porzadki (start 30.11):

## Zrobione w tej podróży
- Z39 · paczka panelu `static/paczka/app.min.js` (esbuild): wczytanie lokalnie 1,27 → 0,86 s, Fast 3G 14,8 → 13,3 s; gra działa też bez paczki ✓
- Z55 · ceny na rysunkach wnętrz z danych gry (`swiat/cennik.js`, 24 sceny), test pilnuje braku kwot na sztywno ✓
- Z54 · `parki.yaml` neutralne płciowo w zwrotach do gracza (6 poprawek) ✓
- Z57 · radio: pokrętła głośności i strojenia (mysz, palec, kółko, strzałki), płynne strojenie z szumem między stacjami, bez stacji „szum” i „Następne nagranie”, ikona między Legendą a portfelem ✓
- Z7 · ikona lokalu: rożen z mięsem (wybór szefa 30.11), podgląd usunięty ✓
- Z53 · billboardy: zrodlo, niezależne od strefy (test), test debetu, CSS, mina, notatka funkcji; KUL i Thatcher zgodne z OSM (≤ 40 m) ✓
- Z14 · wypadki i ich skutki w konkretnym lokalu (filii), nazwa lokalu w panelu; raport `wiedza/analizy/popyt-z-mapy.md` (3 warianty, do decyzji szefa) ✓
- Z58 · ikona „Wydarzenia” (Tablica ogłoszeń): kartka z pinezką (szef 30.11) ✓
- Z24 · nazwa w UPRP i znaki towarowe (zwłaszcza poza szkołami), publikacja za zgodą szefa ✓ (raport `wiedza/analizy/uprp-lukrum.md`)

## Zaplanowane
- Z61 · szybsze wczytywanie przy słabej sieci: przy 3G dominuje rozmiar (ok. 2,4 MB grafik, fontów, stylów), nie liczba plików; odchudzić grafiki i włączyć kompresję odpowiedzi; zmierzyć przez link hostuj (nie był mierzony)
- Z60 · liczby we wnętrzach bez danych: kara sanepidu i stawki VAT (ratusz, sanepid), katalogi bazaru, giełdy i redakcji; ceny dostawców w rundzie 1 puste („–”). Dodać do YAML ze `zrodlo`? (decyzja szefa)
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
