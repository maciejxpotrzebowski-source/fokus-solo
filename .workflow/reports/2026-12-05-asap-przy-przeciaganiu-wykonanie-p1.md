---
spec: .workflow/specs/2026-12-05-asap-przy-przeciaganiu.md
galaz: zadanie/2026-12-05-asap-przy-przeciaganiu
proba: 1
wynik: gotowe
---

# Raport wykonawcy: ASAP przy przeciąganiu w macierzy

## Podsumowanie

Dodano `dropRemovesAsap` i okno „To zadanie ASAP” w `matrixDrop` (teraz async): przy ASAP -> II/IV pytanie, „Zostaw”/Esc nic nie zmienia. I <-> III bez pytania.

## Commity

| Hash | Opis |
| --- | --- |
| `af91047` | feat: pytanie przy przeciaganiu zadania ASAP do niepilnych |
| `771edbf` | test: dropRemovesAsap |
| `333a206` | docs: ASAP przy przeciaganiu w CLAUDE.md i changelogu |

## Zmienione pliki

- `release/Fokus.html` – `dropRemovesAsap`, pytanie w `matrixDrop`
- `tests/load-fokus.mjs` – eksport funkcji
- `tests/fokus-macierz-przeciaganie.test.mjs` – 3 testy
- `CLAUDE.md` – §1.3, §7, liczba testów 187
- `release/INSTRUKCJA_WDROZENIA.md` – wpis 0h

## Realizacja kroków

| Krok | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | |
| 2 | zrobione | `matrixDragEnd()` wywoływane przed `await`, `ondrop` bez zmian; nazwy ćwiartek w stałej `MATRIX_QUADRANT_NAMES` |
| 3 | zrobione | bez zmian w `getAttributeChangesForQuadrant`; I<->III nie wywołuje okna |
| 4 | zrobione | |
| 5 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, tests 187, pass 187, fail 0 |
| `--test-name-pattern="dropRemovesAsap"` | pass 11 (dopasowanie obejmuje też testy pokrewne), fail 0 |
| K2, K3 | tylko pliki z listy, brak adresów http(s) |
| `grep -c "Wyłącz ASAP i przenieś"` | 1 |

## Odstępstwa od specyfikacji

Brak. Nie zmieniano klas Tailwind (build:css niepotrzebny). `fokus-db-demo.json` nie uległa zmianie. K6 i K7 (podgląd w przeglądarce) nie wykonywane przez wykonawcę.

## Blokady

Brak.

## Rekomendacja rady

Brak.
