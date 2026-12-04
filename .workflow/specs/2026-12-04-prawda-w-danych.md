---
id: 2026-12-04-prawda-w-danych
status: w realizacji            # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-04-prawda-w-danych
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# Pakiet 1/7: prawda w danych (Wigilia, wpisy Dupochronu, ukończenie, zapis)

## Cel

Odliczanie dni roboczych, historia zmian (Dupochron) i zapis bazy mówią prawdę: Wigilia jest dniem wolnym,
wpisy o zmianie statusu podają rzeczywisty poprzedni status, przywrócenie ukończonego zadania nie udaje
„odblokowania”, ukończenie można cofnąć, a nieudany zapis nie znika po cichu. Musi być gotowe przed 24.12.2026.

## Kontekst

Ustalenia z rad UX i sparingu z Maćkiem (2026-12-04), punkty A1–A5. Kolejność pakietów: 1 (ten) → 2 kolejka Mój Dzień
i limit → 3 Plan dnia i drobne → 4 „Czekam na” w liście → 5 archiwizacja osób → 6 serie cykliczne → 7 macierz.
Każdy pakiet startuje z `main` po scaleniu poprzedniego.

Stan w `release/Fokus.html` (numery linii przybliżone):
- `getPolishHolidayDetails` (~1814) nie ma 24 grudnia. Od 2025 r. Wigilia jest ustawowo wolna (Dz.U. 2024 poz. 1965).
- `completeTask` (~8721) zapisuje na sztywno `oldValue: 'W toku'` (~8735), nie zwraca uwagi na trwający stoper (`timer`)
  i po ukończeniu pokazuje zwykły `showToast` bez cofnięcia. Dla zadania cyklicznego tworzy klon z nowym id (~8741–8764).
- To samo `oldValue: 'W toku'` jest przy przejściu w „Czekam na” w oknie głównym (~9223) i w PiP (~3362).
- Menu wiersza: `runTaskRowAction` (~5985) dla `REOPEN` wywołuje `unblockWaitingTask(taskId, false)` także dla zadań
  ukończonych (pozycja „Przywróć do pracy”, ~5998). `unblockWaitingTask` (~8911) zapisuje wtedy fałszywy wpis
  „Czekam na: <osoba> → Odblokowane” z powodem „Otrzymano wymagany wsad / odpowiedź” i nie czyści `completedAt`.
- PiP ma już wzór pytania o czas stopera: `settleTimerBeforeLeavingTask` (~3288, przyciski: zapisz / bez zapisu / anuluj).
- Zapis: `queueFlush` (~1703) zeruje `saveTimer` przed zapisem; `writeDbNow` przy błędzie innym niż uprawnienia pokazuje
  „Błąd zapisu (…) – ponowię przy następnej zmianie” (~1774), ale bez kolejnej zmiany nic się nie ponawia;
  `beforeunload` (~1794) sprawdza tylko `saveTimer`, więc po nieudanym zapisie zamknięcie karty nie ostrzega.
- Notatki (~8702) pokazują „Zapisano HH:MM”, zanim zapis się wykona.
- Komentarz skrótów (~11025) mówi „1-7”, a widoków jest 8.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs` (zmiany w istniejących i nowe pliki testów)
- `release/INSTRUKCJA_WDROZENIA.md` (wpis w changelogu)

### Poza zakresem

- Zmiany wyglądu poza przyciskiem „Cofnij” w komunikacie (toast).
- Limit 6, kolejka Mój Dzień, okna Dupochronu przy pilności/ważności (pakiety 2–3).
- Synchronizacja dwóch komputerów (decyzja Maćka: aplikacja działa na jednym komputerze).
- Serie zadań cyklicznych (`seriesId`) — pakiet 6.

## Kroki

1. **Wigilia.** W `getPolishHolidayDetails(year)` dodaj `${year}-12-24` → `'Wigilia Bożego Narodzenia'` tylko dla `year >= 2025`.
2. **Etykieta statusu.** Dodaj czystą funkcję `getStatusLabel(task)` zwracającą: `TODO` → „Do zrobienia”, `IN_PROGRESS` → „W toku”,
   `WAITING_FOR` → „Czekam na: <canonicalName osoby blokującej>”, `DONE` → „Ukończone”, `DROPPED` → „Porzucone”.
   Użyj jej jako `oldValue` w `completeTask`, przy przejściu w „Czekam na” w oknie głównym i w PiP (wszystkie trzy miejsca
   z `oldValue: 'W toku'`). Etykietę liczysz przed zmianą statusu.
3. **Przywrócenie ukończonego zadania.** Dodaj funkcję `reopenDoneTask(taskId)`: status `TODO`, `completedAt`/`completedAtISO` = `null`,
   zadanie nie trafia do Mój Dzień, wpis w `auditLog` (`unshift`): `STATUS_CHANGED`, `oldValue: 'Ukończone'`, `newValue: 'Do zrobienia'`,
   `reasonComment: 'Przywrócono do pracy'`. W `runTaskRowAction` akcja `REOPEN` dla zadania `DONE` woła `reopenDoneTask`,
   dla `WAITING_FOR` dalej `unblockWaitingTask`.
4. **Klon cykliczny.** Przy ukończeniu zadania cyklicznego zapisz na zadaniu ukończonym opcjonalne pole `recurrenceNextTaskId` = id klonu.
   Przy przywróceniu (krok 3) i przy cofnięciu (krok 6): jeśli klon istnieje, ma w `auditLog` tylko wpis `CREATED` i nie ma żadnej sesji
   w `db.timeLogs` — usuń go z `db.tasks` i wyczyść `recurrenceNextTaskId`. W przeciwnym razie klon zostaje, a toast mówi
   „Kolejny cykl ma już historię — zostaje na liście”.
5. **Ukończenie przy trwającym stoperze.** Jeśli `timer.taskId === taskId` i stoper ma zmierzony czas, przed ukończeniem w oknie głównym
   zapytaj własnym oknem (`fokusConfirm`/odpowiednik z trzema przyciskami, nigdy `confirm()`): „Zapisz X min i ukończ” / „Ukończ bez zapisu czasu” / „Anuluj”.
   Zapis i reset stopera jak w `settleTimerBeforeLeavingTask`. Anuluj = nic się nie zmienia.
6. **Cofnij po ukończeniu.** Rozszerz `showToast(msg, opts)` o opcjonalny przycisk akcji (`opts.actionLabel`, `opts.onAction`, `opts.durationMs`),
   zgodnie wstecz (bez `opts` działa jak dziś). Po ukończeniu (okno główne i PiP) toast „Zadanie ukończone” z przyciskiem „Cofnij” przez 6 s.
   Cofnięcie przywraca poprzedni status (z danymi `waitingFor`, jeśli zadanie czekało), `inMyDay`/`isMyDay`/`myDayOrder` i czyści `completedAt`;
   dopisuje wpis `STATUS_CHANGED` `Ukończone → <poprzednia etykieta>`, `reasonComment: 'Cofnięto ukończenie'` (wpis o ukończeniu zostaje — append-only);
   klon cykliczny jak w kroku 4. Sesje zapisane w kroku 5 zostają.
7. **Logika testowalna.** Zmiany danych z kroków 2–4 i 6 wydziel do czystych funkcji bez DOM (np. `getStatusLabel`, `reopenDoneTaskData(db, taskId)`,
   `undoCompleteTaskData(db, taskId, snapshot)`), wywoływanych przez funkcje UI. Dodaj je do `FUNCTIONS` w `tests/load-fokus.mjs`.
8. **Nieudany zapis.** Dodaj flagę `hasUnsavedChanges`: `true` w `saveDatabase()`, `false` dopiero po `writeDbNow()` zwracającym `true`
   oraz gdy użytkownik w oknie konfliktu wybierze wczytanie z dysku. `beforeunload` ostrzega, gdy `saveTimer || hasUnsavedChanges`.
   Po błędzie zapisu innym niż uprawnienia zaplanuj jedno ponowienie po 5 s (`saveTimer = setTimeout(queueFlush, 5000)`),
   a komunikat zmień na „Błąd zapisu (…) – ponowię za 5 s”.
9. **Notatki.** Wskaźnik w notatkach pokazuje „Zapisywanie…” po zmianie, a „Zapisano HH:MM” dopiero po udanym zapisie
   (aktualizuj go w tym samym miejscu co `setSaveIndicator`).
10. **Komentarz skrótów:** „1-8 = Widoki”.
11. Testy (sekcja „Testy”), wpis w `release/INSTRUKCJA_WDROZENIA.md`.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów; brak nowych adresów `http(s)://` | automat |
| K4 | `grep -c "oldValue: 'W toku'" release/Fokus.html` | `0` | automat |
| K5 | `grep -c "12-24" release/Fokus.html` | ≥ `1` | automat |
| K6 | `grep -c "action === 'REOPEN') unblockWaitingTask" release/Fokus.html` | `0` | automat |
| K7 | `node --test --test-name-pattern="Wigilia" tests/*.test.mjs` | `pass` ≥ 1, `fail 0` | automat |
| K8 | `node --test --test-name-pattern="przywróc\|Przywróc\|cofn\|Cofn" tests/*.test.mjs` | `pass` ≥ 3, `fail 0` | automat |
| K9 | `grep -c "hasUnsavedChanges" release/Fokus.html` | ≥ `3` | automat |
| K10 | Orkiestrator w podglądzie (kopia bazy demo spoza `release/`): ukończ zadanie → „Cofnij” → status i miejsce w Mój Dzień wracają, w Historii są oba wpisy; ukończ zadanie przy działającym stoperze → pojawia się pytanie o czas; „Przywróć do pracy” na ukończonym → wpis „Ukończone → Do zrobienia” | wszystkie trzy przejścia zgodne | kroki |
| K11 | Zrzut toastu z „Cofnij” w trybie jasnym i ciemnym | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** Wigilia (2026-12-24 i 2025-12-24 wolne, 2024-12-24 roboczy; odliczanie 23.12.2026 → 28.12.2026 pomija 24–27);
  `getStatusLabel` dla 5 statusów; `reopenDoneTaskData` (status, `completedAt`, wpis, brak Mój Dzień, usunięcie klonu bez historii,
  pozostawienie klonu z sesją); `undoCompleteTaskData` (powrót statusu i Mój Dzień, dwa wpisy w historii, append-only).

## Ryzyka i pytania otwarte

- Warstwa zapisu to obszar wrażliwy: ponowienie nie może zapisać pustej bazy ani działać równolegle (tylko przez `saveChain`).
- `completeTask` stanie się asynchroniczne (pytanie o stoper) — sprawdzić wszystkie wywołania (lista, Kafelek 01, PiP, skróty).

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-04
