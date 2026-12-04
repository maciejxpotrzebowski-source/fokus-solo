---
id: 2026-12-04-czekam-na-w-liscie
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-04-czekam-na-w-liscie
galaz-bazowa: main
poprawki: 0
---

# Pakiet 4/7: zakładka „Czekam na” zastąpiona widokiem w „Wszystkich zadaniach”

## Cel

Nawigacja ma 5 zakładek. Sprawy „Czekam na” przegląda się w „Wszystkich zadaniach” we wbudowanym widoku „Czekam na”.
Status w wierszu pokazuje datę przypomnienia, a szczegóły (od kogo, na co) pojawiają się w dymku po najechaniu.

## Kontekst

Decyzja Maćka z 2026-12-04. Startuje z `main` po scaleniu pakietów 2 i 3 (zadania „Czekam na” są w kolejce Mój Dzień,
przypomnienia są na górze Planu dnia, zakładki nie mają liczników). Stan w `release/Fokus.html` (linie przybliżone):
- Zakładka `navBtn-WAITING` (~149) i widok `renderWaitingBento` (~6330); skrót `5` → `switchView('WAITING')` (~11070), skróty 6–8 → Raporty, Słowniki, Instrukcja.
- Inne wywołania `switchView('WAITING')` (np. ~5249 — kafelek usunięty w pakiecie 2; sprawdź pozostałe).
- Widoki listy: `BUILTIN_TASK_VIEWS` (~5755) ma tylko „Aktywne” (`builtin_active`); `getAllTaskViews` (~5760) łączy je z `db.savedTaskViews`.
- Status w wierszu listy to pigułka (~6279–6293): „Czekam na” w kolorze bursztynowym.
- Menu ••• dla zadania czekającego ma „Wróć do pracy” (`REOPEN` → `unblockWaitingTask`).
- Testy: `tests/fokus-engine.test.mjs` (~304) wymaga 6 zakładek i `navBtn-WAITING`; `tests/fokus-fixes.test.mjs` (~551) sprawdza `BUILTIN_TASK_VIEWS[0]`.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs`
- `CLAUDE.md` (§2.1, §5 pkt 8, §6, §7)
- `README.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Zmiana danych `waitingFor` (bez migracji; licznik „od ilu dni czekam” znika z interfejsu razem z zakładką — decyzja Maćka).
- Kropki przy niepustych widokach (Maciek odrzucił).

## Kroki

1. **Usuń zakładkę** `navBtn-WAITING`, widok `WAITING` (`renderWaitingBento` i jego wejście w `switchView`/`renderApp`) oraz martwy kod tylko dla niego.
   Funkcje używane gdzie indziej (`getFollowUpInfo`, `getDueFollowUps`, `unblockWaitingTask`) zostają.
2. **Skróty:** 1 Mój Dzień, 2 Eisenhower, 3 Wszystkie zadania, 4 Kalendarz, 5 Raporty, 6 Słowniki, 7 Instrukcja; zaktualizuj `title` przycisków,
   komentarz skrótów i Instrukcję.
3. **Widok wbudowany „Czekam na”:** dodaj do `BUILTIN_TASK_VIEWS` `{ id: 'builtin_waiting', name: 'Czekam na', filters: status `['WAITING_FOR']`, sortBy: 'followUpDate' asc }`
   (zadania bez daty przypomnienia na końcu; dodaj sortowanie po dacie przypomnienia, jeśli go nie ma). „Aktywne” zostaje pierwszy.
   Każde wcześniejsze `switchView('WAITING')` otwiera „Wszystkie zadania” z widokiem `builtin_waiting`.
4. **Pigułka statusu:** dla `WAITING_FOR` tekst „Czekam na · <data przypomnienia>” (data `font-mono`, `text-rose-500`, gdy zaległa; bez daty, gdy pusta).
   Kolor samej pigułki bez zmian.
5. **Dymek:** po najechaniu na pigułkę „Czekam na” (opóźnienie ok. 300 ms) własny dymek w stylu aplikacji (nie atrybut `title`):
   „Od kogo: <osoba>” i „Na co: <powód>” (pomija puste). Działa w trybie jasnym i ciemnym, nie wychodzi poza ekran.
6. **Menu •••:** dla zadania czekającego pozycja „Odblokuj” (zamiast „Wróć do pracy”) — `unblockWaitingTask`.
7. **Dokumentacja:** CLAUDE.md §2.1 (5 zakładek), §5 pkt 8, §6, §7 („Czekam na” jako widok listy, przypomnienia w Planie dnia); README.
8. Testy, wpis w changelogu.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `grep -cE "navBtn-WAITING\|switchView\('WAITING'\)\|renderWaitingBento" release/Fokus.html` | `0` | automat |
| K5 | `grep -c "builtin_waiting" release/Fokus.html` | ≥ `1` | automat |
| K6 | `grep -o 'id="navBtn-[A-Z_]*"' release/Fokus.html \| sort -u \| wc -l` | `8` (dziś 9; ubywa tylko `navBtn-WAITING`) | automat |
| K7 | `node --test --test-name-pattern="zakład\|builtin_waiting\|Czekam na" tests/*.test.mjs` | `pass` ≥ 2, `fail 0` | automat |
| K8 | Orkiestrator w podglądzie (kopia bazy demo): skróty 1–7 otwierają właściwe widoki; widok „Czekam na” pokazuje tylko zadania czekające, posortowane po przypomnieniu; dymek pokazuje osobę i powód; „Odblokuj” działa | wszystkie przejścia zgodne | kroki |
| K9 | Zrzuty: pasek 5 zakładek, lista w widoku „Czekam na” z pigułkami z datą i otwartym dymkiem (jasny i ciemny) | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** test integralności zakładek (5 w pigułce, brak `navBtn-WAITING`, Słowniki i Instrukcja w menu ⚙️);
  `BUILTIN_TASK_VIEWS` zawiera `builtin_waiting` ze statusem `WAITING_FOR`; sortowanie po dacie przypomnienia (puste na końcu).

## Ryzyka i pytania otwarte

- `db.defaultTaskViewId` może wskazywać nieistniejący widok — zostaw obecny fallback do „Aktywne”.
- Zmiana numeracji skrótów 5–8 wymaga przyzwyczajenia (Raporty z 6 na 5) — decyzja zgodna z usunięciem zakładki.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-04
