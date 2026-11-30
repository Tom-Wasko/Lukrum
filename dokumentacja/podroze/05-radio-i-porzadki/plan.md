# Podróż 05: radio-i-porzadki
Start: 2026-11-30 · tryb komp · scalanie do `main` · Zadania: Z57, Z58, Z55, Z54, Z7, Z53, Z14, Z39, Z24

## Cel
Radio z prawdziwymi pokrętłami i szumem między stacjami, nowa ikona Wydarzeń, ceny na rysunkach wnętrz z danych,
dokończenie mapy (ikona lokalu, OSM, billboardy), wydarzenia dla filii, szybsze wczytywanie (paczka) i sprawdzenie
nazwy w UPRP.

## Kryteria sukcesu
- [x] Pokrętła radia kręcą się i działają
- [x] Szum tylko między stacjami
- [x] Radio obok portmonetki, linki dyskretne
- [x] Ikona Wydarzeń: kartka z pinezką
- [x] Ceny na rysunkach wnętrz z danych (Z55)
- [x] `parki.yaml` neutralne płciowo (Z54)
- [x] Ikona lokalu wybrana, podgląd usunięty (Z7)
- [x] Punkty i billboardy sprawdzone w OSM (Z7, Z53, Z59)
- [x] Wydarzenia przypisane do filii (Z14)
- [x] Opis „popytu z mapy” z wariantami (Z14)
- [x] Czas wczytania zmierzony, paczka działa (Z39)
- [x] Raport UPRP (Z24)
- [x] Pełne testy zielone, `ruff` czysty

## Wątki
| Wątek | Kto | Zadania | Plik |
|---|---|---|---|
| 05/radio | wyko | Z57 | `watek-radio.md` |
| 05/wnetrza | wyko | Z55, Z54 | `watek-wnetrza.md` |
| 05/mapa | wyko | Z7, Z53 | `watek-mapa.md` |
| 05/filie | wyko | Z14 | `watek-filie.md` |
| 05/filie2 | wyko | Z59 (waga lokalu wypadku, zrzuty z filią) | `watek-filie2.md` |
| 05/paczka | kontynuacja wyko 05/wnetrza po scaleniu | Z39 | `watek-paczka.md` |
| Archi | sam | Z58, Z24 | ten plik |

## Podsumowanie (zamknięta 2026-11-30)
- **Zrobione:** Z57 radio (pokrętła, szum między stacjami), Z58 ikona Wydarzeń, Z55 ceny na rysunkach wnętrz,
  Z54 `parki.yaml` neutralne płciowo, Z7 ikona lokalu (rożen), Z53 billboardy, Z14 wydarzenia w filiach + raport
  „popyt z mapy”, Z59 mapa zgodna z OSM, lokal wypadku ważony ruchem, `gra_pokazowa --filia`, Z39 paczka JS
  (lokalnie 1,27 → 0,86 s), Z24 raport UPRP.
- **Odłożone:** Z27 (wersja na telefon). Do następnej podróży: Z60 (liczby we wnętrzach ze źródłami), Z61 (grafiki,
  kompresja, pomiar przez link).
- **Testy:** pełne 1086 passed, `ruff` czysty.
- **Koszt** (`zuzycie.py --od 2026-11-30`, tokeny ważone): Archi 8,5 mln, wyko 7,3 mln (wnetrza+paczka 3,8; radio 1,1;
  filie2 0,9; mapa 0,9; filie 0,6); razem ok. 15,9 mln.

