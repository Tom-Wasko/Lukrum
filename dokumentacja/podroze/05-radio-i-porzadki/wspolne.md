# Wspólne dla wszystkich wątków podróży 05 (nie sprawdzaj ponownie)

## Projekt
- Gra jest w `gra/`. Przewodnik po kodzie: `gra/AGENTS.md`. Zasady: `CLAUDE.md` w korzeniu. Decyzje: `dokumentacja/Decyzje.md`
  (sekcja „Decyzje szefa 30.11 (start podróży 05)”).
- Ścieżki JS liczone są od `gra/panel_gracza/static/`.

## Zasady
- Liczby gry tylko w `dane/*.yaml` (z `zrodlo`). Losowość tylko z `silnik/losowosc.py`.
- Teksty dla gracza po polsku: neutralne płciowo, proste. „LUKRUM” się nie odmienia.
- Kolory tylko przez zmienne z `motywy/zmienne.css`. Każdy ekran działa w 3 paletach (bar, pewex, wysoka ≥ 7:1),
  jasnej i ciemnej. Stan nigdy samym kolorem.
- **Zero wzmianek o innych grach biznesowych.**
- Okienko: `okno(...)` z `zakladki/wspolne.js`; klik we wnętrzu nigdy nie otwiera osobnej karty.

## Inne wątki
- Równolegle: `05/radio`, `05/wnetrza`, `05/mapa`, `05/filie` (patrz `plan.md`). Trzymaj się swoich plików.
- Wspólne pliki (`pulpit/pulpit.js`, `pulpit/pulpit.css`): dotykaj tylko swoich funkcji i reguł; nowe reguły CSS
  na końcu pliku w bloku `/* podróż 05/<wątek> */`. Cudzy plik: najmniejsza zmiana, opisana w raporcie.

## Testy i serwer
- Python: `C:/Users/PC/Pulpit/lukrum/gra/.venv/Scripts/python` (w worktree nie ma venv).
- Do nowej logiki test pytest w `gra/testy/`. Testów nie osłabiaj.
- W trakcie tylko dotknięte testy. Na koniec raz: pełne testy (`-X utf8 -m pytest -q -p no:cacheprovider 2>&1 | tail -5`),
  `ruff check .`, `node --check` zmienionych modułów (kopia do `$TEMP/t.mjs`), `silnik.dane sprawdz` po zmianie YAML.
- Serwer: `manage.py graj --port <port z briefu> --bez-przegladarki`, gra testowa `manage.py gra_pokazowa`.
  Portu 8765 nie zajmuj. Po pracy zatrzymaj serwer. Zrzuty: `narzedzia/zrzuty.py` (opis w pliku).

## Commity i dokumentacja
- Commity tylko `git -c user.name=Tom-Wasko commit`, bez dopisków o AI. Nie rób push. Commit po każdym większym kroku.
- Zmiana widoczna dla gracza: popraw `gra/README.md` i `gra/INSTRUKCJA.md`.
- Nowa albo przerobiona funkcja gry: notatka `dokumentacja/funkcje/<Nazwa>.md` według szablonu z tego folderu.

## Pytania i zrzuty
- Szef jest przy komputerze. Pytanie „co i po co” wyślij do Archiego (SendMessage) i rób w tym czasie resztę.
- Zrzuty ekranu do `C:/Users/PC/Pulpit/lukrum/_robocze/05-<wątek>/`, nie do gita.
