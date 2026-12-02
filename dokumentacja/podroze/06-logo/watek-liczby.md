# Wątek: liczby (podróż 06)

## Brief
- **Cel:** wnętrza pokazują prawdziwe kwoty zamiast „–” albo tekstu bez kwoty (Z60); każda nowa liczba w YAML ze źródłem.
- **Przeczytaj najpierw:** raport wątku 05/wnetrza: `dokumentacja/podroze/05-radio-i-porzadki/watek-wnetrza.md`
  (sekcje „Braki w danych” i propozycje).
- **Ustalone (nie sprawdzaj ponownie):**
  - Sceny biorą kwoty z `panel_gracza/static/swiat/cennik.js` (dane z `/api/katalogi` → `R.gra.kat` i widoku `R.gra.v`).
    Brak danych → „–”, nigdy liczba z makiety. Pilnuje tego `testy/swiat/test_cennik.py` (skan scen).
  - Braki: (1) kara sanepidu i stawki VAT: nie ma ich w `/api/katalogi`, sceny `sanepid` i `ratusz` pokazują tekst bez kwoty;
    (2) `bazar` (licytacja), `gielda` (notowania), `redakcja` (liga): brak katalogu, „–” / „wpisz ▾” / tekst;
    (3) ceny dostawców w rundzie 1 puste (hurtownie pokazują „–”; po pierwszym przeliczeniu są liczby).
  - Po każdej zmianie modułu JS: `python -X utf8 narzedzia/paczka.py` i paczka do tego samego commita.
- **Decyzje szefa (30.11):** „tak, ze źródłami”: liczby do YAML w `dane/` w postaci `{wartosc, pewnosc, zrodlo}`
  (źródło z linkiem: przepisy, gov.pl, cenniki; nie zmyślaj). Kwoty w groszach (`…_gr`).
- **Decyzje Archiego:**
  - Jeśli liczba już istnieje w silniku/danych (np. kara w mechanice kontroli, VAT w podatkach), wystaw ją w
    `/api/katalogi` z tego samego miejsca, bez duplikowania.
  - Ceny dostawców w rundzie 1: pokaż cennik startowy z danych (ten, którego silnik użyje w rundzie 1).
  - Bazar, giełda, redakcja: jeśli mechanika gry ma te kwoty (wywoławcza, notowania, nagrody ligi), pokaż je; jeśli
    **mechaniki nie ma**, nie wymyślaj jej: zostaw tekst/„–”, opisz w raporcie i wyślij Archiemu pytanie (SendMessage),
    rób w tym czasie resztę.
- **Pliki do zmiany:** `dane/*.yaml` (nowe pola ze `zrodlo`), `silnik/schematy.py` jeśli trzeba, `api/` (katalogi),
  `swiat/cennik.js`, sceny `swiat/sceny/{sanepid,ratusz,bazar,gielda,redakcja,hurtownie…}.js`, testy, paczka.
  **Nie ruszaj:** szablonów HTML, `static/grafiki`, `static/logo`, nagłówka, ustawień serwera (inne wątki: `06/logo`,
  `06/wczytywanie`).
- **Port serwera:** 8792.
- **Gotowe, gdy:** sanepid i ratusz pokazują kwoty; hurtownie w rundzie 1 mają ceny; bazar/giełda/redakcja: kwoty albo
  opisany brak mechaniki; test na nowe pola; `silnik.dane sprawdz`, pełne testy, `ruff`, `node --check`,
  `narzedzia/paczka.py --sprawdz` czyste; `balans.symuluj 12 sredni 7` bez zmian (jeśli mechanika nietknięta).
- **Zrzuty ekranu:** sanepid, ratusz, hurtownia w rundzie 1 (bar jasny) do `C:/Users/PC/Pulpit/lukrum/_robocze/06-liczby/`.
- **Dokumenty:** `gra/dokumentacja/OPIS_GRY.md` jeśli dochodzą parametry; INSTRUKCJA tylko gdy zmienia się to, co widzi gracz.
- **Zasady:** commity tylko `git -c user.name=Tom-Wasko commit`, bez dopisków o AI, bez push. Teksty neutralne płciowo.
  Python: `C:/Users/PC/Pulpit/lukrum/gra/.venv/Scripts/python` (w worktree nie ma venv). Serwer po pracy zatrzymaj.
  Konflikt w `static/paczka/app.min.js` przy scalaniu rozwiązuje się przebudową paczki. Termin: lekcja pilotażowa 7.12.
- **Archi:** archi-lukrum

## Raport

Gotowe (2.12). Gałąź `worktree-podroz-06-liczby`, commity `0e65231`, `81db404`, `81a26a7` + commit z raportem.

### Co zrobione
- **Sanepid:** koszty poziomów higieny i widełki mandatu na rysunku i pod sceną.
- **Ratusz (urzędy):** stawki VAT i podatku na rysunku i pod sceną.
- **Hurtownie w rundzie 1:** kliknięcie działu otwiera cennik tylko do wglądu z cenami tygodnia 2 (w rundzie 1 silnik nie
  prowadzi zakupów). Sam rysunek hurtowni pokazuje kartę dowozu, ceny są w okienku.
- **Bazar:** prawdziwe ogłoszenia drużyn, ceny wywoławcze, limity i zakończone transakcje.
- **Redakcja:** prawdziwa tabela ligowa i tydzień drużyny; przed pierwszym przeliczeniem „pierwsze wydanie”.
- **Giełda:** brak mechaniki (`silnik/funkcje.py`: `"gielda": ()`), więc „NOTOWANIA · WKRÓTCE” i „–”.
- **Nagrody pieniężne ligi:** brak mechaniki, nic nie pokazano.
- **Nowych liczb w YAML nie ma:** kwoty istniały już w danych; `/api/katalogi` wystawia je z tego samego miejsca
  (`api/prezentacja.py`: `katalog_sanepidu`, `katalog_podatkow`; `v.cennik_startowy`). Nowych parametrów brak, więc
  `OPIS_GRY.md` bez zmian.
- README i INSTRUKCJA: po jednym dopisku (`INSTRUKCJA.pdf` nie przebudowany).

### Pytanie do szefa (wysłane do archi-lukrum)
Giełda i nagrody ligi bez mechaniki. Odpowiedź Archiego: na pilota 7.12 zostaje „–” / „wkrótce”; mechanikę ewentualnie
później rozstrzyga szef (Archi pyta osobno).

### Dowody
- `pytest -q` (całość) → `1093 passed in 415.86s (0:06:55)`. W trakcie tego przebiegu poprawione były dwa napisy
  (sanepid, redakcja), więc po nich:
- `pytest -q testy/swiat testy/aplikacja` → `412 passed in 177.85s (0:02:57)`
- `ruff check .` → `All checks passed!`
- `narzedzia/paczka.py --sprawdz` → `paczka aktualna`
- `node --check` ośmiu zmienionych modułów JS → `OK` dla każdego
- `silnik.dane sprawdz` → `Dane w porządku: ...\gra\dane (wersja cacca8a3d6c2).`
- `balans.symuluj 12 sredni 7` → `średnia gotówka poziomu sredni: 63448`; `git diff c4faf81 -- gra/silnik gra/dane` pusty,
  więc wynik bez zmian.
- Nowe testy: `testy/swiat/test_cennik.py` (dopisane), `testy/swiat/test_wnetrza_z_widoku.py` (4 testy).

### Zrzuty (`C:/Users/PC/Pulpit/lukrum/_robocze/06-liczby/`, bar jasny)
`sanepid.png`, `ratusz.png`, `selgros.png`, `selgros_cennik.png` (runda 1); dodatkowo `bazar.png`, `redakcja.png`,
`redakcja_tydz5.png`, `gielda.png`. Serwer 8792 zatrzymany. W worktree zostały lokalne, ignorowane `gra/db.sqlite3`
i `gra/lokalne.json` (gry testowe do zrzutów).

### Uwagi do scalania
- Poza listą plików z briefu: `swiat/wnetrze.js` (otwarcie cennika w rundzie 1) i `zakladki/dostawcy.js`
  (`otworzCennik`).
- `static/paczka/app.min.js`: przy konflikcie przebudować (`narzedzia/paczka.py`).
- `teczka.pola` w scenach nie są nigdzie wyświetlane; kwoty są więc na rysunku i w `teczka.wstep`.
- Bazar nie ma żetonu na mapie (do zrzutu otwarty przez `#miejsce/bazar`).
- Dziennik: `db_write` na stronie dziennika odpowiada `not found` (po każdym commicie), postęp niezapisany.

### Propozycje (nie wdrożone)
1. Wyświetlać `teczka.pola` we wnętrzach albo je usunąć.
2. Ratusz, punkt VAT: stan „!” „termin deklaracji w tym tygodniu” jest na sztywno; podpiąć pod widok albo usunąć.
3. Giełda i nagrody ligi: osobne zadanie, gdy szef zdecyduje o mechanice.
