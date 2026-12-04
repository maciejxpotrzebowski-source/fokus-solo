---
spec: .workflow/specs/2026-12-04-czekam-na-w-liscie.md
galaz: zadanie/2026-12-04-czekam-na-w-liscie
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Pakiet 4/7, Czekam na w liście zamiast zakładki

## Podsumowanie

Usunięto zakładkę i widok „Czekam na”, dodano wbudowany widok `builtin_waiting` w „Wszystkich zadaniach” (sortowanie po dacie przypomnienia, puste na końcu), pigułkę z datą, dymek i „Odblokuj” w menu •••. Skróty to 1–7, dokumentacja i testy zaktualizowane (162 testy).

## Commity

| Hash | Opis |
| --- | --- |
| `6f983b8` | feat: Czekam na jako widok listy zamiast zakladki |
| `b3cedb3` | test: widok Czekam na, 5 zakladek, sortowanie po przypomnieniu |
| `66e85bc` | docs: 5 zakladek, widok Czekam na, liczba testow |

## Zmienione pliki

- `release/Fokus.html` – usunięcie zakładki, `renderWaitingBento`, `pingWaitingTask`, `waitingFilter` i jego preferencji; widok `builtin_waiting`; `compareByFollowUpDate`; pigułka z datą (`min-w-0`, `shrink-0`, `truncate`); dymek `showWaitingTip`/`hideWaitingTip` (opóźnienie 300 ms, pozycjonowanie w oknie, jasny i ciemny); „Odblokuj”; skróty i `title`; przebudowane style Tailwind.
- `tests/load-fokus.mjs` – eksport `compareByFollowUpDate`.
- `tests/fokus-engine.test.mjs`, `tests/fokus-fixes.test.mjs` – dostosowanie do 5 zakładek, skrótów 1–7, dwóch widoków wbudowanych, dwukliku w liście.
- `tests/fokus-czekam-na.test.mjs` – nowe testy trwałe (4).
- `CLAUDE.md` (§2.1, §5 pkt 8 i liczba testów, §6, §7), `README.md` (liczba testów), `release/INSTRUKCJA_WDROZENIA.md` (wpis 0e).

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | Usunięto też martwy kod: `pingWaitingTask`, `waitingFilter`, `onWaitingSearchInput`, zdanie o slotach w Mój Dzień. Zapisany w preferencjach `activeView: 'WAITING'` mapuje się na „Wszystkie zadania”. |
| 2 | zrobione | Skróty, `title`, komentarz; Instrukcja już mówiła „1 do 7”. |
| 3 | zrobione | Żadnych pozostałych `switchView('WAITING')` nie było. |
| 4 | zrobione | Data `font-mono`, `text-rose-500` gdy zaległa. |
| 5 | zrobione | Własny dymek, pomija puste linie. |
| 6 | zrobione | |
| 7 | zrobione | |
| 8 | zrobione | Wpis 0e w changelogu. |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, pass 162, fail 0 |
| `npm run build:css` | OK |
| K4 grep | 0 |
| K5 grep | 1 |
| K6 | 8 |
| K7 | pass ≥ 2, fail 0 |
| K2 `git diff --name-only main...HEAD` | tylko pliki z sekcji „Pliki do zmiany” |
| K3 | brak nowych adresów (badge w README i komentarz Tailwind istniały wcześniej) |

K8 i K9 (podgląd w przeglądarce, zrzuty) nie wykonywałem; należą do orkiestratora.

## Odstępstwa od specyfikacji

- Wydzielono czystą funkcję `compareByFollowUpDate` z renderu (do testu na prawdziwym kodzie); zachowanie zgodne ze specyfikacją.
- Usunięto przycisk „Wyślij ping” (był tylko w usuniętym widoku). Jeśli ma zostać, wymaga decyzji.
- W CLAUDE.md §5 liczba testów to 162 (wcześniej 158).
- `release/fokus-db-demo.json` nie zmienił się.

## Blokady

Brak.

## Rekomendacja rady

Brak.
