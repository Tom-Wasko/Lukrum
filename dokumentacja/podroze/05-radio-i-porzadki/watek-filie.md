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
<!-- Pisze wyko na końcu. -->
