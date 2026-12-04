---
spec: .workflow/specs/2026-12-04-archiwizacja-osob.md
galaz: zadanie/2026-12-04-archiwizacja-osob
proba: 1
werdykt: do poprawy
---

# Werdykt weryfikatora: Pakiet 5/7 — archiwizacja osób (próba 1)

## Werdykt

Do poprawy. K1–K5 przechodzą, ale `resolvePersonPicker` ma błąd kolejności operatorów: alias zarchiwizowanej osoby przechodzi przy zapisie formularza (łamie krok 5).

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, tests 168, pass 168, fail 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-archiwizacja-osob.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | brak `https?://` w diffie; brak sekretów; dane testowe fikcyjne |
| K4 | zaliczone | tests 12, pass 12, fail 0 |
| K5 | zaliczone | `17` |
| K6 | kroki — orkiestrator | sprawdzone w podglądzie: blokada przy aktywnym zadaniu, archiwizacja (znika z `findPeopleMatches`, nazwisko przy starym zadaniu zostaje), pytanie „ta sama osoba?” i „Przywróć” z tym samym id — zgodne; po poprawce do sprawdzenia: alias zarchiwizowanej osoby w „Dla kogo” bez wyboru z listy |
| K7 | ręczne | zrzuty Słowników z sekcją „Zarchiwizowane (1)” (jasny i ciemny) |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 960dc56a516474adeabf2608e7806ba71a2f761a / 960dc56a516474adeabf2608e7806ba71a2f761a
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

1. `resolvePersonPicker` (~8377): `!p.archivedAt && nazwa === q || aliasy.some(...)` — `&&` wiąże silniej niż `||`, więc alias zarchiwizowanej osoby (np. `bn` → `per_b`) jest dopasowany. Poprawka: `!p.archivedAt && (nazwa === q || aliasy.some(...))`, z testem trwałym (wydzielona czysta funkcja w `load-fokus.mjs`).

## Uwagi poza kryteriami

- `deletePerson` sprawdza `db.people.length <= 1`, a nie liczbę aktywnych osób — można usunąć ostatnią aktywną, gdy jest zarchiwizowana.
- W formularzu głównym „Utwórz nową” to przycisk anulowania `fokusConfirm` — Esc też tworzy nową osobę.
- Filtr „Dla kogo” pokazuje zarchiwizowaną osobę, jeśli ma jakiekolwiek zadanie (dopuszczalne).
- `getPersonReferences.sessions` zawsze 0 (sesje nie mają pola osoby) — zgodne ze specyfikacją.
- Raporty korzystają z pełnego `db.people` — nazwiska się rozwiązują.
- Odstępstwa wykonawcy (`pipAsk` z `overlay`, `movePerson` pomija zarchiwizowanych) rozsądne.
- Testy nie osłabione; CLAUDE.md §5 = 168.
- `release/fokus-db-demo.json` bez zmian.
