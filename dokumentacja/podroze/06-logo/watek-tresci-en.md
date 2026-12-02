# Wątek: tresci-en (podróż 06)

## Brief
- **Cel:** przetłumaczyć na angielski treści gry widoczne dla gracza (Z64): wnętrza (sceny), wydarzenia, listy wujka,
  raporty tygodnia, ranking, mapę (nazwy i opisy miejsc), teksty radia. Robisz **tylko słowniki** JSON; mechanizm
  tłumaczenia w przeglądarce buduje równolegle wątek `06/jezyk`.
- **Decyzje szefa (02.12):** cała gra po angielsku, gracz sam wybiera język; realia zostają: nazwy z Lublina (ulice,
  dzielnice, miejsca, nazwy własne lokali) po polsku, instytucje z krótkim objaśnieniem przy pierwszym wystąpieniu
  w tekście, np. „ZUS (social insurance)”, „Sanepid (health inspection)”.
- **Jak działa mechanizm (ustalone, nie zmieniaj):** skrypt w przeglądarce bierze tekst każdego węzła (też SVG
  `<text>`/`<tspan>`) i atrybutów `title`, `aria-label`, `placeholder`, `alt`, przycina go i ściska spacje, szuka
  dokładnie w `teksty`, potem w `wzory` (regex z ^$). Dlatego klucz = dokładnie ten tekst, który trafia do jednego
  węzła na ekranie. Tekst złożony w kodzie z kawałków (np. `"Kara: " + kwota + " zł"`) tłumaczysz wzorem
  (`["^Kara: (.+) zł$", "Fine: $1 zł"]`). Tekst z `<b>`/`<br>` w środku to kilka węzłów: tłumacz każdy kawałek.
- **Format słownika:** `{"teksty": {"Polski tekst": "English text"}, "wzory": [["^Tydzień (\\d+) z (\\d+)$",
  "Week $1 of $2"]]}`, UTF-8, klucze posortowane, bez duplikatów między plikami (te same klucze co w
  `interfejs.json` wątku `jezyk` pomiń; jeśli nie wiesz, czy to interfejs, i tak dodaj: duplikat z tym samym
  tłumaczeniem jest dozwolony).
- **Słowniczek (wspólny):** drużyna = team; runda/tydzień = week (round); mistrz gry = game master; wujek = Uncle;
  Sanepid = Sanepid (health inspection); ZUS = ZUS (social insurance); Urząd Skarbowy = tax office; ratusz = city hall;
  hurtownia = wholesaler; zł zostaje; LUKRUM zostaje. Prosty angielski (B1/B2), neutralny płciowo (you / the team).
  Humor i nutkę PRL zachowaj, ale zrozumiale (bez gier słów nie do przełożenia; wtedy krótki odpowiednik).
- **Skąd brać teksty:** `panel_gracza/static/swiat/` (sceny, miejsca, `cennik.js`), `dane/zdarzenia/*.yaml`,
  `dane/mapa/budynki.yaml` i inne pola tekstowe w `dane/` pokazywane graczowi, `api/prezentacja.py` (teksty raportów
  i widoku), listy wujka (szukaj „wujek”), ranking/liga, radio (`pulpit/radio.js`, `nagrania_w_radiu.html` tylko
  opisy). Tylko odczyt tych plików.
- **Pliki (tylko nowe):** `gra/panel_gracza/static/jezyk/en/tresci-wnetrza.json`, `tresci-zdarzenia.json`,
  `tresci-wujek.json`, `tresci-raporty.json`, `tresci-mapa.json`, `tresci-radio.json`, plus prosty skrypt
  sprawdzający w `gra/narzedzia/tresci_en.py` (wypisuje polskie teksty z tych źródeł bez klucza w słownikach i
  procent pokrycia). **Nie ruszaj** żadnego innego pliku (kod, dane, szablony, `interfejs.json`, `jezyk.js`).
- **Gotowe, gdy:** wszystkie 6 plików to poprawny JSON (`python -m json.tool`), każdy wzór się kompiluje
  (`re.compile`), pokrycie treści z `tresci_en.py` ≥ 95% (podaj liczby na plik); 30 losowych tłumaczeń przejrzanych
  pod kątem słowniczka i neutralności (wypisz w raporcie 10 przykładów). Gdy wątek `06/jezyk` jest już na `main`
  (`git log main --oneline -- gra/panel_gracza/static/jezyk/jezyk.js`), zrób rebase i sprawdź na żywo 3 wnętrza i
  1 wydarzenie w `?jezyk=en` (port 8795, zrzuty do `C:/Users/PC/Pulpit/lukrum/_robocze/06-tresci-en/`); jeśli go nie
  ma, napisz to w raporcie.
- **Zasady:** commity tylko `git -c user.name=Tom-Wasko commit`, bez dopisków o AI, bez push. Zero wzmianek o innych
  grach biznesowych. Python: `C:/Users/PC/Pulpit/lukrum/gra/.venv/Scripts/python`. Commituj po każdym pliku.
  Termin: gotowe do 04.12. Pytania „co i po co” → SendMessage do Archiego, w tym czasie rób resztę.
- **Archi:** archi-lukrum

## Raport
