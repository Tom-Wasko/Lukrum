# Historie parkowe i billboardy na mapie

- **Stan:** w grze (podróż 04, sprawdzone w podróży 05, 30.11.2026)
- **Gdzie w grze:** mapa Lublina: parki (Ogród Saski, Błonia, Zalew, Park Ludowy, Ogród Botaniczny) i punkty billboardów przy rondach

## Dla ucznia (do instrukcji)
**Historie w parkach.** Po wejściu do parku czasem trafia się krótka scenka z pogranicza anegdoty i literatury:
komitet pań dbający o pozory, sąsiedzi kłócący się o murek, gawędziarz, którego opowieści rosną z każdym razem,
zakochany kupiec z lornetką, doktor z walizką. W scence wybiera się, co zrobić. Wybór zmienia drobiazgi (nastrój,
parę groszy, opinię), nigdy nie decyduje o wyniku całej gry.

**Billboardy.** Gdy trwa kampania billboardowa (własna w tej rundzie albo cudza z poprzedniej), na mapie pojawiają się
trzy znaczki ▤ przy rondach. Pokazują, że kampania jest widoczna na mieście. Znaczki nie mają osobnego skutku:
efekt kampanii liczy się dla wybranej strefy, a znaczki są na mapie zawsze wszystkie trzy.

## Zasada działania
- Historie: `dane/zdarzenia/parki.yaml` (sceny, wybory, skutki); źródła nawiązań: `dokumentacja/wiedza/nawiazania.md`.
- Billboardy: `dane/mapa/reklama.yaml`, kanał `billboard` agencji „Fala Koziołka”; punkty mają `geo` (rondo) i `zrodlo`.
  Funkcja `billboardy()` w `silnik/rynek/reklama.py` zwraca punkty tylko przy aktywnej kampanii i **nie zależy od strefy
  kampanii** (decyzja szefa 25.11.2026). Test: `testy/rynek/test_reklama.py`.
- Wygląd znaczka: `.lm-billboard` w `static/mapa/mapa.css` (kolory przez zmienne motywów, wspólne z punktami
  orientacyjnymi; znak ▤, więc stan nie jest samym kolorem). Na najmniejszym przybliżeniu mapy znaczki są ukryte.

## Czego uczy
- Historie: że lektury szkolne opisują ludzkie typy, które znamy z życia (Dulska, Zagłoba, Wokulski, Judym).
- Billboardy: że reklama zewnętrzna jest widoczna dla wszystkich w okolicy, także dla konkurencji.

## Do promocji
- „W parku spotkasz Zagłobę z kulig-karczmą”: hasło dla tych, którzy znają lektury.
- Zrzut mapy z trzema znaczkami billboardów przy rondach.

## Nawiązanie
Zapolska, *Moralność pani Dulskiej*; Fredro, *Zemsta*; Sienkiewicz, *Ogniem i mieczem*; Prus, *Lalka*;
Żeromski, *Ludzie bezdomni* (adresy: `dokumentacja/wiedza/nawiazania.md`).

## Liczby i źródła
| Parametr | Wartość | Pewność | Plik | Źródło |
|---|---|---|---|---|
| Billboard: cena emisji | 70 zł | założenie | `dane/mapa/reklama.yaml` | założenie autora |
| Położenia 3 rond | **niezweryfikowane** | do sprawdzenia | `dane/mapa/reklama.yaml` | brak dostępu do OSM 30.11.2026; punkt „KUL” podejrzanie daleko od centrum |
