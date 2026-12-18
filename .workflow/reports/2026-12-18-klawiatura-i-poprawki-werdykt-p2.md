---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-18-klawiatura-i-poprawki.md
galaz: zadanie/2026-12-18-klawiatura-i-poprawki
proba: 2
werdykt: zaliczone
---

# Werdykt weryfikatora: Klawiatura i poprawki po przeglądzie aplikacji

## Werdykt

Zaliczone. Oba problemy z próby 1 są naprawione:
- „Ukończ zadanie” kończy zadanie po „Zapisz w historii” i po „Pomiń powód”;
- kontener kafelka 01 nie ma już poziomego nadmiaru (729/729).

Kryteria K1–K8 przechodzą. K9 wymaga oceny Maćka.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, `tests 306`, `pass 306`, `fail 0`, `skipped 0`. Po testach `release/fokus-db-demo.json` bez zmian. |
| K2 | zaliczone | Zmienione pliki: `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-engine.test.mjs`, `tests/fokus-klawiatura.test.mjs`, `tests/fokus-spojnosc-wizualna.test.mjs`, `tests/load-fokus.mjs`. Plik `tests/fokus-spojnosc-wizualna.test.mjs` pochodzi wyłącznie z commita `83d5b27`, który dołączył krok 1 specyfikacji. Zmiana tylko wzmacnia test. |
| K3 | zaliczone | Przegląd diffu, w tym commita `8de684c`. Brak sekretów. Projekt nie ma skanera sekretów. |
| K4 | zaliczone | 1 / 1. |
| K5 | zaliczone | `node --test tests/fokus-klawiatura.test.mjs`: kod 0, 7/7. |
| K6 | zaliczone | `0`. |
| K7 | zaliczone | kod 0. |
| K8 | zaliczone | Headless Chrome, 1280×800, kopia z HEAD `8de684c`. Punkty (a)–(m) spełnione, (h): `[[729,729,true],[334,334,true]]`. Poprawkę 1 sprawdzono osobno w przeglądarce. Po „Zapisz w historii” i po „Pomiń powód” zadanie ma status `DONE`. Po „Wróć do edycji” zadanie nie jest ukończone. `completeAfter` nie przechodzi na kolejne okno. |
| K9 | ręczne | Zrzuty w jasnym i ciemnym motywie przygotowuje orkiestrator. |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 8de684c / 8de684c
- `git status --porcelain --untracked-files=no` przed / po: ` M .workflow/specs/2026-12-18-klawiatura-i-poprawki.md` / to samo (licznik poprawek ustawiony przez orkiestratora przed weryfikacją)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- Nowy test sprawdza tylko kolejność w źródle `confirmDupochronModal`, a nie zachowanie. Wystarcza, żeby wykryć powrót tego błędu.
- „Bez terminu” sprawdzono w przeglądarce: `text-[11px] text-zinc-400 italic`, bez `font-mono`.
- PiP sprawdzono tylko w kodzie.
- Spotkanie zapisuje się Enterem także bez godziny.
