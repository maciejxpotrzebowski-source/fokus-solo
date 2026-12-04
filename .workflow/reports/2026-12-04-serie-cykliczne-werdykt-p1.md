---
spec: .workflow/specs/2026-12-04-serie-cykliczne.md
galaz: zadanie/2026-12-04-serie-cykliczne
proba: 1
werdykt: do poprawy
---

# Werdykt weryfikatora: Pakiet 6/7 — serie cykliczne (próba 1)

## Werdykt

Do poprawy. K1–K5 przechodzą, logika zgodna ze specyfikacją, ale sekcja „Zadania cykliczne” źle odmienia liczebniki („2 cykli”, „+ 1 dodatkowe”).

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 178, pass 178, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-serie-cykliczne.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | jedyny adres to istniejący nagłówek licencji Tailwind; brak sekretów |
| K4 | zaliczone | tests 16, pass 16, fail 0 |
| K5 | zaliczone | diff bazy demo pusty |
| K6 | kroki — orkiestrator | podgląd: klon dziedziczy `seriesId`, „Zrób dodatkowy cykl” tworzy zadanie bez terminu, poza Mój Dzień, `recurrence: NONE`, po ukończeniu bez nowego klonu; raport pokazuje „1 cykl + 1 dodatkowe” — błędna odmiana (problem 1) |
| K7 | ręczne | zrzuty sekcji (jasny i ciemny) |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: d92b6a8f56eb621c82dd34eb2067cd0a562c8b20 / d92b6a8f56eb621c82dd34eb2067cd0a562c8b20
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

1. Odmiana w `renderReportsBento`: `cykl` (1 cykl; 2–4, 22–24 cykle; 0, 5–21, 25+ cykli) i `dodatkowy` (1 dodatkowy; 2–4 dodatkowe; 5+ dodatkowych). Wydzielić funkcję odmiany (wzór jak przy „aktywne zadanie/zadania/zadań”) z testem.

## Uwagi poza kryteriami

- Odstępstwa wykonawcy rozsądne (backfill przejmuje istniejący `seriesId` grupy; „Zrób dodatkowy cykl” także dla ukończonych/porzuconych).
- `backfillSeriesIds` dopisuje tylko `seriesId`, idempotentnie; testy to sprawdzają.
- Klon dziedziczy `seriesId`, bez `isExtraCycle`; harmonogram nietknięty.
- `createExtraCycle` przez `createTask()`; nie kopiuje ASAP; estymacja 0 → domyślne 25 min.
- `computeSeriesReport`: czas cyklu ze wszystkich sesji zadania, „łącznie” tylko z sesji w okresie (zgodne z „sesja wg daty, cykl wg completedAt”).
- Testy nie osłabione; CLAUDE.md i changelog zaktualizowane.
