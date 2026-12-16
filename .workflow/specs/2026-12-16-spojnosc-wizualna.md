---
id: 2026-12-16-spojnosc-wizualna
status: zaliczona        # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-16-spojnosc-wizualna
galaz-bazowa: main
poprawki: 1              # licznik poprawek po weryfikacji, maks. 2
---

# Spójność wizualna: kropki, kolory, szerokość listy, terminy i teksty

## Cel

Aplikacja ma jeden czytelny system oznaczeń i ma się mieścić na ekranie laptopa:
1. Kropka oznacza tylko pilność i tylko w zwartych wierszach. Tam, gdzie pilność jest napisana słowem, kropki nie ma. ASAP widać tylko na przełączniku, którym się je zaznacza.
2. Poza kolorami ostrzeżeń (bursztynowy, czerwony), Overtime (zielony) i kolorem logo interfejs jest neutralny: bez niebieskiego i fioletowego.
3. Lista „Wszystkie zadania” mieści się bez przewijania w bok przy 1280 px. Terminy są krótsze, a filtry i budżet dnia się nie ucinają.
4. Teksty są aktualne i spójne: Instrukcja, nagłówki pisane zdaniowo, formularz bez numerów, „Overtime” bez znaku „+”.

## Kontekst

- **Przegląd wizualny 2026-12-16** (zrzuty w rozmowie). Decyzje Maćka: punkt 1 („kropka tylko dla pilności”) — tak. Punkt 2: „Pilność niech zostanie jako Pilne, a ASAP tylko na końcu, tam gdzie się je zaznacza; wtedy pilność bez kropki”. Punkty 3–11 — tak, w wersji zaproponowanej w przeglądzie.
- **Gałąź** powstaje z `main` i od razu przewija się do `fix/drobiazgi-po-stoperze` (`git merge --ff-only fix/drobiazgi-po-stoperze`). Te 2 lokalne commity poprawiają odmianę, kontrast dopisku, status bezczynności, „Dziś · dziś” i liczbę sesji, wszystkie w `release/Fokus.html`, więc trafią do tego samego PR.
- **Numery linii** („ok. N”) dotyczą `main` przed tą zmianą.
- **Kropki i oznaczenia pilności dziś:**
  - lista: kolumna „Pilność” (ok. 7228) ma kropkę i słowo `URGENCY_LABEL[eff.level]` (dla ASAP czerwone „ASAP”). Kolumna „Kategoria” (ok. 7225) ma kolorową kropkę 8 px. W „Akcjach” jest przełącznik ASAP (czerwona pigułka) i ★;
  - kafelek 01 (ok. 6255): kropka + „ASAP · Pilne” / „Pilne” + „/ Ważne” + przycisk ASAP;
  - macierz: nagłówki ćwiartek mają kolorową kropkę i ramkę (`renderMatrixQuadrantCard(title, subtitle, items, accentBorder, accentDot, quadrant)`, wywołania ok. 6479–6482). Karta zadania ma klikalną kropkę (przełącza ASAP), a po terminie czerwony napis „ASAP” (ok. 6566);
  - formularze: opcja `● Pilne` w głównym formularzu (ok. 316), w oknie korekty (ok. 544) i w PiP (ok. 4701);
  - Raporty: KPI „w tym ASAP” z czerwoną kropką (ok. 7643, 7649). Wiersz kategorii ma kropkę (ok. 7724) i kolorowy pasek (ok. 7731);
  - filtr „Kategoria” przekazuje `color` do `renderMultiFilter` (ok. 7029);
  - mini-kalendarz (ok. 8220–8264): kropki dnia fioletowa (wolne), czerwona (≥ 120 min spotkań), bursztynowa (spotkania), niebieska (terminy), z legendą.
- **Kolory spoza palety:** poza blokiem `FOKUS-TAILWIND` jest 85 wystąpień `blue-*` i 4 `purple-*`. Są to:
  - pierścienie fokusu pól `focus:ring-blue-500/30`;
  - `accent-blue-600` (pola wyboru, radio, suwak głośności);
  - `selection:bg-blue-500/20`;
  - menu „Ustawienia”, podpowiedź cykliczności, wybrany preset stopera;
  - pigułki statusu na liście (ok. 7266) i „Stoper” w dzienniku sesji (ok. 7894);
  - plakietka i kropka „działa” stopera (kafelek 01 ok. 5639/5646, PiP ok. 4996/4999);
  - ramka wybranego motywu w Ustawieniach (ok. 5856/5859);
  - ramki informacyjne (ok. 3457, 12494);
  - Kalendarz: paski dnia (ok. 8593), „Czyste skupienie” (ok. 8655), pasek obciążenia (ok. 8679), wybrana godzina w selektorze (ok. 9027), dzisiejszy dzień w mini-kalendarzu (ok. 8237);
  - Instrukcja: kółka z numerami kart (ok. 8752 i dalej) i wyróżnione aliasy (ok. 8875–8878).
- **Lista przy 1280×800** (baza demo): tabela ma 1398 px przy kontenerze 1198 px. Szerokości kolumn: Zadanie 422 (`max-w-xs sm:max-w-md`), Dla kogo 99, Kategoria 198, Pilność 83, Ważność 87, Termin 236, Czas 58, Status 102, Akcje 113. Status i Akcje wychodzą poza ekran. Przy 1536 px tabela się mieści.
- **Terminy:** `getDeadlineInfo` (ok. 2452) zwraca `label` = `<data> · <text>`, np. „10 lis · po terminie 24 dni rob.”. `renderDeadlineBadge(task, extraClass)` (ok. 2503) pokazuje `label`. Test `tests/fokus-engine.test.mjs` sprawdza `text` (`'po terminie 2 dni rob.'`), więc `text` i `label` zostają bez zmian.
- **Filtry:** `renderMultiFilter(key, label, options)` (ok. 6769) pokazuje `Etykieta: <strong>Wszystkie</strong>`, gdy nic nie wybrano. Przy 1280 px napisy są ucięte („Termin: Wsz…”).
- **Kafelek 02:** budżet (ok. 6019–6031) ma po lewej „Budżet dnia (ALPEN 5h)”, a po prawej `Zadania: X · Spotkania: Y (Bufor: Z)`. Przy 1280 px oba teksty łamią się na dwie linie. Wiersze zadań (ok. 6065) pokazują pełne `renderDeadlineBadge`, ucinane do „10 lis · po terminie”.
- **Instrukcja** (`GUIDE`, ok. 8740–8900) jest częściowo nieaktualna:
  - karta Pomodoro opisuje odliczanie do zera;
  - karta Dupochronu twierdzi, że każda zmiana priorytetu otwiera okno;
  - brakuje bezczynności i zamknięcia dnia, a krok 5 rytuału to „Raporty & Zamknięcie”;
  - aliasy w przykładach są wpisane na sztywno z bazy demo;
  - opis danych mówi o pliku „w folderze aplikacji” i tylko o Chrome.
- **Zasady z CLAUDE.md, których dotyczy zmiana:** §2.4 („pilność sygnalizowana wyłącznie kropką 6 px”) zostanie doprecyzowana zgodnie z decyzją Maćka (krok 12). Paleta §2.3 dostaje zdanie o braku innych kolorów akcentu.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/fokus-spojnosc-wizualna.test.mjs` (nowy)
- `tests/load-fokus.mjs` (dopisanie nowych funkcji do `FUNCTIONS`, jeśli test ich potrzebuje)
- `CLAUDE.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Logika: kwadranty, filtry, sortowanie, limit 6, Dupochron, zapis bazy (bez zmian działania).
- Kolory kategorii w Słownikach (kwadracik wyboru koloru) i kolorowe paski kategorii w Raportach zostają.
- Kolory ostrzeżeń (amber, rose), Overtime (emerald) i kolor logo zostają.
- Kolejność i zestaw kolumn listy (żadnej kolumny nie usuwamy).
- Treść wpisów historii (np. „w tym +Nm Overtime” w `reasonComment`) — wpisy historii zostają w dotychczasowym formacie.

## Kroki

1. **Gałąź:** `git switch -c zadanie/2026-12-16-spojnosc-wizualna` z `main`, potem `git merge --ff-only fix/drobiazgi-po-stoperze` (robi to orkiestrator przy zakładaniu gałęzi; implementer zaczyna od gałęzi z tymi commitami).
2. **Pilność słowem bez kropki, ASAP tylko na przełączniku** (decyzja Maćka, punkt 2):
   - lista, kolumna „Pilność”: samo słowo `Pilne` / `Niepilne` (zadanie ASAP → `Pilne`), zwykły kolor tekstu (`Pilne` `font-medium`, `Niepilne` jak dziś), bez kropki i bez czerwieni. ASAP widać tylko na przełączniku w kolumnie „Akcje” (bez zmian);
   - kafelek 01: bez kropki; tekst `Pilne` / `Niepilne` (ASAP → `Pilne`) + `/ Ważne` lub `/ Nieważne`; przycisk ASAP zostaje jak jest;
   - macierz, karta zadania: usuń napis `ASAP` po terminie (ok. 6566). Klikalna kropka na początku karty zostaje, bo to przełącznik ASAP;
   - formularze (główny ok. 316, korekta ok. 544, PiP ok. 4701): opcja `Pilne` bez znaku `●`;
   - Raporty, KPI „w tym ASAP” (ok. 7643, 7649): bez kropki, tekst bez zmian.
   - Kropka pilności (`getUrgencyDotClass`) zostaje w zwartych wierszach: kafelek 02, Plan dnia, Zamknięcie dnia, karty macierzy, PiP.
3. **Kropka tylko dla pilności** (punkt 1):
   - lista, kolumna „Kategoria”: bez kolorowej kropki, sam tekst `#nazwa`;
   - filtr „Kategoria”: opcje bez koloru (nie przekazuj `color` albo nie renderuj kropki);
   - Raporty, wiersz kategorii (ok. 7724): bez kropki, kolorowy pasek zostaje;
   - macierz, nagłówki ćwiartek: bez kropki i bez kolorowej ramki. Wszystkie cztery karty wyglądają jak zwykła `.bento-card`; parametry `accentBorder` / `accentDot` usuń z `renderMatrixQuadrantCard` i wywołań. Pierścień podświetlenia przy przeciąganiu zostaje;
   - mini-kalendarz: kropki dnia neutralne. `bg-[#1D1D1F] dark:bg-white` dla dnia ze spotkaniami ≥ 120 min, `bg-zinc-400` dla dnia ze spotkaniami lub terminem, `bg-zinc-300 dark:bg-zinc-600` dla dnia wolnego. Legenda: „Dużo spotkań”, „Spotkania / terminy”, „Wolne”.
4. **Bez niebieskiego i fioletowego** (punkt 3): każde `blue-*` i `purple-*` poza blokiem `FOKUS-TAILWIND` zamień według roli:

   | Rola | Zamiana |
   | --- | --- |
   | pierścień fokusu pola | `focus:ring-black/10 dark:focus:ring-white/20` |
   | `accent-blue-600` (checkbox, radio, suwak) | `accent-zinc-900 dark:accent-white` |
   | zaznaczenie tekstu `selection:bg-blue-500/20` | `selection:bg-black/10 dark:selection:bg-white/20` |
   | wyróżniony tekst lub link (menu „Ustawienia”, podpowiedź cykliczności, wybrany preset, aliasy w Instrukcji) | `text-[#1D1D1F] dark:text-white` z `font-semibold` |
   | pigułka (status na liście, „Stoper” w dzienniku, plakietka „działa”) | `bg-black/[0.05] text-zinc-700 dark:bg-white/10 dark:text-zinc-200`; w PiP odpowiednik przez `isDark` |
   | kropka „działa” stopera | `bg-[#1D1D1F] dark:bg-white`; w PiP przez `isDark` |
   | ramka informacyjna | `bg-[#F5F5F7] dark:bg-[#2C2C2E] text-zinc-700 dark:text-zinc-200`, bez kolorowej ramki |
   | ramka wybranego motywu, wybrana godzina, dzisiejszy dzień w mini-kalendarzu | `border-[#1D1D1F] dark:border-white` / `bg-[#1D1D1F] text-white dark:bg-white dark:text-[#1D1D1F]` / `ring-[#1D1D1F] dark:ring-white` |
   | paski Kalendarza (czas na skupienie dnia, obciążenie ≤ 25%) | `bg-[#1D1D1F] dark:bg-white` (progi bursztynowy / czerwony obciążenia bez zmian) |
   | liczba „Czyste skupienie” | domyślny kolor tekstu |
   | kółka z numerami kart Instrukcji (wszystkie, także zielone, bursztynowe, czerwone, szare) | `bg-black/[0.05] text-zinc-600 dark:bg-white/10 dark:text-zinc-300` |

   Plakietka stanu stopera ma nadal różnić „działa” (ciemniejsza) od „pauzy” (jaśniejsza, jak dziś).
5. **Krótszy termin** (punkt 7): `getDeadlineInfo` zwraca dodatkowo `shortLabel`:
   - po terminie z liczbą dni `n > 0`: `<data> · −<n> <dzień rob.|dni rob.>` (np. `10 lis · −24 dni rob.`, `9 gru · −1 dzień rob.`);
   - po terminie bez liczby dni: `<data> · po terminie`;
   - w pozostałych przypadkach `shortLabel === label`;
   - bez terminu: `shortLabel` = `label` (`—`).

   `renderDeadlineBadge(task, extraClass = '', opts = {})`: przy `opts.short` pokazuje `shortLabel`, a dymek `title` ma pełny opis `Termin: <RRRR-MM-DD> · <label>`. Bez `opts.short` działa jak dziś. Krótkiej wersji używaj w: liście „Wszystkie zadania”, kafelku 02, kartach macierzy, wierszach Planu dnia i Zamknięcia dnia. Pełnej w: kafelku 01, Historii, Dupochronie.
6. **Lista mieści się przy 1280 px** (punkt 4). Przy 1280×800 i 1366×768, na bazie demo z dopisanymi zadaniami z sekcji „Kryteria” (K8), `table.scrollWidth <= table.parentElement.clientWidth`. Środki w tej kolejności:
   - krótki termin (krok 5);
   - kolumna „Zadanie” `max-w-xs 2xl:max-w-md`;
   - kolumna „Kategoria” z `max-w-[10rem] truncate` i pełną nazwą w `title`;
   - mniejsze odstępy w nagłówkach („Termin · do terminu” → „Termin”).

   Żadnej kolumny nie usuwaj. Przy ≥ 1536 px wygląd listy może zostać szerszy jak dziś.
7. **Filtry bez ucinania** (punkt 5): w `renderMultiFilter`, gdy nic nie wybrano, pigułka pokazuje samą nazwę filtra (`Termin`, `Pilność`, …), bez `: Wszystkie`. Przy wyborze: `Nazwa: <wartość>` jak dziś (jedna wartość) albo `Nazwa: <N> wybrane`. Pigułka bez `truncate` w stanie „bez wyboru”.
8. **Budżet dnia w kafelku 02** (punkt 6), układ w dwóch liniach:
   - wiersz 1: po lewej `Budżet dnia (ALPEN 5h)`, po prawej `font-mono` `<zajęte> / 5h` (zajęte = `computeDayBudget(...).committed`, kolor wg progów ALPEN jak dziś);
   - pasek bez zmian;
   - wiersz 2 (`text-[11px] font-mono text-zinc-400`): `zadania <X> · spotkania <Y> · bufor <Z>`;
   - dzień wolny: wiersz 1 po prawej jak dziś (ikona i powód, 0h), wiersz 2 pusty.

   Przy 1280 px żaden z wierszy się nie łamie. Wiersze zadań w kafelku 02 używają krótkiego terminu (krok 5).
9. **Instrukcja** (punkt 8). Zmień treść (styl kart bez zmian poza krokiem 4):
   - karta 1, tytuł `Reguła Ivy Lee (najwyżej 6 zadań)`, na końcu tekstu dopisz: „Wyjątek: zadanie ASAP można dodać ponad limit.”;
   - karta 5, tytuł `Stoper i Overtime`, tekst: „Stoper liczy czas od zera i pokazuje plan obok, np. 17:40 / 30:00. Po przekroczeniu planu wydaje jeden cichy sygnał, zegar robi się zielony i liczy dalej — nie przerywa pracy, dopóki sam nie klikniesz „Zakończ i zapisz”. Jeśli w trakcie sesji było spotkanie z kalendarza albo (po włączeniu w Ustawieniach) dłuższa nieaktywność, okno zapisu zaproponuje krótszy czas, a ikona „i” pokaże, kiedy to było. Po zapisaniu sesji aplikacja proponuje przerwę (5–15 min) — zawsze możesz ją pominąć.”;
   - karta 6, tekst: „Pierwotny termin (originalDueDate) nigdy nie jest nadpisywany. Przesunięcie terminu i włączenie ASAP otwierają okno z pytaniem, kto zlecił i dlaczego (można je pominąć). Zmiana pilności, ważności i wyłączenie ASAP zapisują się od razu, bez okna. Każda zmiana trafia do historii zadania, z której nic nie znika.”;
   - rytuał, krok 1 `Plan dnia`, tekst: „W trybie „Rano” okno „Plan dnia” otwiera się przy pierwszym otwarciu aplikacji: zdecyduj o wczorajszych zadaniach, sprawdź spotkania i budżet, wybierz żabę.”;
   - rytuał, krok 5: godzina = `db.dayCloseTime || '15:30'`, tytuł `5. Zamknięcie dnia`, tekst: „W trybie „Wieczorem” albo „Rano i wieczorem” (Ustawienia) od tej godziny w Mój Dzień pojawia się przycisk „Zamknij dzień i ustal priorytety na …”: podsumowanie dnia i lista na następny dzień w jednym oknie. Raporty i eksport do Excela są w zakładce „Raporty”.”;
   - aliasy: zamiast czterech wierszy na sztywno pokaż do 4 aktywnych osób z `db.people`, które mają aliasy, w formacie `wpisz: <alias1> lub <alias2> → <canonicalName>`, wszystko przez `escapeHtml`. Bez takich osób: „Dodaj aliasy osobom w Słownikach, np. inicjały albo nazwę działu.”;
   - dane: „Aplikacja działa w 100% w Twojej przeglądarce Chrome.” → „Aplikacja działa w 100% w Twojej przeglądarce (Chrome lub Edge).”, a „do lokalnego pliku fokus-db.json w folderze aplikacji” → „do pliku fokus-db.json, który wskażesz (plik albo folder roboczy)”.
10. **Nagłówki zdaniowo** (punkt 9), dokładne zamiany:

    | Przed | Po |
    | --- | --- |
    | `Słownik Osób i Aliasów Wyszukiwania` | `Słownik osób i aliasów` |
    | `Słownik Kategorii Pracy` | `Słownik kategorii` |
    | `Bilans Tygodnia (ALPEN)` | `Bilans tygodnia (ALPEN)` |
    | `Zasoby Czasu` | `Zasoby czasu` |
    | `Dni Wolne od Pracy` | `Dni wolne od pracy` |
    | `Baza Wiedzy & Architektura Produktywności` | `Baza wiedzy` |
    | `Przewodnik po Metodykach FOKUS SOLO` | `Przewodnik po metodach Fokus Solo` |
    | `Eat That Frog (Żaba Dnia)` | `Eat That Frog (żaba dnia)` |
    | `Budżet ALPEN (5h Skupienia)` | `Budżet ALPEN (5 h skupienia)` |
    | `Eisenhower & Dni Robocze` | `Eisenhower i dni robocze` |
    | `Standard Operacyjny` | `Standard operacyjny` |
    | `Rytuał Dnia Analityka (Krok po Kroku)` | `Rytuał dnia analityka (krok po kroku)` |
    | `Globalne Skróty Klawiszowe` | `Skróty klawiszowe` |
    | `Wyszukiwanie Osób po Aliasach` | `Wyszukiwanie osób po aliasach` |
    | `Architektura Danych` | `Architektura danych` |
    | `100% Prywatności: Local-First i Power BI` | `100% prywatności: Local-First i Power BI` |
    | `Dla kogo pracowałem? (Wg osób ze słownika)` | `Dla kogo pracowałem? (wg osób)` |
    | `Na co poszedł czas? (Wg kategorii)` | `Na co poszedł czas? (wg kategorii)` |

    (Tytuły kart 1, 5 i kroku 5 rytuału — krok 9.)
11. **Formularze bez numerów** (punkt 10), w głównym formularzu (ok. 275–490), oknie korekty (ok. 537) i PiP (ok. 4669–4807):
    - `1. Co jest do zrobienia? (Rezultat)` → `Co jest do zrobienia? (rezultat)`;
    - `2. Dla kogo?` → `Dla kogo?`;
    - `3. Pilność` → `Pilność`;
    - `4. Jak ważne?` i `4. Ważność` → `Ważność`;
    - `5. Kroki milowe (po jednym w linii)` / `(po 1 w linii)` → `Kroki milowe (po jednym w linii)`;
    - `Deadline (opcjonalny)` → `Termin (opcjonalny)`, `Deadline` (PiP) → `Termin`, `Nowy termin (Deadline)` → `Nowy termin`.

    Komentarze w kodzie mogą zostać.
12. **Overtime bez „+”** (punkt 11): `Overtime: +N min` (ok. 3448) → `Overtime: N min`; `(w tym +N min Overtime)` (ok. 3058) → `(w tym N min Overtime)`; PiP `+Nm` przy „Overtime:” (ok. 4305) → `Nm`. `reasonComment` (ok. 3632) bez zmian.
13. Nowe klasy Tailwind → `npm run build:css`; potem `npm test`.
14. **Testy** w `tests/fokus-spojnosc-wizualna.test.mjs`:
    - `getDeadlineInfo` z `loadFokus({ today: '2026-12-16' })`:
      - termin `2026-12-10` → `shortLabel` zaczyna się od `10 gru · −` i kończy `dni rob.`, a `label` jest bez zmian (`… po terminie …`);
      - termin `2026-12-15` → `shortLabel` `15 gru · −1 dzień rob.`;
      - termin `2026-12-18` → `shortLabel === label`;
      - bez terminu → `shortLabel === label`;
    - w `release/Fokus.html` poza blokiem `FOKUS-TAILWIND`: 0 wystąpień `blue-` i `purple-`;
    - brak tekstów: `● Pilne`, `Overtime: +`, `w tym +${`, wszystkich nagłówków „Przed” z kroku 10, `>Deadline<`, `Deadline (opcjonalny)`, `1. Co jest do zrobienia`, `5. Kroki milowe`;
    - `renderMatrixQuadrantCard` nie ma parametrów `accentBorder` / `accentDot` (źródło funkcji nie zawiera tych nazw).
15. **Dokumentacja:**
    - `CLAUDE.md` §2.3: dopisz zdanie „Poza kolorami ostrzeżeń (amber, rose), Overtime (emerald), kolorem logo i kolorami kategorii (tylko Słowniki i paski w Raportach) interfejs jest neutralny — bez niebieskiego i innych akcentów.”;
    - `CLAUDE.md` §2.4: zastąp pierwsze zdanie tak, by mówiło: kropka 6 px oznacza pilność w zwartych wierszach (kafelek 02, Plan dnia, Zamknięcie dnia, karty macierzy, PiP); tam, gdzie pilność jest napisana słowem (lista, kafelek 01, formularze), kropki nie ma, a ASAP widać tylko na przełączniku ASAP; kropki nie używamy do niczego innego (kategorie, ćwiartki, kalendarz). Kolory kropek bez zmian;
    - `CLAUDE.md` §5: aktualna liczba testów; §7 „Lista i macierz (audyt UX)”: dopisz krótki termin (`shortLabel`) i filtry bez „Wszystkie”;
    - `release/INSTRUKCJA_WDROZENIA.md`: nowa sekcja na górze `## 0n. Aktualizacja (grudzień 2026): spójność wizualna` (bez zmian w pliku bazy).

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `grep -c "http://\|https://" release/Fokus.html` porównane z `git show main:release/Fokus.html \| grep -c "http://\|https://"` | ta sama liczba | automat |
| K5 | `node --test tests/fokus-spojnosc-wizualna.test.mjs` | kod wyjścia 0 | automat |
| K6 | `awk '/FOKUS-TAILWIND:START/{s=1} /FOKUS-TAILWIND:END/{s=0;next} !s' release/Fokus.html \| grep -c "blue-\|purple-"` | `0` | automat |
| K7 | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod wyjścia 0 | automat |
| K8 | Podgląd (`fokus-static`, baza demo, `writeDbNow` podmienione) z 7 dopisanymi zadaniami przez `createTask`. Rodzaje: ASAP + pilne + ważne z terminem jutro; pilne + ważne +2 dni; pilne + nieważne +3 dni; niepilne + ważne +9 dni; niepilne + nieważne bez terminu; „Czekam na” z przypomnieniem wczoraj; cykliczne co tydzień. Sprawdź: (a) przy 1280×800 i 1366×768 w „Wszystkie zadania” `table.scrollWidth <= table.parentElement.clientWidth`; (b) w kolumnie „Pilność” nie ma elementu `.rounded-full`, a zadanie ASAP ma tekst `Pilne`; (c) w kolumnie „Kategoria” nie ma kolorowej kropki; (d) karty ćwiartek macierzy nie mają klas `border-rose-500/20`, `border-blue-500/20`, `border-amber-500/20`, `border-zinc-500/20` ani kropki w nagłówku; (e) pigułki filtrów bez wyboru mają tekst równy samej nazwie (np. `Termin`); (f) przy 1280×800 w kafelku 02 wiersz 1 i wiersz 2 budżetu mają wysokość jednej linii (`getClientRects().length === 1` dla każdego z tekstów); (g) termin po terminie w liście ma postać `<data> · −<n> dni rob.`, a jego `title` zawiera pełny opis; (h) Instrukcja: brak tekstu `Grzegorz (Dyrektor)`, jest `Stoper i Overtime`, krok 5 ma godzinę z `db.dayCloseTime`; (i) brak błędów w konsoli | wszystkie punkty spełnione | automat (przejście kroków w przeglądarce) |
| K9 | Zrzuty (jasny i ciemny motyw, 1280×800): lista „Wszystkie zadania”, macierz, kafelek 01 + 02 (Mój Dzień), formularz zadania, Kalendarz (z mini-kalendarzem), Raporty (Cała historia), Instrukcja, Ustawienia | Maciek ocenia wygląd i teksty | ręczne |

## Testy

- **Trwałe:** `tests/fokus-spojnosc-wizualna.test.mjs` — krótki termin (`shortLabel`), zakaz `blue-` / `purple-` poza skompilowanymi stylami, brak usuniętych tekstów (numery w formularzu, „Deadline”, „Overtime: +”, nagłówki z wielkich liter, `● Pilne`), ćwiartki bez kolorowych akcentów.

## Ryzyka i pytania otwarte

- Zmiana zasady §2.4 w CLAUDE.md wynika z decyzji Maćka (punkt 2 przeglądu); jest opisana w kroku 15.
- Usunięcie niebieskiego dotyka wielu miejsc naraz (85 wystąpień). Tabela ról w kroku 4 i kryterium K6 pilnują kompletności, a zrzuty K9 — wyglądu.
- Neutralna plakietka „działa” musi nadal odróżniać się od „pauzy”; sprawdza to K9.
- Brak zmian w pliku bazy i w logice. Brak pytań blokujących.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-16
