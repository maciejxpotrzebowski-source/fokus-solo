---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-18-tryb-edycji-listy.md
galaz: zadanie/2026-12-18-tryb-edycji-listy
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: tryb edycji listy, Delete, kroki, historia i „Czekam na”

## Werdykt

Zaliczone. Przechodzą wszystkie kryteria automatyczne K1–K8. Punkty K8 (a)–(n) zostały przejrzane w headless Chrome przez CDP, z prawdziwymi zdarzeniami myszy i klawiatury. Zakres jest zgodny ze specyfikacją i nie ma sekretów. K9 to kryterium ręczne.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: `tests 317`, `pass 317`, `fail 0`, kod 0 |
| K2 | zaliczone | Zmienione pliki: `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-tryb-edycji.test.mjs`, `tests/load-fokus.mjs`. Wszystkie są na liście „Pliki do zmiany”. |
| K3 | zaliczone | Przegląd diffu (bez zminifikowanego CSS): brak kluczy, haseł, tokenów, adresów e-mail, prywatnych IP i adresów URL. |
| K4 | zaliczone | Na gałęzi `1`, na `main` `1`. |
| K5 | zaliczone | `node --test tests/fokus-tryb-edycji.test.mjs`: 11/11, kod 0 |
| K6 | zaliczone | wynik `0` |
| K7 | zaliczone | kod 0 |
| K8 | zaliczone | Wyniki punktów (a)–(n) poniżej. Konsola bez błędów. |
| K9 | ręczne | Zrzuty przygotowuje orkiestrator. |

### Punkty K8

- **(a)** Przycisk ma tekst „Zakończ edycję”, a podtytuł zawiera „Enter zapisuje”. Po kliknięciu w tytuł fokus jest w polu `#inlineEditInput`; Enter zapisuje tytuł.
- **(b)** Esc nic nie zmienia. Tab przenosi fokus do pola `iePersonSearch`.
- **(c)** Lista podpowiedzi ma `fixed`, z-index 50 i szerokość 224 px. Wybór ↓ i dwa razy Enter zapisuje osobę. Puste pole i Enter ustawia `null`.
- **(d)** Kategoria się zapisuje. Pilność i ważność zmieniają się bez okna, z wpisami w historii. Komórka pilności zadania ASAP nie da się edytować i ma dymek.
- **(e)** Zmiana terminu otwiera okno Dupochronu. „Zamknij” nic nie zmienia. „Zapisz w historii” zapisuje datę i dodaje wpis `DUE_DATE_CHANGED`.
- **(f)** Wpisanie 999 daje 240.
- **(g)** Jeden zapis, historia bez zdublowanych wpisów. Szerokość tabeli 1198/1198.
- **(h)** Zadanie bez historii: okno „Usunąć zadanie?”, a po „Usuń” zadanie znika. Zadanie z historią: okno porzucenia, potem status `DROPPED`. Poza trybem edycji Delete nic nie robi.
- **(i)** Esc zamyka edytor, a tryb edycji zostaje. „Zakończ edycję” czyści zaznaczenie. Dwuklik otwiera formularz.
- **(j)** Delete i „×” usuwają krok i pokazują „Cofnij”. „Cofnij” przywraca to samo `id` na to samo miejsce.
- **(k)** Zmiana nazwy dwuklikiem działa bez nowych wpisów `MILESTONE_DONE`. Pojedyncze kliknięcie działa z opóźnieniem.
- **(l)** Kolejność w danych się zamienia, bez wpisu w historii. ↑ przy pierwszym kroku jest `disabled`, a fokus wraca na przesunięty krok.
- **(m)** Lista historii nie ma `max-h-[260px]`. Filtr pokazuje 5 z 11 wpisów, a `DUE_DATE_CHANGED` jest pogrubiony. Kontenery 734/734 i 334/334.
- **(n)** W widoku „Czekam na” widać „Ola · od 2 dni rob.”. W widoku „Aktywne” tej linii nie ma.

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 3bb9cdc / 3bb9cdc
- `git status --porcelain --untracked-files=no` przed / po: puste / puste
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

1. **Enter w polu osoby:** Enter zapisuje od razu, gdy na liście nic nie jest podświetlone. Wykonawca opisał to w raporcie jako odstępstwo; rozwiązanie jest rozsądne.
2. **Scenariusz (c) na bazie demo:** „g” i ↓ podświetlają „+ Dodaj „g””, więc Enter dodaje do słownika osobę „g”. Działa to tak samo jak w formularzu głównym. Przypadek „wpisany tekst bez wybranej osoby → bez zmian” zachodzi tylko przy zamkniętej liście.
3. **Komórka Status** ma tło po najechaniu i kursor wskaźnika (zgłoszone przez wykonawcę).
4. **Przyciski w kolumnie „Akcje”** (ASAP, ★, •••) nie zaznaczają wiersza.
5. **Esc przy otwartym edytorze** nie sprawdza, czy otwarte jest jakieś okno. Gdy nad edytorem otworzy się okno, pierwszy Esc zamknie edytor. To przypadek brzegowy.
6. **W trybie edycji lista nie ma animacji `fade-in`**, bo przesuwała listę podpowiedzi.
7. **Testy** tylko dopisano; istniejących nie osłabiono.
