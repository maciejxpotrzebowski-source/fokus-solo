---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-07-cele-kwartalne.md
galaz: zadanie/2026-12-07-cele-kwartalne
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Cele kwartalne

## Podsumowanie

Dodano cele kwartalne: model `db.goals` i `task.goalId`, czyste funkcje domenowe, pole „Cel” w formularzu i PiP, cel przy zadaniu (lista, Kafelek 01), kartę celu (`goalModal`), kartę w Słownikach, filtr „Cel” i sekcję „Cele” w Raportach. Testy: 198 zielonych (12 nowych).

## Commity

| Hash | Opis |
| --- | --- |
| `0a613b0` | feat: cele kwartalne (model, karta celu, slownik, filtr, raport) |
| `af467ec` | test: testy celow kwartalnych |
| `613fd54` | docs: cele kwartalne w CLAUDE.md i changelogu |

## Zmienione pliki

- `release/Fokus.html` – cała funkcjonalność, przebudowane style (`npm run build:css`)
- `tests/load-fokus.mjs` – nowe funkcje i stała `GOAL_STATUS_LABEL` w wyciągu
- `tests/fokus-cele.test.mjs` – nowe testy trwałe
- `CLAUDE.md` – §7 „Cele kwartalne”, anatomia zadania (`goalId`), §5 liczba testów 198
- `release/INSTRUKCJA_WDROZENIA.md` – wpis 0i w changelogu

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | `normalizeDatabase` dodatkowo normalizuje status/notatki celu (wymóg „brak = ACTIVE / ''”) |
| 2 | zrobione | plus pomocnicze `shiftQuarterKey`, `getGoalQuarterChoices` (lista kwartałów karty celu), `renderGoalOptionsHtml`, `renderTaskGoalLink` |
| 3 | zrobione | `createTask`, `createExtraCycle`; klon cykliczny dziedziczy przez kopię JSON (test) |
| 4 | zrobione | pole w kolumnie „Kategoria” formularza (pod kategorią), ikona `target` otwiera kartę |
| 5 | zrobione | `pipNtGoalId`, osobny wiersz pod Dla kogo / Kategoria |
| 6 | zrobione | lista: pod notatką w komórce tytułu; Kafelek 01: pod tytułem |
| 7 | zrobione | `goalModal`, autozapis notatek ze wskaźnikiem |
| 8 | zrobione | trzecia karta w siatce Słowników |
| 9 | zrobione | `goalIds`, `xl:grid-cols-8` w pasku filtrów |
| 10 | zrobione | sekcja `goals` w Raportach |
| 11 | zrobione | |
| 12 | zrobione | |

Dodatkowa drobna zmiana: w Historii zadania warunek wyświetlania „Pole: stare → nowe” obejmuje też `GOAL_CHANGED` (stara wartość `null` inaczej ukrywała wpis).

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, pass 198, fail 0 |
| `node --test --test-name-pattern="cel\|Cel\|goal\|Goal" tests/*.test.mjs` | pass 21, fail 0 |
| `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” |
| grep `confirm/prompt/alert(` i `https?://` w dodanych liniach (bez wbudowanego CSS) | brak |
| `node --check` na skrypcie z Fokus.html | OK |
| `git status release/fokus-db-demo.json` | niezmieniony |

Nie sprawdzano UI w przeglądarce (K7, K8 należą do orkiestratora).

## Odstępstwa od specyfikacji

Brak.

## Blokady

Brak.

## Rekomendacja rady

Brak.
