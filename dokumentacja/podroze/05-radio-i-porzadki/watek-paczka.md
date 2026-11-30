# Wątek: paczka (podróż 05)

## Brief
- **Cel:** gra wczytuje się szybciej przez link (hostuj/Cloudflare): moduły panelu w jednym pliku JS (Z39).
- **Przeczytaj najpierw:** `wspolne.md` w tym folderze. Ten wątek to kontynuacja: robisz go w tej samej sesji
  po scaleniu swojego poprzedniego wątku; zrób `git merge main` (albo rebase) przed startem, żeby mieć radio,
  mapę, filie i wnętrza.
- **Ustalone (nie sprawdzaj ponownie):**
  - Dziś `panel_gracza/static/app.js` ładuje ok. 75 modułów ES (ok. 1,2 MB, łańcuch importów 11 poziomów).
    `panel_gracza/moduly.py` liczy listę do `<link rel="modulepreload">` w `templates/panel_gracza/gra.html`
    (podróż 03, wątek wydajność). Czas przez link nie był mierzony.
  - Link: `manage.py hostuj` (Cloudflare quick tunnel, `hostuj.bat`). Na komputerze jest node i npx.
  - **Decyzje szefa i Archiego 30.11:** zmierzyć i od razu zrobić paczkę. Plik paczki jest **commitowany do repo**
    (serwer szkoły nie ma node). Gra działa też bez paczki (gdy pliku brak albo `?paczka=0`, ładują się moduły
    jak dziś). Paczka nie może być nieaktualna niezauważenie: test porównuje znacznik źródeł zapisany w paczce
    z bieżącymi plikami i każe ją przebudować.
- **Do zrobienia:**
  1. Pomiar „przed”: czas do gotowej mapy (np. zdarzenie/znacznik po pierwszym renderze pulpitu) przez link
     hostuj w headless Chrome, 3 próby, zimna pamięć podręczna; do tego lokalnie. Jeśli tunel nie wstaje po
     2 próbach, mierz lokalnie z ograniczeniem sieci (Chrome DevTools Protocol, np. „Fast 3G”) i opisz to.
  2. Narzędzie `gra/narzedzia/paczka.py` (albo `.mjs`): buduje `static/paczka/app.min.js` (esbuild przez npx,
     format ESM, minifikacja, mapa źródeł poza gitem albo bez niej) + znacznik źródeł. Bez nowych zależności
     w `requirements.txt`; zapisz polecenie w `gra/AGENTS.md` (sekcja Polecenia) i `dokumentacja/STACK.md`.
  3. Szablon ładuje paczkę, gdy istnieje i jest aktualna (poza `DEBUG`), inaczej moduły z preload.
  4. Pomiar „po” tak samo jak „przed”; tabela w raporcie.
- **Pliki do zmiany:** `templates/panel_gracza/gra.html`, `panel_gracza/moduly.py` (albo nowy obok),
  `narzedzia/paczka.*`, `static/paczka/`, testy w `testy/aplikacja/`, `AGENTS.md`, `dokumentacja/STACK.md`,
  `.gitignore` (mapa źródeł). **Nie ruszaj** treści modułów JS (poza drobną poprawką, jeśli paczka jej wymaga;
  opisz w raporcie).
- **Port serwera:** 8789.
- **Gotowe, gdy:** tabela czasów przed/po (link i lokalnie); gra z paczką i bez niej działa (zrzut mapy w obu);
  test aktualności paczki; `node --check`, pełne testy, `ruff` czyste.
- **Zrzuty ekranu:** 2: mapa z paczką i bez (bar jasny).
- **Dokumenty:** `gra/AGENTS.md`, `gra/dokumentacja/STACK.md`, README tylko jeśli zmienia się uruchamianie.

## Raport
**Stan: zablokowane na budowie paczki.** Zrobione i scommitowane (część niezależna od esbuild); brak pliku
`static/paczka/app.min.js`, pomiarów i zrzutów.

### Blokada
`npx --yes esbuild@0.25.5` wymaga pobrania z npm (sieć). Polecenie zostało zablokowane przez klasyfikator
uprawnień; sesja w tle nie ma zgody na sieć, a esbuild nie jest zainstalowany ani w cache npx. Nie szukałem obejścia.
Pomiary „przed” przez link `hostuj` też wymagają sieci (tunel Cloudflare), więc nie ruszałem ich.
**Potrzebne od szefa/Archiego:** albo zgoda na pobranie esbuild (np. `npx --yes esbuild@0.25.5 --version` raz
uruchomione ręcznie wypełnia cache, wtedy zbuduję paczkę offline), albo ktoś uruchamia
`python -X utf8 narzedzia/paczka.py` z `gra/`. Potem dokończę pomiary, zrzuty i pełne testy.

### Zrobione
- `panel_gracza/paczka.py`: znacznik źródeł (skrót `static/**/*.js` bez `paczka/`, `vendor/`), odczyt znacznika z pierwszej
  linii paczki, `adres_paczki` (paczka tylko gdy plik istnieje, znacznik zgodny, nie `DEBUG`, nie `?paczka=0`).
- `panel_gracza/widoki.py` + `gra.html`: z aktualną paczką jeden `<script type=module>` bez `modulepreload`,
  inaczej `app.js` i preload jak dotąd.
- `narzedzia/paczka.py`: budowa przez `npx esbuild@0.25.5` (ESM, minifikacja, `--target=es2022`), `--sprawdz`.
  `import.meta.url` (tylko `mapa/lublin.js` i `swiat/swiat.js`) zamieniany w kopii roboczej na adres liczony od korzenia
  `static/`, żeby paczka w `paczka/` ładowała pliki z właściwych miejsc; modułów JS w repo nie zmieniałem.
  Dynamiczne `import()` scen wnętrz esbuild wciąga do paczki (jeden plik, zgodnie z briefem).
- `AGENTS.md` (Polecenia), `dokumentacja/STACK.md` (sekcja „Paczka panelu”), `.gitignore` (`paczka/*.map`).
- `testy/aplikacja/test_paczka.py`: 4 testy przechodzą (znacznik, aktualność, wybór w szablonie), a
  `test_paczka_w_repo_jest_aktualna` **celowo pada**, dopóki paczka nie jest zbudowana.
```
pytest testy/aplikacja/test_paczka.py → 1 failed, 4 passed   (failed = brak paczki)
ruff check . → All checks passed (po --fix importów)
```
Nie uruchamiałem pełnych testów (pada jeden, opisany wyżej).
