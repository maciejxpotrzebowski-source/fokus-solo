# FOKUS SOLO v4.4 — INSTRUKCJA WDROŻENIA I OPIS ZMIAN (CHANGELOG)

> **Wersja:** 4.4-local-first-clean  
> **Plik Produkcyjny:** [`Fokus.html`](./Fokus.html)  
> **Domyślna baza danych:** `fokus-db.json` (w tym samym folderze co aplikacja)  
> **Środowisko:** Google Chrome (Windows produkcja / macOS dom) · Architektura Local-First (Single-File HTML)

---

## 0p. Aktualizacja (grudzień 2026): tryb edycji listy

Bez zmian w pliku bazy `fokus-db.json`; wystarczy podmienić `Fokus.html`.

- Lista „Wszystkie zadania” ma przycisk „Edytuj w tabeli”. Po jego włączeniu jedno kliknięcie w komórkę (tytuł, osoba, kategoria, pilność, ważność, termin, czas) pozwala ją zmienić: `Enter` zapisuje, `Esc` anuluje, `Tab` przechodzi do następnej komórki. Termin nadal przechodzi przez okno Dupochronu, a zmiany pilności i ważności zapisują się w historii. ASAP i Mój Dzień zmieniasz przełącznikami w kolumnie „Akcje”. Tryb nie zapamiętuje się po przeładowaniu.
- `Delete` na zaznaczonym wierszu (w trybie edycji): zadanie bez historii usuwasz po potwierdzeniu, zadanie z historią porzucasz z powodem. Ukończonych i porzuconych zadań nie usuwa się.
- Kafelek 01: kroki przemianujesz dwuklikiem i przestawisz strzałkami ↑↓; krok z fokusem (Tab) usuwa klawisz `Delete`, a usunięcie ma „Cofnij”. Historia zmian jest zwarta i ma przełącznik „Tylko ważne zmiany”.
- Widok „Czekam na” pokazuje w kolumnie Status, na kogo czekasz i od ilu dni roboczych.

## 0o. Aktualizacja (grudzień 2026): klawiatura i poprawki

Bez zmian w pliku bazy `fokus-db.json`; wystarczy podmienić `Fokus.html`.

- Osobę w podpowiedziach wybierasz strzałkami `↑ ↓`, `Enter` albo `Tab` (jak w Excelu); `Esc` zamyka listę, a lista zamyka się też po opuszczeniu pola.
- `Esc` najpierw zamyka otwarte menu (•••, filtr, ustawienia, menu stopera), dopiero potem okno.
- `Enter` zapisuje w komentarzu Dupochronu, w polach nowej osoby i kategorii oraz w nazwie spotkania.
- Okno Dupochronu po edycji zadania ma „Wróć do edycji” (nic nie zapisuje); zapis bez powodu to „Pomiń powód”. Okno samego ASAP pyta tylko o osobę i powód.
- Formularz edycji ma przycisk „Ukończ zadanie”; własna estymacja to pole w miejscu zamiast osobnego okna.
- Poprawione teksty (Czekam na, stoper, Ustawienia), klepsydra w Planie i Zamknięciu dnia, pasek filtrów bez ucinania, wyraźniejsze pola w Słownikach, przyciski w kafelku 01.

## 0n. Aktualizacja (grudzień 2026): spójność wizualna

* **Kropka tylko dla pilności:** kropka 6 px oznacza pilność w zwartych wierszach; na liście, w kafelku „Teraz robię” i w formularzach pilność jest napisana słowem (Pilne / Niepilne), a ASAP widać tylko na przełączniku. Kategorie, ćwiartki macierzy i mini-kalendarz nie mają kolorowych kropek.
* **Neutralne kolory:** koniec z niebieskim i fioletowym; zostają kolory ostrzeżeń, Overtime i logo.
* **Lista mieści się przy 1280 px:** krótki termin po terminie (`10 lis · −24 dni rob.`), węższe kolumny „Zadanie” i „Kategoria”, filtry bez „: Wszystkie”; przy kilku wybranych wartościach filtr pokazuje samą liczbę („Status: 3”), a pełną listę w dymku.
* **Budżet dnia (kafelek 02):** w jednej linii `zajęte / 5h`, pod paskiem `zadania · spotkania · bufor`.
* **Teksty:** zaktualizowana Instrukcja, nagłówki pisane zdaniowo (także w Ustawieniach), formularz bez numerów i symboli przy pilności, „Termin” zamiast „Deadline”, „Overtime” bez znaku „+”. Ranking zadań w Raportach bez oznaczenia ASAP.
* **Dane:** bez zmian w pliku bazy.

---

## 0m. Aktualizacja (grudzień 2026): stoper od zera, bez auto-pauzy, sugestia czasu po przerwach

* **Zegar:** liczy czas pracy od zera i pokazuje plan („17:40 / 30:00”) z paskiem postępu; po przekroczeniu planu zegar i pasek robią się zielone i liczą dalej („42:00 / 30:00”). Dotyczy kafelka 01, okienka PiP, zapasowego PiP i tytułu karty.
* **Bez auto-pauzy:** stoper nie zatrzymuje się już sam po 3 godzinach nadgodzin; kończysz go przyciskiem „Zakończ i zapisz”.
* **Wykrywanie bezczynności:** Ustawienia → „Wykrywanie bezczynności” (Wyłączone / 3 / 5 / 10 min). Trzeba je włączyć samodzielnie i zgodzić się w przeglądarce (Chrome/Edge). Funkcja może być niedostępna przy otwarciu Fokusa z pliku albo przez zasady firmowe; wtedy w Ustawieniach zobaczysz „Niedostępne w tej przeglądarce” albo „Brak zgody przeglądarki”, a stoper działa jak dotąd.
* **Sugestia czasu:** przy „Zakończ i zapisz” okno proponuje czas pomniejszony o spotkania z kalendarza i nieaktywność; ikona „i” pokazuje godziny tych przerw, a pole można zmienić (obok jest czas zmierzony).
* **Własny czas sesji w PiP:** własne pole (1–240 min) zamiast okna przeglądarki; ten sam limit w głównym oknie.
* **Dane:** nowe, opcjonalne pole pliku bazy `idleThresholdMinutes` (0 = wyłączone); stare bazy działają bez zmian.

---

## 0l. Aktualizacja (grudzień 2026): zamknięcie dnia i wszystkie propozycje w Planie dnia

* **Zamknięcie dnia:** od wybranej godziny (domyślnie 15:30) w kafelku „Mój Dzień” pojawia się przycisk „Zamknij dzień i ustal priorytety na …”. Okno pokazuje podsumowanie dnia (wykonane zadania, czas w skupieniu, spotkania), pozwala zdecydować, co z niedokończonych zadań zostaje, i ułożyć listę z żabą na następny dzień roboczy. Limit 6 zadań obowiązuje tak samo jak w Planie dnia.
* **Ustawienia → „Planowanie dnia”:** Rano (jak dotąd, domyślnie), Wieczorem albo Rano i wieczorem; tu też godzina, od której widać przycisk zamknięcia dnia. W trybie „Wieczorem” rano Plan dnia nie otwiera się sam, jeśli dzień zamknięto.
* **Plan dnia i zamknięcie dnia:** wszystkie propozycje od razu (bez „Pokaż wszystkie” i bez wyszukiwania), w grupach ASAP / Pilne i ważne / Z terminem / Pozostałe; wiersze w jednej linii (osoba w dymku po najechaniu); radio „Żaba” tylko przy zaznaczonych zadaniach; licznik i przycisk zatwierdzenia zostają widoczne przy przewijaniu.
* **Dane:** nowe, opcjonalne pola pliku bazy `dayPlanMode`, `dayCloseTime`, `lastDayCloseDate`; stare bazy działają bez zmian, a domyślny tryb to „Rano”.

---

## 0k. Aktualizacja (grudzień 2026): spotkania cykliczne i czas spotkań w raportach

* **Pojedyncze spotkanie w serii:** kliknięcie wystąpienia w Kalendarzu otwiera je z datą tego dnia. Przy zapisie wybierasz „Tylko to spotkanie” (reszta serii bez zmian) albo „Całą serię (od tego dnia)”; podobnie przy usuwaniu (odwołanie). Wcześniejsze spotkania serii zostają bez zmian, więc stare raporty się nie przepisują. Odwołane spotkanie znika z siatki i przestaje pomniejszać budżet dnia.
* **Raporty — 4 kafelki w rzędzie:** „Wykonane zadania” (obok: w tym ASAP), „Czas w skupieniu” (obok: w tym ASAP), „Czas pracy razem” (skupienie + spotkania wg kalendarza w wybranym okresie, do dziś; spotkania to plan, nie pomiar) i „Punktualność”. Kafelek „Zmiany terminów” usunięty — liczba jest w nagłówku rejestru przesunięć.
* **Czas ASAP:** liczy pracę nad zadaniem tylko wtedy, gdy zadanie było ASAP w chwili tej pracy (wg historii oznaczeń).
* **Dane:** nowe, opcjonalne pola zdarzeń kalendarza `skippedDates` i `seriesEventId`; stare bazy działają bez zmian.
* **Uwaga:** seria z importu .ics podzielona „Całą serią” dostanie przy ponownym imporcie z powrotem pełny zakres dat.

---

## 0j. Aktualizacja (grudzień 2026): lista zadań i Kafelek 01

* **Menu ••• na liście:** w ukończonych i porzuconych zadaniach menu jest teraz nieprzezroczyste i klikalne, więc działają „Przywróć do pracy” i „Zrób dodatkowy cykl”. Wygląd wyblakłych wierszy się nie zmienił.
* **Filtr „Cykliczność”:** lista i macierz można zawęzić do zadań cyklicznych (także cykli dodatkowych) albo jednorazowych. Stare zapisane widoki działają bez zmian.
* **Widok „Cykliczne”:** nowy widok wbudowany z aktywnymi zadaniami cyklicznymi; nieaktywne zobaczysz, zmieniając filtr statusu.
* **Kafelek 01:** przyciski akcji (Czekam na kogoś / Odblokuj, Zdejmij z dziś, Edytuj, Ukończ zadanie) są teraz pod tytułem i metadanymi, nad zakładkami „Kroki i Notatki” / „Historia zmian”.

---

## 0i. Aktualizacja (grudzień 2026): cele kwartalne

* **Słowniki → „Cele kwartalne”:** dodajesz cel (nazwa + kwartał rozpoczęcia, domyślnie bieżący). Cele są opisowe, bez miar liczbowych. Aktywne są pogrupowane po kwartale; zamknięte (zrealizowany / niezrealizowany) są w zwijanym „Zamknięte (N)”.
* **Cel w zadaniu:** jedno zadanie ma najwyżej jeden cel (opcjonalne `goalId`). Pole „Cel” jest w formularzu zadania i w okienku PiP; zamknięty cel znika z wyboru, ale zostaje w edycji zadania, które go ma. Zmiana celu trafia do Historii zmian (bez okna Dupochronu). Cel widać przy zadaniu na liście i w Kafelku 01; kliknięcie otwiera kartę celu. Filtr „Cel” działa w liście i macierzy (także w zapisanych widokach).
* **Karta celu:** nazwa, kwartał, status, notatki z autozapisem, lista zadań celu i łączny czas. „Usuń cel” jest tylko dla celu bez zadań; w przeciwnym razie cel można tylko zamknąć.
* **Raporty:** zwijana sekcja „Cele” (respektuje wybrany okres): ukończone zadania i czas pracy przy każdym celu; kliknięcie nazwy otwiera kartę celu.
* Baza bez pola `goals` działa bez zmian (nowa, opcjonalna tablica).

## 0h. Aktualizacja (grudzień 2026): macierz — przeciąganie i ASAP pod kropką

* **Przeciąganie:** zadanie w macierzy Eisenhowera przeciągasz do innej ćwiartki; aplikacja zmienia atrybuty (pilność, ważność), a nie „kwadrant”. Zadanie ASAP przeciągnięte do ćwiartek niepilnych (II, IV): aplikacja pyta „To zadanie ASAP” — „Wyłącz ASAP i przenieś” albo „Zostaw” (nic się nie zmienia). Między ćwiartkami pilnymi (I, III) ASAP zostaje bez pytania. Zmiana bez okna Dupochronu, wpis trafia do Historii.
* **Kropka pilności** na karcie przełącza ASAP: włączenie otwiera okno „kto zgłasza”, wyłączenie działa od razu.

## 0g. Aktualizacja (grudzień 2026): serie zadań cyklicznych i dodatkowe cykle

* **Serie:** wszystkie cykle tego samego zadania cyklicznego należą do jednej serii (opcjonalne pole `seriesId`). Nowe cykle dziedziczą serię automatycznie; stare zadania są łączone przy wczytaniu po tytule (bez wielkości liter), cykliczności i osobie. Zadania o różnych tytułach (np. „Marża 11/26”) nie są łączone automatycznie.
* **„Zrób dodatkowy cykl”** w menu ••• zadania cyklicznego: nowe zadanie bez terminu, poza Mój Dzień, z tymi samymi ustawieniami i odznaczonymi krokami; harmonogram serii się nie zmienia. Otwiera się formularz do ewentualnej edycji.
* **Raporty:** zwijana sekcja „Zadania cykliczne” (respektuje wybrany okres): dla każdej serii liczba cykli planowych i dodatkowych, łączny i średni czas na cykl, średnia estymacja i czasy ostatnich 6 cykli.

## 0f. Aktualizacja (grudzień 2026): archiwizacja osób

* **Słowniki:** przy osobie przycisk „Archiwizuj” (blokada, gdy ma aktywne zadania; zostaje co najmniej jedna aktywna osoba). Zarchiwizowana osoba znika z wyszukiwarek (formularz i PiP) i z listy, a stare zadania, Historia i Raporty dalej pokazują jej nazwisko.
* **„Zarchiwizowane (N)”** na dole listy osób, przy każdej „Przywróć” (to samo id).
* **„Usuń”** tylko dla osoby bez żadnych powiązań (zadania, historia, sesje).
* **Ta sama nazwa:** dodanie osoby o nazwie lub aliasie zarchiwizowanej pyta „To ta sama osoba…?” (Przywróć / Utwórz nową). Nowe pole `archivedAt` jest opcjonalne, baza bez niego działa bez zmian.

## 0e. Aktualizacja (grudzień 2026): „Czekam na” w liście zamiast zakładki

* **5 zakładek:** `Mój Dzień`, `Eisenhower`, `Wszystkie zadania`, `Kalendarz`, `Raporty`. Skróty: 1–5 zakładki, 6 Słowniki, 7 Instrukcja.
* **Widok „Czekam na”** w „Wszystkich zadaniach” (przycisk w „Widokach”): tylko zadania czekające, posortowane po dacie przypomnienia (bez daty na końcu).
* **Pigułka statusu** pokazuje „Czekam na · data przypomnienia” (czerwona, gdy zaległa). Po najechaniu (ok. 0,3 s) dymek: od kogo i na co.
* **Menu •••:** „Odblokuj” zamiast „Wróć do pracy”.
* Znika licznik „od ilu dni czekam” i przycisk „Wyślij ping” (razem z zakładką); dane `waitingFor` bez zmian.

## 0d. Aktualizacja (grudzień 2026): Plan dnia z minutami, mniej okien

* **Plan dnia:** na samej górze przypomnienia „Czekam na” (dziś i zaległe) z polem „na dziś” — zaznaczone trafiają do Mój Dzień i mogą być żabą. Licznik na żywo: `Mój Dzień N/6 · zadania + spotkania = W / 5 h`, kolor jak na pasku budżetu dnia (ta sama formuła). Limit 6 obowiązuje także dla ASAP.
* **Mniej okien Dupochronu:** okno z pytaniem o osobę i powód pojawia się tylko przy zmianie terminu i włączeniu ASAP. Zmiana pilności, ważności i wyłączenie ASAP zapisują się od razu (wpis w historii zostaje, bez powodu).
* **Zakładki bez liczników.**
* **Okno korekty po Overtime:** bez przycisku „Plan (Xm)” i bez bursztynowego baneru; zostaje zapis łącznego czasu i ręczna korekta liczbą.

## 0c. Aktualizacja (grudzień 2026): kolejka Mój Dzień

* **„Czekam na” w Mój Dzień:** zadanie oznaczone na dziś zostaje w kolejce także po przejściu w „Czekam na” (ikona klepsydry, data przypomnienia). Liczy się do limitu 6 i do budżetu ALPEN, może być żabą. Odblokowanie zostawia je w Mój Dzień.
* **Usunięto kafelek „Czekam na odpowiedź”** z widoku Mój Dzień; zadania „Czekam na” są w kolejce.
* **ASAP ponad limit:** zadanie ASAP można dodać do Mój Dzień nawet przy 6 zadaniach; licznik N/6 jest wtedy czerwony.
* **Jedna nazwa „na dziś”:** gwiazdka i „Zdejmij z dziś” wszędzie (kolejka, Kafelek 01, lista, macierz); lista nazywa się „Mój Dzień”.
* **Termin w kolejce i Kafelku 01** ma kolor odliczania (szary / bursztynowy / czerwony).

## 0b. Aktualizacja (grudzień 2026): prawda w danych

* **Wigilia (24.12)** jest dniem wolnym od 2025 r. — odliczanie dni roboczych jej nie liczy.
* **Historia zmian (Dupochron)** podaje rzeczywisty poprzedni status zadania (a nie na sztywno „W toku”).
* **Ukończenie można cofnąć:** po ukończeniu komunikat (i okienko PiP) ma przycisk „Cofnij” przez 6 s. Wraca poprzedni status i miejsce w Mój Dzień, a w historii zostają oba wpisy.
* **„Przywróć do pracy”** na ukończonym zadaniu ustawia „Do zrobienia” (wpis „Ukończone → Do zrobienia”). Kolejny cykl zadania cyklicznego, który nie ma jeszcze własnej historii, jest przy tym usuwany.
* **Ukończenie przy działającym stoperze** pyta o zmierzony czas: zapisz i ukończ / ukończ bez zapisu / anuluj.
* **Nieudany zapis** nie ginie po cichu: aplikacja ponawia go raz po 5 s, a zamknięcie karty z niezapisaną zmianą ostrzega. Wskaźnik w notatkach pokazuje „Zapisano” dopiero po udanym zapisie.

## 0a. Aktualizacja (grudzień 2026): plan dnia, przerwy, import kalendarza

* **Plan dnia:** rano, przy pierwszym otwarciu w dniu roboczym, okno z wczorajszymi zadaniami (zostają / do puli), spotkaniami i budżetem dnia, propozycjami zadań, wyborem żaby i zaległymi przypomnieniami. Ręcznie: przycisk „Plan dnia” w kolejce na dziś.
* **Przerwy:** po zapisaniu sesji stoper proponuje przerwę (5–15 min) z licznikiem — zawsze można ją pominąć.
* **Import spotkań z Outlooka:** w Outlooku *Plik → Zapisz kalendarz* (plik `.ics`), potem w Fokusie *Kalendarz → Importuj .ics*. Plik jest czytany lokalnie. Ponowny import aktualizuje te same spotkania.
* **Czekam na:** data przypomnienia jest widoczna przy zadaniu i liczona na zakładce.
* **Praca offline:** aplikacja nie pobiera już niczego z internetu (style i czcionki są wbudowane / systemowe).
* **Wygląd:** jeden zestaw ikon, w Ustawieniach zostaje tryb jasny/ciemny i kolor logo (kolorowe motywy strony usunięto).

## 0. Aktualizacja (grudzień 2026): nowa skala pilności i ważności

* **Pilność:** `Pilne` / `Niepilne` + osobny przycisk **ASAP** dla zadań nagłych (można go włączyć i wyłączyć w każdym zadaniu; zmiana trafia do Dupochronu i do Raportów).
* **Ważność:** `Ważne` / `Nieważne`.
* **Termin nie zmienia już pilności** — na liście „Wszystkie zadania”, w macierzy i w „Czekam na” widać odliczanie w dniach roboczych (szary → bursztynowy ≤3 dni → czerwony dziś/jutro/po terminie).
* **Migracja bazy:** aplikacja sama rozpoznaje stare wartości przy wczytaniu (kwadrant macierzy każdego zadania pozostaje taki sam, historia zmian nie jest modyfikowana). Tymczasowe narzędzie `fokus-migracja-statusow.html` zostało usunięte po przeniesieniu bazy produkcyjnej (grudzień 2026).

## 1. Co się zmieniło w wersji 4.4? (Kluczowe zmiany pod produkcję)

### 1.1. Czysty start bez sztucznych zadań testowych (Clean Slate)
* Całkowicie wyczyszczono z kodu testowe / przykładowe zadania, wpisy kalendarza i logi czasu (`tasks: []`, `timeLogs: []`, `calendarEvents: []`, `selectedTaskId: null`).
* Aplikacja uruchamia się z czystą kartką, gotowa do wprowadzenia realnych danych analityka od pierwszego dnia.
* Słowniki startowe zawierają wzorcowe kategorie (`cat_erp`, `cat_rfq`, `cat_raporty`, `cat_ppwr`, `cat_wlasne`) oraz szablony procedur cyklicznych SOP.

### 1.2. Sztywna nazwa bazy `fokus-db.json` i inteligentne okno połączenia
* Usunięto moduł, modal oraz etykiety OneDrive na rzecz bezpośredniej integracji z lokalnym plikiem **`fokus-db.json`** w folderze roboczym aplikacji.
* **Okno informacyjne przed otwarciem systemowego managera plików:**
  * Kliknięcie kontrolki pliku w prawym górnym rogu (lub pierwsze uruchomienie) otwiera minimalistyczne okno informujące dokładnie, jaki plik wskazać (`fokus-db.json` w tym samym folderze).
  * **Odnawianie uprawnień holdera (1 kliknięcie):** Jeśli plik był już wcześniej wskazany, przeglądarka pamięta uchwyt (holder) w bazie IndexedDB. Zamiast otwierać eksplorator plików, okienko oferuje przycisk **`🔄 Wznów uprawnienie do pliku (1 kliknięcie)`**, co natychmiast przywraca aktywny zapis do pliku.
* W prawym górnym rogu znajduje się czytelna pastylka statusu:
  * 🟢 **`fokus-db.json`** (zielona kropka) — baza jest połączona, każda zmiana natychmiast zapisuje się bezpośrednio na dysku.
  * 🟡 **`fokus-db.json (wznów)`** (pulsująca bursztynowa kropka) — wykryto zapamiętany plik; wystarczy 1 kliknięcie, aby wznowić połączenie.
  * ⚪ **`fokus-db.json (połącz)`** (szara kropka) — pierwsze połączenie; kliknij, aby otworzyć okno informacyjne i wskazać plik.

### 1.3. Rozdzielenie danych zadań od pamięci podręcznej przeglądarki (`localStorage`)
* **Koniec z dublowaniem zadań w przeglądarce:** Wszystkie zadania, checklisty, historia Dupochronu, rejestr osób i sesje czasu są zapisywane **wyłącznie w pliku `fokus-db.json`**.
* Pamięć podręczna przeglądarki (`localStorage` pod kluczem `fokus_solo_prefs`) przechowuje wyłącznie **indywidualne preferencje UI użytkownika**:
  * Wybrany motyw (Jasny / Ciemny),
  * Ostatnio aktywny widok (`Mój Dzień`, `Eisenhower`, `Kalendarz` itd.),
  * Filtry macierzy (np. ostatnio wybrany zleceniodawca, kategoria),
  * Zakładka aktywnego zadania (Kroki vs Historia).

### 1.4. Trwałe zapamiętywanie folderu w IndexedDB
* Uchwyt do folderu aplikacji jest bezpiecznie zapamiętywany w lokalnej bazie `IndexedDB` przeglądarki Chrome.
* Dzięki temu nie musisz wskazywać folderu od nowa za każdym razem — Chrome pamięta ścieżkę do pliku `fokus-db.json`.

### 1.5. Panoramiczny interfejs 16:9 (No-Scroll Viewport)
* Szerokość dopasowana do panoramicznych monitorów (`max-w-[1800px]`), brak pustych szarych marginesów.
* Pulpit roboczy mieści się na jednym ekranie (`100vh`), z niezależnym wewnętrznym scrollem list zadań i notatek.
* Centralny, wyróżniony przycisk **`+ Nowe zadanie [N]`**.
* Kompaktowa lista rozwijana presetów stopera Pomodoro (`15m, 25m, 45m, 60m, 90m` + własny).

---

## 2. Instrukcja Wdrożenia Krok po Kroku (Windows i macOS)

Aplikacja jest w 100% samodzielnym plikiem HTML — nie wymaga instalowania środowiska Node.js, serwerów ani żadnych skryptów `.bat` / `.command`.

### Krok 1: Przygotowanie folderu aplikacji na dysku
1. Utwórz na dysku folder roboczy dla aplikacji (np. `C:\Fokus\` na Windows lub `~/Dokumenty/Fokus/` na macOS).
2. Skopiuj do tego folderu plik [`Fokus.html`](./Fokus.html).
3. *(Opcjonalnie)* Jeśli posiadasz już swój dotychczasowy plik `fokus-db.json`, wklej go do tego samego folderu obok `Fokus.html`. Jeśli go nie ma, aplikacja utworzy go automatycznie przy pierwszym połączeniu.

### Krok 2: Uruchomienie w Google Chrome
1. Kliknij dwukrotnie plik `Fokus.html`, aby otworzyć go w przeglądarce Google Chrome.
2. Dodaj stronę do paska zakładek:
   * **Windows:** `Ctrl + D`
   * **macOS:** `Cmd + D`

### Krok 3: Połączenie z plikiem `fokus-db.json`
1. Po otwarciu aplikacji kliknij w prawym górnym rogu kontrolkę **`fokus-db.json (połącz)`** (lub pojawi się ona automatycznie).
2. Wyświetli się czytelne okienko informujące, że aplikacja połączy się z plikiem `fokus-db.json` w tym samym folderze.
3. Kliknij **`📂 Wskaż plik fokus-db.json i połącz`**.
4. W oknie systemowym wskaż plik `fokus-db.json` i potwierdź uprawnienie zapisu: **„Zezwól na edycję”**.
5. Wskaźnik w prawym górnym rogu zaświeci się na zielono: **`● fokus-db.json`**.
6. Od tej pory każde zadanie, krok i sesja Pomodoro zapisują się automatycznie w pliku `fokus-db.json` na dysku.

> **Wskazówka: Wznawianie uprawnień po restarcie przeglądarki (1 kliknięcie):**  
> Po ponownym uruchomieniu przeglądarki Chrome pamięta Twój plik, a kontrolka w prawym górnym rogu pulsuje na bursztynowo jako **`fokus-db.json (wznów)`**.  
> Wystarczy w nią kliknąć i wybrać **`🔄 Wznów uprawnienie do pliku (1 kliknięcie)`** — Chrome wyświetli natywny monit o dostęp bez konieczności ponownego szukania pliku w folderach!

---

## 3. Struktura Plików w Folderze Roboczym

Po połączeniu folderu struktura plików wygląda następująco:

```text
📁 Fokus/
├── 📄 Fokus.html                <- Jednoelementowa aplikacja (otwierana w Chrome)
├── 📄 fokus-db.json             <- Główna pusta baza produkcyjna (Twoje realne zadania i słowniki)
├── 📄 fokus-db-demo.json        <- Baza demonstracyjna z przykładowymi danymi (do testów / podglądu)
└── 📁 backups/                  <- Automatyczne codzienne kopie zapasowe
    ├── 📄 fokus-2026-11-09.json
    └── 📄 fokus-2026-11-10.json
```

> **Jak wczytać bazę demonstracyjną?**
> Jeśli chcesz przetestować aplikację na przykładowych zadaniach analityka (RFQ, PPWR, Power BI, Pomodoro, kalendarz):
> 1. Otwórz aplikację `Fokus.html`.
> 2. Kliknij w pastylkę statusu pliku bazy w prawym górnym rogu.
> 3. Kliknij **„Wczytaj z pliku JSON”** i wskaż plik `fokus-db-demo.json`.
> *(Możesz też przed uruchomieniem po prostu zmienić nazwę pliku `fokus-db-demo.json` na `fokus-db.json`).*

---

## 4. Skróty Klawiszowe

| Skrót | Akcja |
| :---: | :--- |
| **`N`** | Dodaj nowe zadanie (otwiera modal z 5 pytaniami) |
| **`1`** | Przełącz na widok **Mój Dzień** |
| **`2`** | Przełącz na widok **Eisenhower** |
| **`3`** | Przełącz na widok **Wszystkie zadania** |
| **`4`** | Przełącz na widok **Kalendarz & Zasoby Czasu** |
| **`5`** | Przełącz na widok **Czekam na odpowiedź** |
| **`6`** | Przełącz na widok **Raporty i Eksport CSV** |
| **`7`** | Przełącz na widok **Słowniki (Osoby, Kategorie, SOP)** |
| **`8`** | Przełącz na widok **Instrukcja i Baza Wiedzy** |
| **`Esc`** | Zamknij aktywne okno modala |
