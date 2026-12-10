---
id: 2026-12-10-spotkania-seria-raport
status: w realizacji            # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-10-spotkania-seria-raport
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# Pojedyncze spotkanie w serii, czas spotkań w raportach, poprawne liczenie czasu ASAP

## Cel

1. Pojedyncze wystąpienie spotkania cyklicznego można przesunąć albo odwołać bez zmiany reszty serii; przy zmianie Maciek wybiera
   „Tylko to spotkanie” albo „Całą serię (od tego dnia)”.
2. Raporty pokazują czas spotkań w wybranym okresie (wg kalendarza) i sumę ze skupieniem.
3. Kafelek „Czas na ASAP” liczy czas pracy nad zadaniem tylko wtedy, gdy zadanie było ASAP w chwili tej pracy, i jasno mówi,
   że to część czasu w skupieniu.

## Kontekst

- **Kolejność:** wykonujemy po scaleniu pakietu `2026-12-10-lista-i-kafelek-01` (oba zmieniają `release/Fokus.html`, `CLAUDE.md`
  i changelog). Gałąź tworzymy z aktualnego `main`.
- **Kalendarz** (`release/Fokus.html`): zdarzenia w `db.calendarEvents[]` (`{ id, type: 'MEETING'|'OTHER'|'VACATION', title, dateISO,
  endDateISO, startTime, endTime, recurrence, durationMinutes, isAllDay, affectsCapacity, notes, icsUid? }`).
  Wystąpienie liczy `isCalendarEventActiveOnDate(e, dateISO)` (ok. 2063). Z niej korzystają `getDailyCapacity` (budżet ALPEN, ok. 2126),
  siatka tygodnia (ok. 7937), podsumowanie tygodnia (ok. 8012) i Plan dnia (ok. 11306). Seria nie ma dziś wyjątków.
  Okno: `openCalendarEventModal(eventId, defaultDateISO)` (ok. 8284), zapis `saveCalendarEventModal` (ok. 8550),
  usuwanie `deleteCalendarEvent` / `deleteCalendarEventFromModal` (ok. 8622). Przyciski spotkań w siatce i podsumowaniu
  wywołują `openCalendarEventModal('${e.id}')` bez daty wystąpienia.
- **Okno z trzema odpowiedziami:** `fokusChoice(message, { title, confirmLabel, extraLabel })` zwraca `'OK'` / `'EXTRA'` / `'CANCEL'` (ok. 1287).
- **Import .ics** (ok. 7800) aktualizuje istniejące zdarzenie przez `Object.assign` po `icsUid`; pola spoza importu (np. nowe `skippedDates`) zostają.
  Maciek wpisuje spotkania ręcznie; import się nie zmienia.
- **Raporty** (ok. 6885–7045): `totalMinutes` = suma sesji w okresie; 6 kafelków w siatce `grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6`.
  Okres: `getCurrentReportRange()` → `{ from, to }` (dla „Cała historia” `from = to = null`). Spotkania nie są nigdzie liczone.
- **Błąd ASAP** (ok. 6914): `asapTaskIds` = zadania, które są ASAP **teraz**; czas zadania, któremu wyłączono ASAP, wypada z kafelka,
  a zadanie oznaczone później dostaje cały wcześniejszy czas. Historia ASAP: wpisy `auditLog` z `changeType` `'ASAP_SET'` / `'ASAP_CLEARED'`
  (ok. 9522, 9621); zadania ASAP bez wpisu (migracja) traktujemy jak ASAP od początku (tak jak `getAsapMarks`, ok. 2486).
  Sesja ma `startedAt` / `startedAtISO` (stoper) albo tylko `date` / `dateISO` (wpis „z palca”).
- **Decyzje z rozmowy:** „Całą serię” zmienia serię od wybranego wystąpienia w przód, a przeszłe wystąpienia zostają (żeby nie przepisać czasu
  spotkań w starych raportach). Czas spotkań to plan z kalendarza, nie pomiar.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/fokus-spotkania-raport.test.mjs` (nowy)
- `tests/load-fokus.mjs` (dopisanie nowych funkcji do `FUNCTIONS`)
- `CLAUDE.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Import .ics (odwołania i przesunięcia z Outlooka), import zadań z TSV.
- Oznaczanie odwołanych spotkań w siatce (odwołane po prostu znika).
- Eksport CSV, inne sekcje raportów, budżet ALPEN poza tym, że respektuje odwołania.
- Urlopy (nie są cykliczne).

## Kroki

1. **Model (wstecznie zgodny):** zdarzenie cykliczne dostaje opcjonalne `skippedDates?: string[]` (daty `RRRR-MM-DD` wystąpień odwołanych
   albo przeniesionych); brak pola = brak wyjątków. Zdarzenie powstałe z przesunięcia pojedynczego wystąpienia dostaje opcjonalne
   `seriesEventId?: string` (id serii, tylko informacyjnie). W `normalizeDatabase`: jeśli `skippedDates` istnieje i nie jest tablicą, usuń to pole;
   w tablicy zostaw tylko napisy w formacie `RRRR-MM-DD`. Nie dopisuj pola do zdarzeń, które go nie mają.
2. **`isCalendarEventActiveOnDate`:** dla `recurrence !== 'NONE'`, gdy `skippedDates` zawiera datę docelową, zwróć `false`.
3. **Czyste funkcje serii** (w pobliżu `isCalendarEventActiveOnDate`), daty liczone przez `parseLocalDate` / `formatLocalYMD`
   (nie `addDaysISO`, który liczy od dziś):
   - `skipCalendarOccurrence(evt, dateISO)`: dopisuje datę do `evt.skippedDates` (tworzy tablicę, bez duplikatów, posortowane).
   - `splitCalendarSeries(evt, fromISO, fields, newId)`: ustawia `evt.endDateISO` na dzień przed `fromISO`; zwraca nowe zdarzenie
     `{ ...pola serii, ...fields, id: newId }` bez `icsUid`, w którym `skippedDates` = daty z serii `>= fromISO`
     (pole pominięte, gdy pusta lista); w starej serii zostają daty `< fromISO`.
4. **Otwieranie okna z wystąpienia:** w siatce tygodnia i podsumowaniu tygodnia przekaż datę dnia: `openCalendarEventModal('${e.id}', '${day.dateISO}')`
   (odpowiednio `wDay.dateISO`). Dodaj ukryte pole `cemOccurrenceISO`. Gdy edytowane zdarzenie jest cykliczne i podano datę:
   `cemOccurrenceISO` = ta data, pole daty pokazuje datę wystąpienia, a pod nagłówkiem okna widać krótki tekst
   „Spotkanie cykliczne · wystąpienie z <data>”. W pozostałych przypadkach `cemOccurrenceISO` jest puste i okno działa jak dziś.
5. **Zapis (`saveCalendarEventModal`):** gdy `cemOccurrenceISO` jest niepuste, a edytowane zdarzenie jest cykliczne, po walidacji zapytaj
   `fokusChoice('Zmienić tylko to spotkanie czy całą serię od tego dnia? Wcześniejsze spotkania serii zostaną bez zmian.', { title: 'Spotkanie cykliczne', confirmLabel: 'Tylko to spotkanie', extraLabel: 'Całą serię (od tego dnia)' })`:
   - `'OK'`: `skipCalendarOccurrence(seria, wystąpienie)` i nowe zdarzenie jednorazowe z wartościami z formularza
     (`recurrence: 'NONE'`, `endDateISO: ''`, `seriesEventId: seria.id`), niezależnie od wybranej w formularzu cykliczności.
   - `'EXTRA'`: jeśli wystąpienie `<=` `seria.dateISO`, zapisz jak dziś (zmiana całej serii w miejscu, z zachowaniem `skippedDates`);
     w przeciwnym razie `splitCalendarSeries(seria, data z formularza, wartości z formularza, generateId('evt'))` i dopisz wynik do `db.calendarEvents`.
     Jeśli data z formularza jest różna od daty wystąpienia, serię starą i tak kończ dzień przed **wystąpieniem**, a nowa startuje z daty z formularza.
   - `'CANCEL'`: nic nie zapisuj, okno zostaje otwarte.
   Zapis kończy się `saveDatabase()`, `renderApp()` i komunikatem jak dziś.
6. **Usuwanie z wystąpienia:** gdy `cemOccurrenceISO` jest niepuste, a zdarzenie cykliczne, zamiast obecnego potwierdzenia zapytaj
   `fokusChoice('Odwołać tylko to spotkanie czy całą serię od tego dnia? Wcześniejsze spotkania serii zostaną w raportach.', { title: 'Odwołać spotkanie cykliczne?', confirmLabel: 'Tylko to spotkanie', extraLabel: 'Całą serię (od tego dnia)' })`:
   `'OK'` → `skipCalendarOccurrence`; `'EXTRA'` → jeśli wystąpienie `<=` `seria.dateISO`, usuń zdarzenie całe, inaczej `endDateISO` = dzień przed wystąpieniem;
   `'CANCEL'` → nic. Usuwanie zdarzeń jednorazowych i otwartych bez daty wystąpienia działa jak dziś.
7. **Czas spotkań:** czysta funkcja `computeMeetingMinutes(fromISO, toISO, todayISO)`: dla każdego dnia od `fromISO` do `min(toISO, todayISO)`
   sumuje `getDailyCapacity(dzień).meetingMinutes` (więc weekendy, święta, urlopy, `affectsCapacity === false` i odwołania dają 0).
   Gdy `fromISO` jest puste („Cała historia”), początek = najwcześniejsze `dateISO` wśród zdarzeń innych niż `VACATION`; brak takich zdarzeń → 0.
   Zwraca liczbę minut.
8. **Kafelek „Spotkania”** w Raportach, zaraz po „Czas w skupieniu”: wartość `formatMinutes(meetingMinutes)`, podpis
   „Wg kalendarza · razem ze skupieniem: <formatMinutes(totalMinutes + meetingMinutes)>”. Siatkę kafelków zmień z `2xl:grid-cols-6` na `2xl:grid-cols-7`.
   Ten sam styl co sąsiednie kafelki (bez kolorowych etykiet).
9. **ASAP:** czysta funkcja `wasTaskAsapAt(task, when)`: wpisy `auditLog` z `ASAP_SET` / `ASAP_CLEARED` posortowane rosnąco po `timestamp`;
   brak wpisów → `!!task.isAsap`; ostatni wpis z czasem `<= when` decyduje (SET → true, CLEARED → false); gdy żaden wpis nie jest wcześniejszy:
   pierwszy wpis to `ASAP_SET` → false, `ASAP_CLEARED` → true. `when` to `l.startedAt || l.startedAtISO`, a gdy sesja ma tylko datę —
   ta data jako lokalne południe (`RRRR-MM-DDT12:00:00`). Porównanie przez `new Date(...).getTime()`.
   `asapMinutes` liczy sesje okresu, dla których `wasTaskAsapAt(zadanie sesji, when)` jest prawdą. Podpis kafelka „Czas na ASAP”:
   „część czasu w skupieniu · <N>%”.
10. `npm run build:css` (nowa klasa `2xl:grid-cols-7`), potem `npm test`.
11. **Testy** w `tests/fokus-spotkania-raport.test.mjs` (przez `loadFokus`, z `db.calendarEvents` jak w `fokus-engine.test.mjs`):
    - seria tygodniowa ze `skippedDates: ['2026-12-15']` nie występuje 15.12, występuje 8.12 i 22.12; `getDailyCapacity('2026-12-15').meetingMinutes` = 0;
    - `skipCalendarOccurrence` nie dubluje daty;
    - `splitCalendarSeries(seria od 2026-12-01, '2026-12-15', { startTime: '10:00' }, 'evt_x')`: stara seria ma `endDateISO: '2026-12-14'`, nowa
      `dateISO: '2026-12-15'`, `id: 'evt_x'`, bez `icsUid`; `skippedDates` rozdzielone po dacie; wystąpienia przed 15.12 bez zmian;
    - `normalizeDatabase`: zdarzenie bez `skippedDates` zostaje bez tego pola; `skippedDates: 'x'` zostaje usunięte;
    - `computeMeetingMinutes`: dwa spotkania po 30 min w dzień roboczy = 60; weekend i dzień urlopu = 0; dni po `todayISO` się nie liczą;
      `fromISO = null` liczy od najwcześniejszego spotkania;
    - `wasTaskAsapAt`: zadanie bez wpisów z `isAsap: true` → true; SET o 10:00 → sesja o 9:00 false, o 11:00 true; SET 10:00 i CLEARED 12:00 → 13:00 false;
      sam CLEARED o 12:00 → 9:00 true; sesja z samą datą porównywana jako południe.
12. **Dokumentacja:** `CLAUDE.md` §7 „Kalendarz”: wyjątki w serii (`skippedDates`, „Tylko to spotkanie” / „Całą serię (od tego dnia)”,
    seria zmieniana od wystąpienia w przód); §7 „Raporty”: kafelek „Spotkania” (wg kalendarza) i ASAP liczony wg historii oznaczeń;
    §5: faktyczna liczba testów. `release/INSTRUKCJA_WDROZENIA.md`: nowa sekcja na górze
    `## 0k. Aktualizacja (grudzień 2026): spotkania cykliczne i czas spotkań w raportach` (z informacją o nowych opcjonalnych polach).

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `grep -c "http://\|https://" release/Fokus.html` porównane z `git show main:release/Fokus.html \| grep -c "http://\|https://"` | ta sama liczba | automat |
| K5 | `node --test tests/fokus-spotkania-raport.test.mjs` | kod wyjścia 0 | automat |
| K6 | `grep -n "confirm(\|prompt(\|alert(" release/Fokus.html \| grep -v "fokusConfirm\|fokusPrompt\|pipAsk\|fokusChoice"` | brak nowych trafień względem `main` | automat |
| K7 | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod wyjścia 0 | automat |
| K8 | Podgląd (`fokus-static`, baza demo + seria tygodniowa 30 min): kliknięcie wystąpienia → zmiana godziny → „Tylko to spotkanie” zmienia tylko ten dzień; inne wystąpienie → usuń → „Tylko to spotkanie” znika tylko ono, a budżet dnia rośnie o 30 min; „Całą serię (od tego dnia)” zmienia przyszłe tygodnie, wcześniejsze bez zmian. Raporty → „Dzień” z sesją i spotkaniem pokazują kafelek „Spotkania” z poprawną sumą. | wszystkie przejścia działają | automat (przejście kroków w przeglądarce) |
| K9 | Zrzuty: okno wyboru „Tylko to spotkanie / Całą serię (od tego dnia)”, kafelki Raportów z „Spotkania” i „Czas na ASAP” (jasny i ciemny motyw) | Maciek ocenia wygląd i teksty | ręczne |

## Testy

- **Trwałe:** `tests/fokus-spotkania-raport.test.mjs` — wyjątki w serii, podział serii, migracja `skippedDates`, czas spotkań w okresie,
  historia ASAP w czasie.

## Ryzyka i pytania otwarte

- Zmiana modelu danych kalendarza (obszar migracji z profilu projektu): pola są opcjonalne, `normalizeDatabase` nie dopisuje ich do starych zdarzeń.
  Nie ma tu treści o podatnościach, więc specyfikacja jest jawna.
- Seria zaimportowana z .ics, podzielona „Całą serią”, przy ponownym imporcie dostanie z powrotem pełny zakres dat (import nadpisuje `endDateISO`).
  Maciek wpisuje spotkania ręcznie; akceptujemy i opisujemy w changelogu.
- Raport „Cała historia” przy wieloletnim kalendarzu liczy dzień po dniu; przy kilku latach to ok. 1–2 tys. wywołań `getDailyCapacity`, akceptowalne.
- Brak pytań blokujących.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-10
