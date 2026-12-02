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
Zrobione (2.12). Gałąź `worktree-podroz-06-wczytywanie`, bez pusha.

### Wyniki
Mapa nowej gry, serwer z `LUKRUM_DEBUG=0`, pusta pamięć przeglądarki, średnia z 3 prób (`narzedzia/pomiar.py`):

| | przed | po |
|---|---|---|
| lokalnie | 0,90 s | 0,70 s |
| „Fast 3G” (150 ms, 200 kB/s) | 12,71 s | 5,03 s |
| przez sieć (31 żądań) | 2275 KB | 897 KB |
| `app.min.js` przez sieć | 954 KB | 322 KB |
| `mapa/lublin.json` przez sieć | 348 KB | 136 KB |
| fonty, wszystkie pliki woff2 na dysku | 455 756 B | 393 716 B |

Przez link `hostuj`: **nie zmierzone** (sesja bez sieci, w worktree nie ma `cloudflared`). Nie sprawdzałem, czy
Cloudflare sam coś pakował, więc zysku przez link nie zakładam równego temu z tabeli. Do sprawdzenia przed 7.12:
`python -X utf8 narzedzia/pomiar.py --baza <adres linku> --sciezka "/gra/<gra>/<firma>"` (przy logowaniu przez link
może być potrzebne konto testowe).

### Co zmienione
- **gzip** bez nowych zależności: `lukrum/kompresja.py` (strony i API, tylko typy tekstowe), `lukrum/statyczne.py`
  (pliki tekstowe, poziom 9, raz na wersję pliku), jedna linia w `settings.py`. mp3 i woff2 bez zmian.
- **brotli** pominięty: nie ma go w venv, a serwer szkoły potrzebowałby nowej zależności.
- **Długa pamięć** dla `/static/v<wersja>/` była już wcześniej; bez zmian.
- **Fonty** przycięte (`narzedzia/fonty.py`), `unicode-range` plików latin-ext w `fonty.css` zawężone. Żaden znak
  używany w plikach gry, który był w foncie, nie wypadł (porównanie z wersją sprzed zmiany). Do przycinania użyłem
  fontTools z systemowego Pythona i brotli z node (jednorazowa zaślepka, nie ma jej w repo); gra tego nie wymaga.
- **Grafiki** bez zmian: to same SVG, już ciasno zapisane; odchudzenie dawało 92 297 → 92 171 B po gzip. Sam gzip:
  548 044 → 92 297 B. Przy wejściu na mapę nie są pobierane.
- **Pomiar:** `narzedzia/pomiar.py`; opis w `STACK.md`, polecenie w `AGENTS.md`. README bez zmian (uruchamianie to samo).

### Zrzuty
`C:/Users/PC/Pulpit/lukrum/_robocze/06-wczytywanie/`: `przed-mapa.png`, `po-mapa.png`, `przed-wnetrze.png`,
`po-wnetrze.png` (bar jasny). Oglądane: różnic nie widać; porównanie pikseli (próg 16/255): 0,000% w obu.

### Dowody
- pełne testy: `python -X utf8 -m pytest -q -p no:cacheprovider` → `1091 passed in 417.22s (0:06:57)`
- nowe testy: `testy/aplikacja/test_kompresja.py` (`Content-Encoding`, 304, mp3/woff2, strona i API)
- `python -m ruff check .` → `All checks passed!`
- `narzedzia/paczka.py --sprawdz` → `paczka aktualna`
- `node --check` na kopii `app.min.js` → `node --check OK` (żadnego modułu JS nie zmieniałem)

### Uwagi
- **Niesprzątnięte:** usunięcie plików roboczych zostało dwa razy odrzucone przez uprawnienia sesji, więc dalej nie
  próbowałem. W worktree zostały (poza gitem): `_robocze/wczytywanie/` (skrypty, logi), `gra/db.sqlite3` i
  `gra/lokalne.json` (gry pomiarowe). Znikną razem z worktree albo można je usunąć ręcznie. Serwer zatrzymany.
- Dziennik: zapis postępu (`db_write`) za każdym razem zwracał `not found`, więc ten wątek nie ma wpisów w panelu.
- Konfliktów z wątkami `logo` i `liczby` w plikach nie przewiduję: szablonów, logo, `dane/` i scen nie ruszałem.

### Propozycje (nie wdrożone)
- `chart.umd.min.js` (68 KB po gzip) wczytywać dopiero przy pierwszym wykresie.
- Podzielić paczkę (322 KB po gzip): rzadkie zakładki doładowywane później.
- Uprościć `mapa/lublin.json` (136 KB po gzip) albo font Caveat (73 KB, największy z fontów).
