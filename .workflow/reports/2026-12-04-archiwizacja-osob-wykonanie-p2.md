---
spec: .workflow/specs/2026-12-04-archiwizacja-osob.md
galaz: zadanie/2026-12-04-archiwizacja-osob
proba: 2
wynik: gotowe
---

# Raport wykonawcy: archiwizacja osób (próba 2)

## Podsumowanie

Naprawiono błąd priorytetu operatorów w dopasowaniu osoby (alias zarchiwizowanej osoby), wydzielając czystą funkcję `findExactPersonMatches` z testem trwałym. Poprawiono odmianę w komunikacie blokady i warunek usuwania ostatniej aktywnej osoby.

## Commity

| Hash | Opis |
| --- | --- |
| `f15d3b2` | fix: archiwizacja osob - alias zarchiwizowanej osoby, odmiana komunikatu, usuwanie ostatniej aktywnej osoby |

## Zmienione pliki

- `release/Fokus.html` – nowa `findExactPersonMatches` używana w `resolvePersonPicker`; odmiana (1 aktywne zadanie / 2–4 aktywne zadania / 5+ aktywnych zadań); `deletePerson` liczy osoby bez `archivedAt`
- `tests/load-fokus.mjs` – funkcja dodana do FUNCTIONS
- `tests/fokus-archiwizacja-osob.test.mjs` – test „findExactPersonMatches … (archiw)”
- `CLAUDE.md` – liczba testów 169

## Realizacja kroków

| Problem | Status | Uwagi |
| --- | --- | --- |
| Alias zarchiwizowanej osoby w resolvePersonPicker | zrobione | filtr `!archivedAt` obejmuje teraz nazwę i aliasy |
| Odmiana komunikatu blokady | zrobione | |
| deletePerson: ostatnia aktywna osoba | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | kod 0, tests 169, pass 169, fail 0 |

`release/fokus-db-demo.json` bez zmian.

## Odstępstwa od specyfikacji

Brak.

## Blokady

Brak.

## Rekomendacja rady

Brak.
