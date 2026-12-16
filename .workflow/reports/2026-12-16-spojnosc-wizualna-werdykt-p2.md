---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-16-spojnosc-wizualna.md
galaz: zadanie/2026-12-16-spojnosc-wizualna
proba: 2
werdykt: zaliczone
---

# Werdykt weryfikatora: Spójność wizualna (kropki, kolory, szerokość listy, terminy i teksty)

## Werdykt

Zaliczone. Weryfikator: K1–K7 zaliczone, zakres plików zgodny, brak sekretów; warunek — K8 w przeglądarce. Orkiestrator potwierdził K8 (sekcja niżej): tabela mieści się przy 1280×800 i 1366×768.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, `tests 296, pass 296, fail 0, skipped 0, todo 0`; baza demo bez zmian |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-spojnosc-wizualna.test.mjs` — wszystkie w „Plikach do zmiany”; commit próby 2 zmienia tylko `release/Fokus.html` |
| K3 | zaliczone | diff `b61985c`: same klasy CSS (`px-2`, `max-w-[16rem]`, `max-w-[8rem]`) i przebudowany blok Tailwind; reszta bez zmian od próby 1 (czysto) |
| K4 | zaliczone | `grep -c` = 1 na gałęzi i na `main` |
| K5 | zaliczone | `node --test tests/fokus-spojnosc-wizualna.test.mjs`: kod 0, `tests 33, pass 33, fail 0` |
| K6 | zaliczone | `0` |
| K7 | zaliczone | `git diff --quiet main...HEAD -- release/fokus-db-demo.json`: kod 0 |
| K8 | zaliczone (orkiestrator) | patrz „Przejście K8 w przeglądarce” |
| K9 | ręczne | zrzuty dla Maćka |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: b61985cf90a945dd910a3c5be9201ffc75021ee7 / b61985cf90a945dd910a3c5be9201ffc75021ee7
- `git status --porcelain --untracked-files=no` przed / po: ` M .workflow/specs/2026-12-16-spojnosc-wizualna.md` / ` M .workflow/specs/2026-12-16-spojnosc-wizualna.md` (licznik `poprawki` ustawiony przez orkiestratora przed próbą 2)
- Zgodne: tak

## Przejście K8 w przeglądarce (orkiestrator)

Podgląd `fokus-static`, baza demo + 7 zadań z K8 (createTask), `db.dayCloseTime = '16:00'`, dziś 2026-12-16.

| Punkt | Wynik | Dowód |
| --- | --- | --- |
| (a) 1280×800 | zaliczone | `scrollWidth` 1195 ≤ `clientWidth` 1195; naturalna szerokość tabeli (`width:auto`) 1133 px → zapas 62 px (tryb kompaktowy 1109 px). Kolumny: Zadanie 270, Dla kogo 98, Kategoria 152, Pilność 89, Ważność 98, Termin 171, Czas 67, Status 141, Akcje 111 |
| (a) 1366×768 | zaliczone | 1281 ≤ 1281, naturalna 1133 px → zapas 148 px |
| (b)–(i) | zaliczone | sprawdzone w próbie 1; próba 2 zmieniła tylko odstępy i szerokości komórek listy. Na zrzutach: „Pilne”/„Niepilne” bez kropek, kategorie bez kropek, ćwiartki bez akcentów, filtry „Termin ▾”, budżet w 2 liniach, „10 lis · −24 dni rob.”, konsola bez błędów |

## Uwagi poza kryteriami

1. Szerokości inne niż w kroku 6 (`max-w-[16rem]`, `max-w-[8rem]`, `px-2`) — wykonanie zaleceń z werdyktu próby 1; spec stawia wynik ponad wartości. Do oceny na zrzutach (krótsze tytuły i kategorie).
2. Wciąż aktualne z próby 1: „Niepilne” bez `font-medium`; czerwona kropka i „ASAP” w rankingu zadań w Raportach (do decyzji Maćka); kropki w aktywnym tygodniu mini-kalendarza `bg-white/80`; kolejność legendy; pełny opis w `title` terminu.
3. Zauważone przez orkiestratora na zrzutach: w formularzach (główny, korekta, PiP) opcja „○ Niepilne” nadal ma znak „○” — spec usuwał tylko „●” z „Pilne”, więc zgodne ze spec, ale niespójne; do decyzji Maćka. Pigułka filtra z wyborem („Status: 3 wy…”) w macierzy przy 1280 px nadal się ucina (spec zdejmował `truncate` tylko w stanie bez wyboru).
