---
spec: .workflow/specs/2026-12-04-czekam-na-w-liscie.md
galaz: zadanie/2026-12-04-czekam-na-w-liscie
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Pakiet 4/7 — „Czekam na” jako widok listy

## Werdykt

Zaliczone. K1–K7 przechodzą, zakres zgodny, brak sekretów i nowych adresów; kroki 1–8 zrealizowane. K8 i K9 — orkiestrator.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 162, pass 162, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `README.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-czekam-na.test.mjs`, `tests/fokus-engine.test.mjs`, `tests/fokus-fixes.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | adresy w diffie: istniejący badge shields.io (zmiana licznika) i istniejący nagłówek licencji Tailwind; brak sekretów |
| K4 | zaliczone | `0` |
| K5 | zaliczone | `1` |
| K6 | zaliczone | `8` |
| K7 | zaliczone | tests 18, pass 18, fail 0 |
| K8 | kroki — orkiestrator: zaliczone | podgląd: 5 zakładek; skróty 1–7 → DAY, MATRIX, ALL_TASKS, CALENDAR, REPORTS, DICTIONARIES, GUIDE; widok „Czekam na” pokazuje tylko czekające, kolejność: przypomnienie wczoraj → za 3 dni → bez daty; dymek „Od kogo / Na co” po najechaniu (ciemny i jasny); ••• → „Odblokuj” → status TODO, wpis „Czekam na: Tomek → Odblokowane (Pula ogólna)” |
| K9 | ręczne | zrzuty: lista „Czekam na” (ciemny), dymek (ciemny), lista z dymkiem (jasny) — Maciek ocenia |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 66e85bc994d45148e17ee0534fc55c7386636a41 / 66e85bc994d45148e17ee0534fc55c7386636a41
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

1. Usunięty przycisk „Wyślij ping” (`pingWaitingTask`, notatka MANUAL_NOTE w Dupochronie) — był tylko w usuniętym widoku; decyzja Maćka, czy ma wrócić (np. w menu •••).
2. Stare preferencje `activeView: 'WAITING'` otwierają „Wszystkie zadania” z widokiem domyślnym, nie `builtin_waiting` — drobna niekonsekwencja.
3. `renderApp()` nie chowa dymka — przy przerysowaniu nad pigułką dymek może zostać.
4. Brak strzałki sortowania dla `followUpDate` w nagłówkach tabeli.
5. Test dwukliku przepięty na listę — dostosowanie, nie osłabienie.
6. Nowe klasy Tailwind w skompilowanym CSS.
7. Instrukcja już mówiła „1 do 7”.
8. `release/fokus-db-demo.json` bez zmian.
