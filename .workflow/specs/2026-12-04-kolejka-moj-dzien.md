---
id: 2026-12-04-kolejka-moj-dzien
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-04-kolejka-moj-dzien
galaz-bazowa: main
poprawki: 0
---

# Pakiet 2/7: kolejka Mój Dzień — „Czekam na” w kolejce, ASAP ponad limit, jedna nazwa „na dziś”

## Cel

Mój Dzień to jedna kolejka wszystkiego, co użytkownik ręcznie oznaczył „na dziś”, także zadań „Czekam na”
(mogą być żabą, liczą się do limitu 6 i do budżetu ALPEN, są tylko wyróżnione). Zadanie ASAP można dodać ponad limit 6.
Czynność „na dziś” ma wszędzie jedną nazwę i jedną ikonę, a terminy w kolejce mają kolor odliczania.

## Kontekst

Decyzje Maćka z 2026-12-04 (sparing po radach UX). Startuje z `main` po scaleniu pakietu 1.
Stan w `release/Fokus.html` (linie przybliżone):
- `getMyDayTasks()` (~5023) pomija `DONE` i `WAITING_FOR`. Od niej zależy limit, Kafelek 01, kolejka, suma ALPEN i PiP.
- `MY_DAY_LIMIT = 6`, `canAddToMyDay(currentCount)` (~8542). Sprawdzenia limitu: ~8554, ~9049, ~9641 oraz wpisane na sztywno
  `getMyDayTasks().length < 6` w `unblockWaitingTask` (~8918).
- Mój Dzień ma osobny kafelek „Czekam na odpowiedź” (~5246–5290, `slice(0, 4)`).
- Kolejka (~5191–5236): termin to `formatDateShort` (~5210), przyciski ↑ ↓ „↑ #1” i „×” (`toggleTaskMyDay`, tytuł „Odłóż z dzisiejszej listy”).
  Kafelek 01: termin `formatDateShort` (~5444), przycisk „Odłóż na później” (~5493).
  Lista: gwiazdka ★ (~6304). Macierz: przycisk „+ Dziś / ★ Dziś” (~5711).
  Nazwy listy: „Mój Dzień”, „Kolejka na dziś” (~5162), „Kolejka Ivy Lee” (~8555).
- `renderDeadlineBadge` jest używane na liście (~6270) i w Planie dnia (~10550).
- Test `tests/fokus-engine.test.mjs` „Zadania DONE i WAITING_FOR nie liczą się do limitu” (~126) — ta reguła się zmienia.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs`
- `CLAUDE.md` (§1.1, §5, §6, §7 — nowe reguły limitu)
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Plan dnia, okna Dupochronu, okno korekty Overtime, liczniki w zakładkach (pakiet 3).
- Usunięcie zakładki „Czekam na” i widok w liście (pakiet 4).
- Zmiana wartości limitu (zostaje 6) i progów ALPEN (zostaje 300).

## Kroki

1. **Kolejka z „Czekam na”.** `getMyDayTasks()` zwraca zadania z `inMyDay || isMyDay` o statusie `TODO`, `IN_PROGRESS` i `WAITING_FOR`
   (bez `DONE` i `DROPPED`). Suma ALPEN liczy też minuty zadań „Czekam na”.
2. **Przejście w „Czekam na” nie zdejmuje z dziś.** Okno główne i PiP zachowują `inMyDay`/`isMyDay`/`myDayOrder`. Odblokowanie zadania,
   które jest w Mój Dzień, zostawia je tam bez sprawdzania limitu (miejsce już jest policzone). Odblokowanie zadania spoza Mój Dzień
   działa jak dziś, ale przez `canAddToMyDay` zamiast `< 6`.
3. **Wyróżnienie w kolejce.** Wiersz zadania „Czekam na” ma ikonę `hourglass` z `ICON_PATHS` i podpis czcionką `font-mono`
   „Czekam na · <data przypomnienia>” (bez daty, gdy `waitingFor.followUpDate` puste); data `text-rose-500`, gdy przypomnienie minęło.
   Bez kolorowego tła i banerów; tytuł w zwykłym kolorze.
4. **Żaba i Kafelek 01.** Zadanie „Czekam na” może być #1 i może być pokazane w Kafelku 01. Wtedy w Kafelku 01, nad krokami, jest linia
   „Czekam na: <osoba> · <powód>” i przycisk „Odblokuj” (`unblockWaitingTask`) w miejscu „Czekam na kogoś…”. Stoper działa normalnie.
5. **Usuń kafelek „Czekam na odpowiedź”** z Mój Dzień. Siatka nie zostawia pustego miejsca (kafelki obok rozciągają się na zwolnione pole).
6. **ASAP ponad limit.** `canAddToMyDay(currentCount, task)` zwraca `true`, gdy `task && task.isAsap`, w przeciwnym razie `currentCount < MY_DAY_LIMIT`.
   Wszystkie miejsca dodawania do Mój Dzień (gwiazdka, macierz, formularz, PiP, odblokowanie) przekazują zadanie. Licznik `N/6` przy N > 6
   jest czerwony (`text-rose-500`). Zwykłe zadanie przy N ≥ 6 jest blokowane jak dziś.
7. **Jedna nazwa i ikona „na dziś”.** W kolejce „×” zastąp ikoną gwiazdki (wypełniona) z tytułem „Zdejmij z dziś”; w Kafelku 01
   „Odłóż na później” → „Zdejmij z dziś”; w macierzy „+ Dziś / ★ Dziś” → ten sam przełącznik gwiazdki co na liście.
   Nazwy „Kolejka na dziś” i „Kolejka Ivy Lee” w UI i komunikatach → „Mój Dzień”.
8. **Kolor terminu.** W kolejce i Kafelku 01 termin przez `renderDeadlineBadge` zamiast `formatDateShort`. Wiersz kolejki zostaje
   jednolinijkowy: skraca się tytuł (`truncate`), a termin ma `shrink-0`.
9. **CLAUDE.md:** §1.1 — limit liczy zadania aktywne i „Czekam na” oznaczone na dziś; zadanie ASAP można dodać ponad 6; §5/§6/§7 —
   zaktualizuj opisy limitu i liczbę testów.
10. Testy, wpis w changelogu.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `grep -c "getMyDayTasks().length < 6" release/Fokus.html` | `0` | automat |
| K5 | `grep -c "Czekam na odpowiedź" release/Fokus.html` | `0` | automat |
| K6 | `grep -cE "Kolejka na dziś\|Kolejka Ivy Lee\|Odłóż na później" release/Fokus.html` | `0` | automat |
| K7 | `node --test --test-name-pattern="ASAP ponad limit\|Czekam na w Mój Dzień" tests/*.test.mjs` | `pass` ≥ 3, `fail 0` | automat |
| K8 | Orkiestrator w podglądzie (kopia bazy demo): 6 zadań w Mój Dzień → dodanie zwykłego zablokowane, dodanie ASAP działa (7/6 czerwone); przejście zadania z Mój Dzień w „Czekam na” → zostaje w kolejce z ikoną i datą; odblokowanie → zostaje w Mój Dzień | wszystkie przejścia zgodne | kroki |
| K9 | Zrzuty Mój Dzień (jasny i ciemny): kolejka z zadaniem „Czekam na”, Kafelek 01 z zadaniem „Czekam na”, siatka bez kafelka „Czekam na odpowiedź” | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** zmień test „DONE i WAITING_FOR nie liczą się” → `WAITING_FOR` w Mój Dzień liczy się, `DONE`/`DROPPED` nie;
  `canAddToMyDay(6, {isAsap:true})` = true, `canAddToMyDay(6, {isAsap:false})` = false, `canAddToMyDay(7, {isAsap:true})` = true;
  suma ALPEN z zadaniem „Czekam na” w Mój Dzień.

## Ryzyka i pytania otwarte

- `getMyDayTasks` ma wielu użytkowników (PiP, Kafelek 01, `selectNextMyDayTaskAfterPiPAction`): przejrzeć każde wywołanie, czy zadanie
  „Czekam na” jest tam akceptowalne (np. automatyczny wybór następnego zadania po ukończeniu może je wybrać — to dozwolone).
- Wygląd siatki po usunięciu kafelka ocenia Maciek po zrzucie.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-04
