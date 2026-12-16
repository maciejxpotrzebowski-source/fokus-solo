---
id: 2026-12-15-stoper-bezczynnosc
status: zaliczona            # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-15-stoper-bezczynnosc
galaz-bazowa: main
poprawki: 1              # licznik poprawek po weryfikacji, maks. 2
---

# Stoper liczący od zera, bez auto-pauzy, z sugestią czasu po spotkaniach i nieaktywności

## Cel

1. Stoper liczy czas pracy od zera i pokazuje plan („17:40 / 30:00”) z paskiem postępu; po przekroczeniu planu zegar i pasek robią się zielone
   i liczą dalej („42:00 / 30:00”) — w kafelku 01, okienku PiP, zapasowym PiP (canvas) i tytule karty.
2. Stoper nie pauzuje się sam po 3 h Overtime.
3. Fokus zapamiętuje przerwy w aktywności komputera (Chrome/Edge, po zgodzie) i przy „Zakończ i zapisz” proponuje czas pomniejszony o spotkania
   z kalendarza i nieaktywność, z ikoną „i”, która pokazuje godziny tych przerw.
4. Własny czas sesji w PiP ustawia się we własnym polu (bez `prompt()` przeglądarki), z limitem 240 min jak w głównym oknie.

## Kontekst

- **Kolejność:** drugi pakiet z 2026-12-15; wykonujemy po scaleniu `2026-12-15-zamkniecie-dnia`. Gałąź z aktualnego `main`.
- **Numery linii** („ok. N”) pochodzą sprzed scalenia pakietu `2026-12-15-zamkniecie-dnia` (PR #16) i są przesunięte; funkcje i elementy wyszukuj po nazwach.
- **Stan stopera** (`release/Fokus.html`): obiekt `timer` (ok. 1456: `running`, `taskId`, `plannedMinutes`, `remainingSeconds`, `isOvertime`, `overtimeSeconds`,
  `intervalId`, `chimePlayed`, `sessionStartedAt`, `targetEndTimestamp`); trwały stan w `localStorage` `fokus_pomodoro_state` przez `savePomodoroState` /
  `loadPomodoroState` (ok. 1471–1510). `tickPomodoro` (ok. 2848) liczy ze znaczników `Date.now()`; blok „Safety Cap” (ok. 2863–2868) pauzuje stoper po 3 h Overtime,
  wbrew §1.5 CLAUDE.md. `startPomodoroTimer` (ok. 2980), pauza w `togglePomodoro` (ok. 2890), `computeSessionMinutes` (ok. 2967), `formatClock` (ok. 3261).
- **Wyświetlanie zegara** (format `+MM:SS` w Overtime): kafelek 01 — szablon ok. 5634 i `updateTimerUI` (ok. 3267, też `document.title`); PiP — `renderPiPContent`
  (`displayStr` ok. 4475, `#pipClockDisplay` ok. 4521) i `updatePiPWindow` (ok. 5117); zapasowy PiP na canvasie (ok. 3553, pasek postępu już jest).
- **Okna zapisu:** główne `#confirmPomodoroSessionModal` (ok. 928) wypełniane przez `openConfirmPomodoroSessionModal(info)` (ok. 3036), otwierane z
  `finishAndSavePomodoroSession` (ok. 3230, tylko gdy Overtime ≥ 10 min, inaczej zapis od razu) i `openAdjustPomodoroSessionModal` („Skoryguj”, ok. 3112);
  zapis `saveConfirmedPomodoroSession` → `savePomodoroSessionDirect` (ok. 3179). W PiP widok `ADJUST` (`renderPiPContent`, ok. 3802) otwierany z `pipFinishBtn`
  (ok. 4876, gdy Overtime ≥ 5 min), `pipAdjustBtn` (ok. 4860) i plakietki stanu (ok. 4830). Widok `ADJUST` ma bursztynowy baner „Sesja przekroczyła planowany czas”,
  choć §7 CLAUDE.md mówi, że okno korekty po Overtime nie ma bursztynowego baneru (rozbieżność zgłoszona Maćkowi; usuwamy ją tutaj).
- **Własny czas:** główne okno `#customTimerModal` (`ctmMinutes`, `max="240"`, ale `applyCustomTimerMinutes` ok. 2740 nie sprawdza maksimum);
  PiP `pipCustomTimerBtn` (ok. 4757) używa `(pipWindow.prompt || window.prompt)` z zakresem 1–180 — wbrew §2.8.
- **Spotkania:** `db.calendarEvents[]`, wystąpienie `isCalendarEventActiveOnDate(e, dateISO)`; spotkanie liczy się do budżetu, gdy `affectsCapacity !== false`,
  `!isAllDay`, `type !== 'VACATION'` (`getDailyCapacity`, ok. 2245); pola `startTime`, `endTime`, `durationMinutes`, `title`.
- **Bezczynność:** API przeglądarki `IdleDetector` (Chrome 94+, Edge 114+): wymaga bezpiecznego kontekstu, zgody `IdleDetector.requestPermission()` wywołanej
  w geście użytkownika i progu ≥ 60 000 ms; zdarzenie `change` z `userState` (`active` | `idle`) i `screenState` (`unlocked` | `locked`). Działanie przy otwarciu
  Fokusa z pliku (`file://`) i przy firmowych zasadach przeglądarki **nie jest potwierdzone** — funkcja musi łagodnie przechodzić w stan „niedostępne”.
- **Ikony:** `ICON_PATHS` (ok. 1317) nie ma ikony `info`.
- **Decyzje Maćka (2026-12-15):** wariant zegara B (od zera, z planem i paskiem, zielony po limicie; bez czerwieni); usunąć auto-pauzę po 3 h; bezczynność wyłącznie
  przez `IdleDetector`, pokazywana dopiero przy zakończeniu sesji; próg do wyboru 3 / 5 / 10 min albo wyłączone, zalecane 5; przerwa liczy się od ostatniej aktywności
  (cały czas nieobecności, nie tylko nadwyżka ponad próg); w oknie zapisu pole wstępnie ustawione na sugerowany czas; ikona „i” pokazuje godziny i długość przerw;
  nieaktywność w czasie spotkania odejmujemy tylko raz; własny czas w PiP 1–240 min.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/fokus-stoper.test.mjs` (nowy)
- `tests/load-fokus.mjs` (dopisanie nowych funkcji do `FUNCTIONS`)
- `CLAUDE.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Zmiana progów otwierania okna korekty (10 min w głównym oknie, 5 min w PiP) — zostają, dochodzi tylko warunek „jest co odjąć”.
- Wykrywanie uśpienia komputera inną metodą niż `IdleDetector`, aktywność tylko w oknie Fokusa, pytania „Nadal pracujesz?” w trakcie sesji.
- Zmiana formatu sesji w bazie (`timeLogs`): zapisujemy jak dziś jedną liczbę minut.
- Przerwy Flowtime (`offerBreak`), konflikt ze spotkaniem przy starcie, presety 15/25/45/60/90.
- Plan dnia i zamknięcie dnia.

## Kroki

1. **Bez auto-pauzy:** usuń z `tickPomodoro` blok „Safety Cap” (warunek `timer.overtimeSeconds >= 180 * 60`, `clearInterval`, komunikat „Auto-pauza…”).
2. **Czysta funkcja wyświetlania:** `getTimerDisplay(plannedMinutes, remainingSeconds, overtimeSeconds, isOvertime)` →
   `{ elapsedSeconds, elapsed, plan, planMinutes, isOver, progressPct }`, gdzie `elapsedSeconds` = `isOvertime ? plannedMinutes*60 + overtimeSeconds : plannedMinutes*60 - remainingSeconds`
   (nie mniej niż 0), `elapsed = formatClock(elapsedSeconds)`, `plan = formatClock(plannedMinutes*60)`, `planMinutes = plannedMinutes`,
   `isOver = !!isOvertime`, `progressPct = isOver ? 100 : Math.round(elapsedSeconds / (plannedMinutes*60) * 100)` (0–100).
3. **Zegar w wariancie B** (wszędzie z `getTimerDisplay`; znak `+` przed czasem znika z całego pliku):
   - **Kafelek 01** (szablon i `updateTimerUI`): `#bentoTimerDisplay` zawiera `<span>${elapsed}</span><span class="text-base font-medium text-zinc-400"> / ${plan}</span>`;
     pod liczbami (wewnątrz przycisku `#bentoTimerTriggerBtn`, zegar i pasek w kolumnie) pasek `#bentoTimerProgress`: tor `h-[3px] w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden`,
     wypełnienie o szerokości `progressPct%`: przed limitem `bg-[#1D1D1F]/50 dark:bg-white/50`, po limicie `bg-emerald-500`. Kolor liczb jak dziś (po limicie `text-emerald-500`).
     Przed startem sesji zegar pokazuje `00:00 / <plan>`. Plakietka stanu (`OVERTIME · Praca nadliczbowa` itd.) bez zmian.
   - **Tytuł karty** (`db.titleTimerEnabled`): działający przed limitem `▶ <elapsed> / <planMinutes> · <zadanie> · Fokus`; działający po limicie
     `<elapsed> / <planMinutes> · <zadanie> · Fokus`; zatrzymany z postępem `Pauza <elapsed> / <planMinutes> · <zadanie> · Fokus`; bez postępu `Fokus Solo` (jak dziś).
   - **PiP** (`renderPiPContent` i `updatePiPWindow`): `#pipClockDisplay` = `<elapsed>` + mniejszy, przygaszony ` / <planMinutes>`; kolory i `animate-pulse` jak dziś.
   - **Canvas** (zapasowy PiP): tekst `<elapsed> / <planMinutes>`; pasek jak dziś.
4. **Segmenty pracy i przerwy w stanie stopera:** `timer.runSegments: Array<{ start: number, end: number|null }>` i `timer.idlePeriods: Array<{ start: number, end: number|null }>`
   (milisekundy). Przy każdym przejściu stopera w ruch (`startPomodoroTimer`, wznowienie w `loadPomodoroState` bez nowego segmentu, jeśli otwarty już jest)
   dopisz segment `{ start: Date.now(), end: null }`. Helper `markTimerStopped(now = Date.now())`: zamyka otwarty segment i otwarty okres nieaktywności (`end = now`)
   oraz wywołuje `stopIdleWatch()`. Wołaj go wszędzie, gdzie działający stoper przestaje działać (`timer.running = false` po pracy: pauza, „Skoryguj”, „Zakończ i zapisz”,
   odpowiedniki w PiP, przełączenie zadania). Wszędzie, gdzie kod zeruje `timer.sessionStartedAt = null`, zeruj też `runSegments = []` i `idlePeriods = []`.
   `savePomodoroState` / `loadPomodoroState` zapisują i odczytują oba pola (brak / zły typ → `[]`).
5. **Ustawienie bezczynności:** `DEFAULT_DB.idleThresholdMinutes = 0` (0 = wyłączone); `normalizeDatabase`: wartość spoza `[0, 3, 5, 10]` → `0`.
   W `#settingsModal` nowa sekcja „Wykrywanie bezczynności” (pod przełącznikami stopera, ten sam styl): `<select id="settingsIdleThreshold">` z opcjami
   `0` „Wyłączone”, `3` „3 min”, `5` „5 min (zalecane)”, `10` „10 min”; opis „Gdy dłużej niż wybrany czas nie używasz myszy ani klawiatury (w dowolnym programie)
   albo ekran jest zablokowany, Fokus zapamięta tę przerwę i przy zapisie sesji zaproponuje krótszy czas. Stoper nigdy nie zatrzymuje się sam.”;
   pod nim `#settingsIdleStatus` (`text-[11px] text-zinc-400`). `setIdleThreshold(value)`:
   - `0` → zapis, `stopIdleWatch()`, status „Wyłączone”;
   - `> 0`: brak `window.IdleDetector` → status „Niedostępne w tej przeglądarce”, wartość wraca do `0`; w przeciwnym razie **bez wcześniejszego `await`** wywołaj
     `IdleDetector.requestPermission()`; wynik `'granted'` → zapis wartości, status „Włączone: przerwy dłuższe niż N min trafią do sugestii przy zapisie sesji”,
     a jeśli stoper działa — `startIdleWatch()`; inny wynik albo błąd → status „Brak zgody przeglądarki”, wartość `0`.
   Zapis: `db.idleThresholdMinutes` + `saveDatabase()`. `openSettingsModal()` ustawia listę i status z `db`.
6. **Obserwacja bezczynności:** `startIdleWatch()` (wołane po każdym wejściu stopera w ruch i po odtworzeniu działającego stopera) — gdy `db.idleThresholdMinutes > 0`
   i jest `window.IdleDetector`: utwórz detektor z `AbortController`, `start({ threshold: N*60000, signal })` w `try/catch` (błąd = cicho, bez komunikatu).
   Na `change`: `idle = userState === 'idle' || screenState === 'locked'`; gdy `idle` i brak otwartego okresu → dopisz `{ start: max(now - (userState === 'idle' ? N*60000 : 0), początek bieżącego segmentu), end: null }`;
   gdy `!idle` i jest otwarty okres → `end = now`; potem `savePomodoroState()`. `stopIdleWatch()` przerywa detektor (`abort()`), jeśli istnieje. Detektor działa tylko, gdy stoper działa.
7. **Czyste funkcje sugestii:**
   - `getSessionMeetings(runSegments)`: dla każdego dnia, którego dotyczą segmenty, spotkania z `db.calendarEvents` aktywne tego dnia (`isCalendarEventActiveOnDate`),
     z `affectsCapacity !== false`, `!isAllDay`, `type !== 'VACATION'` i `startTime`; koniec = `endTime` albo `startTime + durationMinutes`. Zwraca
     `[{ start, end, title }]` w milisekundach czasu lokalnego (przez `parseLocalDate` + godziny).
   - `computeSessionDeductions({ runSegments, idlePeriods, meetings, totalMinutes, now })`: otwarte końce (`end: null`) traktuj jako `now`. Przytnij spotkania i przerwy
     do segmentów pracy (pauzy się nie liczą). `meetingMinutes` = `Math.round(miara sumy przyciętych spotkań / 60000)`; `idleOutsideMinutes` = `Math.round(miara (przycięte przerwy minus spotkania) / 60000)`;
     `deductMinutes = meetingMinutes + idleOutsideMinutes`; `suggestedMinutes = Math.max(1, totalMinutes - deductMinutes)`;
     `items` posortowane po `start`: `{ type: 'IDLE', start, end, minutes }` dla części przerw poza spotkaniami oraz `{ type: 'MEETING', start, end, minutes, title, idleInside: [{ start, end }] }`
     dla przyciętych spotkań (z przerwami, które na nie zachodzą); pozycje z `minutes < 1` pomijaj. Zwraca `{ meetingMinutes, idleOutsideMinutes, deductMinutes, suggestedMinutes, items }`.
   - Brak segmentów (stan sprzed aktualizacji): przyjmij jeden segment od `Date.parse(timer.sessionStartedAt)` do `now`.
8. **Główne okno zapisu:**
   - `finishAndSavePomodoroSession` i `openAdjustPomodoroSessionModal` liczą `deductions` (krok 7, `totalMinutes` = zmierzone) i przekazują je w `info`;
     okno otwiera się, gdy `(timer.isOvertime && overtimeMin >= 10) || deductions.deductMinutes >= 1` (Skoryguj — zawsze, jak dziś); inaczej zapis od razu jak dziś.
   - W `#confirmPomodoroSessionModal`, nad polami minut, nowy blok `#cpsSuggestion` (`p-3 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E]/70`), widoczny tylko przy `deductMinutes >= 1`:
     wiersz „Sugerowany czas: <N> min” + przycisk `#cpsInfoBtn` (okrągły, ikona `info`, `title="Pokaż, kiedy była nieaktywność"`) przełączający listę `#cpsDetails` (domyślnie ukrytą);
     wiersz `font-mono text-[11px]`: `<zmierzone> min − spotkania <X> min − nieaktywność <Y> min` (części równe 0 pomijane);
     `#cpsDetails`: wiersze `HH:MM–HH:MM · Nieaktywność · N min` i `HH:MM–HH:MM · Spotkanie „<tytuł>” (kalendarz) · N min`, przy spotkaniu z `idleInside`
     podpis „w tym nieaktywność HH:MM–HH:MM, nie odejmujemy drugi raz”; na końcu „Razem do odjęcia · <deductMinutes> min”.
   - Pole `#cpsMinutes` = `suggestedMinutes` (gdy jest sugestia), inaczej zmierzone jak dziś. Szybki wybór: przy sugestii na początku `<N> min · sugerowany` i `<M> min · zmierzony`,
     potem 15 / 25 / 45 / 60 jak dziś; bez sugestii jak dziś. Zapis bez zmian (`saveConfirmedPomodoroSession`).
   - Dodaj ikonę `info` do `ICON_PATHS`: `<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>`.
9. **Okno korekty w PiP (`ADJUST`):** `pipFinishBtn`, `pipAdjustBtn` i plakietka stanu liczą `deductions` jak w kroku 8 i przekazują je w `pipState.adjustInfo`;
   `pipFinishBtn` otwiera `ADJUST`, gdy `(timer.isOvertime && otMin >= 5) || deductions.deductMinutes >= 1`. Przy sugestii: `currentMinutes = suggestedMinutes`, pod statystykami
   ten sam blok co w kroku 8 w wersji kompaktowej (`text-[11px]`, przycisk „i” rozwija listę w PiP), a w szybkich wyborach `Sugerowany: <N>m` przed `Zmierzono: <M>m`.
   Usuń bursztynowy baner „Sesja przekroczyła planowany czas…” (zgodnie z §7 CLAUDE.md); w jego miejsce, gdy Overtime > 0, zwykły tekst `text-[11px] text-zinc-500`:
   „Stoper działał dłużej niż planowano. Możesz skorygować czas poniżej.”
10. **Własny czas sesji:** w menu stopera PiP kliknięcie „Inny czas…” pokazuje w tym menu pole `<input type="number" id="pipCustomTimerInput" min="1" max="240">` i przycisk
    `#pipCustomTimerApply` „Ustaw” (Enter = „Ustaw”); wartość 1–240 → `timer.plannedMinutes` i `timer.remainingSeconds` jak dziś, zamknięcie menu, `savePomodoroState()`,
    `renderApp()`, `renderPiPContent()`; inna → `showPiPNotice('Wpisz liczbę minut od 1 do 240')`. Usuń użycie `prompt` w tym miejscu.
    `applyCustomTimerMinutes` w głównym oknie: wartość > 240 → komunikat „Wpisz liczbę minut od 1 do 240” bez zmiany.
11. Nowe klasy Tailwind → `npm run build:css`; potem `npm test`.
12. **Testy** w `tests/fokus-stoper.test.mjs` (przez `loadFokus`; czasy jako `new Date(2026, 11, 15, H, M).getTime()`):
    - `getTimerDisplay(30, 740, 0, false)` → `elapsed '17:40'`, `plan '30:00'`, `isOver false`, `progressPct 59`; `getTimerDisplay(30, 0, 720, true)` → `'42:00'`, `isOver true`, `progressPct 100`;
      `getTimerDisplay(30, 1800, 0, false)` → `'00:00'`, `progressPct 0`; `getTimerDisplay(90, 0, 3600, true)` → `'150:00'`;
    - `computeSessionDeductions` dla przykładu z makiety: segment 9:12–10:01, spotkanie 9:30–9:45, przerwy 9:15–9:21, 9:31–9:45, 9:50–9:56, `totalMinutes 49` →
      `meetingMinutes 15`, `idleOutsideMinutes 12`, `deductMinutes 27`, `suggestedMinutes 22`; `items` w kolejności IDLE 9:15 (6), MEETING 9:30 (15, `idleInside` 9:31–9:45), IDLE 9:50 (6);
    - pauza się nie liczy: segmenty 9:00–9:30 i 10:00–10:30, spotkanie 9:45–10:15 → `meetingMinutes 15`;
    - otwarta przerwa (`end: null`) kończy się w `now`; brak spotkań i przerw → `deductMinutes 0`, `suggestedMinutes = totalMinutes`; odjęcie ≥ zmierzonego → `suggestedMinutes 1`;
    - `getSessionMeetings`: spotkanie `MEETING` 09:30–09:45 danego dnia jest zwracane; urlop, `affectsCapacity: false`, `isAllDay` i wystąpienie z `skippedDates` nie są;
      spotkanie z `durationMinutes` bez `endTime` dostaje koniec `start + durationMinutes`;
    - `normalizeDatabase`: brak `idleThresholdMinutes` → `0`; `5` zostaje; `7` → `0`;
    - `ICON_PATHS.info` istnieje; w `release/Fokus.html` nie ma ciągów `Auto-pauza`, `180 * 60`, `window.prompt`, `pipWindow.prompt` ani `+${formatClock(`;
      są `id="settingsIdleThreshold"`, `id="cpsSuggestion"`, `id="cpsInfoBtn"`, `id="pipCustomTimerInput"`.
13. **Dokumentacja:** `CLAUDE.md`:
    - §1.5 „Wymóg w kodzie”: zegar liczy czas pracy od zera i pokazuje plan („17:40 / 30:00”) z paskiem postępu; po dojściu do planu pojedynczy sygnał (`Web Audio API`),
      `isOvertime = true`, zegar i pasek zielone (`emerald-500`), liczenie dalej („42:00 / 30:00”) bez żadnej automatycznej pauzy, aż do „Zakończ i zapisz”; do bazy łączny czas;
    - §1.5 nowy akapit „Bezczynność”: `IdleDetector` po zgodzie, próg 3 / 5 / 10 min (`db.idleThresholdMinutes`, 0 = wyłączone), przerwa od ostatniej aktywności,
      sugestia przy zapisie (spotkania z kalendarza + nieaktywność, bez podwójnego liczenia, tylko czas działania stopera), ikona „i” z godzinami; nigdy nie zatrzymuje stopera;
    - §6 pozycja o Overtime: „Stoper po dojściu do planu nie zatrzymuje się (także po wielu godzinach): liczy dalej na zielono (np. `42:00 / 30:00`)”;
    - §7 „Czas”: własny czas sesji 1–240 min w głównym oknie i PiP; §3.3: stan trwającej sesji obejmuje segmenty pracy i przerwy; §5: faktyczna liczba testów.
    `release/INSTRUKCJA_WDROZENIA.md`: nowa sekcja na górze `## 0m. Aktualizacja (grudzień 2026): stoper od zera, bez auto-pauzy, sugestia czasu po przerwach`
    (z informacją, że wykrywanie bezczynności trzeba włączyć w Ustawieniach i że może być niedostępne przy otwarciu z pliku albo przez zasady firmowe).

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `grep -c "http://\|https://" release/Fokus.html` porównane z `git show main:release/Fokus.html \| grep -c "http://\|https://"` | ta sama liczba | automat |
| K5 | `node --test tests/fokus-stoper.test.mjs` | kod wyjścia 0 | automat |
| K6 | `grep -n "confirm(\|prompt(\|alert(" release/Fokus.html \| grep -v "fokusConfirm\|fokusPrompt\|pipAsk\|fokusChoice"` | brak nowych trafień względem `main` | automat |
| K7 | `grep -c 'Auto-pauza\|180 \* 60\|window.prompt\|pipWindow.prompt\|+${formatClock(' release/Fokus.html` | `0` (na `main`: 9) | automat |
| K8 | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod wyjścia 0 | automat |
| K9 | Podgląd (`fokus-static`, baza demo, `writeDbNow` podmienione): (a) start 30 min → zegar `00:00 / 30:00`, potem rośnie; po ustawieniu `timer.targetEndTimestamp` w przeszłości (Overtime 12 min) zegar pokazuje `42:00 / 30:00` na zielono, pasek pełny i zielony, tytuł karty `42:00 / 30 · …`; (b) przy Overtime 181 min stoper nadal działa (`timer.running === true`); (c) z podstawionymi `timer.runSegments` i `timer.idlePeriods` oraz spotkaniem w `db.calendarEvents` jak w teście z makiety „Zakończ i zapisz” otwiera okno z „Sugerowany czas: 22 min”, polem 22, przycisk „i” rozwija trzy pozycje z godzinami; (d) Ustawienia → lista bezczynności → wybór „5 min”: w przeglądarce bez zgody status „Brak zgody przeglądarki” albo „Niedostępne w tej przeglądarce”, a wartość wraca do „Wyłączone” (bez błędów w konsoli); (e) w otwartym PiP „Inny czas…” → wpisanie 50 → plan 50 min; 300 → komunikat i bez zmiany | wszystkie przejścia działają | automat (przejście kroków w przeglądarce) |
| K10 | Zrzuty (jasny i ciemny motyw): kafelek 01 przed limitem i po limicie, okno zapisu z sugestią (zwinięte i z rozwiniętym „i”), sekcja „Wykrywanie bezczynności” w Ustawieniach | Maciek ocenia wygląd i teksty | ręczne |
| K11 | Na komputerze Maćka w pracy (Chrome/Edge, Fokus otwarty z pliku): Ustawienia → „5 min (zalecane)” → zgoda przeglądarki; sesja z ≥ 6 min bez myszy i klawiatury → „Zakończ i zapisz” pokazuje sugestię i godziny przerwy | Maciek potwierdza, że działa, albo że status to „Niedostępne” / „Brak zgody” | ręczne |

## Testy

- **Trwałe:** `tests/fokus-stoper.test.mjs` — wyświetlanie zegara (wariant B), sugestia czasu (spotkania i przerwy, bez podwójnego liczenia, bez pauz),
  spotkania sesji z kalendarza, migracja ustawienia, brak auto-pauzy i `prompt()`.

## Ryzyka i pytania otwarte

- `IdleDetector` może nie działać przy otwarciu z pliku albo przez zasady firmowe — funkcja przechodzi wtedy w „niedostępne”, a sugestia odejmuje tylko spotkania (K11 to sprawdzi).
- Spotkania z kalendarza to plan, nie pomiar: odwołane, a niewykreślone spotkanie da złą sugestię; dlatego to tylko sugestia, pole można zmienić, a obok jest „zmierzony”.
- Bez auto-pauzy zapomniany stoper bez włączonej bezczynności nalicza dużo czasu; okno korekty i tak się otworzy (Overtime ≥ 10 min), więc Maciek poprawi czas przy zapisie.
- Nowe pole w pliku bazy (`idleThresholdMinutes`) i nowe pola stanu stopera w `localStorage`: opcjonalne, z wartościami domyślnymi.
- Rozbieżność z §7 (bursztynowy baner w PiP) jest usuwana w kroku 9 — do zatwierdzenia przez Maćka razem ze specyfikacją.
- Brak pytań blokujących.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-16
