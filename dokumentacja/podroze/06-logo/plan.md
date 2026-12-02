# Podróż 06: logo, liczby, wczytywanie, angielski
Start: 2026-12-01 · tryb: komp · gałąź: `main`
Zadania: Z62, Z60, Z61, Z64 (dodane 02.12, podróż wznowiona po zamknięciu)

## Cel
Nowe logo LUKRUM wszędzie w grze; stare znaki usunięte; wnętrza z kwotami ze źródłami; szybsze wczytywanie przy słabej sieci (przed lekcją 7.12).

## Kryteria sukcesu (zatwierdzone przez szefa)
- [x] Nowe logo w nagłówku każdej strony
- [x] Favicona i ikony 180/192 nowe
- [x] „Dwa piętra” na ekranie logowania
- [x] Instrukcja, README, karty, plakaty z nowym logo (generatora plakatów w grze nie ma)
- [x] Stare logo usunięte
- [x] 3 palety × jasny/ciemny w zrzutach
- [x] Sanepid, ratusz, hurtownie z kwotami (Z60)
- [x] Liczby z danych gry, bez makiety (Z60; nowych w YAML nie trzeba było)
- [x] Mniej bajtów, kompresja działa (Z61)
- [x] Czas przy 3G przed/po (Z61)
- [x] Pełne testy zielone, `ruff` czysty
- [ ] Gracz przełącza język w ustawieniach (Z64)
- [ ] Cała gra gracza po angielsku (Z64)
- [ ] Tryb polski bez zmian (Z64)
- [ ] Instrukcja po angielsku (Z64)
- [ ] Pokrycie tłumaczeń zmierzone, testy zielone (Z64)

## Wątki
| Wątek | Kto | Plik | Stan |
|---|---|---|---|
| logo | wyko | `watek-logo.md` | scalony 02.12 |
| liczby | wyko | `watek-liczby.md` | scalony 02.12 |
| wczytywanie | wyko | `watek-wczytywanie.md` | scalony 02.12 |
| jezyk | wyko | `watek-jezyk.md` | w toku |
| tresci-en | wyko | `watek-tresci-en.md` | w toku |
| instrukcja-en | wyko | `watek-instrukcja-en.md` | w toku |

## Podsumowanie
Zamknięta 2026-12-02 (decyzja szefa), wznowiona tego samego dnia dla Z64 (angielski na pilotaż 7.12).
- **Zrobione:** Z62 (nowe logo w nagłówkach, faviconie, ikonach, na logowaniu, kartkach, w instrukcji i README),
  Z61 (gzip i przycięte fonty: „Fast 3G” 12,71 → 5,03 s, 2275 → 897 KB), Z60 (kwoty z danych gry w sanepidzie, ratuszu,
  hurtowniach w rundzie 1, bazarze i redakcji). Pełne testy po scaleniu: 1105 passed, `ruff` czysty.
- **Odłożone / nowe:** Z63 mechanika giełdy i nagród ligi (po pilotażu). Pomiar przez link hostuj czeka na szefa.
- **Propozycje wyko (niewdrożone):** logo na paragonach, wykaz grafik z plikami logo, `teczka.pola` we wnętrzach,
  stan VAT w ratuszu z widoku, leniwe wczytywanie wykresów i rzadkich zakładek.
- **Koszt (tokeny ważone, od 01.12):** Archi 3,4 mln, wyko 5,5 mln (liczby 2,8, logo 1,6, wczytywanie 1,1); razem 8,9 mln.
