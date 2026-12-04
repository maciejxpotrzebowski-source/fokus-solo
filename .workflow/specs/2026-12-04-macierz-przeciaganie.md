---
id: 2026-12-04-macierz-przeciaganie
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-04-macierz-przeciaganie
galaz-bazowa: main
poprawki: 0
---

# Pakiet 7/7: macierz — przeciąganie między ćwiartkami i ASAP pod kropką

## Cel

W macierzy Eisenhowera zadanie przenosi się do innej ćwiartki przeciągnięciem, a ASAP przełącza się kliknięciem w kropkę pilności.
Kwadrant dalej wynika wyłącznie z atrybutów zadania.

## Kontekst

Decyzja Maćka z 2026-12-04 (C10). Startuje z `main` po scaleniu pakietu 6 (pakiet 3 sprawił, że zmiana pilności/ważności
i wyłączenie ASAP nie otwierają okna Dupochronu; włączenie ASAP otwiera). Stan w `release/Fokus.html` (linie przybliżone):
- `renderMatrixBento` (~5623), `renderMatrixQuadrantCard` (~5657); w pliku nie ma `draggable`.
- `getTaskPriority(task)` liczy kwadrant z `isAsap || urgencyTag === 'URGENT'` i `importance === 'IMPORTANT'`.
- Zmiany atrybutów tylko przez `applyTaskPriorityChanges(t, changes, meta)` (~8955); `toggleTaskAsap` (~9111).

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs`
- `CLAUDE.md` (§1.3, §7)
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Ręczne przypisywanie kwadrantu w oderwaniu od atrybutów (zakaz §1.3 zostaje).
- Zmiana kolejności zadań wewnątrz ćwiartki.

## Kroki

1. **Czysta funkcja** `getAttributeChangesForQuadrant(task, targetQuadrant)` → obiekt zmian dla `applyTaskPriorityChanges`:
   cel pilny → `urgencyTag: 'URGENT'` (ASAP bez zmian); cel niepilny → `urgencyTag: 'NOT_URGENT'` i `isAsap: false`;
   cel ważny/nieważny → `importance`. Zwraca `{}`, gdy kwadrant się nie zmienia. Dodaj do `FUNCTIONS` w `tests/load-fokus.mjs`.
2. **Przeciąganie:** karty zadań w macierzy `draggable="true"`, ćwiartki przyjmują upuszczenie (HTML5 drag and drop). Upuszczenie wywołuje
   `applyTaskPriorityChanges(t, changes, {})` (bez okna, zgodnie z pakietem 3), `saveDatabase()` i `renderApp()`. W trakcie przeciągania
   docelowa ćwiartka ma subtelne wyróżnienie (np. `ring-2 ring-black/10 dark:ring-white/20`), bez kolorowego tła.
3. **Kropka = ASAP:** kliknięcie kropki pilności na karcie w macierzy przełącza ASAP (`toggleTaskAsap`): włączenie przez okno Dupochronu
   („kto zgłasza”), wyłączenie od razu. Kropka ma `title` „ASAP: włącz/wyłącz” i kursor wskazujący.
4. **CLAUDE.md:** §1.3 — zmiana kwadrantu także przeciągnięciem w macierzy (przez atrybuty), kropka przełącza ASAP; §7 — punkt o macierzy.
5. Testy, wpis w changelogu, `npm run build:css`, jeśli dojdą nowe klasy Tailwind.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `node --test --test-name-pattern="getAttributeChangesForQuadrant" tests/*.test.mjs` | `pass` ≥ 4 (każda ćwiartka docelowa, zdjęcie ASAP przy przejściu do niepilnych, brak zmian w tej samej), `fail 0` | automat |
| K5 | `grep -c 'draggable="true"' release/Fokus.html` | ≥ `1` | automat |
| K6 | Orkiestrator w podglądzie (kopia bazy demo): przeciągnięcie zadania ASAP z „I” do „II” → zadanie bez ASAP w „II”, wpis w Historii; kliknięcie kropki → włączenie ASAP otwiera okno, wyłączenie nie | zgodne | kroki |
| K7 | Zrzut macierzy w trakcie przeciągania (wyróżniona ćwiartka) w trybie jasnym i ciemnym | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** `getAttributeChangesForQuadrant` dla wszystkich par kwadrantów, zdjęcie `isAsap`, brak zmian w tej samej ćwiartce;
  wynik zastosowany do zadania daje oczekiwany kwadrant w `getTaskPriority`.

## Ryzyka i pytania otwarte

- Przeciąganie w podglądzie przeglądarki bywa trudne do zautomatyzowania — orkiestrator może sprawdzić je wywołaniem obsługi upuszczenia przez JavaScript i zrzutem.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-04
