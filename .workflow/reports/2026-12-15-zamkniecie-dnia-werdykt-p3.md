---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-15-zamkniecie-dnia.md
galaz: zadanie/2026-12-15-zamkniecie-dnia
proba: 3
werdykt: zaliczone
---

# Werdykt weryfikatora: Zamknięcie dnia wieczorem i kompaktowy Plan dnia ze wszystkimi propozycjami

## Werdykt

Zaliczone. Wszystkie kryteria automatyczne K1–K8 przechodzą i problem z próby 2 jest usunięty. Commit 08944ed usuwa pseudoelementy `.dp-sticky-top::before` i `.dp-sticky-bottom::after`; kontenery `#dayPlanBody` i `#dayCloseBody` mają zerowy padding pionowy (`dp-scroll`), nagłówek `pt-7`, stopka `pb-8`. Przy liście nieprzewiniętej nagłówek (także napis z kroku 8) nie jest przykryty, a przy przewijaniu wiersze nie prześwitują pod licznikiem ani pod stopką.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod wyjścia 0, 244/244. Skrót `release/fokus-db-demo.json` przed i po ten sam (`63382f9…`). |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-zamkniecie-dnia.test.mjs`, `tests/load-fokus.mjs` — dokładnie lista z „Pliki do zmiany”. |
| K3 | zaliczone | Dodane linie bez kluczy, tokenów, haseł, adresów e-mail i prywatnych IP; brak usuniętych asercji ani `skip`/`todo`/`only`; `load-fokus.mjs` tylko dopisuje 7 funkcji do `FUNCTIONS`. |
| K4 | zaliczone | 1 na gałęzi i 1 na `main`. |
| K5 | zaliczone | 25/25. |
| K6 | zaliczone | 0 na gałęzi i 0 na `main`. |
| K7 | zaliczone | kod wyjścia 0. |
| K8 | zaliczone | Kopia poza repo (`scratchpad/v3/site`), baza demo + 35 zadań, dziś 2026-12-16. (a) 37 = 37 wierszy `add`; grupy „ASAP · 5”, „Pilne i ważne · 6”, „Z terminem · 8”, „Pozostałe · 18”; „Do rozważenia (37)”; wiersz 25,5 px; brak „Pokaż wszystkie” i wyszukiwania; żaba tylko przy zaznaczonych; po przewinięciu licznik i „Zaczynam dzień” widoczne. (b) „Wieczorem” 07:00 → przycisk „Zamknij dzień i ustal priorytety na jutro”; „Rano” → brak, pole wyłączone; 25:00 → komunikat, pole wraca. (c) Mój Dzień = dokładnie wybrane, żaba #1, `lastDayCloseDate` = 2026-12-16, przycisk znika. (d) 7 zaznaczonych → przycisk wyłączony, licznik czerwony; Esc zamyka. Nagłówek przy `scrollTop = 0` (BOTH z napisem z kroku 8, MORNING, Zamknięcie dnia; oba motywy): 0 przykrytych punktów; przewinięcie 25–100%: 0 przecieków. |
| K9 | ręczne | Zrzuty do oceny Maćka (jasny i ciemny, motyw przełączany przyciskiem aplikacji): kafelek 02 z przyciskiem, Plan dnia z jednym zaznaczonym, Plan dnia BOTH po zamknięciu, Zamknięcie dnia góra i dół, Ustawienia „Planowanie dnia”. |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 08944ed9ae59c4d5c4ec3b28cece43ff7b22667c / 08944ed9ae59c4d5c4ec3b28cece43ff7b22667c
- `git status --porcelain --untracked-files=no` przed / po: ` M .workflow/specs/2026-12-15-zamkniecie-dnia.md` (licznik poprawek, zmiana orkiestratora) / to samo
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- Odmiana w komunikacie: „Plan na jutro: 4 zadań w Mój Dzień” (powinno być „4 zadania”); ta sama formuła jest w `applyDayPlan` na `main`. Drobna poprawka do zgłoszenia (`pluralPl` istnieje).
- `#settingsDayCloseTime` ma `type="text"` zamiast `type="time"` (krok 5), bo test `tests/fokus-fixes.test.mjs` zakazuje `type="time"`; walidacja GG:MM działa. Do decyzji Maćka.
- Stopka ma `pb-8` (32 px), więc przy krótkiej liście dolny margines okna jest o 4 px większy niż 28 px.
- Weryfikator pracował na kopii w scratchpadzie i zatrzymał swoje procesy (port 8813, Chrome 9347).
