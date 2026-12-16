---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-15-stoper-bezczynnosc.md
galaz: zadanie/2026-12-15-stoper-bezczynnosc
proba: 1
werdykt: do poprawy
---

# Werdykt weryfikatora: Stoper liczący od zera, bez auto-pauzy, z sugestią czasu po spotkaniach i nieaktywności

## Werdykt

Do poprawy. Wszystkie kryteria automatyczne (K1–K9) przechodzą, ale wykrywanie bezczynności nie wraca po przeładowaniu karty z działającym stoperem: `startIdleWatch()` jest wołane przy odtwarzaniu stanu, zanim wczyta się plik bazy, więc w praktyce nic nie robi (łamie krok 6).

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod wyjścia 0; 260/260. `git status` po teście czysty. |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-stoper.test.mjs`, `tests/load-fokus.mjs` — wszystkie w „Pliki do zmiany”. |
| K3 | zaliczone | Diff bez kluczy, haseł, tokenów, adresów wewnętrznych i danych osobowych. |
| K4 | zaliczone | 1 na gałęzi, 1 na `main`. |
| K5 | zaliczone | `node --test tests/fokus-stoper.test.mjs`: 16/16. |
| K6 | zaliczone | Brak trafień na gałęzi i na `main`. |
| K7 | zaliczone | Gałąź `0`, `main` `9`. |
| K8 | zaliczone | kod wyjścia 0. |
| K9 | zaliczone | Headless Chrome na kopii w scratchpadzie. (a) `00:00 / 30:00` → `00:02 / 30:00`, tytuł `▶ 00:02 / 30 · …`; po przesunięciu o 12 min `42:01 / 30:00` zielono, pasek 100% `bg-emerald-500`, tor 3 px. (b) Overtime 181 min: stoper działa (`211:02 / 30:00`). (c) Dane z makiety: „Sugerowany czas: 22 min”, wzór `49 min − spotkania 15 min − nieaktywność 12 min`, pole 22, szybki wybór `22 min · sugerowany`, `49 min · zmierzony`; „i” rozwija 09:15–09:21, 09:30–09:45 spotkanie (z nakładającą się nieaktywnością bez podwójnego odjęcia), 09:50–09:56, „Razem do odjęcia · 27 min”. (d) Ustawienia „5”: przy odmowie zgody status „Brak zgody przeglądarki”, wartość wraca do 0; bez API „Niedostępne w tej przeglądarce”. (e) PiP „Inny czas…”: pole 1–240, 50 działa, 300 i 0 odrzucone z komunikatem. |
| K10 | ręczne | Zrzuty (jasny i ciemny): kafelek 01 przed limitem i po limicie, okno zapisu z sugestią zwinięte i rozwinięte, sekcja „Wykrywanie bezczynności” w Ustawieniach. |
| K11 | ręczne | Próba na komputerze w pracy (po poprawce problemu 1). |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 201f7db0c984c4d2fd868544342260b463ff119f / 201f7db0c984c4d2fd868544342260b463ff119f
- `git status --porcelain --untracked-files=no` przed / po: (puste) / (puste)
- Zgodne: tak

## Problemy do poprawy

1. **Wykrywanie bezczynności nie wraca po przeładowaniu karty z działającym stoperem** (krok 6).
   - Przy starcie: `loadPomodoroState()` → `renderApp()` → `initDatabasePersistence()`. `loadPomodoroState` woła `startIdleWatch()`, gdy `db` to jeszcze `freshDb()` (`idleThresholdMinutes = 0`), więc funkcja wychodzi. Później `loadFromCurrentHandle` przypisuje bazę z pliku, ale nikt nie woła `startIdleWatch()`.
   - Skutek: po przeładowaniu, ponownym otwarciu przeglądarki albo odrzuceniu karty przez Chrome stoper działa, ale przerwy nie są zapisywane do końca sesji (albo do pauzy i wznowienia); sugestia odejmie tylko spotkania.
   - Dowód: atrapa `IdleDetector`, `db.idleThresholdMinutes = 5`, przeładowanie → `timer.running: true`, `detectorsCreated: 0`, `idleWatch === null`.
   - Propozycja: po każdym wczytaniu bazy z pliku (np. na końcu udanego `loadFromCurrentHandle` albo tam, gdzie kończy się podłączanie bazy) `if (timer.running) startIdleWatch();` oraz test: odtworzony działający stoper + późniejsze wczytanie bazy z progiem > 0 uruchamia obserwację.

## Uwagi poza kryteriami

- Działa także: okno zapisu bez Overtime, gdy jest co odjąć; pauza zamyka odcinek i przerywa detektor, wznowienie tworzy nowy; przycinanie początku przerwy do odcinka; `runSegments` i `idlePeriods` w `localStorage`; główne okno odrzuca 241, przyjmuje 240; PiP `ADJUST` z sugestią i „i”, bez bursztynowego baneru.
- Teksty o minutach nadal mają `+` przed Overtime (np. „Overtime: +19 min”, „(w tym +N min Overtime)”) — to opisy minut, nie zegar; ewentualne ujednolicenie osobno.
- Ciemny motyw: podpis „w tym nieaktywność …” w `#cpsDetails` (`text-zinc-400` w kontenerze `text-zinc-500`) jest jaśniejszy niż wiersz nad nim — do oceny w K10.
- Funkcje pomocnicze wykonawcy (`sanitizeTimeRanges`, `clearSessionTracking`, `getCurrentRunSegments`, `buildPipAdjustInfo`, `mergeTimeRanges` / `intersectTimeRanges` / `subtractTimeRanges`, parametr `now` w `getSessionMeetings`) są spójne ze specyfikacją; istniejące testy nie zostały osłabione; liczba testów w §5 `CLAUDE.md` (260) zgodna.
- Weryfikator zatrzymał swoje procesy (Chrome, `http.server` 8799); zrzuty w `/private/tmp/claude-501/s/502036020868/scratchpad/k9/`.
