---
spec: .workflow/specs/2026-12-04-archiwizacja-osob.md
galaz: zadanie/2026-12-04-archiwizacja-osob
proba: 2
werdykt: zaliczone
---

# Werdykt weryfikatora: Pakiet 5/7 — archiwizacja osób (próba 2)

## Werdykt

Zaliczone. K1–K5 przechodzą; problem z próby 1 usunięty (`findExactPersonMatches` z testem trwałym). Poprawiono odmianę komunikatu blokady i warunek usuwania ostatniej aktywnej osoby.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 169, pass 169, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-archiwizacja-osob.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | brak `https?://` w diffie; brak sekretów; dane testowe fikcyjne |
| K4 | zaliczone | tests 13, pass 13, fail 0 |
| K5 | zaliczone | `18` |
| K6 | kroki — orkiestrator: zaliczone | podgląd (dane demo w pamięci): blokada przy aktywnym zadaniu („Ma 3 aktywne zadania — …”); archiwizacja — osoba znika z `findPeopleMatches`, nazwisko przy starym zadaniu zostaje; dodanie „ola” → pytanie „To ta sama osoba co Ola (Zakupy Surowców, zarchiwizowana 12.2026)?” → „Przywróć” zachowuje `per_ola`; po poprawce alias `tk` i nazwa zarchiwizowanego Tomka nie pasują w `findExactPersonMatches`, alias `gp` aktywnego Grzegorza pasuje |
| K7 | ręczne | zrzuty Słowników z sekcją „Zarchiwizowane (1)” i osobą bez powiązań z „Usuń” (jasny i ciemny) — Maciek ocenia |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: f15d3b2e1fc639eba9c63a2e436fdcdd0ebab2e4 / f15d3b2e1fc639eba9c63a2e436fdcdd0ebab2e4
- `git status --porcelain --untracked-files=no` przed / po: ` M .workflow/specs/2026-12-04-archiwizacja-osob.md` / to samo
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- Odmiana działa dla 1, 2–4, 5+, 12–14, 22–24.
- Ukryte pole z id zarchiwizowanej osoby przy edycji starego zadania przechodzi — zamierzone (stare przypisanie zostaje).
- W formularzu głównym „Utwórz nową” to przycisk anulowania `fokusConfirm` — Esc też tworzy nową osobę (nie blokuje).
- Testy nie osłabione; CLAUDE.md §5 = 169.
- `release/fokus-db-demo.json` bez zmian.
