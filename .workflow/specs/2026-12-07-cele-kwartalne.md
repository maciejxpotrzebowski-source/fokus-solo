---
id: 2026-12-07-cele-kwartalne
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-07-cele-kwartalne
galaz-bazowa: main
poprawki: 0
---

# Cele kwartalne: słownik, karta celu, przypisanie do zadań i raport

## Cel

Maciek zapisuje swoje cele kwartalne (opisowe, bez liczb) i przypisuje do nich zadania. Pod koniec okresu
pokazuje dla każdego celu, które zadania wykonał i ile czasu na nie poświęcił. Każdy cel ma własne notatki,
które można edytować w jednym oknie (karta celu), otwieranym jednym kliknięciem z zadania, raportu lub słownika.

## Kontekst

Ustalenia ze sparingu z Maćkiem (2026-12-07):
- Cele są opisowe (zadaniowe), nie liczbowe. **Brak miar liczbowych.**
- Jedno zadanie ma **najwyżej jeden cel** (`task.goalId`).
- Cel ma kwartał rozpoczęcia (do grupowania), status i notatki. Cel wielokwartalny albo niezrealizowany w kwartale
  to **jeden cel**, który zostaje aktywny, dopóki Maciek go nie zamknie. **Brak łańcuchów celów** i akcji „przenieś”.
- Cel zamknięty (zrealizowany / niezrealizowany) znika z wyboru w zadaniach — to jest „ograniczone tagowanie”
  celami z poprzednich okresów.
- **Brak podziału** na pracę „w kwartale” i „po kwartale”. Raport celów respektuje okres wybrany w Raportach,
  tak jak pozostałe sekcje.
- Jedno pole notatek (bez osobnego „rozliczenia”), bez historii zmian notatek.
- Notatki edytuje się w karcie celu otwieranej z: celu przy zadaniu (lista, Kafelek 01, formularz), wiersza w Raportach
  i wiersza w Słowniku. W PiP jest tylko wybór celu (bez karty).

Stan w `release/Fokus.html` (linie przybliżone):
- `DEFAULT_DB` (~1351) i `normalizeDatabase` (~1572): wzór dla nowej tablicy (`savedTaskViews`).
- Słowniki: `renderDictionariesBento` (~7179) — karty „Słownik Osób” i „Słownik Kategorii” w siatce `lg:grid-cols-2 gap-6`.
- Formularz zadania: pole `tmCategoryId` (~289), odczyt i zapis (~9762, ~9934–9995). PiP: `pipNtCategoryId` (~3970), `createTaskFromPiP` (~3506, ~4208).
- `createTask(data)` (~9372) — jedyne miejsce tworzenia zadań. `createExtraCycle` (~6087). Klon cykliczny w `completeTaskData` (~8939, kopia JSON całego zadania).
- Historia zmian: `applyTaskPriorityChanges` (~9290) — wzór wpisu (`changeType`, `fieldChanged`, `oldValue`, `newValue`); `formatAuditValue` (~2336) tłumaczy wartości przy wyświetlaniu.
- Lista: wiersz z kategorią (~6416–6455), filtry `ALL_TASKS_EMPTY_FILTERS` (~5837), `renderMultiFilter` (~6009), filtrowanie (~6070); macierz używa tych samych filtrów i widoków.
- Kafelek 01: `renderCard01ActiveTask` (~5367), kategoria ~5507.
- Raporty: `renderReportsBento` (~6730), zwijane sekcje `renderReportSectionHeader` / `toggleReportSection` (~6712), zakres `getCurrentReportRange()`, wzór czystej funkcji `computeSeriesReport(tasks, timeLogs, range)` (~6661).
- Ikony: `ICON_PATHS` (~1295).

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs` (nowy `tests/fokus-cele.test.mjs` i dostosowanie istniejących, jeśli wymagają)
- `CLAUDE.md` (§7 nowy punkt „Cele kwartalne”, anatomia zadania, §5 liczba testów)
- `release/INSTRUKCJA_WDROZENIA.md` (wpis w changelogu)

### Poza zakresem

- Miary liczbowe, wartości docelowe, odczyty postępu.
- Łańcuchy celów, przenoszenie celu na kolejny kwartał, podział „w kwartale / po kwartale”.
- Kilka celów na jedno zadanie.
- Historia zmian notatek celu.
- Karta celu w PiP; przypomnienia o celach w Planie dnia.
- Zmiany w `release/fokus-db-demo.json`.

## Kroki

1. **Model danych (zgodny wstecz).**
   - `DEFAULT_DB.goals: []`; w `normalizeDatabase`: gdy `goals` nie jest tablicą → `[]`. Niczego innego nie zmieniaj.
   - Cel: `{ id: generateId('goal'), name, quarter: 'RRRR-Qn', status: 'ACTIVE' | 'DONE' | 'NOT_DONE', notes: '', createdAt }`.
     Etykiety statusu: Aktywny / Zrealizowany / Niezrealizowany. Brak lub nieznany status przy wczytaniu = `ACTIVE`, brak `notes` = `''`.
   - Zadanie: opcjonalne `task.goalId` (brak = bez celu). Renderowanie zawsze przez `t.goalId || null`.
2. **Czyste funkcje (bez DOM), dodane do `FUNCTIONS` w `tests/load-fokus.mjs`:**
   - `getQuarterKey(dateISO)` → `'2026-Q4'` (lokalna data, bez UTC); `formatQuarterLabel('2026-Q4')` → `'Q4 2026'`.
   - `getGoal(goalId)` → cel albo obiekt zastępczy `{ isPlaceholder: true, name: 'Bez celu' }` (dla nieznanego id: „Nieznany cel”).
   - `getGoalPickerOptions(goals, currentGoalId)` → cele `ACTIVE` pogrupowane po `quarter` (od najnowszego kwartału),
     plus cel `currentGoalId`, jeśli jest zamknięty (żeby edycja zadania go nie gubiła).
   - `setTaskGoal(task, goalId)` → zmienia `task.goalId`; gdy wartość się zmienia, dopisuje na początek `auditLog` (`unshift`)
     wpis `GOAL_CHANGED`, `fieldChanged: 'Cel'`, `oldValue`/`newValue` = **id celu albo `null`** (nie nazwa, §3.1),
     `reasonComment: 'Zmiana celu'`. Zwraca liczbę wpisów (0/1). Bez okna Dupochronu.
     `formatAuditValue` dla `GOAL_CHANGED` pokazuje nazwę celu (`getGoal(id).name`), dla `null` „Bez celu”.
   - `getGoalReferences(database, goalId)` → liczba zadań z tym `goalId`.
   - `computeGoalReport(goals, tasks, timeLogs, range)` → dla każdego celu, który w okresie ma ukończone zadanie
     (`completedAt` w okresie) **lub** sesję z czasem > 0 (data sesji w okresie): `{ goal, doneTasks[], minutes }`;
     `minutes` = suma sesji w okresie wszystkich zadań celu. Sortowanie po `minutes` malejąco. `range.from === null` = cała historia.
3. **Przypisanie celu przy tworzeniu.** `createTask(data)` przyjmuje `data.goalId` (brak = bez celu, bez dodatkowego wpisu w historii).
   `createExtraCycle` przekazuje `goalId` zadania źródłowego. Klon cykliczny w `completeTaskData` dziedziczy `goalId` (sprawdź testem).
4. **Formularz zadania (okno główne).** Pole „Cel” (`tmGoalId`, `<select>` z `<optgroup>` dla kwartałów, pierwsza opcja „Bez celu”),
   opcje z `getGoalPickerOptions`. Obok pola mała ikona `target`, otwierająca kartę celu (gdy cel wybrany). Zapis istniejącego zadania
   zmienia cel wyłącznie przez `setTaskGoal`. Pole dodaj w istniejącym układzie formularza, bez przebudowy pozostałych pól.
5. **PiP.** Pole „Cel” (`pipNtGoalId`) w formularzu nowego zadania, te same opcje, przekazywane do `createTask`. Bez karty celu.
6. **Cel przy zadaniu.** W wierszu listy „Wszystkie zadania” i w Kafelku 01: jeśli zadanie ma cel — szary tekst
   (`text-zinc-500`) z ikoną `target` i nazwą celu, ucięty (`truncate`), bez tła, ramki i koloru (§2.4).
   Kliknięcie otwiera kartę celu (`event.stopPropagation()`, żeby nie uruchamiać akcji wiersza). Zadania bez celu nie pokazują nic.
   Ikona `target` (koncentryczne okręgi, linia jak pozostałe) dodana do `ICON_PATHS`.
7. **Karta celu (`goalModal`, okno przez `openModal`, nie szuflada).** Zawartość:
   - nazwa (edytowalna), kwartał rozpoczęcia (lista: 4 kwartały wstecz do 1 w przód względem bieżącego, plus obecna wartość), status (lista 3 statusów);
   - **notatki** (`textarea`) z autozapisem: `saveDatabase()` po zmianie, wskaźnik „Zapisywanie…” → „Zapisano HH:MM” po udanym zapisie
     (jak notatki zadania);
   - lista zadań celu: najpierw niezakończone, potem ukończone (z datą ukończenia, `font-mono`); kliknięcie zadania otwiera formularz zadania;
   - łączny czas wszystkich sesji zadań celu (`font-mono`);
   - „Usuń cel” tylko gdy `getGoalReferences` = 0 (przez `fokusConfirm`); w przeciwnym razie przycisku nie ma.
   Każda zmiana: `requireDb()` na początku, `saveDatabase()` na końcu. Esc zamyka okno.
8. **Słownik „Cele kwartalne”** — trzecia karta `.bento-card` w `renderDictionariesBento` (w tej samej siatce, `gap-6`):
   formularz dodawania (nazwa + kwartał, domyślnie bieżący) i przycisk „+ Dodaj cel”; lista celów aktywnych pogrupowana po kwartale
   (od najnowszego); zwijane „Zamknięte (N)” jak „Zarchiwizowane” w słowniku osób. Kliknięcie wiersza otwiera kartę celu.
   Pusta nazwa → komunikat, bez zapisu.
9. **Filtr.** Filtr wielokrotnego wyboru „Cel” (`goalIds`) w liście i macierzy (te same filtry i zapisane widoki),
   opcje: wszystkie cele (także zamknięte) + „Bez celu”. Zapisane widoki bez klucza `goalIds` działają jak dotąd (traktuj jako `[]`).
10. **Raport.** Zwijana sekcja „Cele” w Raportach (`renderReportSectionHeader`), wg wybranego okresu, z `computeGoalReport`:
    wiersz na cel — nazwa, kwartał, status, liczba ukończonych zadań, czas (`font-mono`), pod spodem tytuły ukończonych zadań (małym, szarym tekstem).
    Kliknięcie nazwy otwiera kartę celu (z notatkami). Brak celów z danymi w okresie → „Brak pracy przy celach w tym okresie.”
11. `npm run build:css` po dodaniu nowych klas Tailwind.
12. **Dokumentacja:** `CLAUDE.md` §7 — nowy punkt „Cele kwartalne” (opis z sekcji Kontekst w 3–5 zdaniach), anatomia zadania (`goalId`),
    §5 — liczba testów; `release/INSTRUKCJA_WDROZENIA.md` — wpis w changelogu.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `node --test --test-name-pattern="cel\|Cel\|goal\|Goal" tests/*.test.mjs` | `pass` ≥ 8, `fail 0` | automat |
| K5 | `git diff main...HEAD -- release/fokus-db-demo.json` | pusty | automat |
| K6 | `git diff main...HEAD -- release/Fokus.html \| grep -nE "^\+.*[^a-zA-Z](confirm\|prompt\|alert)\("` | brak wyników (tylko `fokusConfirm`/`fokusPrompt`) | automat |
| K7 | Orkiestrator w podglądzie (dane demo w pamięci): w Słownikach dodaj cel → przypisz go w formularzu do zadania → w Historii zadania jest wpis „Cel” z nazwą celu → kliknięcie celu w wierszu listy otwiera kartę → wpisane notatki są w karcie po jej zamknięciu i ponownym otwarciu → zapisz sesję i ukończ zadanie → Raporty (okres z dzisiejszą datą) → sekcja „Cele” pokazuje cel z zadaniem i czasem → zamknij cel (Zrealizowany) → cel znika z wyboru w nowym zadaniu, ale zostaje w edycji zadania, które go ma; filtr „Cel” na liście zawęża zadania | wszystkie przejścia zgodne | kroki |
| K8 | Zrzuty: słownik „Cele kwartalne”, karta celu z notatkami i zadaniami, wiersz listy z celem, sekcja „Cele” w Raportach (jasny i ciemny) | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe (`tests/fokus-cele.test.mjs`):**
  - `normalizeDatabase`: baza bez `goals` dostaje `[]`; zadania bez `goalId` się nie zmieniają; cel bez statusu/notatek → `ACTIVE` / `''`;
  - `getQuarterKey` (granice kwartałów, 31.03 / 01.04, bez przesunięcia UTC) i `formatQuarterLabel`;
  - `getGoalPickerOptions`: tylko aktywne, grupy po kwartale, zamknięty cel bieżącego zadania obecny;
  - `setTaskGoal`: wpis `GOAL_CHANGED` z id (nie nazwą) dopisany na początek, brak wpisu przy braku zmiany, wcześniejsze wpisy nietknięte;
  - `formatAuditValue` dla `GOAL_CHANGED` (nazwa, „Bez celu”);
  - `createTask` z `goalId`; klon cykliczny i `createExtraCycle` dziedziczą `goalId`;
  - `computeGoalReport`: zadanie ukończone w okresie i poza nim, sesje w okresie i poza nim, cel bez danych pominięty, sortowanie, cała historia;
  - `getGoalReferences`.

## Ryzyka i pytania otwarte

- `normalizeDatabase` to obszar wrażliwy (migracja) — zmiana tylko dopisuje opcjonalną tablicę `goals`; test pilnuje, że stare dane są nietknięte.
- Wiersz listy jest już gęsty; jeśli cel nie mieści się czytelnie, decyzja na zrzutach (K8) — w razie potrzeby osobna poprawka.
- Decyzja z tej specyfikacji (nieomawiana wprost): cel z przypisanymi zadaniami można tylko zamknąć, nie usunąć — analogicznie do osób (§3.1).

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-07
