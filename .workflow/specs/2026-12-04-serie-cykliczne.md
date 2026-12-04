---
id: 2026-12-04-serie-cykliczne
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-04-serie-cykliczne
galaz-bazowa: main
poprawki: 0
---

# Pakiet 6/7: serie zadań cyklicznych, dodatkowe cykle i raport

## Cel

Wszystkie cykle tego samego zadania cyklicznego (np. „Marża” co miesiąc) należą do jednej serii, także cykle dodatkowe
zrobione w trakcie okresu. Raporty pokazują dla każdej serii, ile czasu zajmuje jeden cykl, osobno cykle planowe i dodatkowe.

## Kontekst

Decyzja Maćka z 2026-12-04. Startuje z `main` po scaleniu pakietu 5. Stan w `release/Fokus.html` (linie przybliżone):
- Każdy cykl to osobne zadanie: `completeTask` (~8741) tworzy klon z nowym `id`, kopiując `recurrence`, tytuł i osobę;
  nic poza tytułem nie łączy cykli. Pakiet 1 dodał `recurrenceNextTaskId` na ukończonym zadaniu.
- Migracje: `normalizeTask` / `normalizeDatabase` (obszar wrażliwy, 100% wstecznej zgodności, §3.2).
- Raporty: `renderReportsBento` (~6655), zwijane sekcje, okresy Dzień/Tydzień/Miesiąc/Kwartał/Cała historia; `computeEstimateAccuracy` (~6621) jako wzór czystej funkcji raportowej.
- Menu ••• wiersza: `renderTaskRowMenu` (~5990).

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs`
- `CLAUDE.md` (§1 anatomia zadania / §7 Raporty)
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Zmiana harmonogramu cykli (`computeNextRecurrenceDate`).
- Wyszukiwanie pełnotekstowe po słowach kluczowych.

## Kroki

1. **Pola:** opcjonalne `task.seriesId` (id pierwszego zadania serii) i `task.isExtraCycle` (boolean). Brak pól = zadanie spoza serii.
2. **Nowe cykle:** przy ukończeniu zadania cyklicznego klon dostaje `seriesId = t.seriesId || t.id`; jeśli `t.seriesId` puste, ustaw je na `t.id`.
3. **Uzupełnienie starych danych (idempotentne):** w `normalizeDatabase` zadania z `recurrence` ≠ `NONE` bez `seriesId` grupuj po
   (tytuł bez wielkości liter i spacji na końcach, `recurrence`, `requesterPersonId || personId`); `seriesId` = id najwcześniej utworzonego
   zadania grupy. Nie zmieniaj żadnego innego pola. Drugie wczytanie nie zmienia już nic.
4. **„Zrób dodatkowy cykl”:** w menu ••• zadania z `recurrence` ≠ `NONE` lub z `seriesId`. Tworzy przez `createTask()` nowe zadanie:
   ten sam tytuł, osoba, kategoria, ważność, pilność, estymacja, kroki (odznaczone), `recurrence: 'NONE'`, `seriesId`, `isExtraCycle: true`,
   bez terminu, poza Mój Dzień, wpis `CREATED` „Dodatkowy cykl serii”. Harmonogram serii się nie zmienia. Otwiera formularz nowego zadania do ewentualnej edycji.
5. **Raport:** czysta funkcja `computeSeriesReport(tasks, timeLogs, range)` → dla każdej serii z czasem > 0 w okresie: nazwa (tytuł najnowszego cyklu),
   liczba ukończonych cykli planowych i dodatkowych, łączny czas, średni czas na cykl (planowe, dodatkowe, razem), średnia estymacja,
   czasy ostatnich 6 cykli (od najstarszego). Sesja liczy się do okresu wg jej daty, cykl wg `completedAt`.
6. **Sekcja „Zadania cykliczne”** w Raportach (zwijana jak pozostałe, respektuje wybrany okres): wiersz na serię, sortowanie po łącznym czasie malejąco,
   liczby i czasy `font-mono`, „12 cykli + 3 dodatkowe”. Bez wykresów i kolorowych etykiet.
7. **CLAUDE.md:** anatomia zadania (`seriesId`, `isExtraCycle`), §7 Raporty — nowa sekcja.
8. Testy, wpis w changelogu.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `node --test --test-name-pattern="seri\|Seri" tests/*.test.mjs` | `pass` ≥ 5, `fail 0` | automat |
| K5 | `git diff main...HEAD -- release/fokus-db-demo.json` | pusty (baza demo bez zmian) | automat |
| K6 | Orkiestrator w podglądzie (kopia bazy demo z co najmniej dwoma cyklami jednego zadania): Raporty → „Zadania cykliczne” pokazuje serię; „Zrób dodatkowy cykl” tworzy zadanie bez terminu i poza Mój Dzień, a po jego ukończeniu z sesją raport liczy „+ 1 dodatkowy” | zgodne | kroki |
| K7 | Zrzut sekcji „Zadania cykliczne” (jasny i ciemny) | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** uzupełnianie `seriesId` (grupowanie, idempotencja, brak zmian innych pól, zadania bez `recurrence` nietknięte);
  klon dziedziczy `seriesId`; `computeSeriesReport` (planowe vs dodatkowe, średnie, okres, pomijanie serii bez czasu).

## Ryzyka i pytania otwarte

- Uzupełnianie w `normalizeDatabase` to migracja — tylko dopisuje opcjonalne pole; stare zadania o różnych tytułach (np. „Marża 11/26”) nie zostaną połączone automatycznie (akceptowane).

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-04
