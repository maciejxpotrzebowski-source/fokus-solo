# FOKUS SOLO — instrukcje projektu dla Claude Code

Ten plik ładuje się automatycznie w każdej sesji Claude Code. Najpierw krótki profil projektu, potem „konstytucja” — zasady metodyk, wyglądu i danych, które obowiązują przy każdej zmianie.

## Profil projektu

Sekcja dla agentów (konsultant, implementer, verifier). Aktualizuj ją przy zmianie stosu lub komend.
Repozytorium jest publiczne: nie wpisuj tu sekretów, danych osobowych ani opisów podatności.

### Cel projektu

Jednoosobowa aplikacja do planowania pracy analityka (Ivy Lee, Eisenhower, ALPEN, stoper z Overtime, historia zmian „Dupochron”). Działa lokalnie w Chrome/Edge, bez serwera i bez internetu; dane w pliku `fokus-db.json` użytkownika.

### Stos

| Element | Wartość | Źródło |
| --- | --- | --- |
| Język | JavaScript (ES modules) w jednym pliku HTML | `release/Fokus.html`, `package.json` |
| Framework | brak; style Tailwind v3.4.17 skompilowane i wbudowane w HTML | `scripts/build-css.mjs`, `tailwind.config.cjs` |
| Menedżer pakietów | npm, bez zależności i bez lockfile (Tailwind przez `npx --yes`) | `package.json` |
| Baza danych / usługi | plik `fokus-db.json` przez File System Access API (Chrome/Edge) | §3.3 poniżej |
| Node.js | 20 lub nowszy — tylko do testów i budowania stylów; sama aplikacja go nie potrzebuje | `node:test`, `scripts/build-css.mjs` |

### Komendy

| Cel | Komenda | Źródło |
| --- | --- | --- |
| Instalacja zależności | brak (projekt nie ma zależności) | `package.json` |
| Testy | `npm test` (`node --test tests/*.test.mjs`) | `package.json` |
| Lint | brak | — |
| Formatowanie | brak | — |
| Budowanie | `npm run build:css` — po każdej zmianie klas Tailwind (internet potrzebny tylko w tym kroku) | `package.json` |
| Uruchomienie lokalne | `python3 -m http.server 8765 --bind 127.0.0.1 --directory release` albo dwuklik `release/Fokus.html` | `.claude/launch.json`, `README.md` |
| Skaner sekretów | brak | — |

### Struktura

- `release/Fokus.html` – cała aplikacja (kod, widoki, wbudowane style między `/* FOKUS-TAILWIND:START/END */`)
- `release/fokus-db-demo.json` – baza demonstracyjna (fikcyjne dane, używana w testach). Aplikacja zapisuje do niej
  przy każdej zmianie, więc po uruchomieniu aplikacji lub testów przywracaj ją bez pytania (`git restore release/fokus-db-demo.json`).
  Do prób na żywo używaj kopii spoza `release/`.
- `release/INSTRUKCJA_WDROZENIA.md` – changelog i instrukcja wdrożenia
- `scripts/` + `tailwind.config.cjs` – kompilacja stylów
- Testy: `tests/*.test.mjs` (`node:test`); `tests/load-fokus.mjs` wczytuje prawdziwe funkcje z `release/Fokus.html` przez `vm` — nie kopiujemy logiki do testów
- Prywatna baza użytkownika (`fokus-db.json`) **nie jest** w repozytorium (`.gitignore`)

### Konwencje

- Commity: Conventional Commits po polsku (`feat:`, `fix:`, `chore:`, `docs:`), temat bez polskich znaków
- Gałąź bazowa: `main`; gałęzie zadań `typ/opis-kebab` lub `zadanie/RRRR-MM-DD-opis`
- Język komentarzy, dokumentacji i UI: polski; identyfikatory po angielsku
- Przy poprawkach działania nie zmieniamy wyglądu, chyba że Maciek o to prosi
- Rozbieżności kodu z zasadami poniżej zgłaszamy Maćkowi, zamiast poprawiać je na własną rękę

### Obszary wrażliwe

- Warstwa zapisu bazy (`saveDatabase`, `writeDbNow`, podłączanie pliku) — ryzyko utraty lub nadpisania danych użytkownika.
- Migracje schematu (`normalizeTask`, `normalizeDatabase`) — muszą być w pełni wstecznie zgodne.
- Historia zmian (`auditLog`, `originalDueDate`) — tylko dopisywanie.
- Dane osobiste — nigdy nie commitujemy prawdziwej bazy użytkownika; w repozytorium tylko dane demo.

### Praca z agentami

- Zadania: `.workflow/` (zasady w `.workflow/README.md`).
- Konsultacja: `claude --agent konsultant`. Wykonanie: `claude --model sonnet` i `/wykonaj <specyfikacja>`.

---

# Konstytucja projektu

## 1. Strażnicy Metodyk Zarządzania Zadaniami (Czego NIE WOLNO psuć przy rozbudowie)

System **FOKUS SOLO** nie jest zwykłą listą „to-do”. Opiera się na konsekwentnym stosowaniu sprawdzonych w praktyce heurystyk produktywności: część ma oparcie w badaniach, część to świadome decyzje Maćka (status przy każdej regule). Reguły obowiązują, bo tak zdecydował właściciel, a zmienia je tylko Maciek. Podczas dodawania nowych funkcji w przyszłości **bezwzględnie obowiązują następujące ograniczenia**:

### 1.1. Reguła Ivy Lee + „Eat That Frog” (Kafelek 01 i 02)
* **Status:** limit 6 i plan dnia — heurystyka (Ivy Lee, anegdota historyczna; oryginalnie listę pisano wieczorem na następny dzień), liczba 6 to decyzja Maćka. „Eat That Frog” — heurystyka z literatury poradnikowej. Jedno skupienie — inspirowane badaniami nad osadem uwagi, które dotyczą przełączania się między niedokończonymi zadaniami; zwijanie wierszy to przeniesienie tej idei na interfejs.
* **Zasada:** Lista `Mój Dzień` może zawierać **maksymalnie 6 zadań** oznaczonych ręcznie „na dziś” (`myDayTasks.length <= 6`): aktywnych (`TODO`, `IN_PROGRESS`) oraz „Czekam na” (`WAITING_FOR`, wyróżnione ikoną klepsydry; mogą być żabą i liczą się do budżetu ALPEN). Zadanie ASAP (`isAsap`) można dodać ponad limit (`canAddToMyDay(count, task)`); licznik `N/6` przy N > 6 jest czerwony. `DONE` i `DROPPED` nie liczą się.
* **Zakaz:** Nigdy nie znoś limitu 6 zadań na widoku `Mój Dzień`. Aby dodać 7. zadanie na dzisiaj, użytkownik musi najpierw ukończyć lub zdjąć z dziś jedno z obecnych zadań (przejście w `WAITING_FOR` nie zdejmuje zadania z dziś). Wyjątek: zadanie ASAP. Czynność ma jedną nazwę i ikonę: gwiazdka, „Zdejmij z dziś”.
* **Zasada Jednego Skupienia:** W Kafelku `01 · Teraz robię` wyświetlane jest w pełnym rozwinięciu **wyłącznie jedno zadanie** (domyślnie pozycja `#1 — Dzisiejsza Żaba`). Pozostałe zadania w Kafelku `02` są zwinięte do pojedynczego wiersza, aby ograniczyć przełączanie uwagi między zadaniami.

### 1.2. Metoda ALPEN (Budżet Czasu 60/40)
* **Status:** heurystyka. Budżet 300 min to decyzja Maćka (okrągły punkt odniesienia), a nie wynik badań ani dokładne wyliczenie 60% z 8 h.
* **Zasada:** Człowiek nie jest w stanie pracować analitycznie w pełnym skupieniu przez $8\text{ godzin}$ dziennie. System zakłada maksymalny budżet czystej pracy na poziomie **$300\text{ minut}$ ($5\text{ godzin}$)** dziennie, zostawiając pozostałe $40\%$ dnia na spotkania, maile i nieprzewidziane zakłócenia.
* **Wymóg w kodzie:** Pasek budżetu dnia w Kafelku `02` zawsze liczy sumę `estimatedMinutes` zadań z listy `Mój Dzień` względem progu $300\text{ min}$:
  * $\le 240\text{ min}$: kolor neutralny (`#1D1D1F` / biały),
  * $241 - 300\text{ min}$: kolor ostrzegawczy bursztynowy (`amber-400`),
  * $> 300\text{ min}$: kolor alarmowy czerwony (`rose-500`).

### 1.3. Macierz Eisenhowera: dwie osie + flaga ASAP (skala v5, od 2026-12)
* **Status:** heurystyka decyzyjna. Badania pokazują, że ludzie przedkładają zadania pilne nad ważne — to uzasadnia osobną oś ważności, ale nie dowodzi skuteczności samej macierzy.
* **Zasada:** Każde zadanie ma dwie niezależne, dwuwartościowe osie: **pilność** `urgencyTag: 'URGENT' | 'NOT_URGENT'` (Pilne / Niepilne) i **ważność** `importance: 'IMPORTANT' | 'NOT_IMPORTANT'` (Ważne / Nieważne). Dodatkowo flaga **`isAsap: boolean`** oznacza zadanie nagłe, do zrobienia natychmiast — zadanie ASAP jest zawsze traktowane jako pilne.
* **Wymóg w kodzie:** Kwadrant wynika **wyłącznie z atrybutów** zadania (czysta funkcja `getTaskPriority(task)`): pilne = `isAsap || urgencyTag === 'URGENT'`, ważne = `importance === 'IMPORTANT'`.
* **Termin nie zmienia atrybutów.** `dueDate` służy tylko do odliczania w dniach roboczych (`getDeadlineInfo()` — pomija weekendy, polskie święta i urlopy): szary > 3 dni rob., bursztynowy 2–3 dni, czerwony dziś / jutro / po terminie. Odliczanie pokazujemy na liście „Wszystkie zadania” (z sortowaniem i filtrem), w macierzy i w „Czekam na”.
* **ASAP:** samo oznaczenie (czerwona kropka, pierwsze miejsce w kwadrancie) — nie przenosi zadania do „Mój Dzień”. Można je włączyć i wyłączyć w każdym zadaniu; włączenie ASAP idzie przez Dupochron (kto zgłosił + powód, można pominąć), wyłączenie bez okna (wpis w `auditLog` zostaje); zmiana jest widoczna w Raportach (liczba ASAP, czas na ASAP, „Kto zgłasza ASAP”).
* **Zakaz:** Nie wolno wprowadzać „ręcznego przypisywania kwadrantu” w oderwaniu od atrybutów. Zmiana kwadrantu = zmiana `urgencyTag`, `importance` lub `isAsap`, wyłącznie przez `applyTaskPriorityChanges()` (wpis w `auditLog`). Kwadrant można zmienić także przeciągnięciem zadania do innej ćwiartki w macierzy (`getAttributeChangesForQuadrant` zamienia ćwiartkę na zmiany atrybutów; przeciągnięcie zadania ASAP do niepilnych pyta, czy wyłączyć ASAP — „Zostaw” nic nie zmienia; między ćwiartkami pilnymi I ↔ III ASAP zostaje bez pytania), a kliknięcie kropki pilności w macierzy przełącza ASAP.
* **Stare wartości** (`ASAP/HIGH/NORMAL/LAST`, `CRITICAL/HIGH/NORMAL/LOW`) są mapowane przy wczytaniu (`normalizeTask`) tak, by kwadrant się nie zmienił; stare ASAP → `isAsap: true` + Pilne. Wpisy historii zachowują stare wartości i są tylko tłumaczone przy wyświetlaniu (`formatAuditValue`).

### 1.4. Efekt Goal-Gradient (Płaska Checklista Kroków Milowych)
* **Status:** efekt goal-gradient ma oparcie w badaniach (przyspieszenie w miarę zbliżania się do celu); zastosowanie do checklisty kroków to analogia, a liczba 3–5 kroków to konwencja.
* **Zasada:** Rozbicie dużego zadania na 3–5 drobnych kroków milowych z widocznym paskiem postępu ($\%$) przyspiesza realizację zadania.
* **Zakaz:** **Nigdy nie wprowadzaj zagnieżdżonych podzadań** (podzadań wewnątrz kroków milowych). Checklista ma zawsze dokładnie 1 płaski poziom (`milestones: Array<{ id, title, isDone }>`).

### 1.5. Stoper Pomodoro z Trybem „Overtime” (Ochrona Stanu Flow)
* **Status:** heurystyka; dowody na skuteczność Pomodoro i przerw proporcjonalnych są słabe i niejednoznaczne. Overtime i progi przerw to decyzje Maćka.
* **Zasada:** W pracy analitycznej (Excel, SQL, ERP) przerwanie pracy w momencie wybicia `00:00` niszczy stan głębokiego skupienia i generuje błędy.
* **Wymóg w kodzie:** Zegar liczy czas pracy od zera i pokazuje plan („17:40 / 30:00”) z paskiem postępu (`getTimerDisplay`). Po dojściu do planu aplikacja wydaje pojedynczy, nienatarczywy sygnał dźwiękowy (`Web Audio API`), przełącza flagę `isOvertime = true`, zegar i pasek robią się zielone (`emerald-500`) i liczenie trwa dalej („42:00 / 30:00”), bez żadnej automatycznej pauzy, dopóki użytkownik sam nie kliknie `Zakończ i zapisz`. Do bazy zapisywany jest łączny czas (`plannedMinutes + overtimeMinutes`).
* **Bezczynność:** po zgodzie przeglądarki (`IdleDetector`, Chrome/Edge) Fokus zapamiętuje przerwy w aktywności komputera dłuższe niż próg 3 / 5 / 10 min (`db.idleThresholdMinutes`, 0 = wyłączone; zalecane 5). Przerwa liczy się od ostatniej aktywności. Przy `Zakończ i zapisz` (i „Skoryguj”) okno proponuje czas pomniejszony o spotkania z kalendarza i nieaktywność (`computeSessionDeductions`: bez podwójnego liczenia, tylko czas działania stopera, pauzy się nie liczą), a ikona „i” pokazuje godziny i długość przerw. Pole wstępnie ustawia sugerowany czas, a zmierzony jest obok. Wykrywanie nigdy nie zatrzymuje stopera; gdy API jest niedostępne, sugestia odejmuje tylko spotkania.
* **Przerwy (Flowtime):** po zapisaniu sesji aplikacja **proponuje** przerwę proporcjonalną do czasu pracy (`suggestBreakMinutes`: <15 min → brak, ≤30 → 5 min, ≤60 → 10 min, więcej → 15 min) z licznikiem w głównym oknie i w PiP. Przerwę zawsze można pominąć; start stopera ją kończy.
* **Plan dnia (Ivy Lee, rano):** przy pierwszym otwarciu aplikacji w dniu roboczym (`db.lastDayPlanDate`) okno „Plan dnia”: które zadania z Mój Dzień zostają, propozycje (ASAP → pilne i ważne → bliskie terminy), spotkania i budżet ALPEN, wybór żaby. Na samej górze są zaległe i dzisiejsze przypomnienia z „Czekam na” z polem „na dziś” (domyślnie odznaczone; zaznaczone trafiają do Mój Dzień, mogą być żabą). Licznik na żywo: `Mój Dzień: N/6 · zadania + spotkania = W / 5 h` (wspólna formuła `computeDayBudget` z kafelkiem 02, kolory jak ALPEN). Limit 6 obowiązuje także tu, również dla ASAP. W weekendy i święta tylko ręcznie (przycisk „Plan dnia” w kolejce). **Zamknięcie dnia (wieczorem):** w Ustawieniach wybierasz, kiedy planujesz dzień: Rano / Wieczorem / Rano i wieczorem (`db.dayPlanMode`, domyślnie Rano). Od godziny `db.dayCloseTime` (domyślnie 15:30) w kafelku 02 jest przycisk „Zamknij dzień i ustal priorytety na …”; okno pokazuje podsumowanie dnia, niedokończone zadania (domyślnie zostają), przypomnienia „Czekam na”, propozycje i żabę, a zamknięcie od razu ustawia listę Mój Dzień na następny dzień roboczy (`db.lastDayCloseDate`). Limit 6 obowiązuje także tu (również dla ASAP). W trybie „Wieczorem” rano Plan dnia nie otwiera się sam, jeśli dzień zamknięto; w trybie „Rano i wieczorem” pokazuje listę z zamknięcia do potwierdzenia. W obu oknach wszystkie propozycje są widoczne od razu, w grupach ASAP / Pilne i ważne / Z terminem / Pozostałe, w wierszach w jednej linii; radio „Żaba” widać tylko przy zaznaczonych zadaniach.

### 1.6. Niemodyfikowalny „Dupochron” (Append-Only Audit Log)
* **Status:** decyzja Maćka (dowód organizacyjny), nie technika produktywności.
* **Zasada:** Historia zmian zadania (`auditLog[]`) stanowi dowód organizacyjny pokazujący, dlaczego i na czyją prośbę przesunięto termin realizacji.
* **Wymóg w kodzie:**
  1. Pole `originalDueDate` jest zapisywane w momencie utworzenia zadania (lub pierwszego nadania daty) i **nigdy nie jest nadpisywane** podczas późniejszych przesunięć terminu `dueDate`.
  2. Tablica `auditLog[]` działa w trybie **Append-Only** (tylko dodawanie nowych wpisów na początek tablicy `unshift()`). W kodzie nie może istnieć funkcja usuwająca ani fałszująca wcześniejsze wpisy o zmianie terminu.

---

## 2. Strażnicy Design Systemu „Soft Bento (Apple UI)”

Aby aplikacja nigdy nie stała się wizualnie przytłaczająca, każda nowa funkcja lub modal musi przestrzegać 8 reguł wizualnych:

1. **Zero Pasków Bocznych (No Sidebars):** Nawigacja odbywa się wyłącznie za pomocą wyśrodkowanego przełącznika pigułkowego (`Segmented Control`) w górnym pasku — 5 zakładek: `Mój Dzień`, `Eisenhower`, `Wszystkie zadania`, `Kalendarz`, `Raporty` („Czekam na” to wbudowany widok listy „Wszystkie zadania”). Narzędzia rzadziej używane (`Słowniki`, `Instrukcja`, ustawienia) są w menu pod ikoną ⚙️. Nie dodajemy lewego menu ani wysuwanych szuflad bocznych (Drawerów).
2. **Geometria Kart Bento:** Wszystkie główne kontenery używają klasy `.bento-card` (`border-radius: 24px`, `padding: 28px`, brak grubych ramek, miękki rozproszony cień). Odstęp między kartami w siatce wynosi zawsze `gap-6` (`24px`).
3. **Ścisła Paleta Kolorów (Light & Dark):**
   * **Tryb Jasny:** Tło strony `#F5F5F7` (ciepły szary Apple), karty `#FFFFFF`, pola formularzy wewnątrz kart `#F5F5F7`, tekst główny `#1D1D1F`.
   * **Tryb Ciemny:** Tło strony `#000000`, karty `#1C1C1E`, elementy wewnętrzne `#2C2C2E`, tekst główny `#F5F5F7`.
   * Poza kolorami ostrzeżeń (amber, rose), Overtime (emerald), kolorem logo i kolorami kategorii (tylko Słowniki i paski w Raportach) interfejs jest neutralny — bez niebieskiego i innych akcentów.
4. **Zakaz Kolorowych Etykiet i Banerów:** Kropka o średnicy `6px` (`w-1.5 h-1.5 rounded-full`) oznacza pilność w zwartych wierszach (kafelek 02, Plan dnia, Zamknięcie dnia, karty macierzy, PiP). Tam, gdzie pilność jest napisana słowem (lista, kafelek 01, formularze), kropki nie ma, a ASAP widać tylko na przełączniku ASAP. Kropki nie używamy do niczego innego (kategorie, ćwiartki, kalendarz). Kolory kropek:
   * `ASAP` (flaga `isAsap`) $\rightarrow$ `bg-rose-500`,
   * `URGENT` (Pilne) $\rightarrow$ `bg-amber-400`,
   * `NOT_URGENT` (Niepilne) $\rightarrow$ `bg-zinc-300 dark:bg-zinc-600`.
   Odliczanie do terminu to kolor **tekstu** daty (szary / `amber-500` / `rose-500`), nigdy tło wiersza ani baner.
5. **Typografia:** Interfejs używa **czcionek systemowych** (`-apple-system` / `SF Pro`, `Segoe UI` na Windows), a liczby, daty, zegary, procenty i statystyki — systemowej czcionki stałoszerokościowej (`font-mono`: `SF Mono` / `Consolas`). Żadnych czcionek z internetu.
6. **Ikony:** wyłącznie jeden zestaw liniowych ikon SVG (`icon(name)` w szablonach, `<span data-icon="name">` w statycznym HTML; definicje w `ICON_PATHS`). Nie używamy kolorowych emoji w interfejsie — jedyny wyjątek to 🐸 przy „Żabie”.
7. **Bez połączeń z internetem:** style Tailwind są skompilowane i wbudowane w `release/Fokus.html` (`<style id="fokus-tailwind">`). Po dodaniu nowych klas uruchom `npm run build:css`. Nie dodajemy skryptów, czcionek ani obrazów z CDN.
8. **Okna dialogowe:** potwierdzenia i pytania tylko przez własne okno `fokusConfirm()` / `fokusPrompt()` (w PiP: `pipAsk()`), nigdy `confirm()` / `prompt()` / `alert()` przeglądarki.

---

## 3. Dobre Praktyki Programistyczne i Czystość Danych

### 3.1. Kanoniczne Referencje Słownikowe (Zero Duplikatów Tekstowych)
* W obiektach zadań (`TaskItem`), sesji (`TimeSessionLog`) oraz logów historii (`AuditLogEntry`) **nigdy nie zapisujemy imienia osoby ani nazwy kategorii jako zwykłego tekstu**.
* Zawsze zapisujemy identyfikator referencyjny: `requesterPersonId`, `waitingForPersonId`, `initiatedByPersonId`, `categoryId`.
* Osób z historią nie usuwamy ze słownika, tylko archiwizujemy (`archivedAt`) — identyfikator musi zawsze dać się rozwiązać na nazwisko.
* Wyszukiwarka w formularzach przeszukuje jednocześnie `canonicalName`, `roleOrDept` oraz tablicę `aliases[]`, ale po wyborze wiąże zadanie z unikalnym `id` osoby. Pozwala to w przyszłości zmienić nazwę osoby lub scalić dwa rekordy w jednym miejscu ze skutkiem dla wszystkich historycznych raportów.

### 3.2. Bezpieczne Migracje Schematu (`Schema Versioning & Fallbacks`)
Ponieważ baza danych użytkownika spoczywa w lokalnym pliku `fokus-db.json`, każda rozbudowa modelu danych w przyszłości musi być **w $100\%$ wstecznie kompatybilna**:
* Przy wczytywaniu pliku JSON lub `LocalStorage` zawsze łączymy wczytany obiekt z domyślną strukturą (`{ ...DEFAULT_DB, ...imported }`).
* Każde nowe pole dodawane w przyszłości do zadania (np. `task.customField`) musi być opcjonalne (`customField?: string`) i posiadać bezpieczną wartość domyślną podczas renderowania (`task.customField || ''`).
* Nigdy nie zmieniamy nazw istniejących kluczy w pliku `fokus-db.json` (np. `tasks`, `people`, `categories`, `timeLogs`, `auditLog`).

### 3.3. Odporność Zapisu Local-First (Jedno Źródło Prawdy: plik `fokus-db.json`)
* **Jedynym źródłem prawdy jest plik `fokus-db.json`** (podpięty jako plik lub folder przez `File System Access API`). Dane zadań **nie są** dublowane w `localStorage` — dwa źródła mogłyby się rozjechać i nadpisać pracę.
* Bez podłączonej bazy edycja jest zablokowana (`requireDb()` na początku każdej akcji zmieniającej dane).
* Każda funkcja modyfikująca dane kończy się wywołaniem `saveDatabase()`. Zapisy są kolejkowane (nigdy równolegle) z opóźnieniem 400 ms; przy ukryciu karty zapis jest wykonywany natychmiast, a przy zamykaniu karty z niezapisaną zmianą przeglądarka ostrzega.
* Przed zapisem sprawdzamy, czy plik nie zmienił się „z zewnątrz” (np. OneDrive na innym komputerze) — wtedy pytamy, zamiast nadpisywać.
* Najpierw odczyt i walidacja pliku, dopiero potem zapis (nigdy nie nadpisujemy pliku pustą bazą).
* Kopie zapasowe: tryb „folder” tworzy `backups/fokus-RRRR-MM-DD.json` automatycznie; w trybie „plik” aplikacja raz dziennie przypomina o pobraniu kopii.
* `localStorage` przechowuje wyłącznie preferencje interfejsu (`fokus_solo_prefs`) i stan trwającej sesji stopera (`fokus_pomodoro_state`, w tym odcinki pracy `runSegments` i przerwy `idlePeriods`).

---

## 4. Przygotowanie pod Ewentualną Rozbudowę (Clean Boundaries bez YAGNI Bloatu)

Zgodnie z założeniem: **na ten moment aplikacja jest w $100\%$ narzędziem jednoosobowym (Solo) i nie budujemy żadnych zbędnych ekranów logowania czy serwerów**. Jednocześnie kod jest ułożony tak, aby w przypadku zainteresowania narzędziem w firmie (np. chęć wdrożenia u innych analityków lub agregacji raportów przez przełożonego) rozbudowa była prosta i nie wymagała przepisywania systemu:

| Obszar Architektury | Jak piszemy kod dzisiaj (Wersja Solo) | Jak ułatwi to ewentualną rozbudowę w przyszłości? |
| :--- | :--- | :--- |
| **Unikalne identyfikatory (`id`)** | Wszystkie zadania, osoby, sesje i logi mają unikalne prefiksowane identyfikatory czasowe (`tsk_...`, `ses_...`, `log_...`, `per_...`). | Jeśli 3 analityków w dziale zacznie używać aplikacji i zechcą połączyć swoje pliki `fokus-db.json` w jednym wspólnym raporcie Power BI dla dyrektora, **żadne ID nigdy się nie zderzą**. |
| **Izolacja warstwy zapisu (`saveDatabase` / `loadDatabase`)** | Cały odczyt i zapis danych przechodzi wyłącznie przez dwie funkcje w jednym miejscu kodu, a reszta aplikacji operuje na obiekcie `db` w pamięci. | Gdyby w przyszłości pojawiła się potrzeba podpięcia bazy SQL / SharePoint List / REST API zamiast pliku lokalnego, wystarczy podmienić wnętrze funkcji `saveDatabase()` i `loadDatabase()` bez dotykania widoków UI i logiki biznesowej. |
| **Czyste funkcje domenowe (`getTaskPriority`, `getDeadlineInfo`, `createTask`, `applyTaskPriorityChanges`)** | Wyliczanie pilności, filtrowanie okresów raportowych i agregacja godzin BI są oddzielone od kodu HTML. | Logikę analityczną można bezpośrednio przenieść do osobnego pakietu TypeScript, Web Workera lub skryptu raportowego Node.js. |
| **Samowystarczalny eksport (`fokus-db.json` i `CSV`)** | Plik `fokus-db.json` ma płaskie, czytelne tablice `tasks[]` oraz `timeLogs[]`. | Plik może zostać w każdej chwili podpięty bezpośrednio do **Power BI Desktop** (`Pobierz dane -> JSON`) w celu połączenia wyników z danymi z systemu ERP (Business Central / SAP). |

---

## 5. Zautomatyzowany Pakiet Testów Jednostkowych i Integralności (`npm test`)

Projekt posiada kompletny pakiet 317 testów wbudowany w `node:test` (uruchamiany bez instalowania zewnętrznych bibliotek komendą `npm test` lub `node --test tests/*.test.mjs`). Pakiet weryfikuje:
1. **Macierz Eisenhowera i odliczanie terminu:** kwadrant tylko z atrybutów (Pilne/Niepilne + ASAP, Ważne/Nieważne), mapowanie starych wartości bez zmiany kwadrantu, odliczanie w dniach roboczych (piątek → poniedziałek = 1 dzień rob., urlopy i święta pominięte, „po terminie N dni rob.”).
2. **Limit Ivy Lee:** gwarancja, że na liście `Mój Dzień` nigdy nie znajdzie się więcej niż 6 zadań (aktywnych i „Czekam na”; zarówno przy dodawaniu z macierzy, z modala, jak i przy odblokowywaniu), z wyjątkiem zadań ASAP, które można dodać ponad limit.
3. **Metoda ALPEN & Kalendarz Zasobów:** progi kolorystyczne sumy estymacji ($\le 240\text{ min}$ neutralny, $241-300\text{ min}$ bursztynowy, $> 300\text{ min}$ czerwony alarm) oraz pomniejszanie dostępnego skupienia przez spotkania i urlopy.
4. **Pomodoro Overtime:** poprawne zliczanie rzeczywistego czasu pracy ($planned + overtime = total$).
5. **Nienadpisywalność `originalDueDate` & Append-Only Audit Log:** dowód, że termin pierwotny nie ulega zatarciu.
6. **Wyszukiwarka aliasów słownikowych:** poprawne mapowanie skrótów i aliasów na kanoniczne `id` osoby.
7. **Cykliczność SOP:** bezpieczne wyliczanie kolejnego terminu bez błędów strefy czasowej (UTC shift).
8. **Integralność widoków i kontrolek:** obecność 5 zakładek w Segmented Control (`Mój Dzień`, `Eisenhower`, `Wszystkie zadania`, `Kalendarz`, `Raporty`; brak `navBtn-WAITING`), wbudowanego widoku `builtin_waiting` („Czekam na”) i sortowania po dacie przypomnienia, pozycji `Słowniki` i `Instrukcja` w menu ustawień (⚙️) oraz modala kalendarza `calendarEventModal`.
9. **Bezpieczne migracje schematu:** kompatybilność z kluczami v3 (`peopleDictionary`, `timeSessions`, `waitingFor` obiektowe vs płaskie), automatyczna inicjalizacja `calendarEvents` i `savedTaskViews`, mapowanie starych wartości pilności i ważności bez zmiany kwadrantu.
10. **Testy na prawdziwym kodzie:** funkcje domenowe (pilność, terminy, tworzenie zadań, filtry, okresy raportów, kwadranse w kalendarzu) są wczytywane bezpośrednio z `release/Fokus.html` (`tests/load-fokus.mjs`), a nie kopiowane do testów.

---

## 6. Checklista przed każdym commitem

Przed zatwierdzeniem jakiejkolwiek zmiany w kodzie upewnij się, że:
- [ ] Uruchomiłeś `npm test` (lub `node --test tests/*.test.mjs`) i **wszystkie testy zakończyły się wynikiem zielonym (100% pass)**.
- [ ] Limit 6 w Mój Dzień liczy zadania aktywne i „Czekam na”; ASAP można dodać ponad limit; każde dodawanie przechodzi przez `canAddToMyDay(count, task)`.
- [ ] Żaden widok nie wprowadził paska bocznego (Sidebar) ani nie złamał siatki zaokrąglonych kart `.bento-card` (`24px`).
- [ ] Wszystkie 5 zakładek w Segmented Control (`Mój Dzień`, `Eisenhower`, `Wszystkie zadania`, `Kalendarz`, `Raporty`) oraz `Słowniki` i `Instrukcja` w menu ustawień (⚙️) renderują się poprawnie.
- [ ] Wygląd został przetestowany zarówno w **Motywie Jasnym (`#F5F5F7`)**, jak i w **Motywie Ciemnym (`#000000` / `#1C1C1E`)**.
- [ ] Wyszukiwarka osób nadal obsługuje ukryte aliasy (`aliases[]`), a w zadaniach zapisywane jest wyłącznie `personId`.
- [ ] Zmiana `dueDate`, `urgencyTag` lub `importance` przechodzi wyłącznie przez `applyTaskPriorityChanges()` (Dupochron). Okno z pytaniem o osobę i powód pojawia się tylko przy zmianie terminu i włączeniu ASAP; zmiana pilności, ważności i wyłączenie ASAP idą bez okna, ale z wpisem w `auditLog[]` — `originalDueDate` zapisuje się przy pierwszym nadaniu daty i nigdy nie jest nadpisywane, a każde zdarzenie trafia do `auditLog[]`.
- [ ] Kwadrant macierzy zależy tylko od `urgencyTag` / `isAsap` / `importance`; odliczanie terminu liczy dni robocze (weekendy, polskie święta, urlopy).
- [ ] Nowe zadanie (formularz główny i PiP) powstaje wyłącznie przez `createTask()`; brak wybranej osoby / kategorii = puste pole, „Dodaj do Mój Dzień” domyślnie odznaczone.
- [ ] Okienko PiP ma te same możliwości co formularz główny (wyszukiwanie osób po aliasach, dodawanie osoby, ASAP, cykliczność) i nie używa `confirm()`.
- [ ] Godziny i czas trwania spotkań są pełnymi kwadransami (krok 15 min).
- [ ] Po dodaniu klas Tailwind uruchomiłeś `npm run build:css`; plik nie zawiera adresów `http(s)://` (test to sprawdza).
- [ ] Nowe elementy używają ikon z `ICON_PATHS` (bez emoji) i okna `fokusConfirm()` zamiast `confirm()`.
- [ ] Spotkania w Kalendarzu prawidłowo pomniejszają dostępny budżet skupienia ALPEN (5h) na kafelku 02.
- [ ] Stoper po dojściu do planu nie zatrzymuje się (także po wielu godzinach): liczy dalej na zielono (np. `42:00 / 30:00`).
- [ ] Wszelkie operacje na datach używają lokalnych komponentów kalendarzowych (`getTodayISO()`, `addDaysISO()`, `formatLocalYMD()`), aby uniknąć przesunięć stref czasowych UTC.
- [ ] Struktura pliku `fokus-db.json` zachowuje pełną kompatybilność wsteczną z dotychczasowymi danymi użytkownika.
---

## 7. Założenia produktowe przeniesione z usuniętej specyfikacji (stan na 2026-12-01)

Dawne pliki `docs/SPECYFIKACJA_TECHNICZNA.md`, `docs/TESTS.md`, `Fokus_naprawa_polaczenia_z_baza.md` i `Fokus_uwagi_dodatkowe.md` zostały usunięte (są w historii git). Poniżej to, co z nich nadal obowiązuje:

* **Anatomia zadania:** tytuł (konkretny rezultat), dla kogo (`personId`), kategoria (`categoryId`), opcjonalny cel kwartalny (`goalId`, najwyżej jeden), tag pilności + opcjonalny `dueDate`, ważność, płaska lista kroków + jedno wspólne pole notatek, estymacja minut, cykliczność (`WEEKLY`, `MONTHLY` z regułami dnia, `QUARTERLY`). Cykle jednego zadania cyklicznego tworzą serię: opcjonalne `seriesId` (id pierwszego zadania serii; stare dane uzupełnia `normalizeDatabase` po tytule, cykliczności i osobie) oraz `isExtraCycle` (cykl dodatkowy, „Zrób dodatkowy cykl” w menu •••: bez terminu, poza Mój Dzień, nie zmienia harmonogramu serii).
* **Słownik osób:** `canonicalName` + `roleOrDept` + ukryte `aliases[]`; nową osobę można dodać w locie z formularza. Osoby z historią **archiwizujemy** (opcjonalne `archivedAt`, brak pola = aktywna): znikają z wyszukiwarek i listy, ale `getPerson` dalej zwraca nazwisko, więc stare zadania, Historia i Raporty je pokazują; archiwizację blokują aktywne zadania, można ją cofnąć („Przywróć”). Trwałe usunięcie tylko dla osoby bez żadnych odniesień (zadania, wpisy historii, sesje). Dodanie osoby o nazwie zarchiwizowanej pyta, czy to ta sama osoba.
* **Dupochron:** wpisy automatyczne (utworzenie, zmiana statusu, kroki, sesje czasu); zmiana terminu, włączenie ASAP oraz przejście w `WAITING_FOR` idą przez mikro-prompt z osobą zlecającą (`initiatedByPersonId`) i powodem (zmiana pilności, ważności i wyłączenie ASAP zapisują się od razu, bez okna, z wpisem w historii); możliwe są ręczne notatki audytowe. Okno otwarte po zapisie formularza ma „Wróć do edycji” (przycisk i Esc: nic nie zapisują, wracają do formularza z wpisanymi wartościami); zapis bez powodu to wyłącznie „Pomiń powód”. Okno samego ASAP pyta tylko o osobę i powód (bez terminu, pilności i ważności). Porzucenie zadania = status `DROPPED` z powodem, a nie usunięcie.
* **Czas:** presety Pomodoro 15/25/45/60/90 + własny (1–240 min, w głównym oknie i w PiP, własnym polem bez `prompt()`); sesja dopisana ręcznie („z palca”) liczy się w raportach tak samo jak sesja ze stopera. Stoper liczy czas ze znaczników `Date.now()` (odporny na usypianie karty), a stan trwającej sesji trzyma w `localStorage`.
* **Czekam na:** osobna zakładka nie istnieje — sprawy przegląda się w „Wszystkich zadaniach” we wbudowanym widoku „Czekam na” (sortowanie po dacie przypomnienia); pigułka statusu pokazuje datę przypomnienia, a dymek po najechaniu — od kogo i na co; w menu ••• jest „Odblokuj”. Zadanie „Czekam na” oznaczone na dziś zostaje w Mój Dzień (liczy się do limitu 6); odblokowanie zadania spoza Mój Dzień respektuje limit (poza ASAP).
* **Raporty:** okresy kalendarzowe `Dzień` / `Tydzień` (pn–pt) / `Miesiąc` / `Kwartał` / `Cała historia` z przyciskami ‹ › do poprzedniego i kolejnego okresu (bez wychodzenia w przyszłość). Zawartość: wykonane zadania, czas skupienia, punktualność względem `originalDueDate`; czas wg osób i kategorii; ranking zadań; rejestr przesunięć (Dupochron); zwijana sekcja „Zadania cykliczne” (`computeSeriesReport`: dla każdej serii liczba cykli planowych i dodatkowych, łączny i średni czas na cykl, średnia estymacja, czasy ostatnich 6 cykli; sesja wg daty, cykl wg `completedAt`); dziennik sesji; eksport CSV. Plik `fokus-db.json` ma się nadawać do bezpośredniego podpięcia w Power BI. Kafelki KPI (najwyżej 4 w rzędzie): „Wykonane zadania” (w tym ASAP), „Czas w skupieniu” (w tym ASAP), „Czas pracy razem” (skupienie + spotkania wg kalendarza — plan, nie pomiar; `computeMeetingMinutes`) i „Punktualność”; liczba zmian terminów jest w rejestrze przesunięć. Czas ASAP liczy sesję tylko wtedy, gdy zadanie było ASAP w chwili pracy (`wasTaskAsapAt`, wg wpisów `ASAP_SET` / `ASAP_CLEARED`).
* **Kalendarz:** spotkania (także cykliczne) pomniejszają budżet ALPEN; urlop / dzień wolny = 0 h skupienia i nie jest dniem roboczym w algorytmie pilności.
* **Kalendarz (wyjątki w serii):** zdarzenie cykliczne ma opcjonalne `skippedDates` (daty `RRRR-MM-DD` odwołanych albo przeniesionych wystąpień; `isCalendarEventActiveOnDate` je pomija), a zdarzenie powstałe z przesunięcia pojedynczego wystąpienia — informacyjne `seriesEventId`. Kliknięcie wystąpienia w siatce tygodnia pyta „Tylko to spotkanie” / „Całą serię (od tego dnia)” (też przy odwoływaniu). „Całą serię” zmienia serię od wybranego wystąpienia w przód (`splitCalendarSeries`), przeszłe wystąpienia zostają, żeby nie przepisać czasu spotkań w starych raportach.
* **Skróty:** `N` nowe zadanie (Enter w tytule = zapis), `1–7` widoki (1–5 zakładki, 6 Słowniki, 7 Instrukcja), `Esc` zamyka modal; w podpowiedziach osób `↑ ↓` przesuwają podświetlenie, `Enter` / `Tab` wybierają (Tab nigdy nie tworzy osoby), `Esc` zamyka listę. `Esc` najpierw zamyka otwarte menu (•••, filtr, ustawienia, menu stopera, mini-kalendarz) albo listę podpowiedzi, a dopiero potem okno. W trybie „Edytuj w tabeli” `Esc` zamyka edytor komórki, potem zaznaczenie wiersza (tryb zostaje); `Delete` / `Backspace` (poza polami tekstowymi) na zaznaczonym wierszu usuwa albo porzuca zadanie, zawsze po potwierdzeniu; w kafelku 01 `Delete` na kroku z fokusem usuwa krok (z „Cofnij”).
* **Formularz zadania (decyzje 2026-12-01):** osoba „dla kogo” i kategoria są opcjonalne — brak wyboru zapisuje puste pole (w raportach „Bez osoby” / „Bez kategorii”), nigdy pierwszą pozycję z listy. „Dodaj do Mój Dzień” domyślnie odznaczone (Ivy Lee: świadomy wybór). W edycji jest przycisk „Ukończ zadanie” (zapis formularza + ukończenie; przy oknie Dupochronu po „Zapisz w historii” / „Pomiń powód”), a „Inny czas” w estymacji to pole liczbowe w miejscu (1–240 min, Enter lub utrata fokusu zatwierdza, Esc anuluje).
* **Lista „Wszystkie zadania”:** filtry wielokrotnego wyboru (status, termin, pilność, ważność, osoba, kategoria, cykliczność), sortowanie po terminie/odliczaniu oraz zapisane widoki (`db.savedTaskViews`, przechowywane w pliku bazy). Przycisk „Edytuj w tabeli” (tylko w pamięci, `allTasksState.editMode`): jedno kliknięcie w komórkę (tytuł, osoba, kategoria, pilność, ważność, termin, czas) otwiera edytor; Enter zapisuje, Esc anuluje, Tab przechodzi do następnej komórki. Termin idzie przez Dupochron, pilność i ważność przez `applyTaskPriorityChanges` z wpisem w historii; ASAP i Mój Dzień tylko przełącznikami w „Akcjach”, zadanie ASAP ma pilność niedostępną. Delete na zaznaczonym wierszu: bez historii usuwa po potwierdzeniu, z historią porzuca z powodem (`deleteOrDropTask`); ukończonych i porzuconych nie usuwa się.
* **Kalendarz:** godziny i czas trwania spotkań w pełnych kwadransach (pole wygląda jak zwykłe pole godziny `--:--`, lista wyboru ma tylko minuty 00/15/30/45, wpisana ręcznie godzina jest zaokrąglana); zmiana początku przesuwa koniec z zachowaniem czasu trwania; koniec musi być po początku.
* **Wykonane kroki milowe:** ustawienie w Ustawieniach (`completedStepsMode`: domyślnie „Zwiń na dole”, „Przenieś na koniec”, „Bez zmian”), wspólne dla Kafelka 01 i PiP. Kolejność kroków w danych nigdy się nie zmienia przy odhaczaniu (tylko wyświetlanie), więc odznaczony krok wraca na swoje miejsce; jedyny wyjątek to ręczne przestawienie strzałkami ↑↓ (`moveMilestoneInList`, bez wpisu w historii). Dwuklik na tytule kroku zmienia nazwę (`editMilestone`), a usunięcie kroku (×, Delete) ma „Cofnij”; odhaczony krok zostaje ~1,5 s na miejscu; pierwszy niewykonany krok jest wyróżniony jako „następny krok”.
* **Planowanie dnia:** opcjonalne pola pliku bazy `dayPlanMode` (`MORNING` | `EVENING` | `BOTH`, domyślnie `MORNING`), `dayCloseTime` (`GG:MM`, domyślnie `15:30`) i `lastDayCloseDate` (`RRRR-MM-DD` albo `null`); brak pól = zachowanie jak dotychczas (Plan dnia rano). Nieprawidłowe wartości wracają do domyślnych w `normalizeDatabase`.
* **Usuwanie zadań:** zadanie bez historii (tylko wpis o utworzeniu, brak sesji) można usunąć; zadanie z historią lub sesjami można wyłącznie porzucić (`DROPPED` z powodem).
* **Przełączanie stopera:** gdy trwa sesja innego zadania, użytkownik wybiera: zapisz czas i przełącz / odrzuć czas i przełącz / zostań. Czas zawsze trafia do zadania, dla którego był mierzony.
* **Wygląd:** tylko tryb jasny / ciemny i kolor logo. Kolorowe motywy całej strony usunięto (audyt UX 2026-12-01).
* **Lista i macierz (audyt UX):** w wierszu listy przełączniki ASAP i ★ Mój Dzień obok siebie, pozostałe akcje w menu •••; macierz używa dokładnie tych samych filtrów i zapisanych widoków co lista. Widoki wbudowane: „Aktywne” (do zrobienia, w toku, czekam na), „Czekam na” i „Cykliczne” (aktywne zadania cykliczne, także cykle dodatkowe; filtr „Cykliczność”: Cykliczne / Jednorazowe); przycisk „Ustaw jako domyślny” zapisuje `db.defaultTaskViewId` (w pliku bazy), a lista i macierz startują z tego widoku po wejściu do aplikacji (domyślnie „Aktywne”). Terminy w zwartych wierszach (lista, kafelek 02, macierz, Plan dnia) mają krótką postać `shortLabel` (po terminie: `10 lis · −24 dni rob.`, pełny opis w dymku); filtry bez wyboru pokazują samą nazwę (bez „: Wszystkie”).
* **Czekam na:** data przypomnienia (`waitingFor.followUpDate`) widoczna przy zadaniu, czerwona gdy minęła; zaległe przypomnienia są na górze Planu dnia (zakładki nie mają liczników; okno korekty po Overtime nie ma szybkiego zapisu samego planu ani bursztynowego baneru); datę można ustawić w oknie „Czekam na kogoś…”. W widoku „Czekam na” kolumna Status ma drugą linię „<osoba> · od N dni rob.” (`getWaitingSinceLabel`). Historia zmian w kafelku 01 jest zwarta (wiersze), z przełącznikiem „Tylko ważne zmiany” (ukrywa odhaczanie kroków; treść i kolejność wpisów bez zmian).
* **Raporty (audyt UX):** bez wierszy z zerowym czasem, „—” zamiast 100% przy braku danych, zwijane sekcje (rejestr zmian, ranking zadań, dziennik sesji), sekcja „Trafność estymacji” (`computeEstimateAccuracy`).
* **Kalendarz (audyt UX):** tydzień jako siatka Pn–Pt na jednym ekranie (bilans i święta obok); import pliku `.ics` z Outlooka (lokalnie): spotkania z godzinami (zaokrąglone do kwadransa), serie Pn–Pt / co tydzień / codziennie / co miesiąc, całodniowe tylko jako urlop, gdy status „poza biurem” (OOF); pojedyncze spotkania starsze niż 2 tygodnie i wyjątki w seriach są pomijane; ponowny import aktualizuje spotkania po `icsUid`.
* **Macierz (przeciąganie):** karty zadań w macierzy są przeciągane między ćwiartkami (bez okna Dupochronu, wpis w Historii zostaje); docelowa ćwiartka ma subtelny pierścień. Przeciągnięcie zadania ASAP do niepilnych pyta o wyłączenie ASAP (okno „To zadanie ASAP”: „Wyłącz ASAP i przenieś” / „Zostaw”). Kropka pilności na karcie przełącza ASAP (włączenie przez okno „kto zgłasza”, wyłączenie od razu). Kolejność wewnątrz ćwiartki się nie zmienia.
* **Cele kwartalne:** opisowe cele (bez miar liczbowych) w `db.goals[]`: `{ id, name, quarter: 'RRRR-Qn', status: 'ACTIVE' | 'DONE' | 'NOT_DONE', notes, createdAt }`; zadanie ma opcjonalne `goalId` (najwyżej jeden cel). Cel wielokwartalny lub niezrealizowany to jeden cel, aktywny, dopóki Maciek go nie zamknie (bez łańcuchów celów i akcji „przenieś”); zamknięty cel znika z wyboru w zadaniach, ale zostaje w edycji zadania, które go ma. Zmiana celu idzie przez `setTaskGoal()` (wpis `GOAL_CHANGED` z id celu, bez okna Dupochronu). Notatki celu (jedno pole, bez historii) edytuje się w karcie celu (`goalModal`) otwieranej z zadania, Raportów i Słowników; w PiP jest tylko wybór celu. Raport „Cele” respektuje okres wybrany w Raportach (`computeGoalReport`), a cel z przypisanymi zadaniami można tylko zamknąć, nie usunąć.
