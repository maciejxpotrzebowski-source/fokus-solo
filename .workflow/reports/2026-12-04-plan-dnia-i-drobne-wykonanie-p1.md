---
spec: .workflow/specs/2026-12-04-plan-dnia-i-drobne.md
galaz: zadanie/2026-12-04-plan-dnia-i-drobne
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Pakiet 3/7 – Plan dnia z minutami i przypomnieniami, mniej okien Dupochronu, czyste zakładki, okno Overtime

## Podsumowanie

Zrobione wszystkie kroki 1–8. Jedno odchylenie: kryterium K6 (grep = 0) nie może przejść bez zmiany innych elementów UI; szczegóły niżej.

## Commity

| Hash | Opis |
| --- | --- |
| `c780fea` | refactor: wspolna formula budzetu dnia, zakladki bez licznikow, okno Dupochronu tylko dla terminu i wlaczenia ASAP, czyste okno korekty Overtime |
| `99b66c1` | feat: Plan dnia z przypomnieniami na gorze i budzetem minut na zywo (+ testy, CLAUDE.md, changelog) |

## Zmienione pliki

- `release/Fokus.html` – `computeDayBudget` (kafelek 02 i Plan dnia), `needsDupochronPrompt`, zapis formularza i `toggleTaskAsap` bez okna dla pilności/ważności/wyłączenia ASAP, usunięte `navBadge-*` (HTML i kod), Plan dnia (przypomnienia na górze z polem „na dziś” i żabą, licznik na żywo), okno korekty Overtime bez `Plan (Xm)` i bez bursztynowej ramki; przebudowane style Tailwind.
- `tests/load-fokus.mjs` – dodane `computeDayBudget`, `needsDupochronPrompt`.
- `tests/fokus-plan-dnia.test.mjs` – nowy: 11 testów (progi budżetu, kiedy okno Dupochronu, brak navBadge / Plan (Xm) / amber w komunikacie Overtime).
- `CLAUDE.md` – §1.3, §1.5, §6, §7, liczba testów w §5 (158).
- `release/INSTRUKCJA_WDROZENIA.md` – sekcja 0d.

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | `computeDayBudget(tasks, dailyCap)` |
| 2 | zrobione | licznik: „Mój Dzień: N/6 · Zadania X + spotkania Z = W / 5 h”, font-mono, kolor wg level; N/6 czerwone przy > 6; „Pomiń” bez zmian. Użyłem `formatMinutes` (np. „1h 30m”). Licznik przeniesiony z nagłówka do osobnego wiersza pod nim (dłuższy tekst) |
| 3 | zrobione | sekcja na górze, checkbox `dp-plan-check` (domyślnie odznaczony), osoba, tytuł, data (czerwona gdy zaległa), radio „Żaba”; `applyDayPlan` nie wymagał zmian. Zadania „Czekam na”, które już są w Mój Dzień, nie powtarzają się w tej sekcji (są w „zostają na dziś”) |
| 4 | zrobione | okno tylko dla `dueDate` i włączenia ASAP; formularz z terminem + pilnością otwiera jedno okno ze wszystkimi zmianami. PiP używa tego samego `toggleTaskAsap`, osobnej ścieżki zmiany atrybutów w PiP nie ma |
| 5 | zrobione | bez zamienników |
| 6 | zrobione | usunięty `Plan (Xm)`, notice `text-xs text-zinc-500` (statyczny HTML i JS) |
| 7 | zrobione | |
| 8 | zrobione | testy trwałe + changelog |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, tests 158, pass 158, fail 0 |
| `npm run build:css` | OK (45.2 KB) |
| `node --check` na skrypcie z Fokus.html | OK |
| K2 `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z listy |
| K3 grep `https?://` w diffie | brak |
| K4 `grep -c navBadge` | 0 |
| K5 `grep -c "label: \`Plan ("` | 0 |
| K6 `grep -c "bg-amber-500/10 border border-amber-500/20"` | 5 (patrz odstępstwa) |
| `release/fokus-db-demo.json` | niezmieniony, nie trzeba przywracać |

K7: testy `computeDayBudget` to 3 testy (opisy zawierają frazę), wszystkie pass. K8 i K9 (podgląd w przeglądarce, zrzuty) nie były przeze mnie wykonywane; zostają dla orkiestratora.

## Odstępstwa od specyfikacji

- **K6 nie daje 0.** Pozostałe 5 trafień to inne elementy, nie okno Overtime: panel „Czekam na” w formularzu zadania (`tmWaitingDetails`), jego odpowiednik w PiP (`pipNtWaitingDetails`), dwa banery informacyjne (PiP ~3558, widok ~5405) i jeden panel w okolicy linii ~10937. Spec dotyczył bursztynowego baneru w oknie Overtime i ten jest usunięty (oba miejsca: statyczny HTML i JS). Zmiana pozostałych zmieniłaby wygląd poza zakresem, więc ich nie ruszałem. Wymaga decyzji: albo poprawić kryterium (grep tylko w oknie Overtime), albo osobne zadanie na pozostałe ramki.
- Sygnatura `needsDupochronPrompt(t, changes)` (nie samo `changes`), bo musi porównać z aktualnym zadaniem.
- Specyfikacja mówi o teście na `index.html`; test sprawdza `release/Fokus.html` (taki plik istnieje).

## Blokady

Brak.

## Rekomendacja rady

Brak. Zmiana dotyka Dupochronu (mniej powodów przy pilności i ważności), ale to zaakceptowane ryzyko ze specyfikacji; wpisy w `auditLog` zostają.
