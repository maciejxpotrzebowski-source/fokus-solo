---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-15-stoper-bezczynnosc.md
galaz: zadanie/2026-12-15-stoper-bezczynnosc
proba: 2
wynik: gotowe
---

# Raport wykonania (próba 2)

## Problem 1: obserwacja bezczynności nie wraca po przeładowaniu karty
- Dodano `resumeIdleWatchAfterDbLoad()` (`release/Fokus.html`): przy działającym stoperze woła `startIdleWatch()`, inaczej `stopIdleWatch()`.
- Wołane po każdej ścieżce wczytania bazy z pliku: w `loadFromCurrentHandle` (po wczytaniu pliku oraz w gałęzi "brak pliku w folderze"; tą funkcją idą start aplikacji, podłączenie pliku/folderu, wznowienie zgody i ponowne wczytanie po zmianie z zewnątrz) oraz po imporcie `db = normalizeDatabase(imported)`.
- Nowa baza tworzona od zera (`freshDb()` przy tworzeniu pliku) ma próg 0, więc bez zmian.
- Testy (`tests/fokus-stoper.test.mjs`): odtworzony działający stoper + późniejsze wczytanie bazy z progiem 5 uruchamia detektor; zatrzymany stoper go nie uruchamia; kontrola, że obie ścieżki w `loadFromCurrentHandle` i import wołają funkcję.
- `CLAUDE.md` §5: liczba testów 260 -> 263.

## Wyniki
- `npm test`: 263/263, kod 0.
- `release/fokus-db-demo.json` przywrócony; brak zmian poza plikami ze specyfikacji.
