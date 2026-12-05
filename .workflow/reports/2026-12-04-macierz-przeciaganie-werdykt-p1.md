---
spec: .workflow/specs/2026-12-04-macierz-przeciaganie.md
galaz: zadanie/2026-12-04-macierz-przeciaganie
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Pakiet 7/7 — macierz: przeciąganie i ASAP pod kropką

## Werdykt

Zaliczone. K1–K5 przechodzą, zakres zgodny, brak sekretów; kwadrant dalej wynika z atrybutów, zmiana przez `applyTaskPriorityChanges`.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 184, pass 184, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-macierz-przeciaganie.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | jedyny adres: istniejący nagłówek licencji Tailwind; brak sekretów |
| K4 | zaliczone | pass 13, fail 0 (5 testów funkcji: pary 4×4, ta sama ćwiartka, zdjęcie ASAP, jedna oś, błędna ćwiartka) |
| K5 | zaliczone | `1` |
| K6 | kroki — orkiestrator: zaliczone | podgląd (dane demo w pamięci, zdarzenia DragEvent): zadanie ASAP z I upuszczone na II → kwadrant 2, `isAsap: false`, `NOT_URGENT`, okno Dupochronu nie otwarte, wpisy „ASAP: Tak → Nie” i „Pilność: URGENT → NOT_URGENT”; kliknięcie kropki bez ASAP → okno Dupochronu, formularz zadania się nie otwiera; kliknięcie kropki z ASAP → wyłączenie bez okna, wpis w historii |
| K7 | ręczne | zrzuty macierzy z wyróżnioną ćwiartką (jasny i ciemny) — Maciek ocenia |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 474fe75f658d1a234bc721b701e26ddfb89f8d95 / 474fe75f658d1a234bc721b701e26ddfb89f8d95
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- `matrixDragOver` podświetla też ćwiartkę źródłową (upuszczenie tam nic nie zmienia).
- Wszystkie karty w macierzy są przeciągalne (także DONE/WAITING_FOR, jeśli widoczne).
- Test sprawdza czystą funkcję; obsługa DOM sprawdzona w K6.
- Uwaga orkiestratora: podświetlenie (`ring-2 ring-black/10 dark:ring-white/20`) jest bardzo słabe, szczególnie na ćwiartce I z własną ramką — do oceny Maćka.
- CLAUDE.md §5 = 184; `release/fokus-db-demo.json` bez zmian.
