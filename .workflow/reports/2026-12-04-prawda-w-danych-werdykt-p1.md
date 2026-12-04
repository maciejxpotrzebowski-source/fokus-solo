---
spec: .workflow/specs/2026-12-04-prawda-w-danych.md
galaz: zadanie/2026-12-04-prawda-w-danych
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Pakiet 1/7 — prawda w danych

## Werdykt

Zaliczone. Wszystkie kryteria automatyczne (K1–K9) przechodzą, zakres plików się zgadza, brak sekretów; zmiany realizują kroki 1–11. K10 (kroki) i K11 (ręczne) — orkiestrator.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0; tests 143, pass 143, fail 0, skipped 0 |
| K2 | zaliczone | `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-prawda-w-danych.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | `grep -nE "https?://"` na diffie: brak (kod 1); przegląd diffu: brak kluczy, haseł, tokenów; w testach tylko fikcyjna osoba |
| K4 | zaliczone | `0` |
| K5 | zaliczone | `1` (`if (year >= 2025) map[\`${year}-12-24\`] = 'Wigilia Bożego Narodzenia'`) |
| K6 | zaliczone | `0` |
| K7 | zaliczone | tests 5, pass 5, fail 0 |
| K8 | zaliczone | tests 11, pass 11, fail 0 |
| K9 | zaliczone | `5` |
| K10 | kroki — orkiestrator | (a) ukończ → Cofnij: status i Mój Dzień wracają, dwa wpisy w Historii; (b) stoper > 1 min → Ukończ: okno z 3 przyciskami, Anuluj nic nie zmienia; (c) ••• → Przywróć do pracy na ukończonym: wpis „Ukończone → Do zrobienia”, bez „Odblokowane”, poza Mój Dzień |
| K11 | ręczne | zrzuty toastu z „Cofnij” (jasny/ciemny), opcjonalnie okno z 3 przyciskami |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: faadf94965cc4f030bde162d602b1d7a4cc05531 / faadf94965cc4f030bde162d602b1d7a4cc05531
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

1. Po ukończeniu z PiP pojawiają się dwa komunikaty z „Cofnij” (okno główne i PiP); oba prowadzą do `undoCompleteTask`, drugie kliknięcie kończy się bezpiecznym „Nie można cofnąć…”.
2. Wąskie okno w `beforeunload`: `hasUnsavedChanges = false` po udanym zapisie, nawet jeśli w tym czasie czeka kolejny flush w `saveChain` — ryzyko małe, jak przed zmianą.
3. Ponowienie zapisu idzie przez `queueFlush`/`saveChain`, flaga `saveRetryPending` ogranicza do jednego ponowienia; logika zapisu pliku bez zmian.
4. Odstępstwa wykonawcy rozsądne: `completeTaskData`, pole `doneAt` w migawce, limit 6 przy cofnięciu (zadanie wraca do puli z komunikatem), `extraLabel`/`fokusChoice` w `fokusDialog`.
5. Klasy Tailwind były już w skompilowanym bloku.
6. Istniejące testy nie osłabione.
7. `release/fokus-db-demo.json` bez zmian.
8. Poza zadaniem: `CLAUDE.md` §5 podaje 126 testów (teraz 143).
