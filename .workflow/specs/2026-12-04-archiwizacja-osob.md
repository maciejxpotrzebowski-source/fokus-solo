---
id: 2026-12-04-archiwizacja-osob
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-04-archiwizacja-osob
galaz-bazowa: main
poprawki: 0
---

# Pakiet 5/7: archiwizacja osób w słowniku

## Cel

Osobę, która nie ma aktywnych zadań (np. byłego pracownika), można zarchiwizować: znika z wyszukiwarek i listy słownika,
ale stare zadania, historia i raporty dalej pokazują jej nazwisko. Archiwizację da się cofnąć. Przy dodawaniu osoby
o tej samej nazwie aplikacja pyta, czy to ta sama osoba.

## Kontekst

Decyzja Maćka z 2026-12-04. Startuje z `main` po scaleniu pakietu 4. Stan w `release/Fokus.html` (linie przybliżone):
- `deletePerson` (~9880) blokuje usunięcie, gdy jakiekolwiek zadanie (także ukończone/porzucone) wskazuje osobę
  (`requesterPersonId`, `personId`, `waitingFor.personId`, `waitingForPersonId`). Nie sprawdza `auditLog[].initiatedByPersonId`
  ani sesji w `db.timeLogs` — po usunięciu historia straciłaby nazwiska. Wymaga co najmniej jednej osoby w słowniku.
- `getPerson(personId)` (~2246) rozwiązuje nazwisko; `findPeopleMatches(query)` (~8341) szuka po `canonicalName`, `roleOrDept`, `aliases[]`
  (formularz główny i PiP). Dodawanie: `addPersonFromDictionary` (~9831) i szybkie dodanie z formularza/PiP.
- Słowniki: `renderDictionariesBento` (~7079).
- §3.1 CLAUDE.md: w danych tylko `personId`; nowe pole musi być opcjonalne (§3.2).

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs`
- `CLAUDE.md` (§3.1, §7 — słownik osób)
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Scalanie dwóch rekordów osób.
- Archiwizacja kategorii.

## Kroki

1. **Pole:** opcjonalne `person.archivedAt` (ISO lub brak). Bez migracji; brak pola = osoba aktywna.
2. **Odniesienia:** czysta funkcja `getPersonReferences(db, personId)` → `{ activeTasks, allTasks, auditEntries, sessions }`.
   Aktywne = zadania `TODO`/`IN_PROGRESS`/`WAITING_FOR`, w których osoba jest w `requesterPersonId`, `personId`,
   `waitingFor.personId` lub `waitingForPersonId`. `auditEntries` = wpisy z `initiatedByPersonId`; `sessions` = sesje w `db.timeLogs`
   wskazujące osobę (jeśli sesje mają takie pole).
3. **Archiwizuj:** w Słownikach przy osobie przycisk „Archiwizuj”. Blokada z komunikatem „Ma N aktywnych zadań — najpierw je zamknij
   lub przypisz komuś innemu”, gdy `activeTasks > 0`. W przeciwnym razie `fokusConfirm` i ustawienie `archivedAt`.
   Musi zostać co najmniej jedna aktywna osoba.
4. **Usuń (trwale):** dostępne tylko, gdy osoba nie ma żadnych odniesień (wszystkie cztery liczby = 0) — np. literówka lub test.
   W przeciwnym razie przycisk „Usuń” nie jest pokazywany (zostaje „Archiwizuj”).
5. **Widoczność:** zarchiwizowane osoby nie pojawiają się w `findPeopleMatches` (formularz główny i PiP), w listach wyboru ani w filtrach
   osób dla nowych wyborów; `getPerson` dalej zwraca ich dane, więc stare zadania, Historia i Raporty pokazują nazwisko.
   Filtr osób na liście może pokazać osobę zarchiwizowaną, jeśli ma zadania w aktualnym wyniku (opcjonalnie z dopiskiem „archiwum”).
6. **Słowniki:** zwijana sekcja „Zarchiwizowane (N)” na dole listy osób, przy każdej „Przywróć” (czyści `archivedAt`, to samo id).
7. **Ta sama nazwa przy dodawaniu:** czysta funkcja `findArchivedPersonMatch(db, name)` (porównanie bez wielkości liter i spacji na końcach,
   po `canonicalName` i `aliases`). Gdy jest trafienie, `fokusConfirm` (w PiP `pipAsk`): „To ta sama osoba co <imię> (<dział>, zarchiwizowana <MM.RRRR>)?”
   z przyciskami „Przywróć” (przywraca i wybiera tę osobę) i „Utwórz nową”. Duplikatów nazw nie blokujemy (różne osoby mogą się tak samo nazywać).
8. **CLAUDE.md:** §3.1/§7 — archiwizacja zamiast usuwania osób z historią; trwałe usunięcie tylko bez odniesień.
9. Testy, wpis w changelogu.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `node --test --test-name-pattern="archiw\|Archiw" tests/*.test.mjs` | `pass` ≥ 5, `fail 0` | automat |
| K5 | `grep -c "archivedAt" release/Fokus.html` | ≥ `4` | automat |
| K6 | Orkiestrator w podglądzie (kopia bazy demo): osoba tylko z ukończonym zadaniem → „Archiwizuj” działa, osoba znika z wyszukiwarki w formularzu i PiP, a stare zadanie i Raporty pokazują nazwisko; osoba z aktywnym zadaniem → blokada z liczbą; dodanie osoby o tej samej nazwie → pytanie; „Przywróć” → osoba wraca z tym samym id | wszystkie przejścia zgodne | kroki |
| K7 | Zrzut Słowników z sekcją „Zarchiwizowane” (jasny i ciemny) | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** `getPersonReferences` (aktywne vs ukończone, wpisy historii); `findPeopleMatches` pomija zarchiwizowanych;
  `findArchivedPersonMatch` (nazwa, alias, wielkość liter, brak trafienia dla aktywnej osoby); stara baza bez `archivedAt` = wszyscy aktywni.

## Ryzyka i pytania otwarte

- Raporty i eksport CSV muszą dalej rozwiązywać nazwiska zarchiwizowanych — sprawdzić, czy żadna funkcja raportowa nie filtruje słownika.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-04
