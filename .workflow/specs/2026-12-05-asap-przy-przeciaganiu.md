---
id: 2026-12-05-asap-przy-przeciaganiu
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-05-asap-przy-przeciaganiu
galaz-bazowa: main
poprawki: 0
---

# Przeciąganie zadania ASAP do niepilnych: pytanie zamiast cichego wyłączenia

## Cel

Przeciągnięcie zadania ASAP do ćwiartki niepilnej (II lub IV) nie wyłącza ASAP po cichu. Aplikacja pyta, czy wyłączyć ASAP
i przenieść zadanie, czy zostawić je na miejscu. Między ćwiartkami pilnymi (I ↔ III) zadanie ASAP przenosi się bez pytania i zostaje ASAP.

## Kontekst

Decyzja Maćka z 2026-12-05, poprawka do pakietu 7 (`.workflow/specs/2026-12-04-macierz-przeciaganie.md`), który musi być już w `main`.
Reguła §1.3 zostaje: zadanie ASAP jest zawsze pilne, a ćwiartka wynika tylko z atrybutów — dlatego zadanie ASAP nie może trafić
do niepilnych bez wyłączenia ASAP.

Stan po pakiecie 7 w `release/Fokus.html` (linie przybliżone):
- `getAttributeChangesForQuadrant(task, target)` (~2220): przy celu niepilnym zwraca `{ urgencyTag: 'NOT_URGENT', isAsap: false }`.
- `matrixDrop(ev, quadrant)` (~5742): od razu woła `applyTaskPriorityChanges(t, changes, {})` — ASAP znika bez pytania.
- Własne okna wyboru: `fokusConfirm(message, opts)` (~1262) i `fokusChoice(message, opts)` (~1267); nigdy `confirm()`.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs`
- `CLAUDE.md` (§1.3 i §7 — opis przeciągania w macierzy, liczba testów w §5)
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Zmiana reguły „ASAP = pilne” (§1.3 zostaje).
- Podpowiedź w trakcie przeciągania nad ćwiartką (opcja do osobnej decyzji).
- Włączanie ASAP — działa jak dziś (kropka, okno Dupochronu „kto zgłasza”).

## Kroki

1. **Czysta funkcja** `dropRemovesAsap(task, targetQuadrant)` → `true`, gdy zadanie ma `isAsap` i cel to ćwiartka niepilna (2 lub 4); w pozostałych przypadkach `false`.
   Dodaj do `FUNCTIONS` w `tests/load-fokus.mjs`. `getAttributeChangesForQuadrant` bez zmian.
2. **Pytanie przy upuszczeniu.** W `matrixDrop`, gdy `dropRemovesAsap` daje `true`, przed zmianą pokaż własne okno
   (`fokusConfirm` lub `fokusChoice`) z tytułem „To zadanie ASAP” i treścią:
   „Zadanie ASAP jest zawsze pilne. Przeniesienie do „<nazwa ćwiartki docelowej>” wyłączy ASAP.”
   Przyciski: „Wyłącz ASAP i przenieś” (główny) oraz „Zostaw”. „Zostaw”, Esc i zamknięcie okna = nic się nie zmienia (bez zapisu).
   „Wyłącz ASAP i przenieś” = `applyTaskPriorityChanges(t, changes, {})` bez okna Dupochronu (jak wyłączenie ASAP kropką), `saveDatabase()`, `renderApp()`.
3. **Pilne ↔ pilne.** Przeciągnięcie zadania ASAP między I i III działa bez pytania; ASAP zostaje (zmienia się tylko ważność).
4. **CLAUDE.md:** §1.3 i §7 — przeciągnięcie zadania ASAP do niepilnych pyta o wyłączenie ASAP; liczba testów w §5.
5. Testy, wpis w changelogu.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `node --test --test-name-pattern="dropRemovesAsap" tests/*.test.mjs` | `pass` ≥ 1, `fail 0`; test obejmuje ASAP→2, ASAP→4 (true), ASAP→3, ASAP→1, bez ASAP→2 (false) | automat |
| K5 | `grep -c "Wyłącz ASAP i przenieś" release/Fokus.html` | ≥ `1` | automat |
| K6 | Orkiestrator w podglądzie (dane demo): zadanie ASAP z I upuszczone na II → okno; „Zostaw” → zadanie w I, ASAP włączone, brak nowych wpisów w historii; ponownie → „Wyłącz ASAP i przenieś” → zadanie w II, ASAP wyłączone, wpisy w historii, bez okna Dupochronu; zadanie ASAP z I upuszczone na III → bez okna, ASAP zostaje | wszystkie przejścia zgodne | kroki |
| K7 | Zrzut okna „To zadanie ASAP” (jasny i ciemny) | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** `dropRemovesAsap` dla wszystkich ćwiartek docelowych z ASAP i bez ASAP.

## Ryzyka i pytania otwarte

- Brak blokujących. Podpowiedź w trakcie przeciągania jest poza zakresem (decyzja Maćka).

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-05
