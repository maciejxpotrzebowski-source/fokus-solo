---
id: 2026-12-15-zamkniecie-dnia
status: w realizacji         # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-15-zamkniecie-dnia
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# Zamknięcie dnia wieczorem i kompaktowy Plan dnia ze wszystkimi propozycjami

## Cel

1. Od ustawionej godziny w kafelku 02 widać przycisk „Zamknij dzień i ustal priorytety na …”. Otwiera okno, w którym Maciek widzi podsumowanie
   dnia, decyduje, co z niedokończonych zadań zostaje, i układa Mój Dzień (z żabą, limit 6) na następny dzień roboczy.
2. W Ustawieniach Maciek wybiera, kiedy planuje dzień: Rano / Wieczorem / Rano i wieczorem.
3. Plan dnia i zamknięcie dnia od razu pokazują wszystkie propozycje (bez „Pokaż wszystkie” i bez pola „Szukaj”), w kompaktowych wierszach
   w jednej linii, podzielone cienkimi nagłówkami grup; radio „Żaba” widać tylko przy zaznaczonych zadaniach.

## Kontekst

- **Kolejność:** pierwszy z dwóch pakietów z 2026-12-15; drugi (`2026-12-15-stoper-bezczynnosc`) wykonujemy po scaleniu tego. Gałąź z aktualnego `main`.
- **Plan dnia** (`release/Fokus.html`, ok. 11417–11595):
  - `shouldAutoOpenDayPlan(todayISO)` (ok. 11420): `false`, gdy `!isDbWritable()`, gdy `db.lastDayPlanDate === todayISO` albo w dzień wolny;
    `maybeOpenDayPlan()` otwiera okno po 400 ms, jeśli żadne okno nie jest otwarte (wołane z `updateDbStatusUI('CONNECTED')` i z `visibilitychange`, ok. 1847).
  - `getDayPlanSuggestions(limit = 5)` (ok. 11434): aktywne zadania spoza Mój Dzień, kolejność ASAP → kwadrant I → najbliższy termin, `.slice(0, limit)`;
    `openDayPlanModal()` (ok. 11447) wywołuje ją z `5`, więc reszta zadań jest niewidoczna.
  - Wiersze: `taskRow(t, { kind, checked })` i `followRow(t)` (checkbox `.dp-plan-check` z `data-task-id`, radio żaby `dpPlanFrog`);
    licznik `updateDayPlanCounter()` (ok. 11557) liczy `computeDayBudget(chosen, getDailyCapacity(getTodayISO()))` i blokuje przycisk przy > 6;
    `applyDayPlan()` (ok. 11579) ustawia `inMyDay` / `isMyDay` / `myDayOrder` (żaba #1), `db.selectedTaskId`, `db.lastDayPlanDate`.
  - Okno: `<div id="dayPlanModal">` z `#dayPlanBody` (ok. 242, `max-h-[90vh] overflow-y-auto`).
- **Kafelek 02** (ok. 5478): nagłówek „Mój Dzień” + przycisk „Plan dnia” (`openDayPlanModal()`) + licznik `N/6`; pod nim pasek budżetu ALPEN.
- **Ustawienia:** `#settingsModal` (ok. 1070), sekcje: przełączniki (powiadomienia, zegar w tytule, PiP), „Wykonane kroki milowe” (`settingsStepsMode`, ok. 1189);
  wypełnianie w `openSettingsModal()` (ok. 5244). Ustawienia zapisane w bazie: pole w `DEFAULT_DB` (ok. 1374), normalizacja w `normalizeDatabase` (ok. 1612),
  zmiana jak `toggleDesktopNotificationsSetting` (ok. 5284): pole `db` + `saveDatabase()`.
- **Pomocnicze:** `getDailyCapacity(dateISO)` (`isDayOff`, `meetingMinutes`, `focusCapacity`), `getDueFollowUps(tasks, dateISO)`, `getMyDayTasks()`
  (aktywne i „Czekam na” z Mój Dzień), `MY_DAY_LIMIT`, `computeDayBudget`, `wasTaskAsapAt(task, when)`, `toLocalDateISO`, `parseLocalDate`,
  `formatLocalYMD`, `PL_WEEKDAYS` (mianownik), `PL_MONTHS_SHORT`, `formatMinutes`. Nie ma funkcji „następny dzień roboczy”. Wigilia jest dniem wolnym (ok. 1889).
- **Raporty** liczą: zadania wykonane `status === 'DONE'` wg `toLocalDateISO(t.completedAt || t.completedAtISO)`, czas sesji `l.totalMinutes || l.durationMinutes`
  wg `l.date || l.dateISO`, czas ASAP sesją, gdy `wasTaskAsapAt(zadanie, l.startedAt || l.startedAtISO || '<data>T12:00:00')`.
- **Decyzje Maćka (2026-12-15):** przycisk widoczny od godziny, domyślnie 15:30 (zmiana w Ustawieniach); tryb domyślny po aktualizacji „Rano” (jak dziś);
  zamknięcie dnia od razu ustawia jutrzejszą listę Mój Dzień; niedokończone zadania domyślnie zostają; limit 6 obowiązuje także tu (również dla ASAP, jak w Planie dnia).
- **Decyzje Maćka (2026-12-16):** w obu oknach od razu wszystkie propozycje, bez przycisku „Pokaż wszystkie” i bez pola „Szukaj”; widok bardziej kompaktowy:
  wiersz w jednej linii (checkbox, kropka, tytuł, termin, estymacja), osoba w dymku, nagłówki grup ASAP / Pilne i ważne / Z terminem / Pozostałe,
  radio „Żaba” tylko przy zaznaczonych zadaniach. Ten sam układ wierszy w sekcjach „zostają” i „Czekam na”.
- **Pomocnicze do wierszy:** `getDeadlineInfo` (`hasDue`, `label`, `tone`), `renderDeadlineBadge(t)` (ok. 2392, `font-mono text-[11px] whitespace-nowrap` + kolor odliczania),
  `formatMinutes(m)` (ok. 2573: `45m`, `1h`, `1h 30m`), `getUrgencyDotClass(level)`, `getFollowUpInfo(t, dateISO)` (`overdue`), `formatDateShort`.
  Okno Planu dnia: `bento-card max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-5` (sam `#dayPlanBody` jest kontenerem przewijania).

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/fokus-zamkniecie-dnia.test.mjs` (nowy)
- `tests/load-fokus.mjs` (dopisanie nowych funkcji do `FUNCTIONS`)
- `CLAUDE.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Stoper, bezczynność, okno zapisu sesji (pakiet `2026-12-15-stoper-bezczynnosc`).
- Zmiany w Raportach, liście zadań, macierzy, PiP.
- Przycisk zamknięcia dnia w okienku PiP.
- Zmiana reguł propozycji (`getDayPlanSuggestions` zostaje z tą samą kolejnością).

## Kroki

1. **Model (wstecznie zgodny):** w `DEFAULT_DB` dodaj `dayPlanMode: 'MORNING'` (`'MORNING' | 'EVENING' | 'BOTH'`), `dayCloseTime: '15:30'` (`'HH:MM'`),
   `lastDayCloseDate: null` (data `RRRR-MM-DD` dnia, który zamknięto). W `normalizeDatabase`: `dayPlanMode` spoza listy → `'MORNING'`;
   `dayCloseTime` niepasujące do `/^([01]\d|2[0-3]):[0-5]\d$/` → `'15:30'`; `lastDayCloseDate` niebędące napisem `RRRR-MM-DD` → `null`.
2. **Czyste funkcje** (w sekcji Planu dnia):
   - `getNextWorkdayISO(fromISO)`: pierwszy dzień po `fromISO`, dla którego `getDailyCapacity(d).isDayOff === false` (weekendy, święta, urlopy pominięte);
     najwyżej 60 kroków, potem zwraca dzień po `fromISO`. Daty przez `parseLocalDate` / `formatLocalYMD`.
   - `isDayClosedFor(todayISO)`: `!!db.lastDayCloseDate && getNextWorkdayISO(db.lastDayCloseDate) === todayISO`.
   - `dayPlanAutoOpenAllowed(todayISO)`: `false`, gdy `db.lastDayPlanDate === todayISO`, gdy `getDailyCapacity(todayISO).isDayOff`,
     albo gdy `db.dayPlanMode === 'EVENING' && isDayClosedFor(todayISO)`; w pozostałych przypadkach `true`.
     `shouldAutoOpenDayPlan(todayISO)` = `isDbWritable() && dayPlanAutoOpenAllowed(todayISO)`.
   - `shouldShowDayCloseButton(now = new Date())`: `todayISO = formatLocalYMD(now)`; `true` tylko gdy `db.dayPlanMode !== 'MORNING'`,
     `!getDailyCapacity(todayISO).isDayOff`, `db.lastDayCloseDate !== todayISO` i godzina `now` w formacie `HH:MM` `>=` `db.dayCloseTime || '15:30'`.
   - `getDayCloseTargetLabel(nextISO, todayISO)`: `'jutro'`, gdy `nextISO` to dzień po `todayISO`; w przeciwnym razie nazwa dnia w bierniku:
     `poniedziałek`, `wtorek`, `środę`, `czwartek`, `piątek` (sobota / niedziela: `sobotę` / `niedzielę`).
   - `computeDaySummary(dayISO)`: `{ doneCount, doneAsapCount, focusMinutes, asapMinutes, meetingMinutes }` według reguł Raportów (sekcja Kontekst):
     `doneAsapCount` = wykonane, dla których `wasTaskAsapAt(t, completedAt)` (bez daty ukończenia: `!!t.isAsap`); `meetingMinutes` = `getDailyCapacity(dayISO).meetingMinutes`.
3. **Wszystkie propozycje, kompaktowo, w grupach** (Plan dnia i zamknięcie dnia):
   - `openDayPlanModal` (i okno z kroku 7) pobiera `getDayPlanSuggestions(Infinity)` — bez przycisku „Pokaż wszystkie” i bez pola wyszukiwania.
     Domyślny parametr `getDayPlanSuggestions(limit = 5)` i kolejność sortowania zostają bez zmian.
   - Nowa czysta funkcja `groupDayPlanSuggestions(tasks)` → tablica `{ key, label, tasks }` w stałej kolejności, bez pustych grup, z zachowaniem
     kolejności zadań z wejścia: `ASAP` „ASAP” (`getTaskPriority(t).isAsap`), `Q1` „Pilne i ważne” (pozostałe z `quadrant === 1`),
     `DUE` „Z terminem” (pozostałe z `t.dueDate`), `OTHER` „Pozostałe” (reszta).
   - Sekcja propozycji: nagłówek `Do rozważenia (N)` (N = liczba propozycji, styl nagłówka sekcji jak dziś), pod nim dla każdej grupy cienki nagłówek
     `text-[10px] uppercase tracking-wider text-zinc-400 pt-2` z tekstem `<label> · <liczba>`, a pod nim wiersze grupy. Wszystkie propozycje odznaczone.
   - **Wiersz kompaktowy** (wspólny dla propozycji, sekcji „zostają” i „Czekam na”), jedna linia `flex items-center gap-2.5 py-1`, bez drugiej linii:
     checkbox `.dp-plan-check` (jak dziś: `data-task-id`, `data-kind`), kropka pilności, tytuł `text-xs font-medium truncate flex-1 min-w-0`,
     termin (`renderDeadlineBadge(t)`; w wierszu „Czekam na” zamiast niego data przypomnienia `formatDateShort(t.waitingFor.followUpDate)` w kolorze jak dziś),
     estymacja `font-mono text-[11px] text-zinc-400 w-12 text-right shrink-0` (`formatMinutes(t.estimatedMinutes)`, przy braku estymacji `—`),
     na końcu radio żaby (etykieta „Żaba” jak dziś, klasa `dp-frog` na etykiecie).
   - Osoba tylko w dymku: atrybut `title` na wierszu `Dla: <canonicalName>` (zadanie z `requesterPersonId || personId`) albo `Czekam na: <imię>` (wiersz „Czekam na”);
     bez osoby — bez atrybutu `title`. Treść dymka przez `escapeHtml`.
   - **Żaba tylko przy zaznaczonych:** etykieta `dp-frog` ma klasę `invisible`, gdy checkbox w tym wierszu jest odznaczony (zachowuje szerokość, kolumny się nie przesuwają).
     Funkcja `syncPlanFrogs(bodyId, frogName)` (wołana przy otwarciu okna i przy każdej zmianie checkboxa, przed licznikiem): pokazuje / ukrywa etykiety;
     odznaczenie wiersza z zaznaczoną żabą czyści to radio; gdy wśród zaznaczonych wierszy żadna żaba nie jest wybrana, zaznacza żabę pierwszego zaznaczonego wiersza
     w kolejności DOM (tę samą, którą wybrałoby zastosowanie bez żaby).
   - Licznik (`#dayPlanCounter`, `#dayCloseCounter`) przyklejony u góry, a stopka z przyciskami przyklejona u dołu kontenera przewijania (`sticky`, `z-10`,
     tło karty `bg-white dark:bg-[#1C1C1E]`): przy przewijaniu długiej listy licznik i przycisk zatwierdzenia są cały czas widoczne, a wiersze nie prześwitują pod nimi.
4. **Wspólne części okien planu:** wydziel z `openDayPlanModal` / `updateDayPlanCounter` / `applyDayPlan` funkcje używane przez oba okna, bez kopiowania logiki:
   - budowanie wierszy kompaktowych (zadanie i „Czekam na”) oraz sekcji propozycji z grupami (krok 3), z parametrem nazwy grupy radia żaby i nazwy funkcji obsługi zmiany;
   - licznik `updatePlanCounter({ bodyId, counterId, applyBtnId, targetISO })` (ten sam tekst i kolory co dziś, budżet z `getDailyCapacity(targetISO)`,
     przycisk wyłączony przy > `MY_DAY_LIMIT`); `updateDayPlanCounter()` woła `syncPlanFrogs('dayPlanBody', 'dpPlanFrog')` i licznik dla `dayPlanBody` i dziś;
   - zastosowanie wyboru `applyPlanSelection({ bodyId, frogName })` → zwraca listę id w kolejności (żaba #1) i ustawia `inMyDay` / `isMyDay` / `myDayOrder`
     oraz `db.selectedTaskId` dokładnie jak dziś `applyDayPlan`. Checkboxy wyszukuj tylko wewnątrz `bodyId`.
   Zachowanie Planu dnia ma zostać takie samo (poza krokami 3 i 8).
5. **Ustawienia → sekcja „Planowanie dnia”** (nad „Wykonane kroki milowe”, ten sam styl kart radiowych):
   - radio `name="settingsDayPlanMode"`: `MORNING` „Rano” (opis: „Plan dnia otwiera się przy pierwszym otwarciu aplikacji w dniu roboczym”),
     `EVENING` „Wieczorem” (opis: „Od wybranej godziny w Mój Dzień pojawia się przycisk zamknięcia dnia; rano Plan dnia otwiera się tylko, gdy dzień nie został zamknięty”),
     `BOTH` „Rano i wieczorem” (opis: „Zamknięcie dnia wieczorem, a rano Plan dnia z listą do potwierdzenia”);
   - pole `<input type="time" id="settingsDayCloseTime">` z etykietą „Przycisk zamknięcia dnia od godziny”, wyłączone przy `MORNING`;
   - `setDayPlanMode(mode)` i `setDayCloseTime(value)`: walidacja jak w kroku 1 (zła godzina → komunikat „Podaj godzinę w formacie GG:MM”, pole wraca do poprzedniej),
     zapis w `db`, `saveDatabase()`, `renderApp()`; `openSettingsModal()` ustawia radio i pole z `db`.
6. **Przycisk w kafelku 02:** gdy `shouldShowDayCloseButton()`, pod paskiem budżetu ALPEN pełnej szerokości przycisk `theme-accent-btn`
   (ciemny jak „Zaczynam dzień”, zaokrąglony), z ikoną `moon` i tekstem `Zamknij dzień i ustal priorytety na <getDayCloseTargetLabel(next, dziś)>`,
   `onclick="openDayCloseModal()"`. Gdy przycisk nie powinien być widoczny, nie renderuj nic (bez pustego miejsca).
   Odświeżanie: `setInterval` co 60 s (start przy inicjalizacji aplikacji) porównuje `shouldShowDayCloseButton()` z poprzednią wartością
   i woła `renderApp()` tylko przy zmianie i gdy `db.activeView === 'DAY'`; to samo sprawdzenie w obsłudze `visibilitychange` przy powrocie do karty.
7. **Okno „Zamknięcie dnia”:** nowy kontener `<div id="dayCloseModal">` z `#dayCloseBody` (te same klasy co `dayPlanModal`). `openDayCloseModal()`
   (`requireDb()` na początku; `next = getNextWorkdayISO(getTodayISO())`) renderuje:
   1. Nagłówek: mały napis z ikoną `moon` „Zamknięcie dnia”, tytuł `Plan na <dzień tygodnia>, <d> <mies.>` dla `next`.
   2. **Podsumowanie dziś** (blok `bg-[#F5F5F7] dark:bg-[#2C2C2E]/50`, liczby `font-mono`) z `computeDaySummary(dziś)`:
      „Wykonane zadania: N (w tym ASAP: K)”, „Czas w skupieniu: X (w tym ASAP: Y)”, „Spotkania: Z (wg kalendarza)”. Części „w tym ASAP” tylko, gdy > 0.
   3. **„Niedokończone z Mój Dzień — zostają na <etykieta>?”**: wszystkie `getMyDayTasks()` jako wiersze kompaktowe (krok 3) z zaznaczonym checkboxem
      (odznaczenie = zdjęcie z Mój Dzień) i radiem żaby `name="dcFrog"` (domyślnie obecne #1). Pusta lista: „Lista Mój Dzień jest pusta.”.
   4. **Przypomnienia „Czekam na”** do `next` włącznie (`getDueFollowUps(db.tasks, next)` bez zadań już w Mój Dzień), wiersze kompaktowe, odznaczone, jak w Planie dnia.
   5. **Dzień `next`:** czas na skupienie (`getDailyCapacity(next)`) i lista spotkań tego dnia, jak blok ALPEN w Planie dnia.
   6. **Propozycje:** wszystkie, w grupach, odznaczone (krok 3).
   7. Licznik `#dayCloseCounter` (przyklejony u góry jak w kroku 3) = `syncPlanFrogs('dayCloseBody', 'dcFrog')`, potem
      `updatePlanCounter({ bodyId: 'dayCloseBody', counterId: 'dayCloseCounter', applyBtnId: 'dayCloseApplyBtn', targetISO: next })`.
   8. Stopka: „Anuluj” (zamyka bez zmian) i `#dayCloseApplyBtn` „Zamknij dzień” → `applyDayClose()`: `applyPlanSelection({ bodyId: 'dayCloseBody', frogName: 'dcFrog' })`,
      `db.lastDayCloseDate = getTodayISO()`, `closeModal('dayCloseModal')`, `saveDatabase()`, `renderApp()`,
      komunikat `Dzień zamknięty. Plan na <etykieta>: N zadań w Mój Dzień` (odmiana jak w `applyDayPlan`).
   `Esc` zamyka okno jak inne okna.
8. **Rano po zamknięciu:** w trybie `BOTH`, gdy `isDayClosedFor(dziś)`, Plan dnia pokazuje pod tytułem napis (`text-xs text-zinc-400`)
   „Lista ułożona przy zamknięciu dnia <d> <mies.>. Potwierdź albo popraw.” W trybie `EVENING` przy zamkniętym dniu Plan dnia nie otwiera się sam
   (krok 2), ale przycisk „Plan dnia” w kafelku 02 działa jak dziś.
9. Nowe klasy Tailwind → `npm run build:css`; potem `npm test`.
10. **Testy** w `tests/fokus-zamkniecie-dnia.test.mjs` (przez `loadFokus({ today, db })`):
    - `getNextWorkdayISO`: `2026-12-18` (pt) → `2026-12-21`; `2026-12-23` → `2026-12-28` (Wigilia, święta, weekend); dzień urlopu (`VACATION` w `calendarEvents`) pominięty;
    - `dayPlanAutoOpenAllowed`: `MORNING` w dzień roboczy → `true`; `lastDayPlanDate` = dziś → `false`; sobota → `false`;
      `EVENING` + `lastDayCloseDate: '2026-12-18'`, dziś `2026-12-21` → `false`; `EVENING` bez zamknięcia → `true`; `BOTH` + zamknięty → `true`;
    - `shouldShowDayCloseButton`: `MORNING` → `false`; `EVENING` o 15:29 → `false`, o 15:30 → `true`; `lastDayCloseDate` = dziś → `false`; sobota → `false`;
      `BOTH` z `dayCloseTime: '17:00'` o 16:59 → `false`, o 17:00 → `true`;
    - `getDayCloseTargetLabel`: `('2026-12-15', '2026-12-14')` → `'jutro'`; `('2026-12-21', '2026-12-18')` → `'poniedziałek'`;
      `('2026-12-16', '2026-12-14')` → `'środę'`; `('2026-12-28', '2026-12-23')` → `'poniedziałek'`;
    - `computeDaySummary`: 2 zadania wykonane dziś (jedno ASAP wg `auditLog` `ASAP_SET` przed ukończeniem) i 1 wczoraj → `doneCount 2`, `doneAsapCount 1`;
      sesje dziś 50 + 30 min (30 przy zadaniu ASAP) i 20 min wczoraj → `focusMinutes 80`, `asapMinutes 30`; spotkanie 60 min dziś → `meetingMinutes 60`; dzień wolny → `meetingMinutes 0`;
    - `normalizeDatabase`: brak pól → `'MORNING'`, `'15:30'`, `null`; `dayPlanMode: 'X'` → `'MORNING'`; `dayCloseTime: '25:00'` → `'15:30'`; poprawne wartości zostają;
    - `getDayPlanSuggestions(Infinity)` przy 8 kandydatach zwraca 8, a `getDayPlanSuggestions()` zwraca 5;
    - `groupDayPlanSuggestions`: zadania ASAP (także ważne), pilne i ważne, z terminem i bez terminu → grupy w kolejności `ASAP`, `Q1`, `DUE`, `OTHER`
      z właściwymi zadaniami i etykietami; brak zadań danego rodzaju → brak tej grupy; pusta lista → `[]`;
    - w `release/Fokus.html` są: `id="dayCloseModal"`, `name="settingsDayPlanMode"`, `id="settingsDayCloseTime"`, tekst `Zamknij dzień i ustal priorytety na`,
      `getDayPlanSuggestions(Infinity)`; nie ma tekstu `Pokaż wszystkie`.
11. **Dokumentacja:** `CLAUDE.md` §1.5 akapit „Plan dnia (Ivy Lee, rano)”: dopisz zamknięcie dnia (przycisk od godziny, tryby Rano / Wieczorem / Rano i wieczorem,
    limit 6, jutrzejsza lista ustawiana od razu, w trybie „Wieczorem” rano bez okna, jeśli dzień zamknięto; w obu oknach wszystkie propozycje od razu,
    w grupach ASAP / Pilne i ważne / Z terminem / Pozostałe, wiersze w jednej linii, żaba tylko przy zaznaczonych); §7: nowe pola
    `dayPlanMode`, `dayCloseTime`, `lastDayCloseDate` (opcjonalne, w pliku bazy); §5: faktyczna liczba testów. `release/INSTRUKCJA_WDROZENIA.md`: nowa sekcja na górze
    `## 0l. Aktualizacja (grudzień 2026): zamknięcie dnia i wszystkie propozycje w Planie dnia` (z informacją o nowych opcjonalnych polach i domyślnym trybie „Rano”).

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `grep -c "http://\|https://" release/Fokus.html` porównane z `git show main:release/Fokus.html \| grep -c "http://\|https://"` | ta sama liczba | automat |
| K5 | `node --test tests/fokus-zamkniecie-dnia.test.mjs` | kod wyjścia 0 | automat |
| K6 | `grep -n "confirm(\|prompt(\|alert(" release/Fokus.html \| grep -v "fokusConfirm\|fokusPrompt\|pipAsk\|fokusChoice"` | brak nowych trafień względem `main` | automat |
| K7 | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod wyjścia 0 | automat |
| K8 | Podgląd (`fokus-static`, baza demo, `writeDbNow` podmienione, ponad 5 kandydatów do propozycji): (a) Plan dnia od razu ma tyle wierszy `.dp-plan-check[data-kind="add"]`, ile zwraca `getDayPlanSuggestions(Infinity).length`, nagłówki grup są widoczne, każdy wiersz zadania ma wysokość ≤ 32 px, etykiety `.dp-frog` są widoczne tylko w zaznaczonych wierszach (zaznaczenie propozycji pokazuje jej żabę, odznaczenie ukrywa), a po przewinięciu `#dayPlanBody` do połowy licznik i przycisk „Zaczynam dzień” leżą w widocznym obszarze okna (`getBoundingClientRect` wewnątrz prostokąta `#dayPlanBody`); (b) Ustawienia → „Wieczorem”, godzina wcześniejsza niż teraz → w kafelku 02 jest przycisk „Zamknij dzień i ustal priorytety na …”; „Rano” → przycisku nie ma; (c) okno zamknięcia: odznaczenie jednego zadania, dodanie jednej propozycji, wybór żaby → „Zamknij dzień” → Mój Dzień ma dokładnie wybrane zadania, żaba na #1, `db.lastDayCloseDate` = dziś, przycisk znika; (d) przy 7 zaznaczonych przycisk „Zamknij dzień” jest wyłączony, a licznik czerwony. Jeśli weryfikacja wypada w dzień wolny, (b) sprawdź wywołaniem `shouldShowDayCloseButton(new Date('<najbliższy dzień roboczy>T16:00:00'))`, a (c)–(d) przez `openDayCloseModal()` | wszystkie przejścia działają | automat (przejście kroków w przeglądarce) |
| K9 | Zrzuty (jasny i ciemny motyw): kafelek 02 z przyciskiem zamknięcia, okno „Plan dnia” (kompaktowa lista z grupami, jedno zadanie zaznaczone), okno „Zamknięcie dnia” (góra i dół listy po przewinięciu), sekcja „Planowanie dnia” w Ustawieniach | Maciek ocenia wygląd i teksty | ręczne |

## Testy

- **Trwałe:** `tests/fokus-zamkniecie-dnia.test.mjs` — następny dzień roboczy, kiedy Plan dnia otwiera się sam, kiedy widać przycisk zamknięcia, etykieta dnia,
  podsumowanie dnia, migracja nowych pól, wszystkie propozycje i ich grupy.

## Ryzyka i pytania otwarte

- Nowe pola w pliku bazy (obszar migracji z profilu): są opcjonalne z wartościami domyślnymi; brak pól = zachowanie jak dziś (tryb „Rano”). Brak treści o podatnościach.
- Zamknięcie dnia zmienia Mój Dzień od razu, więc po kliknięciu kafelek 02 pokazuje już listę na jutro (tak ustalono; dzień jest zamknięty).
- Refaktor wspólnych części Planu dnia (krok 4) może zmienić jego zachowanie — testy i K8 (a) to pilnują.
- Przy kilkudziesięciu aktywnych zadaniach lista jest długa; grupy, wiersze w jednej linii i przyklejony licznik z przyciskiem mają to zrównoważyć
  (decyzja Maćka: bez pola „Szukaj”). Przyklejony licznik i stopka to doprecyzowanie wykonawcze — bez nich przycisk zatwierdzenia znikałby pod długą listą.
- Brak pytań blokujących.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-16
