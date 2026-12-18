---
id: 2026-12-18-klawiatura-i-poprawki
status: zaliczona        # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-18-klawiatura-i-poprawki
galaz-bazowa: main
poprawki: 1              # licznik poprawek po weryfikacji, maks. 2
---

# Klawiatura i poprawki po przeglądzie aplikacji

## Cel

Aplikację da się obsłużyć z klawiatury tam, gdzie się pisze. Osobę wybiera się strzałkami, Enterem albo Tabem, a Esc i Enter działają przewidywalnie. Znikają błędy i nieaktualne teksty znalezione w przeglądzie 2026-12-16 („przeklikanie” aplikacji). Okno Dupochronu nie zapisuje niczego po „Zamknij”. Formularz edycji ma przycisk „Ukończ zadanie”.

## Kontekst

- **Przegląd 2026-12-16/18.** Maciek przyjął punkty A, B, C oraz D18–D22 i dał komentarze:
  - A1: Tab ma akceptować wybór jak w Excelu;
  - A4 (Esc zamyka formularz bez pytania) zostaje bez zmian;
  - C13: pola terminu, pilności i ważności w oknie ASAP to parametry zadania i są tam zbędne;
  - D14: na liście zmieniamy tylko kursor, a nie działanie;
  - formularz edycji ma mieć „Ukończ zadanie”.

  Tryb edycji w tabeli, klawisz Delete oraz punkty D15–D17 trafią do osobnej specyfikacji.
- **Gałąź** powstaje z `main` i od razu przewija się do `fix/drobiazgi-po-spojnosci` (`git merge --ff-only fix/drobiazgi-po-spojnosci`). Ta gałąź ma 1 lokalny commit: „○” przy Niepilne, ranking ASAP, nagłówki Ustawień, filtr z liczbą. Trafi do tego samego PR.
- **Numery linii** („ok. N”) dotyczą `main` przed tą zmianą.
- **Wyszukiwarka osób:**
  - `renderPersonDropdown(prefix, doc)` (ok. 9345) obsługuje 5 pól: `tm` (formularz, ok. 287), `tmWaiting` (ok. 465), `dp` (Dupochron, ok. 569), `pipWf` (PiP, ok. 4626) i pole osoby formularza PiP (ok. 4861);
  - wybór działa tylko myszą (`mousedown`), a pola nie mają `onkeydown`;
  - lista zamyka się tylko kliknięciem poza nią (ok. 9491). Po Tab zostaje otwarta i zasłania pola niżej;
  - po zamknięciu formularza i ponownym otwarciu stara lista jest nadal widoczna;
  - Esc zamyka cały formularz, nawet przy otwartej liście.
- **Esc:** globalny `keydown` (ok. 12730) w jednym naciśnięciu zamyka menu i okno. Menu ••• (`allTasksState.rowMenuTaskId`) i rozwinięty filtr (`allTasksState.openFilter`) nie reagują na Esc.
- **Enter nie zapisuje** w polach:
  - komentarza Dupochronu (`dpComment`);
  - nowej osoby (`newPersonName`, `newPersonRole`, `newPersonAliases`, ok. 7999);
  - nowej kategorii (`newCatName`, ok. 8086);
  - nazwy spotkania (`cemTitle`; zapis to `saveCalendarEventModal()`).
- **Dupochron** (`openDupochronModal`, ok. 10332; `closeDupochronModal`, ok. 10401):
  - po zapisie formularza, w którym zmienił się termin albo włączono ASAP (`pendingDupochronPrefill`, ok. 10928), przycisk „Zamknij” i Esc zapisują zmianę bez powodu. Nie da się jej wycofać;
  - w oknie ASAP z listy ten sam „Zamknij” anuluje;
  - okno ASAP pokazuje też sekcję `dupochronDateSection` (nowy termin, pilność, ważność);
  - w trybie `WAITING_FOR` dopisek mówi „Zadanie zwolni slot w „Mój Dzień” i przejdzie do sekcji Oczekujące.” (ok. 10352). To nieprawda: zadanie zostaje w Mój Dzień (§1.1), a sekcji nie ma;
  - `dupochronSummaryLine` ma `font-mono` także dla zwykłego tekstu.
- **Kafelek 01:** kontener przewijania (ok. 6338, `flex-1 min-h-0 overflow-y-auto pr-1`) ma poziomy pasek. Wiersze kroków z `-mx-2` wystają o 4 px.
- **Plan i Zamknięcie dnia:** `renderPlanRow` (ok. 12063) nie pokazuje klepsydry przy zadaniu `WAITING_FOR`.
- **Teksty stopera są nieaktualne:**
  - powiadomienie „Sesja Pomodoro ukończona — licznik działa dalej w trybie Overtime” (ok. 2994);
  - powiadomienie systemowe „Fokus: czas minął” / „Sesja … ukończona” (ok. 2989);
  - w Ustawieniach „po wybiciu 00:00” i „po ukończeniu 25 min” (ok. 1160–1183).
- **Filtry:** pasek to siatka `xl:grid-cols-9` (ok. 7023) z równymi kolumnami. Pigułka z jedną wartością ucina się, np. „Status: Czek…” w widoku „Czekam na”.
- **Lista:**
  - wiersz `<tr>` ma `cursor-pointer` (ok. 7205), choć pojedyncze kliknięcie nic nie robi (edycja otwiera się dwuklikiem);
  - pusty termin pokazuje „Brak” czcionką stałoszerokościową (ok. 7246), a pusta osoba i kategoria — „Bez osoby” i „Bez kategorii” kursywą;
  - przycisk gęstości pokazuje „Widok komfortowy/kompaktowy” (ok. 7136).
- **Formularz zadania:**
  - stopka edycji (ok. 504) ma „Usuń zadanie” i „Porzuć zadanie”, ale nie ma „Ukończ”;
  - „Inny czas (wpisz)…” otwiera drugie okno `customEstimateModal` nad formularzem. Test `tests/fokus-engine.test.mjs` (ok. 612) sprawdza to okno.
- **Słowniki:**
  - pola edycji w miejscu (`updatePersonName` / `updatePersonRole` / `updatePersonAliases`, ok. 8030; `updateCategoryName`, ok. 8111) wyglądają jak zwykły tekst;
  - pola dodawania i wyszukiwarka listy mają `focus:outline-none` bez pierścienia;
  - „Usuń” przy kategorii z zadaniami jest aktywne i dopiero komunikat mówi, że nie można.
- **Kafelek 01, przyciski:** „Czekam na kogoś…” jest pigułką, „Zdejmij z dziś” tekstem z ikoną, a „Edytuj” szarym tekstem, który wygląda na wyłączony (ok. 6286–6303).

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/fokus-klawiatura.test.mjs` (nowy)
- `tests/fokus-engine.test.mjs` (tylko test okna `customEstimateModal`, ok. 612 — krok 14)
- `tests/load-fokus.mjs` (dopisanie `movePersonHighlight` do `FUNCTIONS`)
- `CLAUDE.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Tryb edycji w tabeli, klawisz Delete, edycja i przestawianie kroków, nowy wygląd Historii zmian, kolumna „Czekam na” — osobna specyfikacja.
- Esc w formularzu zadania przy zamkniętej liście podpowiedzi zamyka formularz jak dziś (decyzja Maćka, A4).
- Logika danych: kwadranty, limit 6, zapis bazy, treść wpisów historii. Okno Dupochronu zmienia tylko sposób zamykania i widoczność sekcji.

## Kroki

1. **Gałąź:** `git switch -c zadanie/2026-12-18-klawiatura-i-poprawki` z `main`, potem `git merge --ff-only fix/drobiazgi-po-spojnosci`. Robi to orkiestrator; implementer zaczyna od gałęzi z tym commitem.

2. **Wyszukiwarka osób z klawiatury** (A1–A3) — dotyczy wszystkich 5 pól z `renderPersonDropdown`. W głównym oknie użyj `onkeydown` / `onblur`, w PiP `addEventListener` na `doc`.
   - **Funkcja pomocnicza:** nowa czysta funkcja `movePersonHighlight(current, count, key)` zwraca nowy indeks:
     - przy `count === 0` → `-1`;
     - `ArrowDown`: `current < 0` → `0`, w pozostałych przypadkach `Math.min(current + 1, count - 1)`;
     - `ArrowUp`: `Math.max(current - 1, 0)`;
     - inny klawisz → `current`.

     Dopisz ją do `FUNCTIONS` w `tests/load-fokus.mjs`.
   - **Podświetlenie:**
     - pozycje listy to `[data-person-id]` i `[data-new-person]` w kolejności z DOM;
     - indeks podświetlonej pozycji trzymaj w `dropEl.dataset.active`;
     - podświetlona pozycja ma te same tła co hover (jasny `bg-[#F5F5F7]`, ciemny `bg-[#2C2C2E]`) oraz `aria-selected="true"`;
     - najechanie myszą też ustawia podświetlenie;
     - po każdym `renderPersonDropdown`: gdy pole ma wpisany tekst i jest co najmniej jedna pasująca osoba, podświetlona jest pierwsza osoba (`0`). W pozostałych przypadkach (puste pole albo tylko „+ Dodaj…”) nic nie jest podświetlone (`-1`).
   - **Obsługa klawiszy:** nowa funkcja `handlePersonSearchKeydown(prefix, e, doc = document)`:
     - **↓ / ↑:** gdy lista jest ukryta, otwórz ją (`renderPersonDropdown`). Przesuń podświetlenie przez `movePersonHighlight`, przewiń pozycję w widok (`scrollIntoView({ block: 'nearest' })`), `preventDefault()`.
     - **Enter przy otwartej liście:**
       - podświetlona osoba → `selectPersonFromDropdown`;
       - podświetlone „+ Dodaj…” → `createPersonInline`;
       - bez podświetlenia → tylko zamknij listę;
       - zawsze `preventDefault()` i `stopPropagation()`.

       Przy zamkniętej liście Enter działa jak dziś.
     - **Tab przy otwartej liście:** podświetlona osoba → wybierz ją, jak w Excelu, bez `preventDefault`, więc fokus idzie dalej. Podświetlone „+ Dodaj…” albo brak podświetlenia → tylko zamknij listę. Tab nigdy nie tworzy osoby. Przy pustym polu nic nie jest wybierane („puste = bez osoby”).
     - **Esc przy otwartej liście:** zamknij listę, `preventDefault()` i `stopPropagation()`. Formularz, okno Dupochronu i PiP zostają otwarte. Przy zamkniętej liście Esc działa jak dziś.
   - **Zamykanie listy:** utrata fokusu (`blur`) zamyka listę. Wybór myszą działa dalej, bo `mousedown` ma `preventDefault`.
   - **Świeża lista po otwarciu okna:** `openTaskModal`, `openDupochronModal` i otwarcie formularza w PiP zaczynają z ukrytą i pustą listą (`innerHTML = ''`, `hidden`).

3. **Esc najpierw zamyka menu** (A5). W globalnym `keydown` (ok. 12730), zanim zamkniesz jakiekolwiek okno, sprawdź po kolei:
   - menu ••• wiersza (`allTasksState.rowMenuTaskId`);
   - rozwinięty filtr (`allTasksState.openFilter`);
   - menu stopera i menu ustawień;
   - mini-kalendarz (`calendarMiniPickerOpen`).

   Gdy któreś jest otwarte, zamknij je (z `renderApp()`, jeśli trzeba) i zakończ obsługę Esc. Okno pod spodem zostaje. Dopiero gdy nic nie jest otwarte, Esc działa jak dziś.

4. **Enter zapisuje** (A6), z `preventDefault()`:
   - `dpComment` → `confirmDupochronModal(false)`;
   - `newPersonName`, `newPersonRole`, `newPersonAliases` → `addPersonFromDictionary()`;
   - `newCatName` → `addCategoryFromDictionary()`;
   - `cemTitle` → `saveCalendarEventModal()`.

5. **Okno „Czekam na kogoś…”** (B7). Dopisek w trybie `WAITING_FOR`:
   - zadanie w Mój Dzień: „Zadanie zostaje w „Mój Dzień” i pojawi się w widoku „Czekam na”.”;
   - w pozostałych przypadkach: „Zadanie pojawi się w widoku „Czekam na” w „Wszystkich zadaniach”.”

   `dupochronSummaryLine` traci `font-mono`. W trybie terminu daty są w `<span class="font-mono">` (przez `escapeHtml`), a „Brak” pisz małą literą („brak”).

6. **Kafelek 01 bez poziomego paska** (B8): kontener przewijania z ok. 6338 dostaje `overflow-x-hidden`. Wygląd wierszy kroków się nie zmienia.

7. **Klepsydra w Planie i Zamknięciu dnia** (B9). W `renderPlanRow`, dla zadania ze statusem `WAITING_FOR`, przed tytułem dodaj `icon('hourglass')` w `text-zinc-400 shrink-0`. Dymek wiersza zaczyna się od „Czekam na: <osoba>”, gdy osoba jest znana.

8. **Teksty stopera** (B10):
   - powiadomienie (ok. 2994) → „Plan osiągnięty — stoper liczy dalej (Overtime)”;
   - powiadomienie systemowe (ok. 2989):
     - tytuł → „Fokus: plan osiągnięty”;
     - treść z zadaniem → „Plan <N> min osiągnięty: „<tytuł>”. Stoper liczy dalej.”;
     - treść bez zadania → „Plan osiągnięty. Stoper liczy dalej.”;
   - Ustawienia:
     - „Dźwięk zakończenia sesji (Apple Bell Chime)” → „Dźwięk po osiągnięciu planu”;
     - „Wyraźny, melodyjny 3-tonowy dzwonek po wybiciu 00:00” → „Jeden 3-tonowy dzwonek, gdy stoper dojdzie do planu”;
     - „Powiadomienia na pulpicie (00:00)” → „Powiadomienie na pulpicie”;
     - „Wyświetl natywny komunikat systemowy po ukończeniu 25 min” → „Komunikat systemowy, gdy stoper dojdzie do planu”.

9. **Filtry bez ucinania** (B11):
   - pasek filtrów (ok. 7023): zamiast siatki `grid … xl:grid-cols-9` użyj `flex flex-wrap gap-2.5`;
   - wyszukiwarka: `flex-1 min-w-[12rem]`;
   - pigułki mają naturalną szerokość: przycisk bez `w-full`, tekst bez `truncate`;
   - przy jednej wybranej wartości pigułka pokazuje pełną „Nazwa: wartość”. Przy kilku wartościach zostaje „Nazwa: N” z dymkiem, tak jak już jest;
   - gdy pigułki się nie mieszczą, pasek łamie się na drugi wiersz;
   - to samo dotyczy macierzy, która używa tego paska.

10. **Dupochron po edycji formularza** (C12). Gdy okno otworzyło się po zapisie formularza (`dupochronContext.pendingFormChanges`):
    - przycisk w nagłówku ma tekst „Wróć do edycji”;
    - ten przycisk i Esc:
      - zamykają okno bez zapisu zmian terminu, pilności, ważności i ASAP;
      - otwierają formularz edycji tego zadania (`openTaskModal(id)`);
      - wpisują z powrotem wartości z formularza (`dueDate`, `urgencyTag`, `importance`, `isAsap` z `prefill`).

      Pozostałe pola formularza zapisały się już wcześniej, jak dziś.
    - „Pomiń powód” i „Zapisz w historii” działają bez zmian;
    - `closeDupochronModal` nigdy nie wywołuje `confirmDupochronModal`. Zapis następuje tylko po wyraźnym kliknięciu „Pomiń powód” albo „Zapisz w historii”;
    - poza kontekstem formularza przycisk to „Zamknij” i anuluje, jak dziś.

11. **Okno ASAP bez zbędnych pól** (C13). Gdy okno otwiera się tylko dla zmiany ASAP (`onlyAsap`: przełącznik na liście, kropka w macierzy, przycisk w kafelku 01, formularz, w którym zmieniło się tylko ASAP):
    - ukryj `dupochronDateSection` i `dupochronSummaryLine`;
    - widoczne zostają: „Kto zgłosił zadanie jako nagłe?”, powód i komentarz;
    - zapis używa niezmienionych wartości terminu, pilności i ważności zadania.

12. **Kursor na liście** (D14). `<tr>` w „Wszystkich zadaniach” dostaje `cursor-default` zamiast `cursor-pointer`. Dwuklik i dymek „Podwójne kliknięcie: edytuj zadanie” zostają.

13. **„Ukończ zadanie” w formularzu edycji:**
    - w lewej części stopki (ok. 504) dodaj przycisk `id="tmCompleteBtn"` „✓ Ukończ zadanie”;
    - styl: `px-4 py-2 rounded-full text-xs font-medium bg-[#F5F5F7] dark:bg-[#2C2C2E] text-zinc-700 dark:text-zinc-200 hover:opacity-80`;
    - widoczny tylko przy edycji zadania ze statusem `TODO`, `IN_PROGRESS` lub `WAITING_FOR`;
    - kliknięcie zapisuje formularz tą samą drogą co „Zapisz zadanie”, a potem ukańcza zadanie przez `completeTask(id)`, z powiadomieniem z „Cofnij”;
    - gdy zapis otwiera okno Dupochronu, ukończenie następuje po „Zapisz w historii” albo „Pomiń powód”. Po „Wróć do edycji” zadanie nie jest ukończone.

14. **Własna estymacja w miejscu** (D19):
    - w formularzu zadania wybór „Inny czas (wpisz)…” pokazuje obok listy pole liczbowe `id="tmEstCustomInput"` (1–240, dopisek „min”) zamiast okna;
    - Enter albo utrata fokusu zatwierdza wartość tak jak dziś `applyCustomEstimateMinutes` (opcja „N min” w liście, wybrana);
    - Esc albo puste pole wraca do poprzedniej wartości;
    - usuń znaczniki `customEstimateModal`, jego funkcje i odwołania w obsłudze Esc;
    - w `tests/fokus-engine.test.mjs` test okna (ok. 612) zamień na test pola `tmEstCustomInput` (`type="number"`, `min="1"`, `max="240"`);
    - PiP bez zmian.

15. **Słowniki** (D18, D20):
    - pola edycji w miejscu (nazwa, rola, aliasy osoby; nazwa kategorii) dostają widoczny stan najechania i fokusu: `rounded-lg hover:bg-[#F5F5F7] focus:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] dark:focus:bg-[#2C2C2E] focus:ring-2 focus:ring-black/10 dark:focus:ring-white/20` oraz `title="Kliknij, aby edytować"`;
    - pola dodawania osoby i kategorii oraz wyszukiwarka listy dostają `focus:ring-2 focus:ring-black/10 dark:focus:ring-white/20`;
    - „Usuń” przy kategorii, do której są przypisane zadania, ma atrybut `disabled`, klasy `opacity-40 cursor-not-allowed` i `title="Kategoria ma przypisane zadania — nie można jej usunąć"`.

16. **Drobne teksty i przyciski** (D21, D22):
    - „Kontekst i Notatki robocze (1 wspólne pole)” → „Kontekst i notatki robocze (jedno wspólne pole)”;
    - lista, pusty termin: „Bez terminu” w `text-zinc-400 italic` (jak „Bez osoby”), bez `font-mono`;
    - przycisk gęstości: „Wiersze: komfortowe” / „Wiersze: kompaktowe”;
    - kafelek 01: „Zdejmij z dziś” i „Edytuj” w tym samym stylu pigułki co „Czekam na kogoś…” (`px-4 py-2 rounded-full text-xs font-medium bg-[#F5F5F7] dark:bg-[#2C2C2E] text-zinc-700 dark:text-zinc-200 hover:opacity-80 transition`). „Edytuj” dostaje `icon('pencil')`.

17. **Instrukcja** (`GUIDE`, karta „Skróty klawiszowe”): dopisz wiersze:
    - „Wybór osoby z podpowiedzi”: `↑ ↓` i `Enter / Tab`;
    - „Zamknięcie menu albo listy”: `Esc`.

18. **Budowanie i testy:** nowe klasy → `npm run build:css`, potem `npm test`.

19. **Testy** w `tests/fokus-klawiatura.test.mjs`:
    - `movePersonHighlight`:
      - `(-1, 3, 'ArrowDown')` → `0`;
      - `(0, 3, 'ArrowDown')` → `1`;
      - `(2, 3, 'ArrowDown')` → `2`;
      - `(0, 3, 'ArrowUp')` → `0`;
      - `(2, 3, 'ArrowUp')` → `1`;
      - `(1, 0, 'ArrowDown')` → `-1`;
      - `(1, 3, 'Enter')` → `1`;
    - w `release/Fokus.html` znaczniki pól `tmPersonSearch`, `tmWaitingPersonSearch`, `dpPersonSearch` zawierają `handlePersonSearchKeydown`, a kod PiP wywołuje `handlePersonSearchKeydown` co najmniej 2 razy;
    - brak tekstów:
      - `zwolni slot`;
      - `sekcji Oczekujące`;
      - `Sesja Pomodoro ukończona`;
      - `po wybiciu 00:00`;
      - `po ukończeniu 25 min`;
      - `Kontekst i Notatki`;
      - `'Widok komfortowy'`;
      - `id="customEstimateModal"`;
    - są teksty `Wróć do edycji` i `id="tmCompleteBtn"`;
    - źródło funkcji `closeDupochronModal` nie zawiera `confirmDupochronModal`.

20. **Dokumentacja:**
    - `CLAUDE.md` §7 „Skróty”: dopisz obsługę podpowiedzi osób (`↑ ↓`, `Enter` / `Tab` wybiera, `Esc` zamyka listę) oraz to, że `Esc` najpierw zamyka otwarte menu lub listę;
    - `CLAUDE.md` §7 „Dupochron”: okno po edycji formularza ma „Wróć do edycji” (nic nie zapisuje), a zapis bez powodu to „Pomiń powód”. Okno ASAP pyta tylko o osobę i powód;
    - `CLAUDE.md` §7 „Formularz zadania”: w edycji jest „Ukończ zadanie”, a własna estymacja to pole w miejscu;
    - `CLAUDE.md` §5: aktualna liczba testów;
    - `release/INSTRUKCJA_WDROZENIA.md`: nowa sekcja na górze `## 0o. Aktualizacja (grudzień 2026): klawiatura i poprawki`, bez zmian w pliku bazy.

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `grep -c "http://\|https://" release/Fokus.html` porównane z `git show main:release/Fokus.html \| grep -c "http://\|https://"` | ta sama liczba | automat |
| K5 | `node --test tests/fokus-klawiatura.test.mjs` | kod wyjścia 0 | automat |
| K6 | `awk '/FOKUS-TAILWIND:START/{s=1} /FOKUS-TAILWIND:END/{s=0;next} !s' release/Fokus.html \| grep -c "blue-\|purple-"` | `0` | automat |
| K7 | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod wyjścia 0 | automat |
| K8 | Podgląd (`fokus-static`, baza demo, `writeDbNow` podmienione, 1280×800) — punkty (a)–(m) w tabeli pod spodem | wszystkie punkty spełnione | automat (przejście kroków w przeglądarce) |
| K9 | Zrzuty (jasny i ciemny motyw, 1280×800): formularz z podświetloną podpowiedzią osoby; okno ASAP; okno Dupochronu po edycji formularza z „Wróć do edycji”; formularz edycji ze stopką „Ukończ zadanie”; kafelek 01 (przyciski akcji); pasek filtrów z wybraną jedną wartością; Słowniki z polem w stanie fokusu | Maciek ocenia wygląd i teksty | ręczne |

**Punkty K8:**

| Punkt | Co sprawdzić |
| --- | --- |
| (a) | W formularzu (`N`) wpisanie `g` → pierwsza osoba podświetlona; `↓` → druga; `Enter` → pole ma nazwę drugiej osoby, ukryte `tmPersonId` jej id, lista zamknięta, formularz otwarty. |
| (b) | Wpisanie `to` + `Tab` → wybrana pierwsza pasująca osoba, fokus w następnym polu, lista zamknięta. Puste pole + `Tab` → `tmPersonId` puste, lista zamknięta. |
| (c) | Lista otwarta + `Esc` → lista zamknięta, formularz otwarty. Zamknięcie i ponowne otwarcie formularza → lista ukryta. |
| (d) | Te same zachowania (`↓`, `Enter`) w polu osoby okna Dupochronu. |
| (e) | Na liście otwarte menu ••• + `Esc` → menu zamknięte. Rozwinięty filtr + `Esc` → filtr zamknięty. |
| (f) | `Enter`: w komentarzu Dupochronu → wpis w `auditLog`, okno zamknięte; w nazwie nowej kategorii → kategoria dodana; w nazwie spotkania (z godziną) → spotkanie zapisane. |
| (g) | Okno „Czekam na kogoś…” dla zadania z Mój Dzień → dopisek zawiera „zostaje w „Mój Dzień””. |
| (h) | Mój Dzień: każdy element `main .overflow-y-auto` ma `scrollWidth <= clientWidth`. |
| (i) | Plan dnia z zadaniem „Czekam na” w Mój Dzień → wiersz zawiera ikonę klepsydry. |
| (j) | Edycja zadania + zmiana terminu + „Zapisz zadanie” → okno Dupochronu z „Wróć do edycji”; `Esc` → termin zadania bez zmian, formularz otwarty z nowym terminem w polu, `auditLog` bez nowego wpisu o terminie. |
| (k) | Przełącznik ASAP na liście → okno bez widocznej sekcji terminu, pilności i ważności; „Zapisz w historii” → `isAsap === true`. |
| (l) | Formularz edycji zadania z Mój Dzień → „Ukończ zadanie” → status `DONE`, powiadomienie z „Cofnij”. Lista: `tr` ma kursor `default`. Filtr „Status” z jedną wartością „Czekam na” → tekst pigułki nie jest ucięty (`scrollWidth <= clientWidth`). „Usuń” przy kategorii z zadaniami ma `disabled`. |
| (m) | Brak błędów w konsoli. |

## Testy

- **Trwałe:** `tests/fokus-klawiatura.test.mjs`. Sprawdza:
  - nawigację podświetlenia (`movePersonHighlight`);
  - podpięcie obsługi klawiatury we wszystkich polach osób;
  - brak nieaktualnych tekstów i okna `customEstimateModal`;
  - „Wróć do edycji” i „Ukończ zadanie”;
  - to, że zamknięcie Dupochronu niczego nie zapisuje.

## Ryzyka i pytania otwarte

- **Tab wybiera podświetloną osobę.** Przy wpisanym tekście Tab może wybrać osobę, której Maciek nie chciał. Widać to od razu w polu, a przy pustym polu Tab nic nie wybiera.
- **Dupochron:** „Wróć do edycji” zamiast zapisu bez powodu zmienia dotychczasową regułę („zamknięcie = zapis”). Zmiana nie ginie, bo wraca do formularza. Zapis bez powodu to nadal „Pomiń powód”.
- **Pasek filtrów:** przy naturalnej szerokości pigułek może się złamać na dwa wiersze przy długich wartościach. Sprawdzą to zrzuty K9.
- Brak zmian w pliku bazy. Brak pytań blokujących.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-18
