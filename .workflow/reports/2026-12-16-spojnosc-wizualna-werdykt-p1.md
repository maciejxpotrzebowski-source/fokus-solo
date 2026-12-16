---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-16-spojnosc-wizualna.md
galaz: zadanie/2026-12-16-spojnosc-wizualna
proba: 1
werdykt: do poprawy
---

# Werdykt weryfikatora: Spójność wizualna (kropki, kolory, szerokość listy, terminy i teksty)

## Werdykt

Zaliczone pod warunkiem potwierdzenia K8 w przeglądarce przez orkiestratora. K1–K7 zaliczone, zakres plików zgodny, brak sekretów, kroki 2–15 zrealizowane w kodzie. K8 wymaga przeglądarki, której weryfikator nie ma; jeśli K8 nie przejdzie (szczególnie (a) — szerokość listy przy 1280 px), werdykt zmienia się na „do poprawy”.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod wyjścia 0, `tests 296, pass 296, fail 0, skipped 0, todo 0` |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-spojnosc-wizualna.test.mjs` — wszystkie w „Plikach do zmiany”. Commity z `fix/drobiazgi-po-stoperze` dotykają tylko `release/Fokus.html`. |
| K3 | zaliczone | Ręczny przegląd diffu + przeszukanie dodanych linii (bez skompilowanego CSS): brak kluczy, haseł, tokenów, e-maili, `http(s)://`, prywatnych IP, ścieżek `/Users/`. Jedyne trafienia to tekst kryteriów K3/K4 w specyfikacji. |
| K4 | zaliczone | `grep -c` na gałęzi = 1, na `main` = 1 |
| K5 | zaliczone | `node --test tests/fokus-spojnosc-wizualna.test.mjs`: kod 0, `tests 33, pass 33, fail 0` |
| K6 | zaliczone | wynik `0` |
| K7 | zaliczone | `git diff --quiet main...HEAD -- release/fokus-db-demo.json`: kod 0 |
| K8 | do sprawdzenia przez orkiestratora | brak narzędzia przeglądarki; dowody statyczne poniżej |
| K9 | ręczne | zrzuty dla Maćka |

**K8 — dowód statyczny (nie zastępuje przeglądarki):**
- (b) „Pilność”: samo `Pilne` / `Niepilne` bez kropki, ASAP → `Pilne` (ok. 7236).
- (c) „Kategoria”: tekst z `max-w-[10rem] truncate` i `title`, bez kropki; filtr „Kategoria” bez `color`.
- (d) `renderMatrixQuadrantCard(title, subtitle, items, quadrant)` — bez kropki i bez `border ${accentBorder}`.
- (e) pigułka bez wyboru: `<span class="whitespace-nowrap">${label}</span>`.
- (g) `renderDeadlineBadge(..., { short: true })` → `shortLabel`, `title` = `Termin: <RRRR-MM-DD> · <label>`; krótka wersja w liście, kafelku 02, macierzy i `renderPlanRow`; pełna w kafelku 01.
- (h) brak „Grzegorz (Dyrektor)”, jest „Stoper i Overtime”, krok 5: `escapeHtml(db.dayCloseTime || '15:30')`.

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 6df9961065dab87467192c2641dba3528e55a736 / 6df9961065dab87467192c2641dba3528e55a736
- `git status --porcelain --untracked-files=no` przed / po: (puste) / (puste)
- Zgodne: tak

## Problemy do poprawy

Brak przy obecnym stanie. Jeśli K8(a) lub K8(f) nie przejdzie w przeglądarce — kolejne środki z kroku 6.

## Uwagi poza kryteriami

1. „Niepilne” w kolumnie „Pilność” straciło `font-medium` (na `main` oba słowa miały `font-medium`; spec: „Niepilne jak dziś”) — drobna różnica do oceny na zrzutach.
2. Odstępstwa wykonawcy (uzasadnione): kropki w aktywnym tygodniu mini-kalendarza `bg-white/80 dark:bg-[#1D1D1F]/80`; legenda w kolejności „Wolne, Dużo spotkań, Spotkania / terminy”.
3. Do decyzji Maćka: czerwona kropka i napis „ASAP” w rankingu zadań w Raportach (ok. 7859/7861) — poza listą miejsc ze spec. Kropki w opcjach filtra „Pilność” to kropki pilności, zgodne z zasadą.
4. Zmiany spoza tabeli kroku 4, zgodne z rolami: plakietka „W skupieniu” (ok. 3777) `text-[#1D1D1F] dark:text-white`; „Zmniejszaj budżet” `accent-zinc-900`; PiP przez `isDark`.
5. Komentarze HTML „1. Co jest…”, „5. Kroki milowe” zmienione (test zabrania fraz w całym pliku); komentarz z „Deadline” (l. 310) zostaje — zgodnie ze spec.
6. Brak osłabionych testów; `getDeadlineInfo` wczytywane z `release/Fokus.html`.
7. Nowe klasy Tailwind obecne w bloku `FOKUS-TAILWIND`.
8. `renderDeadlineBadge` bez `opts.short` ma teraz pełny opis w `title` (wcześniej sama data) — nieszkodliwe.

## Przejście K8 w przeglądarce (orkiestrator)

Podgląd `fokus-static`, baza demo + 7 zadań z K8 (createTask; ASAP jutro, pilne +2, pilne nieważne +3, niepilne ważne +9, bez terminu, „Czekam na” z przypomnieniem wczoraj, cykliczne co tydzień), `db.dayCloseTime = '16:00'`, dziś 2026-12-16.

| Punkt | Wynik | Dowód |
| --- | --- | --- |
| (a) 1280×800 | **niezaliczone** | `table.scrollWidth` 1250 > `parentElement.clientWidth` 1195 (o 55 px). Kolumny: Zadanie 320, Dla kogo 99, Kategoria 184, Pilność 78, Ważność 87, Termin 170, Czas 58, Status 141, Akcje 113. Status ma 141 px we wszystkich wierszach — najszersza pigułka to „Czekam na · 15 gru”. |
| (a) 1366×768 | zaliczone (na styk) | 1281 ≤ 1281 |
| (b) | zaliczone | 0 elementów `.rounded-full` w kolumnie „Pilność”; wartości tylko „Pilne” / „Niepilne”; zadanie ASAP → „Pilne” |
| (c) | zaliczone | 0 kropek w „Kategoria”; `<span class="block max-w-[10rem] truncate …" title="…">#…</span>` |
| (d) | zaliczone | brak klas `border-rose/blue/amber/zinc-500/20`, nagłówki ćwiartek bez kropki, brak napisu „ASAP” na kartach |
| (e) | zaliczone | pigułki: „Termin ▾”, „Pilność ▾”, „Ważność ▾”, „Dla kogo ▾”, „Kategoria ▾”, „Cel ▾”, „Cykliczność ▾” (Status: „3 wybrane” — widok „Aktywne”) |
| (f) | zaliczone | „Budżet dnia (ALPEN 5h)”, „4h 17m / 5h”, „zadania 4h 17m · spotkania 0m · bufor 43m” — każdy 1 prostokąt, bez przepełnienia |
| (g) | zaliczone | „10 lis · −24 dni rob.”, `title` = „Termin: 2026-11-10 · 10 lis · po terminie 24 dni rob.” |
| (h) | zaliczone | brak „Grzegorz (Dyrektor)”, jest „Stoper i Overtime”, krok 5 pokazuje 16:00; aliasy z `db.people` („wpisz: tk lub tomasz → Tomek” itd.) |
| (i) | zaliczone | brak błędów w konsoli |

**Wniosek orkiestratora:** K8(a) przy 1280×800 nie przechodzi, więc zgodnie z warunkiem weryfikatora werdykt próby 1 to **do poprawy**. Do poprawy: zwęzić tabelę o co najmniej 55 px przy 1280 px (kolejne środki z kroku 6 — np. węższa „Kategoria”, krótsza pigułka „Czekam na” w kolumnie Status, węższa „Zadanie” poniżej `2xl`, mniejsze poziome odstępy komórek), bez usuwania kolumn.
