---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-15-stoper-bezczynnosc.md
galaz: zadanie/2026-12-15-stoper-bezczynnosc
proba: 2
werdykt: zaliczone
---

# Werdykt weryfikatora: Stoper liczący od zera, bez auto-pauzy, z sugestią czasu po spotkaniach i nieaktywności

## Werdykt

Zaliczone. Wszystkie kryteria automatyczne (K1–K9) przechodzą, a problem 1 z próby 1 jest usunięty: po przeładowaniu karty z działającym stoperem i wczytaniu bazy z progiem 5 min obserwacja bezczynności rusza i zapisuje przerwy.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod wyjścia 0, 263/263. Po teście `git status` bez zmian w plikach śledzonych. |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-stoper.test.mjs`, `tests/load-fokus.mjs` — wszystkie w „Pliki do zmiany”. |
| K3 | zaliczone | Diff przejrzany i przeszukany wzorcami; brak kluczy, haseł, tokenów, adresów wewnętrznych i danych osobowych. |
| K4 | zaliczone | 1 na gałęzi, 1 na `main`. |
| K5 | zaliczone | 19/19 (w tym 3 nowe testy próby 2). |
| K6 | zaliczone | Brak trafień na gałęzi i na `main`. |
| K7 | zaliczone | Gałąź `0`, `main` `9`. |
| K8 | zaliczone | kod wyjścia 0. |
| K9 | zaliczone | (a) `00:00 / 30:00` → `00:02 / 30:00`, tytuł `▶ 00:02 / 30 · …`; tor paska 3 px; Overtime 12 min: `42:01 / 30:00`, `text-emerald-500`, pasek 100% `bg-emerald-500`. (b) Overtime 181 min: stoper działa (`211:01 / 30:00`). (c) Makieta: „Sugerowany czas: 22 min”, wzór `49 − 15 − 12`, pole 22, szybki wybór `22 min · sugerowany`, `49 min · zmierzony`, 15/25/45/60; „i” rozwija 09:15–09:21, spotkanie 09:30–09:45 („w tym nieaktywność 09:31–09:45, nie odejmujemy drugi raz”), 09:50–09:56, „Razem do odjęcia · 27 min”. (d) Opcje 0/3/5/10; odmowa zgody → „Brak zgody przeglądarki”, brak API → „Niedostępne w tej przeglądarce”, wartość wraca do 0, bez błędów w konsoli. (e) PiP „Inny czas…”: pole 1–240, 50 działa, 300 odrzucone z komunikatem. |
| K10 | ręczne | Zrzuty (jasny i ciemny): kafelek 01 przed i po limicie, okno zapisu z sugestią zwinięte i rozwinięte, sekcja „Wykrywanie bezczynności”. |
| K11 | ręczne | Maciek na komputerze w pracy: Ustawienia → „5 min (zalecane)” → zgoda; sesja z ≥ 6 min bez myszy i klawiatury (warto raz przeładować kartę w trakcie) → „Zakończ i zapisz”. |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: b99ca8e625fcf7f740112a66a70d0aa7c636ea02 / b99ca8e625fcf7f740112a66a70d0aa7c636ea02
- `git status --porcelain --untracked-files=no` przed / po: ` M .workflow/specs/2026-12-15-stoper-bezczynnosc.md` (licznik poprawek, zmiana orkiestratora) / to samo
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- Problem 1 z próby 1 sprawdzony na prawdziwej ścieżce startu: `fokus-db.json` z progiem 5 w OPFS jako `FileSystemDirectoryHandle`, działający stoper w `localStorage`, atrapa `IdleDetector`; po przeładowaniu detektor utworzony raz (300000 ms), zdarzenie `idle` otwiera przerwę od `now − 5 min`, `active` ją zamyka, przerwa trafia do `localStorage`.
- Poprawka: `resumeIdleWatchAfterDbLoad()` w obu ścieżkach `loadFromCurrentHandle` i po imporcie bazy; testy na prawdziwych funkcjach z HTML; istniejące testy nieosłabione.
- Drobiazg: „Utwórz nowy plik” (`db = freshDb()`) nie woła `resumeIdleWatchAfterDbLoad()` — przy działającym stoperze z obserwacją stary detektor zapisuje przerwy do końca sesji; bardzo rzadkie, bez utraty danych.
- Teksty o minutach nadal mają `+` (np. „Overtime: +19 min”) — opisy minut, nie zegar. W ciemnym motywie podpis „w tym nieaktywność …” jaśniejszy od wiersza nad nim — do oceny w K10.
- Weryfikator zatrzymał swoje procesy (Chrome, `http.server` 8811); zrzuty w `/private/tmp/claude-501/s/502036020868/scratchpad/stoper-p2/shots/`.
