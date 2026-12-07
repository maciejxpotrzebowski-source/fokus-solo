---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-07-cele-kwartalne.md
galaz: zadanie/2026-12-07-cele-kwartalne
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Cele kwartalne — słownik, karta celu, przypisanie do zadań i raport

## Werdykt

Zaliczone. Wszystkie kryteria automatyczne (K1–K6) przechodzą, zakres plików zgodny ze specyfikacją, brak sekretów w diffie,
a kod realizuje kroki 1–12. K7 (kroki) i K8 (ręczne) wykonuje orkiestrator w przeglądarce.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test` → kod 0, `tests 198`, `pass 198`, `fail 0`, `skipped 0`. Po testach `git status` pokazuje tylko nieśledzony raport wykonawcy (plik demo nietknięty). |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-cele.test.mjs`, `tests/load-fokus.mjs` — wszystkie w „Pliki do zmiany”. |
| K3 | zaliczone | grep zwraca 2 trafienia — ten sam komentarz licencji tailwindcss w linii wbudowanego CSS (linia `-` i `+`, zmieniona przez `npm run build:css`); adres nie jest nowy. Przegląd diffu: brak kluczy, haseł, tokenów, adresów wewnętrznych i danych osobowych. Skanera sekretów w projekcie brak. |
| K4 | zaliczone | `node --test --test-name-pattern="cel\|Cel\|goal\|Goal" tests/*.test.mjs` → kod 0, `pass 21`, `fail 0` (nowy plik: 12 testów celów). |
| K5 | zaliczone | `git diff main...HEAD -- release/fokus-db-demo.json` → pusty. |
| K6 | zaliczone | grep bez wyników (kod 1); usuwanie celu przez `fokusConfirm` (`deleteGoal`). |
| K7 | kroki (orkiestrator) | Przegląd kodu: wszystkie kroki mają pokrycie (`addGoalFromDictionary`, `tmGoalId` + `setTaskGoal` w `saveTask`, wpis „Cel: Bez celu → nazwa” w Historii, `renderTaskGoalLink` z `event.stopPropagation()`, `updateGoalNotes` z `saveDatabase()`, sekcja `reportGoals` z `computeGoalReport`, `getGoalPickerOptions`, filtr `goalIds` we wspólnym `renderTaskFilterBar`). |
| K8 | ręczne | Zrzuty jasny/ciemny: słownik „Cele kwartalne”, karta celu, wiersz listy i Kafelek 01 z celem, sekcja „Cele” w Raportach; dodatkowo pasek filtrów (zmiana `xl:grid-cols-7` → `xl:grid-cols-8`). |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 613fd5470167480f89afaee0f47a67dbc63dfc3e / 613fd5470167480f89afaee0f47a67dbc63dfc3e
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

1. `updateGoalNotes` używa wspólnego `setNotesIndicator` — edycja notatek celu pokazuje „Zapisywanie…/Zapisano” także przy notatkach zadania w Kafelku 01 i w PiP (kosmetyka, dane się nie mieszają).
2. Esc zamyka kartę przez `closeModal('goalModal')`, bez zerowania `openGoalId` — bez skutków (każde otwarcie ustawia go od nowa).
3. Karta celu pod otwartym z niej formularzem zadania nie odświeża listy zadań po zapisie zmiany celu do ponownego otwarcia.
4. Id celów w `onclick` w Raportach i słowniku bez escapowania (jak istniejący kod kategorii; id z `generateId('goal')`).
5. `normalizeDatabase` usuwa z `goals` wpisy niebędące obiektami — obronne, dotyczy tylko nowej tablicy.
6. Zadania `DROPPED` są w karcie celu w grupie „niezakończone” (z etykietą statusu) — specyfikacja tego nie rozstrzyga.
7. Testy pokrywają sekcję „Testy” specyfikacji; istniejących testów nie osłabiono. Brak testu filtra `goalIds` (niewymagany); stare widoki działają dzięki `ALL_TASKS_EMPTY_FILTERS()`.
8. Nowe klasy Tailwind obecne w skompilowanym CSS.
