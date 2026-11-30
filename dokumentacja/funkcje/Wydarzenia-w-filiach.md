# Wydarzenia w filiach

- **Stan:** w grze (podróż 05, wątek filie, 30.11.2026)
- **Gdzie w grze:** Tablica ogłoszeń (sekcja „W lokalach”), zakładka „Mój lokal”, część „sprawy” (karta wypadku)

## Dla ucznia (do instrukcji)
Gdy macie kilka lokali, wypadek (na przykład gołąb w kuchni) zdarza się w **jednym** z nich i gra mówi w którym:
„Wypadek w lokalu: Kamienica przy Grodzkiej”. Szkoda i spadek liczby gości dotyczą właśnie tego lokalu. Pozostałe
lokale pracują jak zwykle. Gdy macie jeden lokal, nic się nie zmienia i nazwy nie widać.

## Zasada działania
- Wypadek losuje lokal spośród działających lokali drużyny (`silnik/swiat/awarie.py: lokal_wypadku`, osobny strumień,
  więc samo losowanie wypadku się nie zmienia). Ciąg dalszy historii zostaje w tym samym lokalu.
- Skutek „popyt” z wypadku mnoży popyt tylko tego lokalu (`Efekt.lokal`, `zdarzenia.mnozniki_lokali`). Szkoda trafia
  do księgi z nazwą lokalu (gdy lokali jest kilka). Polisy chronią jak dotąd całą firmę.
- Wydarzenia w parkach i bank żywności nadal dotyczą całej firmy.
- Jeden lokal: wyniki identyczne jak przed zmianą (pomiar botów `balans.symuluj 12 sredni 7`).

## Liczby i źródła
Brak nowych liczb gry; używa istniejących danych wypadków (`dane/zdarzenia/losowe.yaml`).
Lokal losowany równo (bez ważenia ruchem lokalu). To uproszczenie do decyzji szefa.

## Czego uczy (do planu zajęć)
- pojęcia: ryzyko skupione w jednym punkcie, dywersyfikacja (więcej lokali rozkłada ryzyko, ale mnoży koszty),
  ubezpieczenie jako przeniesienie ryzyka
- pytanie do omówienia: czy druga filia zmniejsza ryzyko, czy tylko zwiększa liczbę miejsc, w których coś się może zepsuć?

## Do promocji
„Gołąb w filii przy Grodzkiej. A w lokalu na Narutowicza spokój. Dobrze mieć więcej niż jedno miejsce?”

## Nawiązanie literackie
Mistrz i Małgorzata (Bułhakow): kłopoty w jednym miejscu miasta, a reszta Moskwy żyje dalej.
