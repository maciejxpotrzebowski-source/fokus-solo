---
id: 2026-12-03-testy-prawdziwy-kod
status: zaliczona            # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-03-testy-prawdziwy-kod
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# Testy strażników na prawdziwym kodzie (limit 6, ALPEN, Overtime, aliasy)

## Cel

Testy limitu Ivy Lee, progów ALPEN, czasu sesji Pomodoro z Overtime i wyszukiwarki aliasów mają sprawdzać kod z `release/Fokus.html`, a nie własne kopie logiki. Zepsucie tych reguł w aplikacji ma czerwienić `npm test`. Działanie i wygląd aplikacji się nie zmieniają.

## Kontekst

Rada (2026-12-02) i weryfikator wykazali, że `tests/fokus-engine.test.mjs` w sekcjach 2, 3, 4 i 6 definiuje własne funkcje (`toggleTaskMyDay`, `calculateAlpenStatus`, `finalizePomodoroSession`, `searchPeople`) i testuje je zamiast aplikacji — wbrew zasadzie z CLAUDE.md „nie kopiujemy logiki do testów”.

Stan kodu aplikacji (`main` po scaleniu PR #1):
- **Limit 6** jest wpisany liczbą w kilku miejscach: `toggleTaskMyDay` (`currentCount >= 6`, ok. linii 8549), tworzenie zadania (`getMyDayTasks().length >= 6`, ok. 9044), zapis zadania (`currentMyDay.length >= 6`, ok. 9636), Plan dnia (`checked > 6` dwa razy w `updateDayPlanCounter`, `chosen.length > 6` w `applyDayPlan`, ok. 10605–10626). Funkcje te zależą od DOM / `saveDatabase`, więc nie da się ich wczytać w teście.
- **Progi ALPEN** są wpisane w szablon Kafelka 02 (ok. 5147 i 5175): `totalCommitted > 300 ? … : (totalCommitted > 240 ? … : …)`. Budżet i spotkania liczy już `getDailyCapacity` (jest w loaderze).
- **Czas sesji** (czas przepracowany z planu, min. 1 min → Overtime → łącznie) jest skopiowany w siedmiu miejscach:
  - okno główne: `getCurrentTimerMeasurement` (ok. 2650), blok przed `openConfirmPomodoroSessionModal` z `isManualAdjust: true` (ok. 2800), zakończenie sesji przed `savePomodoroSessionDirect` (ok. 2920),
  - PiP: domyślny obiekt `pipState.adjustInfo || { … }` w widoku `ADJUST` (ok. 3459–3465, wyliczenie wpisane w wyrażenia `overtimeMinutes`, `totalMinutes`, `currentMinutes`) oraz trzy bloki ze zmiennymi `elapsedSec` / `elapsedMin` / `otMin` / `totalMin` (ok. 4485, 4514, 4539).
- **Wyszukiwarka aliasów** już jest czystą funkcją: `findPeopleMatches(query)` (ok. 8342), korzysta z globalnego `db.people` — wystarczy ją wczytać w teście.
- `tests/load-fokus.mjs` wczytuje funkcje i stałe po nazwie (`FUNCTIONS`, `CONSTS`), a `loadFokus({ db })` podstawia globalną bazę.
- Przy okazji: `CLAUDE.md:78` (§1.1, „Zasada Jednego Skupienia”) nadal uzasadnia zwijanie wierszy „zjawiskiem *Attention Residue*”, choć linia `Status:` w tej samej sekcji mówi, że to tylko przeniesienie idei.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/fokus-engine.test.mjs`
- `CLAUDE.md`

### Poza zakresem

- Zmiana zachowania: liczby (6, 240, 300), komunikaty (toasty, etykieta `Mój Dzień: N/6`), klasy CSS i wygląd zostają identyczne. Bez `npm run build:css`.
- Pozostałe wyszukiwarki osób (np. filtr w „Czekam na”, ok. 5960 i 6341) — nie ujednolicamy ich.
- Warstwa zapisu, migracje, Dupochron (`saveDatabase`, `normalizeTask`, `applyTaskPriorityChanges`) — bez zmian.
- Testy w `tests/fokus-fixes.test.mjs` i `tests/fokus-migration.test.mjs`.

## Kroki

1. W `release/Fokus.html`, bezpośrednio przed definicją `function toggleTaskMyDay(taskId)`, dodaj z krótkim komentarzem po polsku:
   ```js
   const MY_DAY_LIMIT = 6; // Strażnik 1.1: limit Ivy Lee
   function canAddToMyDay(currentCount) {
     return currentCount < MY_DAY_LIMIT;
   }
   ```
   `const MY_DAY_LIMIT = 6;` ma być w jednej linii (loader czyta stałe jednoliniowe do końca linii).
2. Zastąp porównania z limitem, bez zmiany logiki:
   - `currentCount >= 6` → `!canAddToMyDay(currentCount)`,
   - `getMyDayTasks().length >= 6` → `!canAddToMyDay(getMyDayTasks().length)`,
   - `currentMyDay.length >= 6` → `!canAddToMyDay(currentMyDay.length)`,
   - w `updateDayPlanCounter` i `applyDayPlan`: `checked > 6` i `chosen.length > 6` → `> MY_DAY_LIMIT`.
   Teksty komunikatów i etykiety `/6` zostają bez zmian.
3. W `release/Fokus.html` dodaj czystą funkcję (obok kodu Kafelka 02 albo przy `getDailyCapacity`):
   ```js
   // Strażnik 1.2: progi ALPEN — ≤240 neutralny, 241–300 ostrzeżenie, >300 alarm
   function getAlpenLevel(totalMinutes) {
     if (totalMinutes > 300) return 'ALARM';
     if (totalMinutes > 240) return 'WARNING';
     return 'NEUTRAL';
   }
   ```
   W Kafelku 02 zastąp oba wyrażenia z `totalCommitted > 300 … totalCommitted > 240` wyborem klasy na podstawie `getAlpenLevel(totalCommitted)`, dając **dokładnie te same klasy** co dziś: pasek `bg-rose-500` / `bg-amber-400` / `bg-[#1D1D1F] dark:bg-white`, liczba `text-rose-500` / `text-amber-500` / `''`.
4. W `release/Fokus.html` dodaj czystą funkcję (przed `getCurrentTimerMeasurement`):
   ```js
   // Strażnik 1.5: łączny czas sesji = plan + Overtime (albo czas faktycznie przepracowany, min. 1 min)
   function computeSessionMinutes(plannedMinutes, remainingSeconds, overtimeSeconds, isOvertime) {
     const elapsedPlannedSec = (plannedMinutes * 60) - remainingSeconds;
     const elapsedPlannedMin = Math.max(1, Math.round(elapsedPlannedSec / 60));
     const overtimeMin = Math.round(overtimeSeconds / 60);
     const totalMin = isOvertime ? (plannedMinutes + overtimeMin) : elapsedPlannedMin;
     return { overtimeMin, totalMin };
   }
   ```
   Zastąp wszystkie siedem kopii z sekcji „Kontekst” wywołaniem `computeSessionMinutes(timer.plannedMinutes, timer.remainingSeconds, timer.overtimeSeconds, timer.isOvertime)`:
   - trzy miejsca w oknie głównym: `const { overtimeMin, totalMin } = computeSessionMinutes(…);` zamiast czterech linii obliczeń,
   - trzy bloki PiP: `const { overtimeMin: otMin, totalMin } = computeSessionMinutes(…);` zamiast czterech linii (`elapsedSec`, `elapsedMin`, `otMin`, `totalMin`),
   - domyślny obiekt w widoku `ADJUST` PiP: wylicz wynik przed wyrażeniem (np. `const fallbackMinutes = computeSessionMinutes(…);`) i użyj `fallbackMinutes.overtimeMin` dla `overtimeMinutes` oraz `fallbackMinutes.totalMin` dla `totalMinutes` i `currentMinutes`.
   Zmienne pomocnicze (`elapsedPlannedSec`, `elapsedPlannedMin`, `elapsedSec`, `elapsedMin`) usuń tylko wtedy, gdy nie są używane dalej w danej funkcji (sprawdź przed usunięciem). Pozostała treść funkcji bez zmian.
5. `tests/load-fokus.mjs`: dopisz do `FUNCTIONS` nazwy `canAddToMyDay`, `getAlpenLevel`, `computeSessionMinutes`, `findPeopleMatches`, a do `CONSTS` nazwę `MY_DAY_LIMIT`. `MY_DAY_LIMIT` musi być w `CONSTS` przed użyciem przez `canAddToMyDay` (kolejność w skrypcie: stałe, potem funkcje — tak już jest).
6. `tests/fokus-engine.test.mjs`, sekcje 2, 3, 4 i 6: usuń lokalne funkcje `toggleTaskMyDay`, `calculateAlpenStatus`, `finalizePomodoroSession`, `searchPeople` i lokalne obliczenia (`baseBudget`, `focusCapacity`, `isDayOff`). Każdy dotychczasowy przypadek testowy zachowaj (te same wartości wejściowe i oczekiwane wyniki), ale sprawdzaj prawdziwe funkcje z `loadFokus()`:
   - sekcja 2: `MY_DAY_LIMIT === 6`; `canAddToMyDay(5) === true`, `canAddToMyDay(6) === false`; dodatkowo `getMyDayTasks()` z `loadFokus({ db })` dla bazy z 6 aktywnymi zadaniami w Mój Dzień zwraca 6 zadań i `canAddToMyDay(getMyDayTasks().length) === false` (zadania `DONE` i `WAITING_FOR` w bazie nie liczą się do limitu — dodaj takie, by to sprawdzić, jeśli `getMyDayTasks` je pomija; zasadę sprawdź w kodzie funkcji),
   - sekcja 3: `getAlpenLevel(195) === 'NEUTRAL'`, `getAlpenLevel(270) === 'WARNING'`, `getAlpenLevel(315) === 'ALARM'` oraz granice `240 → NEUTRAL`, `241 → WARNING`, `300 → WARNING`, `301 → ALARM`; testy spotkań i urlopu przez `getDailyCapacity` (sygnaturę i kształt `calendarEvents` weź z kodu funkcji i z istniejących testów w `tests/fokus-fixes.test.mjs`): spotkania 60 + 45 min dają `meetingMinutes === 105` i `focusCapacity === 195`, urlop daje `focusCapacity === 0`,
   - sekcja 4: `computeSessionMinutes(25, 0, 420, true)` → `{ overtimeMin: 7, totalMin: 32 }`; `computeSessionMinutes(25, 600, 0, false)` → `{ overtimeMin: 0, totalMin: 15 }`,
   - sekcja 6: `findPeopleMatches('szef')` i `findPeopleMatches('tk')` z `loadFokus({ db: { people: [...] , … } })` z tymi samymi dwiema osobami co dziś — te same oczekiwane `id`.
   Nazwy `describe` / `test` mogą zostać.
7. `CLAUDE.md:78`: zamień końcówkę zdania „…są zwinięte do pojedynczego wiersza, aby nie wywoływać zjawiska *Attention Residue* (osadu uwagi).” na „…są zwinięte do pojedynczego wiersza, aby ograniczyć przełączanie uwagi między zadaniami.”
8. Commity (Conventional Commits, temat bez polskich znaków):
   - kroki 1–4: `refactor: wydzielenie straznikow limitu 6, ALPEN i czasu sesji`,
   - kroki 5–6: `test: straznicy testowani na prawdziwym kodzie`,
   - krok 7: `docs: korekta uzasadnienia zasady jednego skupienia`.

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0; w podsumowaniu `fail 0` i `tests` ≥ 123 | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” (podzbiór tych czterech) | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów, adresów `http(s)://` i danych osobowych | automat |
| K4 | `grep -c -E "function (toggleTaskMyDay\|calculateAlpenStatus\|finalizePomodoroSession\|searchPeople)\(" tests/fokus-engine.test.mjs` | `0` | automat |
| K5 | `grep -c -E "canAddToMyDay\|getAlpenLevel\|computeSessionMinutes\|findPeopleMatches\|MY_DAY_LIMIT" tests/fokus-engine.test.mjs` | ≥ `5` | automat |
| K6 | `grep -n -E "length >= 6\|currentCount >= 6\|checked > 6\|length > 6\|totalCommitted > 300\|totalCommitted > 240" release/Fokus.html` | brak wyników (kod wyjścia 1) | automat |
| K7 | `grep -c "Math.round(timer.overtimeSeconds / 60)" release/Fokus.html` | `0` (żadnej kopii wzoru poza `computeSessionMinutes`) | automat |
| K8 | `grep -c "computeSessionMinutes(" release/Fokus.html` | `8` (definicja + 7 wywołań) | automat |
| K8b | `grep -c -E "elapsedSec / 60\|elapsedPlannedSec / 60" release/Fokus.html` | `1` (tylko wewnątrz `computeSessionMinutes`) | automat |
| K9 | `git diff main...HEAD -- release/Fokus.html \| grep -c "FOKUS-TAILWIND"` | `0` (wbudowane style nietknięte) | automat |
| K10 | `grep -c "Attention Residue" CLAUDE.md` | `0` | automat |
| K11 | Mój Dzień w trybie jasnym i ciemnym: pasek i liczba budżetu przy sumie ≤ 240, 241–300 i > 300 min | kolory jak przed zmianą (neutralny / bursztynowy / czerwony) | ręczne |
| K12 | Dodanie 7. zadania do Mój Dzień (gwiazdka, nowe zadanie, Plan dnia) oraz zapis sesji Pomodoro z Overtime w oknie głównym i w PiP | ten sam komunikat i blokada co dotąd; sesja zapisuje plan + Overtime | ręczne |

## Testy

- **Trwałe:** przepisane sekcje 2, 3, 4 i 6 w `tests/fokus-engine.test.mjs` sprawdzają `canAddToMyDay`, `MY_DAY_LIMIT`, `getMyDayTasks`, `getAlpenLevel`, `getDailyCapacity`, `computeSessionMinutes` i `findPeopleMatches` wczytane z `release/Fokus.html`.

## Ryzyka i pytania otwarte

- Refaktor dotyka zapisu sesji Pomodoro (okno główne i PiP). Wzór jest przenoszony 1:1; K7–K8b pilnują, że wszystkie siedem kopii (także w PiP) zostało podmienionych, a K12 sprawdza zapis ręcznie.
- Przed `/wykonaj` katalog roboczy musi być czysty poza `.workflow/` — obecnie zmieniony jest `release/fokus-db-demo.json` (zapis aplikacji z 2026-12-03 00:05). Maciek decyduje: odrzucić tę zmianę czy zacommitować osobno.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-03
