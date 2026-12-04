---
spec: .workflow/specs/2026-12-04-serie-cykliczne.md
galaz: zadanie/2026-12-04-serie-cykliczne
proba: 1
wynik: gotowe
---

# Raport wykonawcy: serie zadań cyklicznych, dodatkowe cykle i raport

## Podsumowanie

Dodano opcjonalne `seriesId` / `isExtraCycle`, dziedziczenie serii przez klony, idempotentne uzupełnianie starych danych w `normalizeDatabase`, akcję „Zrób dodatkowy cykl” w menu ••• oraz czystą funkcję `computeSeriesReport` z zwijaną sekcją „Zadania cykliczne” w Raportach.

## Commity

| Hash | Opis |
| --- | --- |
| `708c3ad` | feat: serie zadan cyklicznych, dodatkowy cykl i sekcja raportu Zadania cykliczne |
| `c06ef75` | test: serie cykliczne (seriesId, dodatkowy cykl, computeSeriesReport) |
| `d92b6a8` | docs: serie cykliczne w CLAUDE.md i changelogu, liczba testow |

## Zmienione pliki

- `release/Fokus.html` – `backfillSeriesIds`, zmiany w `completeTaskData`, `createExtraCycle`/`startExtraCycle`, pozycja menu, `computeSeriesReport`, sekcja raportu, przebudowane style (`npm run build:css`)
- `tests/load-fokus.mjs` – 3 nowe funkcje w liście wczytywanych
- `tests/fokus-serie-cykliczne.test.mjs` – nowe testy (9)
- `CLAUDE.md` – anatomia zadania, §7 Raporty, liczba testów 178
- `release/INSTRUKCJA_WDROZENIA.md` – wpis 0g

## Realizacja kroków

| Krok | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | pola opcjonalne |
| 2 | zrobione | `seriesId` ustawiane na ukończonym zadaniu i klonie; z klona usuwane `isExtraCycle` |
| 3 | zrobione | `backfillSeriesIds`; patrz odstępstwa (drobne doprecyzowanie) |
| 4 | zrobione | `createExtraCycle` przez `createTask()`, wpis CREATED „Dodatkowy cykl serii”, otwarcie formularza edycji nowego zadania |
| 5 | zrobione | semantyka: czas cyklu = wszystkie sesje zadania; łączny czas = sesje z okresu |
| 6 | zrobione | sekcja zwijana, `font-mono`, `min-w-0`/`truncate`, bez kolorowych etykiet |
| 7 | zrobione | |
| 8 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, tests 178, pass 178, fail 0 |
| `node --test --test-name-pattern="seri\|Seri" tests/*.test.mjs` | pass 16, fail 0 |
| `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” |
| `git diff main...HEAD -- release/fokus-db-demo.json` | pusty |
| grep `https?://` w diffie | jedyny trafienie to istniejący komentarz licencji Tailwind w skompilowanych stylach |

K6 i K7 (podgląd w przeglądarce, zrzuty) nie wykonywałem; należą do orkiestratora.

## Odstępstwa od specyfikacji

- Uzupełnianie `seriesId`: jeśli w grupie (tytuł, cykliczność, osoba) jakieś zadanie ma już `seriesId`, stare zadania bez pola przejmują go, zamiast dostać id najwcześniejszego. Bez tego stare cykle rozjechałyby się z klonami utworzonymi już po wdrożeniu. Dla danych bez żadnego `seriesId` zachowanie jest zgodne ze specyfikacją.
- Menu ••• pokazuje „Zrób dodatkowy cykl” także dla zadań ukończonych/porzuconych z serii (spec mówi ogólnie o zadaniu z `recurrence` lub `seriesId`).
- Raport: cykle w raporcie to zadania `DONE` z `completedAt` w okresie; seria bez żadnej sesji w okresie jest pomijana.

## Blokady

Brak.

## Rekomendacja rady

Brak. Zmiana w `normalizeDatabase` tylko dopisuje opcjonalne pole, idempotentnie (test).
