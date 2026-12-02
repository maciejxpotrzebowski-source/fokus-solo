---
id: RRRR-MM-DD-temat
status: szkic            # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: trwaly        # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/RRRR-MM-DD-temat
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# <Tytuł zadania>

## Cel

<1–3 zdania: co ma działać po zmianie i po co. Bez opisu, jak to zrobić.>

## Kontekst

<Co wiadomo o obecnym stanie: pliki, zachowanie, decyzje z rozmowy lub z audytu rady.
Odnośniki do audytu podawaj tylko dla zadań wrażliwych.>

## Zakres

### Pliki do zmiany

Implementer może tworzyć i zmieniać wyłącznie te pliki (dozwolone są wzorce, np. `tests/eksport/**`):

- `<ścieżka>`
- `<ścieżka>`

### Poza zakresem

- <czego nie ruszamy, nawet jeśli kusi>

## Kroki

1. <krok, który da się sprawdzić>
2. <krok>
3. <krok>

## Kryteria akceptacji

Weryfikator uruchamia każdą komendę sam. Kryterium „ręczne” trafia do Ciebie w raporcie końcowym.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `<komenda testów projektu>` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only <galaz-bazowa>...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | `<skaner sekretów, jeśli jest w projekcie>` albo przegląd diffu | brak kluczy, haseł, tokenów i adresów wewnętrznych | automat |
| K4 | `<komenda sprawdzająca nowe zachowanie>` | <konkretny wynik> | automat |
| K5 | <opis sprawdzenia UX lub wyglądu> | <czego oczekujesz> | ręczne |

## Testy

- **Trwałe:** <jakie pliki testów powstaną i co sprawdzają>
- **Jednorazowe:** <jak sprawdzić działanie bez dodawania testu; usuń sekcję, której nie dotyczy>

## Ryzyka i pytania otwarte

- <co może pójść źle; pytania, które blokują start, muszą być rozstrzygnięte przed zatwierdzeniem>

## Zatwierdzenie

- [ ] Zatwierdzone przez Maćka: <data>
