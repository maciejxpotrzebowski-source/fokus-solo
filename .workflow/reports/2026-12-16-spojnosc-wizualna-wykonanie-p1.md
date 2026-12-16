---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-16-spojnosc-wizualna.md
galaz: zadanie/2026-12-16-spojnosc-wizualna
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Spójność wizualna

## Podsumowanie

Zrealizowano kroki 2–15: pilność słowem bez kropki (ASAP tylko na przełączniku), kropki tylko dla pilności, usunięcie niebieskiego i fioletowego, `shortLabel` terminu, węższa lista, filtry bez „Wszystkie”, nowy układ budżetu dnia, aktualna Instrukcja, nagłówki zdaniowo, formularze bez numerów, Overtime bez „+”, testy i dokumentacja. K8 (przejście w przeglądarce) i K9 nie były sprawdzane, bo nie miałem narzędzia przeglądarki.

## Commity

| Hash | Opis |
| --- | --- |
| `5a6f627` | feat: spojnosc wizualna (cały `release/Fokus.html`, w tym przebudowa stylów) |
| `6df9961` | test: spojnosc wizualna; docs: zasady CLAUDE.md i changelog |

## Zmienione pliki

- `release/Fokus.html` – kroki 2–12 i przebudowany blok Tailwind.
- `tests/fokus-spojnosc-wizualna.test.mjs` – nowy, 33 testy (shortLabel, brak blue-/purple-, usunięte teksty, macierz bez parametrów akcentu).
- `CLAUDE.md` – §2.3, §2.4, §5 (296 testów), §7 (shortLabel, filtry).
- `release/INSTRUKCJA_WDROZENIA.md` – sekcja `0n`.
- `tests/load-fokus.mjs` bez zmian (test czyta źródło funkcji z HTML i używa już wczytywanego `getDeadlineInfo`).

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione (orkiestrator) | |
| 2 | zrobione | lista, kafelek 01, macierz (napis ASAP usunięty), formularze, KPI |
| 3 | zrobione | kategoria na liście i w filtrze, wiersz kategorii w Raportach, nagłówki ćwiartek, mini-kalendarz |
| 4 | zrobione | K6 = 0; dodatkowo „W skupieniu” (ok. 3773) i kółka Instrukcji |
| 5 | zrobione | `shortLabel`, `renderDeadlineBadge(..., { short })`; krótki w liście, kafelku 02, macierzy, Planie dnia i Zamknięciu |
| 6 | zrobione (bez pomiaru) | krótki termin, `2xl:max-w-md`, `max-w-[10rem] truncate` w Kategorii, nagłówek „Termin”; szerokości nie zmierzyłem |
| 7 | zrobione | |
| 8 | zrobione (bez pomiaru) | `whitespace-nowrap` w obu wierszach; łamania nie sprawdzałem |
| 9 | zrobione | aliasy z `db.people` (do 4 aktywnych, `escapeHtml`) |
| 10 | zrobione | |
| 11 | zrobione | zmieniłem też komentarze HTML z „1. Co jest do zrobienia” i „5. Kroki milowe”, bo test zabrania tych fraz |
| 12 | zrobione | `reasonComment` bez zmian |
| 13 | zrobione | `npm run build:css` |
| 14 | zrobione | |
| 15 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, 296 z 296 zaliczone (K1) |
| `node --test tests/fokus-spojnosc-wizualna.test.mjs` | 0, 33 z 33 (K5) |
| `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko 4 pliki z sekcji „Pliki do zmiany” (K2) |
| K4 (`grep -c http`) | 1 = 1 na `main` |
| K6 (awk + grep) | 0 |
| K7 | 0 (baza demo bez zmian) |
| K3 | diff nie zawiera kluczy ani haseł (przejrzane w trakcie pracy, nie osobnym skanem) |

## Odstępstwa od specyfikacji

- Kropki dni w aktywnym tygodniu mini-kalendarza są jasne na ciemnym tle (`bg-white/80 dark:bg-[#1D1D1F]/80`), bo ciemna kropka z kroku 3 byłaby niewidoczna na zaznaczonym dniu.
- Legenda mini-kalendarza ma kolejność Wolne, Dużo spotkań, Spotkania / terminy (spec podaje inną).
- Nie ruszałem, bo spec tego nie wymienia: czerwonej kropki i napisu „ASAP” w rankingu zadań w Raportach (ok. 7855/7857) oraz kropek (`dot`) w opcjach filtra „Pilność”. Wymaga decyzji Maćka, jeśli ma to zniknąć.
- Pozostałe miejsca z `blue-*` poza specyfikacją (plakietka „W skupieniu” ok. 3773, ramka pola ok. 854) potraktowałem według odpowiednich ról z tabeli.

## Blokady

Brak. Do wykonania przez orkiestratora: K8 (a–i), w tym pomiar `scrollWidth` listy przy 1280 i 1366 px, jednoliniowość budżetu w kafelku 02, brak błędów w konsoli, oraz zrzuty K9. Ryzyko: lista może nadal być za szeroka przy 1280 px. Jeśli tak, kolejne środki to dalsze zwężenie kolumn.

## Rekomendacja rady

Brak. Zmiana §2.4 w CLAUDE.md wynika wprost z decyzji Maćka.
