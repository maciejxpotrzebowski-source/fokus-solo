---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-10-lista-i-kafelek-01.md
galaz: zadanie/2026-12-10-lista-i-kafelek-01
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Lista zadań: menu •••, filtr „Cykliczność”, widok „Cykliczne”; Kafelek 01: akcje na górze

## Podsumowanie

Naprawiono przezroczystość menu ••• (opacity przeniesione z `<tr>` na komórki, w ostatniej komórce tylko na przycisk •••), dodano filtr „Cykliczność” i widok wbudowany „Cykliczne”, a belkę akcji Kafelka 01 przeniesiono pod tytuł i metadane. Dodano testy i zaktualizowano dokumentację.

## Commity

| Hash | Opis |
| --- | --- |
| `f2f9e38` | fix: menu ••• w ukończonych zadaniach, filtr Cykliczność, widok Cykliczne, belka akcji pod tytułem w Kafelku 01 |
| `9d9e209` | test: testy filtra Cykliczność, widoku Cykliczne i belki akcji |
| `ff1a826` | docs: lista zadań i Kafelek 01 w CLAUDE.md i changelogu |

## Zmienione pliki

- `release/Fokus.html` – kroki 1–4 (w tym przebudowane style Tailwind: `xl:grid-cols-9`)
- `tests/fokus-lista-kafelek.test.mjs` – nowy, 7 testów
- `tests/fokus-fixes.test.mjs` – lista nazw widoków wbudowanych
- `CLAUDE.md` – §5 (205 testów), §7 (widoki wbudowane, filtr cykliczności)
- `release/INSTRUKCJA_WDROZENIA.md` – sekcja `0j`

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | `fade` na `<td>` oprócz ostatniego i na przycisku •••; `italic` zostaje na `<tr>` |
| 2 | zrobione | filtr po „Cel”, siatka `xl:grid-cols-9` |
| 3 | zrobione | `builtin_recurring`; widoki wbudowane są dodawane przez `getAllTaskViews` jak pozostałe |
| 4 | zrobione | belka bez linii nad, komentarz zmieniony |
| 5 | zrobione | `npm run build:css` (klasa `xl:grid-cols-9` obecna w CSS), `npm test` |
| 6 | zrobione | testy + aktualizacja `fokus-fixes` |
| 7 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0; 205 testów, 205 zaliczonych |
| K2 `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko 5 plików z sekcji „Pliki do zmiany” |
| K4 liczba `http(s)://` w `Fokus.html` | 1 (main: 1) |
| K6 `confirm(`/`prompt(`/`alert(` poza dozwolonymi | 0 trafień |
| K7 `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | 0 |

## Odstępstwa od specyfikacji

Nie wykonano K8 (przejście kroków w przeglądarce) ani zrzutów K9 – brak przeglądarki w tym przebiegu. Wymagają weryfikacji (K8 automatycznie, K9 przez Maćka). Obcinanie etykiet przy `xl:grid-cols-9` nie zostało sprawdzone wizualnie.

## Blokady

Brak.

## Rekomendacja rady

Brak.
