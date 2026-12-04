---
spec: .workflow/specs/2026-12-04-archiwizacja-osob.md
galaz: zadanie/2026-12-04-archiwizacja-osob
proba: 1
wynik: gotowe
---

# Raport wykonawcy: archiwizacja osób w słowniku

## Podsumowanie

Dodano archiwizację osób (`archivedAt`), funkcje `getPersonReferences` i `findArchivedPersonMatch`, przyciski Archiwizuj/Przywróć/Usuń (warunkowe), sekcję „Zarchiwizowane (N)” i pytanie przy dodawaniu osoby o nazwie zarchiwizowanej. 168 testów zielonych.

## Commity

| Hash | Opis |
| --- | --- |
| `f9cc977` | feat: archiwizacja osob w slowniku |
| `d403036` | test: archiwizacja osob |
| `960dc56` | docs: CLAUDE.md, changelog, liczba testow |

## Zmienione pliki

- `release/Fokus.html` – logika, UI Słowników, filtrowanie wyszukiwarki, pytanie (główne okno: `fokusConfirm`, PiP: `pipAsk`)
- `tests/load-fokus.mjs` – eksport nowych funkcji
- `tests/fokus-archiwizacja-osob.test.mjs` – 6 testów (12 dopasowań wzorca K4 razem z istniejącymi)
- `CLAUDE.md` – §3.1, §7, liczba testów w §5 (168)
- `release/INSTRUKCJA_WDROZENIA.md` – sekcja 0f

## Realizacja kroków

| Krok | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | `archivedAt` zapisywane jako lokalna data ISO (RRRR-MM-DD) |
| 2 | zrobione | sesje liczone po polach `personId`/`initiatedByPersonId`/`requesterPersonId` w `timeLogs` (obecnie sesje ich nie mają, więc 0) |
| 3 | zrobione | blokada z liczbą aktywnych zadań, `fokusConfirm`, min. jedna aktywna osoba |
| 4 | zrobione | „Usuń” widoczne tylko przy samych zerach |
| 5 | zrobione | filtr „Dla kogo” pokazuje zarchiwizowaną osobę z dopiskiem „(archiwum)”, jeśli ma zadania; Raporty (`db.people`) nie filtrują słownika |
| 6 | zrobione | `<details>`, stan otwarcia pamiętany w zmiennej |
| 7 | zrobione | w „Słownikach” i w formularzach (główny, PiP); „Utwórz nową” jest przyciskiem anulowania |
| 8 | zrobione | |
| 9 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm run build:css` | 0 |
| `npm test` | 0, pass 168, fail 0 |
| `node --test --test-name-pattern="archiw\|Archiw" tests/*.test.mjs` | pass 12, fail 0 |
| `grep -c archivedAt release/Fokus.html` | 17 |
| `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z listy |
| `git diff main...HEAD \| grep -E "https?://"` | brak |

K6 i K7 (podgląd w przeglądarce) nie były wykonywane przez wykonawcę.

## Odstępstwa od specyfikacji

- `pipAsk` dostał opcję `overlay`: w PiP pytanie nakłada się na formularz nowego zadania zamiast zastępować widok, bo zwykły widok ASK kasowałby wpisane pola. Pozostałe wywołania `pipAsk` bez zmian.
- `movePerson` pomija zarchiwizowane sąsiednie wpisy (żeby strzałki działały na widocznej liście).
- „Utwórz nową” w głównym oknie to przycisk anulowania `fokusConfirm` (Esc też tworzy nową osobę).

## Blokady

Brak.

## Rekomendacja rady

Brak.
