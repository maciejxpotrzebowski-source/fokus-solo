---
spec: .workflow/specs/2026-12-04-kolejka-moj-dzien.md
galaz: zadanie/2026-12-04-kolejka-moj-dzien
proba: 2
werdykt: zaliczone
---

# Werdykt weryfikatora: Pakiet 2/7 — kolejka Mój Dzień (próba 2)

## Werdykt

Zaliczone. K1–K7 przechodzą, zakres plików zgodny, brak sekretów i nowych adresów. Poprawka 750efa8 usuwa nakładanie tekstu na przyciski w wierszu kolejki. K8 i K9 — orkiestrator.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 147, pass 147, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-engine.test.mjs` |
| K3 | zaliczone | jedyne trafienie: istniejący nagłówek licencji Tailwind; brak sekretów |
| K4 | zaliczone | `0` |
| K5 | zaliczone | `0` |
| K6 | zaliczone | `0` |
| K7 | zaliczone | kod 0, pass 8, fail 0 |
| K8 | kroki — orkiestrator: zaliczone | podgląd na danych demo w pamięci: zwykłe zadanie przy 6 zablokowane (toast), ASAP dodane, licznik 7/6 `text-rose-500`; przejście w „Czekam na” przez okno Dupochronu → zadanie zostaje w kolejce z klepsydrą i datą; „Odblokuj” → toast „Odblokowano — zadanie zostaje w Mój Dzień”, wpis „Czekam na: Tomek → Odblokowane (Mój Dzień)”, 7 zadań |
| K9 | ręczne | zrzuty: Mój Dzień jasny i ciemny (kolejka z „Czekam na”, Kafelek 01 z „Czekam na”, siatka bez kafelka, brak nakładania), macierz z gwiazdką — Maciek ocenia |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 750efa81254379c34badfef5d12a54553caffc9f / 750efa81254379c34badfef5d12a54553caffc9f
- `git status --porcelain --untracked-files=no` przed / po: ` M .workflow/specs/2026-12-04-kolejka-moj-dzien.md` / to samo
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

1. Poprawka: lewa kolumna `min-w-0 flex-1`, przyciski `shrink-0`, osoba i estymacja `truncate`, termin `shrink-0` (pierwszeństwo).
2. Wiersz „Czekam na · data” — wewnętrzny `<span>` bez `min-w-0`; przy bardzo wąskim oknie może zostać przycięty bez wielokropka (drobiazg).
3. Nadal aktualne uwagi z próby 1: nieaktualny opis w zakładce „Czekam na” (usuwa ją pakiet 4), test sumy ALPEN z własnym `reduce`, brak testu `unblockWaitingTask`.
4. Testy nie osłabione.
5. `release/fokus-db-demo.json` bez zmian.
