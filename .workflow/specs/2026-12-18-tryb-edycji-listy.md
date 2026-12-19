---
id: 2026-12-18-tryb-edycji-listy
status: zaliczona        # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-18-tryb-edycji-listy
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# Tryb edycji listy, Delete, kroki, historia i „Czekam na”

## Cel

Na liście „Wszystkie zadania” jest przycisk „Edytuj w tabeli”. Po jego włączeniu jedno kliknięcie w komórkę pozwala ją zmienić, a klawisz Delete usuwa albo porzuca zaznaczone zadanie, zawsze po potwierdzeniu.

W kafelku 01:
- kroki można przemianować dwuklikiem i przestawiać strzałkami;
- krok z fokusem usuwa się klawiszem Delete, z opcją „Cofnij”;
- Historia zmian jest zwarta.

Widok „Czekam na” pokazuje, na kogo czekasz i od ilu dni roboczych.

## Kontekst

- **Skąd zadanie.** To druga część przeglądu aplikacji (2026-12-16/18). Maciek prosił o:
  - tryb edycji włączany przyciskiem na bieżącym widoku listy, a nie osobny widok;
  - klawisz Delete do usuwania;
  - punkty D15–D17 z przeglądu.

  Część pierwsza („Klawiatura i poprawki”) jest w `main` (PR #19).
- **Numery linii** („ok. N”) dotyczą `main` po PR #19.
- **Lista „Wszystkie zadania”:**
  - stan listy to `allTasksState` (ok. 6603), a rysowanie to `renderAllTasksBento()` (ok. 7058);
  - wiersz `<tr>` ma `ondblclick="openTaskModal(...)"` i dymek „Podwójne kliknięcie: edytuj zadanie”. Ten tekst jest kotwicą w `tests/fokus-lista-kafelek.test.mjs`, więc musi zostać w kodzie;
  - menu ••• to `renderTaskRowMenu` (ok. 6912), a akcje uruchamia `runTaskRowAction`;
  - przycisk gęstości to `toggleAllTasksDensity`, ok. 7110.
- **Zapis zmian z formularza** (`saveTaskFromModal`, ok. 10969):
  - tytuł, osoba (`requesterPersonId` i `personId`), kategoria i estymacja zmieniają się bez wpisu w historii;
  - pilność i ważność zmieniają się przez `applyTaskPriorityChanges(t, changes, {})` (ok. 10254), bez okna, z wpisem;
  - zmiana terminu otwiera okno Dupochronu: `openDupochronModal(id, 'DEADLINE', prefill)` (ok. 10426). Bez `fromForm` przycisk „Zamknij” anuluje.
- **Wyszukiwarka osób:**
  - `renderPersonDropdown(prefix)` (ok. 9360) i `handlePersonSearchKeydown(prefix, e)` działają dla dowolnego prefiksu z elementami `<prefix>PersonSearch`, `<prefix>PersonId` i `<prefix>PersonDropdown`;
  - `createPersonInline(prefix, name)` dodaje osobę.
- **Usuwanie zadań:**
  - `taskHasHistory(t)` (ok. 11114) jest prawdą, gdy zadanie ma wpis inny niż `CREATED` albo sesję czasu;
  - `deleteTaskFromModal` (ok. 11121) usuwa tylko zadanie bez historii, po `fokusConfirm`;
  - `dropTask(id)` (ok. 10062) porzuca zadanie z powodem przez `fokusPrompt`;
  - zasada z CLAUDE.md §7: zadanie z historią można wyłącznie porzucić.
- **Kroki w kafelku 01** (`renderCard01StepsAndNotes`, ok. 6347):
  - kliknięcie w wiersz przełącza krok (`toggleMilestone`), a ten dopisuje wpis `MILESTONE_DONE`;
  - „×” po najechaniu usuwa krok od razu, bez potwierdzenia i bez cofnięcia (`deleteMilestone`, ok. 9800);
  - funkcja `editMilestone(taskId, id, title)` (ok. 9786) istnieje, ale w oknie głównym nic jej nie używa;
  - kolejność wyświetlania wylicza `arrangeMilestonesForDisplay`.
- **Historia w kafelku 01** (`renderCard01AuditHistory`, ok. 6416):
  - każdy wpis jest kartą z tłem;
  - lista ma własne przewijanie `max-h-[260px]` wewnątrz przewijanego kafelka;
  - typy wpisów: `CREATED`, `STATUS_CHANGED`, `MILESTONE_DONE`, `DUE_DATE_CHANGED`, `URGENCY_CHANGED`, `IMPORTANCE_CHANGED`, `ASAP_SET`, `ASAP_CLEARED`, `GOAL_CHANGED`, `MANUAL_NOTE`.
- **„Czekam na” na liście:**
  - pigułka statusu pokazuje „Czekam na · <data przypomnienia>”;
  - osoba i powód są tylko w dymku (`showWaitingTip`);
  - dane: `waitingFor.personId` albo `waitingForPersonId`, `waitingFor.sinceISO` albo `waitingSince` (znacznik czasu ISO), `waitingFor.followUpDate`.
- **Dni robocze:** `countBusinessDays(todayISO, dueISO, freeDaysSet)` dla dat w przeszłości zwraca liczbę ujemną.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/fokus-tryb-edycji.test.mjs` (nowy)
- `tests/load-fokus.mjs` (dopisanie nowych czystych funkcji do `FUNCTIONS`)
- `CLAUDE.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Macierz Eisenhowera, okienko PiP i formularz zadania zostają bez zmian. Wyjątek: wspólne funkcje z kroku 9.
- Tryb edycji nie zmienia ASAP ani Mój Dzień. Są do tego przełączniki w kolumnie „Akcje”.
- Tryb edycji nie zmienia cyklu, celu, kroków ani notatek. Do nich jest formularz (dwuklik albo •••).
- Bez nowych pól w pliku bazy i bez migracji.
- Treść i kolejność wpisów historii się nie zmieniają (append-only). Zmienia się tylko wygląd listy wpisów.

## Kroki

1. **Gałąź:** `git switch -c zadanie/2026-12-18-tryb-edycji-listy` z `main`. Robi to orkiestrator.

2. **Czyste funkcje** (do `FUNCTIONS` w `tests/load-fokus.mjs`):
   - `INLINE_EDIT_FIELDS = ['title', 'person', 'category', 'urgency', 'importance', 'dueDate', 'estimate']` (stała).
   - `getNextInlineEditField(field, dir)`:
     - zwraca następne (`dir = 1`) albo poprzednie (`dir = -1`) pole z `INLINE_EDIT_FIELDS`;
     - poza zakresem albo dla nieznanego pola zwraca `null`.
   - `canInlineEditCell(task, field)`:
     - `false` dla zadania `DONE` albo `DROPPED`;
     - `false` dla `field === 'urgency'` przy `task.isAsap` (zadanie ASAP jest zawsze pilne);
     - `false` dla pola spoza `INLINE_EDIT_FIELDS`;
     - w pozostałych przypadkach `true`.
   - `clampEstimateMinutes(value)`:
     - liczba całkowita z przedziału 1–240 (wartości większe i mniejsze są przycinane);
     - `null` dla pustej wartości albo nieliczby.
   - `moveMilestoneInList(milestones, id, targetId)`:
     - zwraca nową tablicę, w której kroki `id` i `targetId` zamieniły się miejscami;
     - gdy któregoś nie ma albo `id === targetId`, zwraca kopię bez zmian;
     - nie modyfikuje wejścia.
   - `isDupochronAuditEntry(log)`: `true`, gdy wpis ma `initiatedByPersonId` albo `changeType` jest `DUE_DATE_CHANGED` lub `ASAP_SET`.
   - `isImportantAuditEntry(log)`: `false` tylko dla `changeType === 'MILESTONE_DONE'`.
   - `getWaitingSinceLabel(task, todayISO, freeDaysSet = null)`:
     - `''` dla zadania bez statusu `WAITING_FOR` albo bez daty początku (`waitingFor.sinceISO` lub `waitingSince`);
     - datę początku przelicz na lokalną datę `RRRR-MM-DD` przez `toLocalDateISO`;
     - N = `-countBusinessDays(todayISO, data, freeDaysSet)`;
     - N ≤ 0 → `'od dziś'`, N = 1 → `'od 1 dnia rob.'`, w pozostałych przypadkach `'od N dni rob.'`.

3. **Przycisk trybu edycji:**
   - w nagłówku karty „Wszystkie zadania”, przed przyciskiem gęstości, dodaj `id="allTasksEditModeBtn"`;
   - wyłączony: pigułka jak przycisk gęstości (`bg-[#F5F5F7] dark:bg-[#2C2C2E]`, bez `font-mono`), `icon('pencil')` i tekst „Edytuj w tabeli”;
   - włączony: pigułka aktywna jak wybrany widok (`bg-[#1D1D1F] text-white dark:bg-white dark:text-[#1D1D1F]`) z tekstem „Zakończ edycję”;
   - stan trzymaj w `allTasksState.editMode` (tylko w pamięci, domyślnie `false`);
   - włączony tryb zamienia podtytuł karty na: „Kliknij komórkę, aby ją zmienić · Enter zapisuje · Esc anuluje · Tab następna komórka · Delete usuwa zaznaczone zadanie”;
   - wyłączenie trybu zamyka edytor bez zapisu i czyści zaznaczenie wiersza.

4. **Komórki w trybie edycji:**
   - **Pola komórek:** komórki pól z `INLINE_EDIT_FIELDS`, dla których `canInlineEditCell` zwraca `true`:
     - mają `onmousedown` (lewy przycisk) → `startInlineEdit(taskId, field)`;
     - mają tło najechania `hover:bg-black/[0.04] dark:hover:bg-white/[0.06]`;
     - mają kursor: `cursor-text` dla tytułu, osoby, terminu i czasu, `cursor-pointer` dla kategorii, pilności i ważności;
     - mają `title="Kliknij, aby zmienić"`.
   - **Pilność przy ASAP:** komórka pilności zadania ASAP ma dymek „Zadanie ASAP jest zawsze pilne — wyłącz ASAP w kolumnie Akcje”.
   - **Kliknięcie w wiersz:** każde kliknięcie w wiersz ustawia `allTasksState.selectedTaskId`. Zaznaczony wiersz ma tło `bg-black/[0.04] dark:bg-white/[0.06]`.
   - **Komórka Status:** kliknięcie otwiera to samo menu co ••• (`allTasksState.rowMenuTaskId = id`).
   - **Dwuklik:** w trybie edycji `ondblclick` na wierszu nic nie robi. Formularz otwiera „Edytuj” w •••.
   - **Poza trybem edycji** lista działa jak dziś.

5. **Edytor komórki** (`allTasksState.inlineEdit = { taskId, field, draft }`):
   - **Start:** `startInlineEdit` najpierw zatwierdza otwarty edytor (`commitInlineEdit`), potem otwiera nowy z wartością bieżącą jako `draft`, rysuje listę i ustawia fokus w edytorze (kursor na końcu tekstu).
   - **Zachowanie wpisu przy ponownym rysowaniu:** `draft` aktualizuje się przy każdej zmianie. `renderApp()` w widoku listy przy otwartym edytorze rysuje go z `draft` i przywraca fokus, więc ponowne rysowanie nie gubi wpisu.
   - **Edytor `id="inlineEditInput"`, z atrybutem `data-edit-key="<taskId>:<field>"`:**
     - tytuł → `input type="text"` (`w-full`);
     - osoba → pole wyszukiwania z prefiksem `ie` (`iePersonSearch`, `iePersonId`, `iePersonDropdown`), `w-36`. Lista podpowiedzi jest `position: fixed` pod polem (nad nim, gdy brakuje miejsca), `z-50`, szerokości co najmniej 14rem, żeby karta z `overflow-hidden` jej nie ucinała;
     - kategoria → `select`: „Bez kategorii” plus kategorie, `max-w-[8rem]`;
     - pilność → `select` Pilne / Niepilne;
     - ważność → `select` Ważne / Nieważne;
     - termin → `input type="date"`, `w-[8.5rem]`;
     - czas → `input type="number" min="1" max="240"`, `w-16 font-mono`, z dopiskiem „min”.
   - **Wygląd edytora:** `text-xs px-2 py-1 rounded-lg bg-[#F5F5F7] dark:bg-[#2C2C2E] focus:outline-none focus:ring-2 focus:ring-black/10 dark:focus:ring-white/20`. Edytor nie może poszerzyć tabeli ponad szerokość karty przy 1280 px (K8).
   - **Klawisze:**
     - **Enter** zatwierdza i zamyka edytor. W polu osoby, gdy lista podpowiedzi jest otwarta, najpierw działa `handlePersonSearchKeydown` (wybór osoby), a dopiero następny Enter zatwierdza;
     - **Esc** zamyka edytor bez zmian, z `stopPropagation`. W polu osoby otwarta lista zamyka się pierwsza;
     - **Tab / Shift+Tab** zatwierdzają i otwierają edytor następnego / poprzedniego pola tego wiersza (`getNextInlineEditField`), z pominięciem pól, dla których `canInlineEditCell` zwraca `false`. Robią `preventDefault`. Za ostatnim polem edytor się zamyka. Jeśli zatwierdzenie otworzyło okno Dupochronu albo zadanie zniknęło z listy (filtr), edytor się zamyka;
     - **`select`:** zmiana wartości (`change`) od razu zatwierdza.
   - **Utrata fokusu (`blur`)** zatwierdza, ale tylko gdy `data-edit-key` edytora jest równy bieżącemu `inlineEdit` i element jest jeszcze w dokumencie. Blur starego edytora po przerysowaniu nie zapisuje drugi raz.

6. **Zatwierdzenie** (`commitInlineEdit()`): zaczyna się od `requireDb()`. Gdy wartość się nie zmieniła, tylko zamyka edytor. W pozostałych przypadkach:
   - **tytuł:** pusty po `trim()` → bez zmian; inaczej `t.title`;
   - **osoba:**
     - wybrana osoba (`iePersonId`) → `t.requesterPersonId` i `t.personId`;
     - puste pole → oba `null` („puste = bez osoby”);
     - wpisany tekst bez wybranej osoby → bez zmian;
   - **kategoria:** `t.categoryId` (pusta wartość → `null`);
   - **pilność:** `applyTaskPriorityChanges(t, { urgencyTag }, {})`;
   - **ważność:** `applyTaskPriorityChanges(t, { importance }, {})`;
   - **termin:**
     - nowa data (pusta = `null`) różna od `t.dueDate` → zamknij edytor i otwórz `openDupochronModal(t.id, 'DEADLINE', { dueDate, urgencyTag: t.urgencyTag, importance: t.importance, isAsap: !!t.isAsap })`;
     - termin zapisuje się dopiero po „Zapisz w historii” albo „Pomiń powód”; „Zamknij” anuluje;
   - **czas:** `clampEstimateMinutes(draft)`; `null` → bez zmian; inaczej `t.estimatedMinutes`;
   - po zmianie `saveDatabase()` i `renderApp()`, bez powiadomienia.

7. **Delete na liście:**
   - **Kiedy działa:** w globalnym `keydown` klawisz `Delete` albo `Backspace`, gdy jednocześnie:
     - `db.activeView === 'ALL_TASKS'`;
     - `allTasksState.editMode`;
     - jest `allTasksState.selectedTaskId`;
     - żadne okno nie jest otwarte;
     - fokus nie jest w polu tekstowym, `select` ani `contenteditable`.

     Wtedy wywołaj `deleteOrDropTask(id)` z `preventDefault()`.
   - **`deleteOrDropTask(id)`:**
     - zadanie `DONE` albo `DROPPED` → powiadomienie „Ukończonych i porzuconych zadań nie usuwa się” i koniec;
     - `taskHasHistory(t)` → `dropTask(id)`. Okno z powodem jest potwierdzeniem;
     - zadanie bez historii → `fokusConfirm('Zadanie nie ma jeszcze historii ani sesji. Tej operacji nie można cofnąć.', { title: 'Usunąć zadanie?', confirmLabel: 'Usuń', danger: true })`, potem usuń z `db.tasks`;
     - jeśli usunięte zadanie było `db.selectedTaskId`, ustaw pierwsze z Mój Dzień albo `null`;
     - na koniec `saveDatabase()`, „Usunięto zadanie” i `renderApp()`.
   - **Bez zmian:** `deleteTaskFromModal` zostaje.

8. **Esc:** w globalnym `keydown` przed obecnymi sprawdzeniami:
   - otwarty edytor komórki → zamknij go bez zmian;
   - zaznaczony wiersz w trybie edycji (bez otwartego menu i okna) → wyczyść zaznaczenie.

   Esc nie wyłącza trybu edycji.

9. **Kroki w kafelku 01** (tylko okno główne, PiP bez zmian):
   - **Fokus i klawisze:**
     - wiersz kroku dostaje `tabindex="0"` i pierścień `focus-visible:ring-2 focus-visible:ring-black/10 dark:focus-visible:ring-white/20` (bez obrysu przy kliknięciu myszą);
     - Enter albo spacja na wierszu z fokusem przełącza krok;
     - Delete albo Backspace na wierszu z fokusem usuwa krok przez `deleteMilestoneWithUndo`.
   - **Usuwanie z cofnięciem:** nowa `deleteMilestoneWithUndo(taskId, milestoneId)`:
     - usuwa krok jak `deleteMilestone`;
     - pokazuje `showToast('Usunięto krok', { actionLabel: 'Cofnij', onAction })`;
     - „Cofnij” wstawia ten sam obiekt kroku (to samo `id`, `title`, `isDone`) z powrotem na ten sam indeks i zapisuje.

     Przycisk „×” też używa tej funkcji. Usunięcie kroku nadal nie tworzy wpisu w historii.
   - **Zmiana nazwy dwuklikiem:**
     - dwuklik na tytule kroku zamienia tytuł w pole tekstowe (`id="stepRenameInput"`);
     - Enter albo utrata fokusu zapisują przez `editMilestone`, a pusta nazwa nic nie zmienia;
     - Esc anuluje, z `stopPropagation`.
     - Żeby dwuklik nie przełączał kroku dwa razy (dwa wpisy `MILESTONE_DONE`), pojedyncze kliknięcie w tytuł przełącza krok z opóźnieniem 250 ms (`STEP_CLICK_DELAY_MS`), które dwuklik anuluje. Kliknięcie w kółko przełącza od razu, jak dziś.
   - **Przestawianie:**
     - po najechaniu (`group-hover`), obok „×”, widoczne są przyciski ↑ i ↓ w stylu strzałek ze Słowników, z `title` „Przesuń wyżej” i „Przesuń niżej”;
     - przesuwają krok o jedną pozycję w kolejności wyświetlanej (`arr.visible`): zamieniają go miejscami w danych z sąsiadem w tej kolejności, przez `moveMilestoneInList`, potem `saveDatabase()` i `renderApp()`;
     - ↑ przy pierwszym i ↓ przy ostatnim widocznym kroku mają `disabled` i `opacity-30`;
     - kroki w zwiniętej grupie „Wykonane” nie mają strzałek;
     - przestawienie nie tworzy wpisu w historii;
     - pierścień fokusu wraca na przesunięty krok.

10. **Historia zmian w kafelku 01** (`renderCard01AuditHistory`):
    - pole „Dodaj notatkę do historii” zostaje;
    - nad listą przełącznik-pigułka „Tylko ważne zmiany” (`id="historyImportantToggle"`, stan w pamięci, domyślnie wyłączony, `title="Ukrywa odhaczanie kroków"`);
    - po włączeniu przełącznika lista pokazuje tylko wpisy z `isImportantAuditEntry`;
    - **wpis** to wiersz, a nie karta:
      - `flex gap-3 py-1.5 border-b border-black/[0.04] dark:border-white/[0.05]`;
      - z lewej data `dd.mm HH:MM`: `font-mono text-[11px] text-zinc-400 shrink-0`;
      - z prawej opis. Przy zmianie wartości: „Pole: stara → nowa”, ze starą przekreśloną `text-zinc-400` i nową w `font-mono`, jak dziś. W pozostałych przypadkach `reasonComment`;
      - osoba (`initiatedByPersonId`) po opisie jako „· Imię” w `text-zinc-500`;
    - **wpis Dupochronu** (`isDupochronAuditEntry`):
      - opis w `font-medium text-[#1D1D1F] dark:text-white`, pozostałe wpisy `text-zinc-600 dark:text-zinc-300`;
      - przy zmianie wartości z `reasonComment` powód jest w drugiej linii (`text-[11px] text-zinc-500`);
      - bez kolorowych teł i etykiet;
    - usuń wewnętrzne `max-h-[260px] overflow-y-auto`, bo przewija kafelek;
    - komunikat przy braku wpisów zostaje, a przy włączonym filtrze bez wyników: „Brak ważnych zmian.”

11. **„Czekam na” w kolumnie Status:**
    - gdy bieżące filtry statusu to dokładnie `['WAITING_FOR']` (np. widok „Czekam na”), pod pigułką „Czekam na · data” jest druga linia `text-[11px] text-zinc-400 truncate max-w-[12rem]`;
    - jej treść to „<osoba> · <getWaitingSinceLabel>”. Bez osoby zostaje sama etykieta, a przy pustej etykiecie sama osoba;
    - w innych widokach kolumna wygląda jak dziś;
    - dymek z osobą i powodem zostaje.

12. **Budowanie i testy:** po nowych klasach `npm run build:css`, potem `npm test`.

13. **Testy** w `tests/fokus-tryb-edycji.test.mjs`:
    - `getNextInlineEditField`:
      - `('title', 1)` → `'person'`;
      - `('estimate', 1)` → `null`;
      - `('title', -1)` → `null`;
      - `('dueDate', -1)` → `'importance'`;
      - `('x', 1)` → `null`;
    - `canInlineEditCell`:
      - `DONE` + `'title'` → `false`;
      - `TODO` + `isAsap` + `'urgency'` → `false`;
      - `TODO` + `isAsap` + `'importance'` → `true`;
      - `TODO` + `'status'` → `false`;
    - `clampEstimateMinutes`:
      - `'40'` → `40`;
      - `'0'` → `1`;
      - `'999'` → `240`;
      - `''` → `null`;
      - `'abc'` → `null`;
    - `moveMilestoneInList`:
      - zamiana dwóch kroków;
      - nieznane `id` → ta sama kolejność;
      - wejście niezmienione;
    - `isDupochronAuditEntry`:
      - `DUE_DATE_CHANGED` → `true`;
      - `MILESTONE_DONE` bez osoby → `false`;
      - `STATUS_CHANGED` z `initiatedByPersonId` → `true`;
    - `isImportantAuditEntry`:
      - `MILESTONE_DONE` → `false`;
      - `MANUAL_NOTE` → `true`;
    - `getWaitingSinceLabel` z pustym zbiorem dni wolnych, dziś = środa:
      - początek dziś → `'od dziś'`;
      - wtorek → `'od 1 dnia rob.'`;
      - poprzedni piątek → `'od 3 dni rob.'`;
      - status `TODO` → `''`;
    - w `release/Fokus.html` są `id="allTasksEditModeBtn"`, „Edytuj w tabeli”, „Tylko ważne zmiany”, `deleteMilestoneWithUndo`, `STEP_CLICK_DELAY_MS`, `id="stepRenameInput"`;
    - źródło `deleteOrDropTask` zawiera `taskHasHistory`, `dropTask` i `fokusConfirm`;
    - przycisk „×” kroku w oknie głównym wywołuje `deleteMilestoneWithUndo`, a nie samo `deleteMilestone`;
    - w źródle `renderCard01AuditHistory` nie ma `max-h-[260px]`.

14. **Dokumentacja:**
    - `CLAUDE.md` §7:
      - „Lista „Wszystkie zadania”” — tryb „Edytuj w tabeli” (jedno kliknięcie w komórkę; termin przez Dupochron; pilność i ważność z wpisem w historii; ASAP i Mój Dzień tylko przełącznikami; Delete na zaznaczonym wierszu: bez historii usuń po potwierdzeniu, z historią porzuć z powodem);
      - „Skróty” — Delete;
      - „Wykonane kroki milowe” — wyjątek: kolejność kroków w danych zmienia się wyłącznie przez ręczne przestawienie ↑↓, a zmiana nazwy dwuklikiem;
      - „Czekam na” — druga linia w widoku „Czekam na”;
    - `CLAUDE.md` §5: aktualna liczba testów;
    - `release/INSTRUKCJA_WDROZENIA.md`: sekcja na górze `## 0p. Aktualizacja (grudzień 2026): tryb edycji listy`, bez zmian w pliku bazy.

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `grep -c "http://\|https://" release/Fokus.html` porównane z `git show main:release/Fokus.html \| grep -c "http://\|https://"` | ta sama liczba | automat |
| K5 | `node --test tests/fokus-tryb-edycji.test.mjs` | kod wyjścia 0 | automat |
| K6 | `awk '/FOKUS-TAILWIND:START/{s=1} /FOKUS-TAILWIND:END/{s=0;next} !s' release/Fokus.html \| grep -c "blue-\|purple-"` | `0` | automat |
| K7 | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod wyjścia 0 | automat |
| K8 | Podgląd (`fokus-static`, baza demo, `writeDbNow` podmienione, 1280×800) — punkty (a)–(n) w tabeli pod spodem | wszystkie punkty spełnione | automat (przejście kroków w przeglądarce) |
| K9 | Zrzuty (jasny i ciemny motyw, 1280×800): lista w trybie edycji z otwartym edytorem tytułu i zaznaczonym wierszem; edytor osoby z listą podpowiedzi; kafelek 01 z krokiem po najechaniu (↑ ↓ ×) i z polem zmiany nazwy; Historia zmian (wszystkie i „Tylko ważne zmiany”); widok „Czekam na” z drugą linią | Maciek ocenia wygląd i teksty | ręczne |

**Punkty K8:**

| Punkt | Co sprawdzić |
| --- | --- |
| (a) | „Edytuj w tabeli” → przycisk ma tekst „Zakończ edycję”, podtytuł zawiera „Enter zapisuje”. Kliknięcie w tytuł zadania → `#inlineEditInput` z fokusem. Zmiana tytułu + Enter → `t.title` zmieniony, edytor zamknięty. |
| (b) | Tytuł: wpisanie tekstu + Esc → tytuł bez zmian. Tab z tytułu → edytor osoby (`iePersonSearch` z fokusem). |
| (c) | Osoba: wpisanie „g”, ↓, Enter (wybór), Enter (zapis) → `requesterPersonId` i `personId` drugiej podpowiedzi. Wyczyszczenie pola + Enter → oba `null`. |
| (d) | Kategoria, pilność i ważność: zmiana w `select` → wartość zapisana; dla pilności i ważności w `auditLog` przybywa wpis `URGENCY_CHANGED` / `IMPORTANCE_CHANGED` i nie otwiera się żadne okno. Zadanie ASAP: kliknięcie w komórkę pilności nie otwiera edytora. |
| (e) | Termin: nowa data + Enter → otwiera się okno Dupochronu z „Zamknij”; „Zamknij” → `dueDate` bez zmian; ponownie + „Zapisz w historii” → `dueDate` zmieniony, wpis `DUE_DATE_CHANGED`. |
| (f) | Czas: `999` + Enter → `estimatedMinutes === 240`. |
| (g) | Dwa szybkie przełączenia edytora (kliknięcie w tytuł, potem w czas innego wiersza) → pierwszy edytor zatwierdzony raz, `auditLog` bez zdublowanych wpisów, drugi edytor otwarty. W trybie edycji przy otwartym edytorze tytułu `scrollWidth <= clientWidth` kontenera `overflow-x-auto` tabeli. |
| (h) | Delete: zaznaczony wiersz nowo utworzonego zadania (`createTask`, bez historii) + `Delete` → okno „Usunąć zadanie?”; „Usuń” → zadania nie ma w `db.tasks`. Zaznaczone zadanie z historią + `Delete` → okno porzucenia z powodem; potwierdzenie → status `DROPPED`, zadanie nadal w `db.tasks`. Bez trybu edycji `Delete` nic nie robi. |
| (i) | Esc przy otwartym edytorze → edytor zamknięty, tryb edycji włączony. „Zakończ edycję” → brak edytora i zaznaczenia; dwuklik w wiersz znowu otwiera formularz. |
| (j) | Kafelek 01: krok z fokusem (Tab) + `Delete` → krok znika, powiadomienie z „Cofnij”; „Cofnij” → krok wraca na to samo miejsce z tym samym `id`. „×” działa tak samo. |
| (k) | Dwuklik na tytule kroku → `#stepRenameInput`; nowa nazwa + Enter → nazwa zmieniona, liczba wpisów `MILESTONE_DONE` bez zmian, `isDone` bez zmian. Pojedyncze kliknięcie w tytuł → po ok. 250 ms krok przełączony. |
| (l) | ↓ przy pierwszym kroku → kolejność w `t.milestones` zamieniona z drugim krokiem, bez nowego wpisu w `auditLog`; ↑ przy pierwszym widocznym kroku ma `disabled`. |
| (m) | Historia zmian: wpisy w wierszach (brak `max-h-[260px]`); „Tylko ważne zmiany” → wpisy `MILESTONE_DONE` niewidoczne, wpis `DUE_DATE_CHANGED` widoczny i pogrubiony. Kafelek 01: każdy element `main .overflow-y-auto` ma `scrollWidth <= clientWidth`. |
| (n) | Widok „Czekam na” z zadaniem czekającym (osoba i `sinceISO` sprzed 2 dni roboczych) → druga linia w kolumnie Status zawiera nazwisko i „od 2 dni rob.”. W widoku „Aktywne” drugiej linii nie ma. Brak błędów w konsoli przez całe przejście. |

## Testy

- **Trwałe:** `tests/fokus-tryb-edycji.test.mjs`. Sprawdza:
  - kolejność pól i dostępność komórek;
  - przycinanie estymacji;
  - przestawianie kroków;
  - klasyfikację wpisów historii;
  - etykietę „od N dni rob.”;
  - obecność trybu edycji, cofania usunięcia kroku i reguły Delete (`taskHasHistory` → porzucenie).

## Ryzyka i pytania otwarte

- **Delete i Backspace.** Na klawiaturze Maca klawisz „delete” wysyła `Backspace`, dlatego oba klawisze działają tylko poza polami tekstowymi i zawsze z potwierdzeniem. Nie ma skrótu, który usuwa bez pytania.
- **Opóźnienie 250 ms** przy kliknięciu w tytuł kroku. Bez niego dwuklik przełączałby krok dwa razy i dopisywał dwa wpisy do historii, której nie da się wyczyścić. Kliknięcie w kółko działa od razu.
- **Kolejność kroków w danych.** Przestawienie strzałkami zmienia kolejność w pliku bazy. To świadomy wyjątek od reguły „kolejność w danych się nie zmienia” (dopisany w CLAUDE.md). Odhaczanie dalej jej nie zmienia.
- **Tryb edycji tylko w pamięci.** Po przeładowaniu aplikacji jest wyłączony.
- Brak zmian w pliku bazy. Brak pytań blokujących.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-18
