# Wątek: jezyk (podróż 06)

## Brief
- **Cel:** gracz sam wybiera w grze język Polski / English (Z64). Zbuduj mechanizm tłumaczenia w przeglądarce,
  przełącznik i słownik interfejsu. Na lekcji pilotażowej 7.12 gra ma działać po angielsku; tryb polski bez zmian.
- **Decyzje szefa (02.12):** cała gra gracza po angielsku (interfejs, wnętrza, wydarzenia, listy wujka, raporty,
  instrukcja); każdy gracz wybiera sam (przełącznik w ustawieniach, zapamiętany w przeglądarce); realia zostają:
  nazwy z Lublina po polsku, instytucje z krótkim objaśnieniem, np. „ZUS (social insurance)”. Potem dojdą
  francuski i niemiecki (ten sam mechanizm, nowy folder słowników).
- **Decyzje Archiego (podejście):**
  - Źródła zostają po polsku; tłumaczy warstwa w przeglądarce. Nowy `panel_gracza/static/jezyk/jezyk.js`, ładowany
    w `<head>` każdej strony gracza zaraz po `motyw.js` (wzór: `static/motyw.js`, `localStorage` w try/catch,
    parametr z adresu). Klucz `lukrum-jezyk`, adres `?jezyk=en`, domyślnie `pl`. **W trybie `pl` skrypt nic nie
    robi** (żadnych obserwatorów ani pobrań).
  - W trybie `en`: `<html lang="en">`; pobiera słowniki `static/jezyk/en/*.json` (lista plików w
    `static/jezyk/en/index.json`, żeby wątek `06/tresci-en` mógł dokładać pliki bez zmian w kodzie); tłumaczy węzły
    tekstowe (też SVG `<text>`/`<tspan>` scen) i atrybuty `title`, `aria-label`, `placeholder`, `alt`, `value`
    przycisków; `MutationObserver` (childList, characterData, subtree, attributes z filtrem) tłumaczy wszystko, co
    gra dorysuje. Unikaj pętli (znacznik przetłumaczonych węzłów albo porównanie z wynikiem). Treść ukryta do
    wczytania słowników (krótko, bez mrugania po polsku); błąd pobrania → gra zostaje po polsku.
  - Dopasowanie: tekst przycięty i ze ściśniętymi spacjami; najpierw `teksty` (dokładnie), potem `wzory`
    (wyrażenia regularne, kotwice ^$, grupy $1…). Zachowaj białe znaki z brzegów węzła. Liczby, kwoty, „zł” bez zmian.
  - Mapa (`static/mapa/`): jeśli etykiety idą na canvas (`zdjecie.js`), tłumacz przy rysowaniu przez wspólną funkcję
    `window.lukrumJezyk.t(tekst)` (wystaw ją w `jezyk.js`).
  - `prompt()`/`confirm()`/`alert()` i teksty w `<title>`: przez tę samą funkcję, gdzie się da.
  - Panel nauczyciela `/mg/` zostaje po polsku (bez skryptu).
  - Przełącznik: w ustawieniach gracza (koło zębate, tam gdzie wybór motywu; szukaj `lukrum-motyw` w `app.js`,
    `pulpit/pulpit.js`) pozycja „Język / Language: Polski · English”; zmiana zapisuje klucz i przeładowuje stronę.
    Także na ekranie logowania i wyboru gry (szablony `konta/templates/konta/_strona.html`, `panel_gracza/templates/
    panel_gracza/{start,wybor}.html`) mały wybór języka.
- **Format słownika (wspólny z wątkami `06/tresci-en` i `06/instrukcja-en`, nie zmieniaj go):**
  `{"teksty": {"Polski tekst": "English text"}, "wzory": [["^Tydzień (\\d+) z (\\d+)$", "Week $1 of $2"]]}`.
  Pliki: `static/jezyk/en/interfejs.json` (Twój), `static/jezyk/en/tresci-*.json` (wątek `06/tresci-en`).
  `index.json`: `{"pliki": ["interfejs.json", "tresci-wnetrza.json", ...]}`. Wpisz od razu pełną listę nazw z sekcji
  „Pliki” briefu `06/tresci-en`: `tresci-wnetrza.json`, `tresci-zdarzenia.json`, `tresci-wujek.json`,
  `tresci-raporty.json`, `tresci-mapa.json`, `tresci-radio.json`; brak pliku → pomiń bez błędu.
- **Słowniczek (wspólny):** drużyna = team; runda/tydzień = week (round); mistrz gry = game master; wujek = Uncle;
  Sanepid = Sanepid (health inspection); ZUS = ZUS (social insurance); Urząd Skarbowy = tax office; ratusz = city hall;
  hurtownia = wholesaler; zł zostaje; LUKRUM zostaje. Prosty angielski (poziom liceum, B1/B2), neutralny płciowo
  (you / the team). Zapisz go w `static/jezyk/en/README.md`.
- **Narzędzie i test pokrycia:** `narzedzia/teksty.py` zbiera polskie teksty widoczne dla gracza (literały JS z
  polskimi literami poza komentarzami i `console.*`, teksty w szablonach gracza, pola tekstowe YAML pokazywane graczowi,
  komunikaty API) i wypisuje brakujące w słownikach (`--braki`), z procentem pokrycia. Test w `testy/aplikacja/`:
  słowniki to poprawny JSON w formacie powyżej, wzory się kompilują; pokrycie interfejsu (pliki spoza scen i danych)
  ≥ 95% (próg wpisz w test; raportuj liczbę).
- **Twój słownik:** `interfejs.json`: zakładki, pulpit, okienka (`zakladki/*.js`, `pulpit/*.js`, `app.js`,
  `lukrum.js`), szablony gracza, logowanie, komunikaty błędów API. Treści scen, wydarzeń, listów wujka, raportów,
  mapy i radia robi `06/tresci-en`; instrukcję `06/instrukcja-en`.
- **Pliki:** `static/jezyk/jezyk.js`, `static/jezyk/en/{index.json,interfejs.json,README.md}`, szablony gracza i
  logowania (tylko `<script>` i wybór języka), ustawienia w `app.js`/`pulpit/*.js`, `mapa/*.js` (tylko wywołanie `t`),
  `narzedzia/teksty.py`, testy, `narzedzia/paczka.py` jeśli `jezyk.js` ma być poza paczką (ma być: ładowany osobno
  w head). **Nie ruszaj:** `static/jezyk/en/tresci-*.json`, `INSTRUKCJA*`, `jak_grac.html`, `/mg/`, `silnik/`, `dane/`.
- **Port serwera:** 8794.
- **Gotowe, gdy:** przełącznik działa (zrzut przed/po); w `en` plan tygodnia, pulpit, zakładki, okienka, logowanie i
  mapa po angielsku (zrzuty bar jasny + pewex ciemny do `C:/Users/PC/Pulpit/lukrum/_robocze/06-jezyk/`); w `pl` zrzuty
  bez różnic względem `main` (porównanie pikseli, jak w wątku wczytywanie); `teksty.py --braki` z liczbą pokrycia;
  czas do mapy w `en` (`narzedzia/pomiar.py`) nie gorszy o więcej niż 0,3 s; pełne testy, `ruff`, `node --check`,
  `narzedzia/paczka.py --sprawdz`.
- **Dokumenty:** README (jedno zdanie: wybór języka), `INSTRUKCJA.md` (jedno zdanie, gdzie przełącznik),
  `gra/dokumentacja/STACK.md` (jak działa tłumaczenie, jak dodać język), `gra/AGENTS.md` (polecenie `teksty.py`).
  Nowa funkcja: notatka `dokumentacja/funkcje/Jezyk.md` z szablonu `dokumentacja/funkcje/_szablon.md` (jeśli jest).
- **Zasady:** commity tylko `git -c user.name=Tom-Wasko commit`, bez dopisków o AI, bez push. Teksty neutralne płciowo.
  Python: `C:/Users/PC/Pulpit/lukrum/gra/.venv/Scripts/python` (w worktree nie ma venv). Po zmianie modułu JS paczka
  do tego samego commita; konflikt w `static/paczka/app.min.js` rozwiązuje się przebudową. Serwer po pracy zatrzymaj.
  Termin: gotowe do 04.12. Pytania „co i po co” → SendMessage do Archiego, w tym czasie rób resztę.
- **Archi:** archi-lukrum

## Raport
