# Wątek: filie (podróż 05)

## Brief
- **Cel:** wydarzenia (historie, wypadki) dotyczą konkretnego lokalu drużyny, także filii, i gracz widzi, którego
  lokalu dotyczą (Z14). Do tego przegląd „popytu z mapy” z wariantami do decyzji szefa.
- **Przeczytaj najpierw:** `wspolne.md` w tym folderze.
- **Ustalone (nie sprawdzaj ponownie):**
  - Historie: `gra/silnik/swiat/zdarzenia.py` (`aktywne`, `rozegraj`, `_skutek`, `mnoznik_popytu`, `widok`),
    dane `gra/dane/zdarzenia/*.yaml` (parki, losowe, bank żywności), wypadki `silnik/swiat/awarie.py`.
  - Widok dla panelu: `gra/api/prezentacja.py`; w panelu „Tablica ogłoszeń · wydarzenia tygodnia” to funkcja
    `wydarzenia(c)` w `pulpit/pulpit.js` (ok. l. 349–400) i okno zdarzeń w `zakladki/`.
  - Popyt: `silnik/rynek/popyt.py` (pule klientów na strefę miasta, `odleglosc` między strefami, `atrakcyjnosc` lokalu).
  - Nastrój zespołu na twarzach zrobiony 25.11 (wątek 04/nastroj): nie ruszaj.
- **Decyzje szefa 30.11:** „wydarzenia dla filii” robimy; „popyt z mapy” najpierw tylko przegląd.
- **Do zrobienia:**
  1. Każda otwarta historia i wypadek ma pole lokalu (id), losowane z lokali drużyny tam, gdzie ma to sens (np.
     wypadek w lokalu z dużym ruchem albo zapasem), a skutki (szkoda, zapas, popyt) działają na ten lokal, nie na
     pierwszy. Losowość tylko przez `strumien(...)`. Drużyna z jednym lokalem: wyniki bez zmian (`balans.symuluj
     12 sredni 7` przed i po; testy wzorów z `dane_zamrozone/` bez zmian).
  2. W panelu przy wydarzeniu widać nazwę lokalu (np. „w lokalu przy Narutowicza”), tylko gdy drużyna ma ich kilka.
  3. Raport `dokumentacja/wiedza/analizy/popyt-z-mapy.md`: jak dziś liczy się popyt (prosto, dla szefa), czego
     brakuje i 2–3 warianty „popytu od miejsc z mapy” (np. uczelnia, dworzec, park handlowy obok lokalu w swoich
     porach), z kosztem pracy i wpływem na lekcję. Źródła danych realnych z linkami. Bez wdrażania.
- **Pliki do zmiany:** `silnik/swiat/zdarzenia.py`, `silnik/swiat/awarie.py`, ewentualnie schemat stanu,
  `api/prezentacja.py`, funkcja `wydarzenia` w `pulpit/pulpit.js` i okno zdarzeń w `zakladki/`, testy,
  `gra/dokumentacja/OPIS_GRY.md`, raport analizy. **Nie ruszaj:** radia w `pulpit.js`/`pulpit.css`, `swiat/sceny/*`,
  `mapa/*`, tekstów w `parki.yaml` (wątek wnetrza; jeśli musisz dodać pole, opisz to w raporcie).
- **Port serwera:** 8787.
- **Gotowe, gdy:** test: drużyna z 2 lokalami dostaje wypadek w konkretnym lokalu i skutek trafia w ten lokal;
  w panelu widać nazwę lokalu; jeden lokal: balans bez zmian; raport popytu gotowy; pełne testy, `ruff`,
  `node --check` czyste.
- **Zrzuty ekranu:** 2: tablica ogłoszeń z wydarzeniem w filii (bar jasny, pewex ciemny).
- **Dokumenty:** `gra/dokumentacja/OPIS_GRY.md`, INSTRUKCJA (jeśli opisuje wydarzenia), notatka `dokumentacja/funkcje/`.

## Raport
**Zrobione (gałąź `worktree-podroz-05-filie`, 3 commity):**
- Wypadek ma lokal (`OtwartaHistoria.lokal`), losowany z działających lokali drużyny osobnym strumieniem
  (`awarie.lokal_wypadku`); ciąg dalszy zostaje w tym lokalu. Skutek popytu działa tylko na ten lokal
  (`Efekt.lokal`, `zdarzenia.mnozniki_lokali`, mnożenie ofert lokalu w `runda.py`); szkoda ma lokal w wyniku i nazwę
  lokalu w księdze (przy kilku lokalach). Jeden lokal: efekt ogólny jak dawniej.
- Widok: `lokal`, `lokal_nazwa` (nazwa tylko przy kilku lokalach). Panel: karta sprawy i wynik („wypadek w lokalu:
  Nazwa”), nowa sekcja „W lokalach” na tablicy ogłoszeń z przyciskiem do zakładki „Mój lokal”.
- Raport `dokumentacja/wiedza/analizy/popyt-z-mapy.md` (3 warianty, rekomendacja A). Notatka
  `dokumentacja/funkcje/Wydarzenia-w-filiach.md`, OPIS_GRY, INSTRUKCJA.

**Dowody:**
- `balans.symuluj 12 sredni 7`: przed i po identyczne (różni się tylko czas); każdy bot ma 1 lokal.
- `pytest testy/swiat/test_awarie.py` → 8 passed (nowy test `test_wypadek_w_konkretnym_lokalu_filii`).
- Pełne testy: `pytest -q` → `1032 passed in 396.12s`. `ruff check .` → All checks passed. `node --check` pulpit.js i
  zdarzenia.js → ok.

**Odstępstwa i uwagi:**
- **Brak 2 zrzutów ekranu.** Boty nie kupują drugiego lokalu, więc gra pokazowa nie ma filii; przygotowanie takiej gry
  w bazie Django to osobna robota. Do nadrobienia (np. w wątku z grą testową).
- Poza listą plików ruszyłem: `silnik/model.py` (2 pola), `silnik/runda.py` (3 linie, mnożnik popytu lokalu),
  `pulpit.js` (nowa sekcja i akcja `pp-zdarzenia`, bez radia). Licznik na dzwonku tablicy nadal liczy tylko parki i
  miasto (test `test_tablica_wydarzen_liczy_parki…` tego wymaga, nie osłabiałem go).
- Lokal losowany równo, nie ważony ruchem lokalu. Parki i bank żywności nadal dotyczą całej firmy.
- Nie dotykałem `parki.yaml` ani pól danych.

## Propozycje
- Ważyć wybór lokalu wypadku ruchem lokalu albo zapasem (jak chciał brief „np.”).
- Zrzuty z filią po przygotowaniu gry testowej z 2 lokalami.
