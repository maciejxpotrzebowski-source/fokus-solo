---
id: 2026-12-10-lista-i-kafelek-01
status: w realizacji            # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-10-lista-i-kafelek-01
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# Lista zadań: menu •••, filtr „Cykliczność”, widok „Cykliczne”; Kafelek 01: akcje na górze

## Cel

1. Menu ••• w ukończonych i porzuconych zadaniach na liście „Wszystkie zadania” jest nieprzezroczyste i klikalne,
   więc działają „Przywróć do pracy” i „Zrób dodatkowy cykl”.
2. Listę i macierz można zawęzić filtrem „Cykliczność” (Cykliczne / Jednorazowe), a wbudowany widok „Cykliczne”
   pokazuje aktywne zadania cykliczne.
3. W Kafelku 01 (Mój Dzień) przyciski akcji zadania są na górze, pod tytułem i metadanymi.

## Kontekst

- **Błąd menu •••** (`release/Fokus.html`, widok listy ok. linii 6576): wiersz `<tr>` ukończonego zadania ma klasę `opacity-50`,
  porzuconego `opacity-40 italic`. Menu (`renderTaskRowMenu`, ok. 6285, `absolute … z-30`) jest renderowane w ostatniej komórce
  tego wiersza (`<td … data-row-menu>`), więc dziedziczy przezroczystość i jest uwięzione w kontekście nakładania wiersza:
  wygląda na przezroczyste, a kliknięcia trafiają w elementy pod nim. Maciek nie mógł przywrócić ukończonego zadania.
- **Filtry:** `ALL_TASKS_EMPTY_FILTERS` (ok. 5985), czysta funkcja `filterAllTasks` (ok. 6205) używana przez listę i macierz,
  pasek filtrów `renderMultiFilter(...)` (ok. 6400) w siatce `grid … xl:grid-cols-8` (wyszukiwarka + 7 filtrów).
  Zapisane widoki (`db.savedTaskViews`) i porównanie widoków (ok. 6061) scalają filtry z `ALL_TASKS_EMPTY_FILTERS()`,
  więc stary widok bez nowego klucza dostaje wartość pustą.
- **Widoki wbudowane:** `BUILTIN_TASK_VIEWS` (ok. 6009): „Aktywne” (`builtin_active`), „Czekam na” (`builtin_waiting`).
- **Zadanie cykliczne** = `recurrence` różne od `'NONE'` albo ma `seriesId` (cykl dodatkowy ma `seriesId`, a `recurrence` może być `'NONE'`).
  Decyzja Maćka: widok „Cykliczne” pokazuje tylko aktywne zadania; nieaktywne Maciek zobaczy, zmieniając filtr statusu.
- **Kafelek 01** (ok. 5640–5725): nagłówek (stoper, baner „Zegar płynie…”, baner „Czekam na”, tytuł z `renderTaskGoalLink`
  i wiersz metadanych), potem „ŚRODKOWA SEKCJA” z zakładkami „Kroki i Notatki / Historia zmian”, a na dole
  „DOLNA ZAKOTWICZONA BELKA AKCJI”: „Czekam na kogoś…” albo „Odblokuj”, „Zdejmij z dziś”, „Edytuj” oraz z prawej „✓ Ukończ zadanie”.
  Decyzja Maćka: wszystkie cztery przyciski zostają widoczne (bez menu •••), belka przechodzi pod tytuł i metadane, nad zakładki.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/fokus-lista-kafelek.test.mjs` (nowy)
- `tests/fokus-fixes.test.mjs` (tylko asercja listy nazw widoków wbudowanych, ok. linii 541)
- `tests/load-fokus.mjs` (tylko jeśli trzeba dopisać nową funkcję do `FUNCTIONS`)
- `CLAUDE.md`
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Zmiana wyglądu wierszy listy (ukończone nadal wyblakłe, porzucone wyblakłe i kursywą), zawartości menu ••• i przycisków Kafelka 01.
- Menu ••• w Kafelku 01, „Porzuć” i „Zrób dodatkowy cykl” w Kafelku 01.
- Kalendarz, raporty, kopie zapasowe.
- Zmiana działania istniejących filtrów i widoków.

## Kroki

1. **Menu •••:** usuń klasy `opacity-50` / `opacity-40` z `<tr>` wiersza listy. Nałóż tę samą przezroczystość na wszystkie komórki `<td>`
   oprócz ostatniej (menu), a w ostatniej komórce tylko na przycisk ••• (nie na kontener z rozwiniętym menu).
   Kursywa porzuconych (`italic`) może zostać na `<tr>`, bo nie wpływa na nakładanie. Rozwinięte menu nie może mieć żadnego przodka
   z `opacity` mniejszym niż 1. Wygląd zwiniętego wiersza ma się nie zmienić.
2. **Filtr „Cykliczność”:** dodaj klucz `recurrence: []` do `ALL_TASKS_EMPTY_FILTERS`. Wartości: `'RECURRING'` (etykieta „Cykliczne”)
   i `'ONE_OFF'` (etykieta „Jednorazowe”). W `filterAllTasks`: zadanie jest cykliczne, gdy `(t.recurrence && t.recurrence !== 'NONE') || !!t.seriesId`;
   przy niepustym filtrze zadanie przechodzi, gdy jego rodzaj jest w filtrze. Dodaj `renderMultiFilter('recurrence', 'Cykliczność', …)`
   po filtrze „Cel”. Siatkę paska filtrów zmień z `xl:grid-cols-8` na `xl:grid-cols-9`.
3. **Widok wbudowany „Cykliczne”:** dodaj do `BUILTIN_TASK_VIEWS` po „Czekam na”:
   `{ id: 'builtin_recurring', name: 'Cykliczne', search: '', filters: { ...ALL_TASKS_EMPTY_FILTERS(), status: ['TODO','IN_PROGRESS','WAITING_FOR'], recurrence: ['RECURRING'] }, sortBy: 'dueDate', sortDir: 'asc' }`.
   Sprawdź, że przycisk widoku pojawia się tam, gdzie „Aktywne” i „Czekam na”, i że nie da się go usunąć ani nadpisać (jak pozostałych wbudowanych).
4. **Kafelek 01:** przenieś całą belkę akcji (te same przyciski, kolejność, klasy przycisków i funkcje) z dołu karty do nagłówka,
   bezpośrednio pod blok „Tytuł zadania i metadane”, nad „ŚRODKOWĄ SEKCJĘ”. Kontener belki: zamień `pt-4 border-t` na `pt-3`
   (bez linii nad); linia oddzielająca od zakładek nie jest potrzebna. Zmień komentarz na `<!-- BELKA AKCJI (POD TYTUŁEM) -->`.
   Na dole karty nie zostaje żadna belka.
5. `npm run build:css` (nowa klasa `xl:grid-cols-9`), potem `npm test`.
6. **Testy** w `tests/fokus-lista-kafelek.test.mjs`:
   - `filterAllTasks`: z `recurrence: ['RECURRING']` zostają zadania z `recurrence: 'WEEKLY'` i zadanie z `recurrence: 'NONE'` + `seriesId`;
     z `['ONE_OFF']` tylko zadanie bez `recurrence` i bez `seriesId`; puste `[]` nic nie zawęża;
   - stan filtrów bez klucza `recurrence` (stary zapisany widok) nie powoduje błędu i nic nie zawęża;
   - `BUILTIN_TASK_VIEWS` ma nazwy `['Aktywne', 'Czekam na', 'Cykliczne']`, a „Cykliczne” ma statusy aktywne i `recurrence: ['RECURRING']`;
   - test źródła `release/Fokus.html`: żaden znacznik `<tr` w widoku listy nie zawiera `opacity-50` ani `opacity-40`;
   - test źródła: w funkcji renderującej Kafelek 01 tekst `✓ Ukończ zadanie` występuje przed `ŚRODKOWA SEKCJA`, a komentarza
     `DOLNA ZAKOTWICZONA BELKA AKCJI` nie ma.
   W `tests/fokus-fixes.test.mjs` zaktualizuj oczekiwaną listę nazw widoków wbudowanych.
7. **Dokumentacja:** w `CLAUDE.md` §7 („Lista i macierz (audyt UX)”) opisz widoki wbudowane „Aktywne”, „Czekam na”, „Cykliczne” i filtr „Cykliczność”
   (lista „filtry wielokrotnego wyboru” też dostaje „cykliczność”), a w §5 zaktualizuj liczbę testów do faktycznej.
   W `release/INSTRUKCJA_WDROZENIA.md` dopisz na górze sekcję `## 0j. Aktualizacja (grudzień 2026): lista zadań i Kafelek 01`.

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `grep -c "http://\|https://" release/Fokus.html` porównane z `git show main:release/Fokus.html \| grep -c "http://\|https://"` | ta sama liczba (brak nowych adresów) | automat |
| K5 | `node --test tests/fokus-lista-kafelek.test.mjs` | kod wyjścia 0 | automat |
| K6 | `grep -n "confirm(\|prompt(\|alert(" release/Fokus.html \| grep -v "fokusConfirm\|fokusPrompt\|pipAsk\|fokusChoice"` | brak nowych trafień względem `main` | automat |
| K7 | `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod wyjścia 0 | automat |
| K8 | Podgląd (`fokus-static`, baza demo): ukończone zadanie na liście → ••• → menu nieprzezroczyste; „Przywróć do pracy” zmienia status na „Do zrobienia”. Widok „Cykliczne” pokazuje tylko aktywne zadania cykliczne. Filtr „Cykliczność: Jednorazowe” w macierzy ukrywa zadania cykliczne. | wszystkie trzy przejścia działają | automat (przejście kroków w przeglądarce) |
| K9 | Zrzuty: Kafelek 01 z belką pod tytułem (jasny i ciemny motyw), lista z otwartym menu ••• ukończonego zadania, pasek filtrów z „Cykliczność” | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** `tests/fokus-lista-kafelek.test.mjs` — filtr cykliczności, zgodność starych widoków, lista widoków wbudowanych,
  brak przezroczystości na `<tr>`, kolejność belki w Kafelku 01.

## Ryzyka i pytania otwarte

- Przezroczystość przeniesiona na komórki może dać minimalnie inny odcień niż na całym wierszu (np. tło po najechaniu nie jest wyblakłe).
  Akceptowalne; zrzut w K9.
- Dziewiąta kolumna filtrów zwęża pola przy szerokości `xl`; jeśli etykiety się obcinają, implementer opisuje to w raporcie (bez zmiany innych filtrów).
- Brak pytań blokujących.

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-10
