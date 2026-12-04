---
spec: .workflow/specs/2026-12-04-plan-dnia-i-drobne.md
galaz: zadanie/2026-12-04-plan-dnia-i-drobne
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Pakiet 3/7 — Plan dnia, Dupochron, zakładki, okno Overtime

## Werdykt

Zaliczone. K1–K7 przechodzą, zakres plików zgodny, brak sekretów; kroki 1–8 zrealizowane. K8 (kroki) i K9 (ręczne) — orkiestrator.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 158, pass 158, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-plan-dnia.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | brak `https?://` w diffie (kod 1); brak sekretów |
| K4 | zaliczone | `0` |
| K5 | zaliczone | `0` |
| K6 | zaliczone | `0` (kryterium zawężone przez orkiestratora 2026-12-05 do okna Overtime — pierwotne liczyło też 5 innych, wcześniej istniejących ramek) |
| K7 | zaliczone | pass 7, fail 0 |
| K8 | kroki — orkiestrator: zaliczone | podgląd na danych demo w pamięci: wyłączenie ASAP bez okna (wpis „ASAP: Tak → Nie”), włączenie ASAP otwiera okno; zmiana ważności w formularzu bez okna (wpis w Historii); zmiana terminu w formularzu otwiera okno; Plan dnia: przypomnienie na górze, zaznaczenie zmienia licznik na żywo (232 min neutralny → 262 min bursztynowy), po zatwierdzeniu przypomnienie jest w Mój Dzień; brak `navBadge` w pasku |
| K9 | ręczne | zrzuty: Plan dnia (ciemny, dwa stany), okno korekty Overtime (jasny), pasek zakładek (jasny) — Maciek ocenia |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 33535d91cbe4950f2a175299601b218bbd411f97 / 33535d91cbe4950f2a175299601b218bbd411f97
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

1. `needsDupochronPrompt(t, changes)` przyjmuje też zadanie (porównanie ze stanem); PiP nie ma ścieżki zmiany atrybutów istniejącego zadania.
2. Przypomnienia dla zadań już w Mój Dzień nie są powtarzane w sekcji przypomnień (bez daty w „zostają na dziś”) — do ewentualnej decyzji Maćka.
3. W Planie dnia obok licznika zostaje „Czas na skupienie dziś (ALPEN)” = dostępna pojemność; dwie liczby mogą mylić.
4. Licznik używa formatu `formatMinutes` („1h 30m”), a nie „X h Y min” z kroku 2 — kosmetyka.
5. Limit 6 w Planie dnia także dla ASAP — zgodne z decyzją.
6. Testy nie osłabione; nowy plik z 11 testami.
7. Klasy Tailwind w skompilowanym bloku; skrypt przechodzi `node --check`.
8. `release/fokus-db-demo.json` bez zmian.
