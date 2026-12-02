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
