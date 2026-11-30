# Popyt z mapy: przegląd i warianty (do decyzji szefa)

Wątek 05/filie, 30.11.2026. Tylko przegląd, nic nie wdrożone.

## 1. Jak dziś liczy się popyt (prosto)
1. **Miasto jest podzielone na strefy** (Stare Miasto, Centrum, akademickie, osiedla…). Każda strefa ma swoją **pulę
   klientów** na każde danie i każdy dzień tygodnia. Pula zależy od: rocznego popytu na danie, pory roku (sezon dania
   i miesiąc strefy), dnia tygodnia (piątek i sobota są mocniejsze), kalendarza miejskiego (festyny, święta) i małego
   losowego szumu (8%). Dane: `dane/mapa/popyt.yaml`, kod: `silnik/rynek/popyt.py`.
2. **Klienci wybierają lokal.** Każdy lokal dostaje „atrakcyjność”: jakość dania × cena (czy jest niższa niż klienci
   oczekują w tej strefie) × bliskość (klienci sąsiednich stref też przyjdą, ale słabiej z odległością) × opinie
   klientów × wyposażenie × reklama × dekor × rozruch nowego lokalu. Udział lokalu = jego atrakcyjność podzielona przez
   sumę atrakcyjności wszystkich lokali w grze **i** „barów spoza gry” (opcja zewnętrzna).
3. **Odległość liczy się między środkami stref**, nie między budynkami. Dwa lokale w jednej strefie mają dla klientów
   tę samą odległość.
4. **Zdarzenia** mnożą popyt: kalendarz miasta (strefa, danie) i skutki historii (cała firma, od 30.11 także jeden lokal).

## 2. Czego brakuje
- Mapa ma budynki (uczelnia, galeria, szkoła, park…), ale **nie mają one wpływu na popyt**. Postawienie lokalu tuż obok
  uczelni daje to samo co lokal po drugiej stronie strefy.
- Gracz nie widzi na mapie, **skąd bierze się ruch** w jego okolicy, więc wybór lokalu jest mało „lubelski”: liczy się
  strefa i czynsz, nie sąsiedztwo.
- Pory dnia nie istnieją: tydzień to 7 dni, a ruch przy uczelni (przerwa, obiad) i dworcu (poranek, popołudnie) jest
  zupełnie inny niż przy parku (weekend).
- Wakacje i sesja nie ruszają ruchu przy uczelni; ferie nie ruszają szkoły.

## 3. Warianty „popytu od miejsc z mapy”

### Wariant A: „Sąsiedztwo” (dodatek do strefy; najtańszy)
Każde miejsce z mapy (uczelnia, galeria, szkoła, park) dostaje w danych `promien` i `ruch` (np. +15% klientów w
strefie lokalu). Lokal w promieniu miejsca dostaje mnożnik do puli, z sezonem miejsca (uczelnia: wakacje −80%).
- **Praca:** mała, ok. 1 wątek (dane `miejsca_ruchu` w `popyt.yaml`, jeden czynnik w `atrakcyjnosc`, test, opis w
  panelu lokalu: „obok uczelni”). Wymaga pozycji lokali względem budynków (jest `geo` lokali i budynków).
- **Ryzyko:** trzeba przeliczyć balans botów (nowy czynnik dla lokali przy miejscach).
- **Lekcja:** prosta zasada „lokalizacja, lokalizacja”: uczniowie porównują lokale i uzasadniają wybór (WOS: rynek,
  konkurencja, popyt). Bardzo czytelne.

### Wariant B: „Ruch miejsc w porach” (godziny szczytu)
Jak A, ale każde miejsce ma krzywą dnia (uczelnia: przerwy 10–14, dworzec: 6–9 i 15–18, park: sob/nd). Popyt na danie
zależy od pory (kebab na obiad, kawa rano), a lokal ma godziny otwarcia.
- **Praca:** duża (godziny otwarcia w decyzjach, pora dnia w obsłudze, bo dziś obsługa liczy się dzień po dniu bez
  godzin; zmiany w `operacje.obsluz`, w panelu godziny otwarcia, nowe testy). 2–3 wątki.
- **Ryzyko:** największy; dotyka rdzenia symulacji i kalibracji.
- **Lekcja:** najbogatsza (godziny otwarcia, koszt pracowników w szczycie, dopasowanie oferty do pory), ale wymaga
  więcej czasu lekcyjnego na zrozumienie.

### Wariant C: „Pole popytu” (siatka zamiast stref)
Miasto jako siatka komórek z gęstością ludzi (mieszkańcy, studenci, pracujący, przechodnie z dworca); popyt lokalu to
suma komórek w jego zasięgu, ważona odległością. Strefy znikają jako pojęcie.
- **Praca:** bardzo duża (nowy model, dane dla siatki, kalibracja od zera, mapa pokazująca „ciepło” ruchu). 3+ wątki.
- **Ryzyko:** wysokie (zmiana wszystkich wyników, dotychczasowe testy wzorów z `dane_zamrozone/` nie obejmują nowego
  modelu).
- **Lekcja:** najbardziej realistyczna i efektowna (mapa cieplna), lecz poza zakresem konkursu bez dużego zapasu czasu.

### Rekomendacja
**Wariant A**, z opcją rozbudowy do B w przyszłej podróży. Daje 80% efektu dla lekcji (sąsiedztwo ma znaczenie), jest
tani i bezpieczny dla balansu. Do decyzji szefa: czy miejsca ruchu mają być widoczne na mapie (ikona i promień w
oknie lokalu) i które miejsca z `budynki.yaml` (uczelnia, galeria, szkoła, parki, dworzec?) wchodzą na start.

## 4. Źródła danych realnych (do kalibracji `ruch` miejsc)
- Liczba studentów i uczelni w Lublinie: GUS, Bank Danych Lokalnych, szkolnictwo wyższe: https://bdl.stat.gov.pl/
- Pasażerowie dworców i ruch pociągów: Urząd Transportu Kolejowego, https://dane.gov.pl/ (wyszukać „pasażerowie stacje”)
- Ruch pieszy, galerie, miejsca: otwarte dane Lublina i OpenStreetMap: https://dane.gov.pl/ oraz
  https://www.openstreetmap.org/ (lokalizacje budynków, przystanków, szkół i uczelni)
- Struktura ludności według dzielnic Lublina: GUS, https://stat.gov.pl/ (Lublin w liczbach) i Urząd Miasta Lublin,
  https://lublin.eu/

Uwaga: nie pobierałem liczb z tych źródeł (zakres: przegląd). Przy wdrożeniu A każdy `ruch` ma dostać `zrodlo` w
danych, zgodnie z zasadą parametrów (potwierdzone / skalibrowane / założenie).
