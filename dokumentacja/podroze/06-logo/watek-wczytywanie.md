# Wątek: wczytywanie (podróż 06)

## Brief
- **Cel:** gra wczytuje się szybciej przy słabej sieci (Z61): mniej bajtów (grafiki, fonty, style), kompresja odpowiedzi,
  pomiar przed/po. Gra idzie na lekcję pilotażową 7.12 przez szkolną sieć.
- **Przeczytaj najpierw:** raport wątku 05/paczka: `dokumentacja/podroze/05-radio-i-porzadki/watek-paczka.md` (pomiary).
- **Ustalone (nie sprawdzaj ponownie):**
  - Po paczce JS (954 KB, jeden plik): lokalnie 0,86 s, „Fast 3G” 13,25 s; łącznie ok. 2,4 MB, przy 3G dominuje rozmiar,
    nie liczba żądań. `static/grafiki` ok. 800 KB, `static/fonty` ok. 520 KB.
  - Kompresji odpowiedzi dziś nie ma (brak GZip/whitenoise w ustawieniach `lukrum/`). Link: `manage.py hostuj`
    (Cloudflare quick tunnel). Serwer szkoły nie ma node; nową zależność Pythona dodaj tylko, jeśli konieczna
    (`requirements.txt`, uzasadnij w raporcie).
  - Skrypt pomiaru z 05 był poza gitem i zniknął razem z worktree; napisz podobny w `gra/narzedzia/` (headless Chrome,
    zimna pamięć, 3 próby, czas do narysowanej mapy, `LUKRUM_DEBUG=0`, opcja „Fast 3G” przez CDP).
  - Po każdej zmianie modułu JS: `python -X utf8 narzedzia/paczka.py` i paczka do tego samego commita.
- **Decyzje Archiego:**
  - Kompresja: gzip (i brotli, jeśli bez kłopotu) odpowiedzi i plików statycznych, np. whitenoise z kompresją albo
    GZipMiddleware + prekompresja.
  - Grafiki bez widocznej utraty jakości (minifikacja SVG, optymalizacja PNG/JPG albo WebP); fonty tylko używane kroje,
    woff2, podzbiór z polskimi znakami. Wygląd ma zostać taki sam (zrzuty przed/po).
  - Długie cache dla plików z wersją w nazwie albo znacznikiem, jeśli proste i bezpieczne.
  - Pomiar przez link hostuj: spróbuj; bez sieci w sesji: lokalnie z „Fast 3G” i opisz.
- **Pliki do zmiany:** `lukrum/settings*.py` (kompresja, cache), `panel_gracza/static/grafiki/**`, `static/fonty/**`,
  CSS z `@font-face`, narzędzie pomiaru w `narzedzia/`, testy w `testy/aplikacja/` (np. odpowiedź ma `Content-Encoding`).
  **Nie ruszaj:** szablonów HTML i nagłówka, `static/logo`, favicony (wątek `06/logo`), `dane/`, `swiat/sceny`,
  `swiat/cennik.js` (wątek `06/liczby`). Plik w obu zakresach: zostaw i opisz.
- **Port serwera:** 8793.
- **Gotowe, gdy:** tabela czasów przed/po (lokalnie, „Fast 3G”, link jeśli się da) i łączny rozmiar przed/po; zrzuty
  przed/po bez widocznych różnic; test kompresji; pełne testy, `ruff`, `node --check`, `narzedzia/paczka.py --sprawdz` czyste.
- **Zrzuty ekranu:** mapa i jedno wnętrze przed/po (bar jasny) do `C:/Users/PC/Pulpit/lukrum/_robocze/06-wczytywanie/`.
- **Dokumenty:** `gra/dokumentacja/STACK.md` (kompresja, fonty, grafiki), `gra/AGENTS.md` jeśli nowe polecenie;
  README jeśli zmienia się uruchomienie.
- **Zasady:** commity tylko `git -c user.name=Tom-Wasko commit`, bez dopisków o AI, bez push. Python:
  `C:/Users/PC/Pulpit/lukrum/gra/.venv/Scripts/python` (w worktree nie ma venv). Serwer po pracy zatrzymaj.
  Konflikt w `static/paczka/app.min.js` przy scalaniu rozwiązuje się przebudową paczki.
- **Archi:** archi-lukrum

## Raport
