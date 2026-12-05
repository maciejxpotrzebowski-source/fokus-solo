---
spec: .workflow/specs/2026-12-05-asap-przy-przeciaganiu.md
galaz: zadanie/2026-12-05-asap-przy-przeciaganiu
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Przeciąganie zadania ASAP do niepilnych — pytanie zamiast cichego wyłączenia

## Werdykt

Zaliczone. K1–K5 przechodzą, zakres zgodny, brak sekretów; kod realizuje specyfikację.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 187, pass 187, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-macierz-przeciaganie.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | brak `https?://` w diffie (kod 1); brak sekretów |
| K4 | zaliczone | pass 11, fail 0 (3 testy `dropRemovesAsap`: ASAP→2/4 true; ASAP→1/3 false; bez ASAP false) |
| K5 | zaliczone | `1` |
| K6 | kroki — orkiestrator: zaliczone | podgląd (dane demo, zdarzenia DragEvent): ASAP I→II → okno „To zadanie ASAP … Przeniesienie do „II · Zaplanuj” wyłączy ASAP.”; „Zostaw” → I, ASAP włączone, 0 nowych wpisów; ASAP I→III → bez okna, ASAP zostaje (wpis tylko o ważności); ASAP III→IV „Wyłącz ASAP i przenieś” → IV, ASAP wyłączone, wpisy „ASAP: Tak → Nie” i „Pilność: URGENT → NOT_URGENT”, okno Dupochronu nie otwarte |
| K7 | ręczne | zrzuty okna (jasny i ciemny) — Maciek ocenia |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 333a206a83764f18568a1c1f7c15a372580a03c5 / 333a206a83764f18568a1c1f7c15a372580a03c5
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- `dropRemovesAsap` czysta, w `FUNCTIONS`; `getAttributeChangesForQuadrant` bez zmian.
- `matrixDrop` async; `fokusConfirm`, Esc = false; okno nie zamyka się kliknięciem w tło.
- Krótkie nazwy ćwiartek w treści („II · Zaplanuj”).
- Podświetlenie znika przed pokazaniem okna.
- CLAUDE.md §5 = 187; `release/fokus-db-demo.json` bez zmian.
