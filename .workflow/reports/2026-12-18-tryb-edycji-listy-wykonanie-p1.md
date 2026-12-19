---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-18-tryb-edycji-listy.md
galaz: zadanie/2026-12-18-tryb-edycji-listy
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Tryb edycji listy, Delete, kroki, historia i „Czekam na”

## Podsumowanie

Dodano tryb „Edytuj w tabeli” (edytor komórek, Enter/Esc/Tab, termin przez Dupochron, Delete usuwa albo porzuca po potwierdzeniu), kroki w kafelku 01 (zmiana nazwy dwuklikiem, strzałki ↑↓, Delete z „Cofnij”), zwartą Historię z przełącznikiem „Tylko ważne zmiany” i drugą linię „osoba · od N dni rob.” w widoku „Czekam na”. `npm test`: 317 testów, wszystkie zielone. Punkty K8 (a)–(n) przeszedłem w prawdziwym Chrome (CDP, baza demo, `writeDbNow` podmienione, 1280×800) bez błędów w konsoli.

## Commity

| Hash | Opis |
| --- | --- |
| `7e1d4b1` | feat: czyste funkcje trybu edycji listy, krokow, historii i Czekam na |
| `28e7ee1` | feat: tryb Edytuj w tabeli na liscie Wszystkie zadania, edytor komorek i Delete |
| `352e84d` | feat: kroki w kafelku 01 (zmiana nazwy, przestawianie, cofanie usuniecia) i zwarta historia zmian |
| `1548808` | test: tryb edycji listy, kroki, historia i Czekam na |
| `3bb9cdc` | docs: tryb edycji listy (CLAUDE.md, instrukcja wdrozenia); fix: lista bez animacji w trybie edycji |

## Zmienione pliki

- `release/Fokus.html` – czyste funkcje, przycisk i tryb edycji listy, edytor komórek, `commitInlineEdit`, `deleteOrDropTask`, Delete/Esc w globalnym `keydown`, kroki (rename, ↑↓, `deleteMilestoneWithUndo`), zwarta Historia, druga linia „Czekam na”, przebudowane style (`npm run build:css`).
- `tests/fokus-tryb-edycji.test.mjs` – nowy (12 testów).
- `tests/load-fokus.mjs` – nowe funkcje w `FUNCTIONS` oraz stała `INLINE_EDIT_FIELDS` w `CONSTS`.
- `CLAUDE.md` – §5 (317 testów), §7 (lista, skróty, kroki, Czekam na, Historia).
- `release/INSTRUKCJA_WDROZENIA.md` – sekcja `## 0p`.

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | wykonał orkiestrator |
| 2 | zrobione | `INLINE_EDIT_FIELDS` trafiła do `CONSTS` (stała, nie funkcja) |
| 3 | zrobione | |
| 4 | zrobione | zaznaczenie wiersza na `onmousedown` i `onclick` (idempotentne) |
| 5 | zrobione | |
| 6 | zrobione | |
| 7 | zrobione | |
| 8 | zrobione | |
| 9 | zrobione | |
| 10 | zrobione | |
| 11 | zrobione | |
| 12 | zrobione | `npm run build:css`, `npm test` |
| 13 | zrobione | |
| 14 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | kod 0, 317 testów, 0 niezaliczonych (K1) |
| `node --test tests/fokus-tryb-edycji.test.mjs` | kod 0 (K5) |
| `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko 5 plików z sekcji „Pliki do zmiany” (K2) |
| przegląd diffu pod kątem kluczy i haseł | brak (K3) |
| `grep -c "http://\|https://"` | 1 = 1 na `main` (K4) |
| K6 (`blue-`/`purple-` poza stylami) | 0 |
| `git diff --quiet main...HEAD -- release/fokus-db-demo.json` | kod 0 (K7) |
| K8 w Chrome przez CDP (a)–(n) | wszystkie punkty spełnione, konsola bez błędów; `scrollWidth == clientWidth` kontenera tabeli (1200/1200) przy otwartych edytorach tytułu, osoby, kategorii, terminu, czasu; w kafelku 01 wszystkie `.overflow-y-auto` bez nadmiaru poziomego |
| K9 | zrzuty (tabela z edytorem osoby, Historia, „Czekam na”, kroki) wykonałem tylko do własnej kontroli, w tym jeden w trybie jasnym; do oceny Maćka trzeba je zrobić osobno |

`release/fokus-db-demo.json` przywrócono po testach (`git restore`).

## Odstępstwa od specyfikacji

- Enter w polu osoby przy otwartej liście podpowiedzi wybiera osobę tylko wtedy, gdy któraś jest podświetlona. Przy pustym polu (bez podświetlenia) zatwierdza od razu, bo inaczej „wyczyść pole + Enter” wymagało dwóch Enterów. Przy podświetleniu zgodnie ze specyfikacją najpierw wybór, potem zapis.
- W trybie edycji korzeń widoku listy nie ma klasy `fade-in`. Animacja tworzy transform, który w trakcie trwania przesuwał listę podpowiedzi osób (`position: fixed`) o położenie karty. Wygląd poza tym bez zmian.
- Komórka Status w trybie edycji ma też tło najechania i kursor wskaźnika (specyfikacja podała to tylko dla pól edytowalnych).

## Blokady

Brak.

## Rekomendacja rady

Brak. Zmiana nie dotyka warstwy zapisu ani schematu bazy. Zmienia się tylko kolejność kroków w danych przy ręcznym przestawieniu, a historia pozostaje append-only. Wyjątek od reguły „kolejność kroków się nie zmienia” jest opisany w CLAUDE.md zgodnie ze specyfikacją.
