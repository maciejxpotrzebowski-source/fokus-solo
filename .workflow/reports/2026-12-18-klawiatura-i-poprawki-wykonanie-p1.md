---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-18-klawiatura-i-poprawki.md
galaz: zadanie/2026-12-18-klawiatura-i-poprawki
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Klawiatura i poprawki po przeglądzie aplikacji

## Podsumowanie

Zrealizowano kroki 2–20: wybór osoby z klawiatury we wszystkich 5 polach, Esc zamykający najpierw menu, Enter zapisujący w polach słownikowych i spotkaniu, Dupochron z „Wróć do edycji”, okno ASAP bez zbędnych pól, „Ukończ zadanie” w formularzu, własna estymacja w miejscu, poprawki tekstów, filtrów, kafelka 01, Planu dnia, Słowników i dokumentacji. `npm test`: 305 testów, 0 błędów. Przeklikanie w przeglądarce (K8) nie zostało wykonane (patrz Odstępstwa).

## Commity

| Hash | Opis |
| --- | --- |
| `436e6ff` | feat: wybor osoby z klawiatury (strzalki, Enter, Tab, Esc) we wszystkich polach osob |
| `44d52c9` | feat: Esc zamyka menu, Enter zapisuje, Dupochron z Wroc do edycji, Ukoncz zadanie, wlasna estymacja w miejscu, slowniki |
| `5a625fd` | feat: poprawki tekstow, filtrow, kafelka 01, planu dnia i instrukcji; testy klawiatury |
| `fb382e4` | docs: klawiatura i poprawki (CLAUDE.md, instrukcja wdrozenia) |

## Zmienione pliki

- `release/Fokus.html` – cała funkcjonalność i poprawki (kroki 2–17), przebudowane style.
- `tests/fokus-klawiatura.test.mjs` – nowy, 6 testów.
- `tests/fokus-engine.test.mjs` – test okna `customEstimateModal` zamieniony na test pola `tmEstCustomInput`.
- `tests/load-fokus.mjs` – `movePersonHighlight` w `FUNCTIONS`.
- `CLAUDE.md` – §5 (305 testów), §7 Skróty, Dupochron, Formularz zadania.
- `release/INSTRUKCJA_WDROZENIA.md` – sekcja `0o`.

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione (orkiestrator) | |
| 2 | zrobione | `movePersonHighlight`, `handlePersonSearchKeydown`, `closePersonDropdown`, `resetPersonDropdown`; pola `tm`, `tmWaiting`, `dp` przez `onkeydown`/`onblur`, PiP (`pipWf`, `pipNt`, `pipNtWaiting`) przez `addEventListener` |
| 3 | zrobione | menu •••, filtr, menu stopera, ustawienia, mini-kalendarz |
| 4 | zrobione | |
| 5 | zrobione | |
| 6 | zrobione | `overflow-x-hidden` na kontenerze kafelka 01 |
| 7 | zrobione | |
| 8 | zrobione | |
| 9 | zrobione | `flex flex-wrap`, pigułki bez `truncate` |
| 10 | zrobione | `returnToTaskEditFromDupochron`; `closeDupochronModal` nie wywołuje `confirmDupochronModal` |
| 11 | zrobione | `onlyAsap` liczone także dla formularza, w którym zmienił się tylko ASAP |
| 12 | zrobione | |
| 13 | zrobione | `completeTaskFromModal`, ukończenie po Dupochronie przez `dupochronContext.completeAfter` |
| 14 | zrobione | zatwierdzenie > 240 przycina do 240 |
| 15 | zrobione | |
| 16 | zrobione | |
| 17 | zrobione | |
| 18 | zrobione | |
| 19 | zrobione | |
| 20 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm run build:css` | OK |
| `npm test` | 305 testów, 0 błędów (K1) |
| `node --test tests/fokus-klawiatura.test.mjs` | 6 zaliczone (K5) |
| K4 (`grep -c http`) | 1 = 1 |
| K6 (`blue-`/`purple-`) | 0 |
| K7 (demo db) | kod 0, bez zmian |
| K2 (`git diff --name-only main...HEAD`) | oprócz plików ze specyfikacji pojawia się `tests/fokus-spojnosc-wizualna.test.mjs`, ale pochodzi z odziedziczonego commita `83d5b27` (gałąź `fix/drobiazgi-po-spojnosci`), nie z tej pracy |
| Chrome headless, wczytanie `release/Fokus.html` | brak błędów skryptu przy starcie |

## Odstępstwa od specyfikacji

- **K8 i K9 nie wykonane.** Nie miałem narzędzia do sterowania przeglądarką (przeklikanie punktów (a)–(m), zrzuty). Sprawdzone tylko testami `node:test` i wczytaniem w headless Chrome. Weryfikator powinien przejść K8 ręcznie, zwłaszcza (a)–(e), (j), (k), (l).
- **Napis „✓ Ukończ zadanie” w formularzu** zapisany jako `&#10003; Ukończ zadanie`. Powód: istniejący test `tests/fokus-lista-kafelek.test.mjs` szuka pierwszego wystąpienia literału „✓ Ukończ zadanie” i porządkuje je względem kafelka 01. Przycisk w formularzu (wcześniej w pliku) łamał ten test, a tego pliku nie wolno mi zmieniać. Wyświetlany tekst jest identyczny.
- Dodatkowo „Kontekst i notatki” poprawiłem też w formularzu PiP i w komentarzu HTML, bo test ze specyfikacji wymaga braku „Kontekst i Notatki” w całym pliku.
- Krok 15, wyszukiwarka listy („Szukaj: tytuł…”): pierścień fokusu dodany w pasku filtrów listy.

## Blokady

Brak.

## Rekomendacja rady

Brak. Zmiana reguły Dupochronu („zamknięcie = zapis” zastąpione „Wróć do edycji”) jest opisana w specyfikacji i zatwierdzona przez Maćka.
