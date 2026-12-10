---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-10-lista-i-kafelek-01.md
galaz: zadanie/2026-12-10-lista-i-kafelek-01
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Lista zadań: menu •••, filtr „Cykliczność”, widok „Cykliczne”; Kafelek 01: akcje na górze

## Werdykt

Zaliczone. Wszystkie kryteria automatyczne K1–K8 przechodzą (uruchomione samodzielnie, K8 przejściem w bezgłowym Chrome); zakres zgodny, brak sekretów, zmiany realizują wszystkie trzy cele. K9 pozostaje ręczne.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test` → kod 0; `tests 205, pass 205, fail 0, skipped 0` |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-fixes.test.mjs`, `tests/fokus-lista-kafelek.test.mjs` — wszystkie w „Pliki do zmiany” (`tests/load-fokus.mjs` niepotrzebny, nieruszony) |
| K3 | zaliczone | Ręczny i grepowy przegląd diffu: brak trafień; skanera sekretów w projekcie brak |
| K4 | zaliczone | `http(s)://` w `release/Fokus.html`: gałąź 1, `main` 1 |
| K5 | zaliczone | `node --test tests/fokus-lista-kafelek.test.mjs` → kod 0; 7/7 pass |
| K6 | zaliczone | 0 trafień na gałęzi i 0 na `main` |
| K7 | zaliczone | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` → kod 0 |
| K8 | zaliczone | Chrome przez CDP, baza demo w pamięci: menu ••• ukończonego zadania ma efektywną nieprzezroczystość 1, „Przywróć do pracy” zmienia `DONE` → `TODO` (na `main` błąd się odtwarza); widok „Cykliczne” pokazuje aktywne cykliczne (w tym cykl dodatkowy `NONE` + `seriesId`), ukrywa ukończone; w macierzy „Cykliczność: Jednorazowe” ukrywa zadania cykliczne |
| K9 | ręczne | Zrzuty przygotowane w scratchpadzie sesji do oceny Maćka |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: ff1a82667d2a6a52d67abbe804c67a90125dc008 / ff1a82667d2a6a52d67abbe804c67a90125dc008
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

1. Przy 9 kolumnach filtrów (szerokość 1400–1600 px) obcinają się etykiety, np. „Kategoria: Wszyst…”, „Cykliczność: Wszy…”; na `main` „Kategoria: Wszystkie” mieściła się. Ryzyko przewidziane w specyfikacji — do oceny Maćka przy K9.
2. Krok 1 zgodny ze specyfikacją: przezroczystość na komórkach 1–8 i na przycisku •••, `italic` na `<tr>`; wygląd zwiniętych wierszy bez zmian.
3. Skompilowany CSS różni się tylko `xl:grid-cols-8` → `xl:grid-cols-9`.
4. Stare widoki bez klucza `recurrence` działają (scalanie z `ALL_TASKS_EMPTY_FILTERS()`), pokryte testem; „Cykliczne” chronione jak inne widoki wbudowane.
5. Test `<tr>` lokalizuje sekcję po nazwie funkcji z awaryjnym przesunięciem — działa, ale kruchy przy przyszłych zmianach nazw.
6. Cienka szara linia na dole Kafelka 01 (poziomy pasek przewijania, przepełnienie 4 px) istnieje także na `main` — nie pochodzi z tej zmiany.
7. Pliki pomocnicze weryfikacji tylko w scratchpadzie; drzewo robocze nienaruszone.
