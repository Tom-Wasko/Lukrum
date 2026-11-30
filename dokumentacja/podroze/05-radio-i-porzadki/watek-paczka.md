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
**Stan: zrobione.** Paczka `static/paczka/app.min.js` (954 KB, esbuild 0.25.5) zbudowana i scommitowana.
Archi wypełnił cache npx, więc budowa poszła offline.

### Pomiary: czas od nawigacji do narysowanej mapy (s, zimna pamięć, nowy profil Chrome, 3 próby)
| Warunki | bez paczki (97 żądań) | z paczką (23 żądania) |
|---|---|---|
| lokalnie, bez ograniczeń | 1,14 / 1,30 / 1,26 oraz 1,22 / 1,29 / 1,39 (śr. 1,27) | 0,90 / 0,84 / 0,94 oraz 0,82 / 0,83 / 0,85 (śr. 0,86) |
| lokalnie, „Fast 3G” (150 ms, 1,6 Mb/s) | 14,85 / 14,69 / 14,71 (śr. 14,75) | 13,46 / 13,27 / 13,02 (śr. 13,25) |
Zysk: ok. 32% lokalnie i ok. 10% przy 3G. Przy 3G dominuje łączny rozmiar (ok. 2,4 MB, głównie grafiki, fonty i
style), a nie liczba żądań, więc paczka tylko część poprawia. Dalsze skrócenie wymagałoby odchudzenia grafik albo
kompresji odpowiedzi (propozycja, poza zakresem).
**Link `hostuj` nie był mierzony:** tunel Cloudflare wymaga sieci, której sesja w tle nie ma. Zgodnie z briefem
zmierzyłem lokalnie z ograniczeniem sieci („Fast 3G”). Serwer z `LUKRUM_DEBUG=0` (jak `hostuj`), bo przy `DEBUG`
paczka jest wyłączona. Skrypt pomiarowy: `_robocze/paczka/pomiar.py` (poza gitem, w worktree). Pierwszy pomiar po
starcie serwera (8,5 s) to rozgrzewka serwera, pominięty.

### Poprawka w module JS
`zakladki/finanse.js:318`: `const html` było potem przypisywane (`html += …`), a esbuild odmówił budowy
(„Cannot assign to html because it is a constant”). Zmiana na `let html`. To był też błąd w przeglądarce (wyjątek
przy `oplata > 0` w zakładce banków). Poza tym modułów nie ruszałem.

### Gra z paczką i bez
Zrzuty (bar jasny) w `C:/Users/PC/Pulpit/lukrum/_robocze/05-paczka/`: `mapa_z_paczka.png` (skrypt `app.min.js` na
stronie), `mapa_bez_paczki.png` (`?paczka=0`, moduły). Wnętrze (pierzeja bankowa, ładowana leniwie przez `import()`)
otwiera się też z paczką (esbuild wciąga leniwe moduły do jednego pliku). `import.meta.url` w mapie i grafikach działa.
Gra jest zakończona, więc mapa wygląda „nocnie”: to stan gry, nie błąd.

### Testy
```
pytest (pełny)  → 1 failed, 1083 passed w 430 s; failed = test_wczytywanie::test_strona_gry_ma_preload
                  (pod pytest DEBUG=False, więc strona używała paczki; test teraz prosi o ?paczka=0)
pytest test_wczytywanie.py test_paczka.py → 7 passed
ruff check . → All checks passed!
node --check finanse.js, paczka/app.min.js → ok
```
Po poprawce testu uruchomiłem tylko te dwa pliki (nie powtarzałem pełnego przebiegu). `test_mistrz_gry_widzi_klub` nie padł.
Serwer 8789 zatrzymany. **Uwaga na przyszłość:** każda zmiana modułu JS wymaga `python -X utf8 narzedzia/paczka.py`
i dołączenia paczki do commita (inaczej `test_paczka_w_repo_jest_aktualna` pada, a gra wraca do modułów).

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
