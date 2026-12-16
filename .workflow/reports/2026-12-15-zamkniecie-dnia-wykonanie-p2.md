---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-15-zamkniecie-dnia.md
galaz: zadanie/2026-12-15-zamkniecie-dnia
proba: 2
wynik: gotowe
---

# Raport wykonania, próba 2

## Problem 1 z werdyktu: wiersze widać nad licznikiem i pod stopką

- Zmiana w `release/Fokus.html`: licznik i stopka w `openDayPlanModal` i `openDayCloseModal` dostały klasy `dp-sticky-top` / `dp-sticky-bottom`. Nowe reguły CSS (własny blok stylów, bez klas Tailwind, więc `build:css` niepotrzebny) dodają pseudoelementy `::before` / `::after` o wysokości 28 px i szerokości karty (`left/right: -28px`, `background: inherit`). Przykrywają pas marginesu karty nad licznikiem i pod stopką. Układ okien się nie zmienił. Pierwsze podejście z `box-shadow` odrzuciłem, bo nie reaguje na `elementFromPoint`.
- Sprawdzenie (headless Chrome, kopia `release/` w scratchpadzie, 33 propozycje, przewinięcie do połowy): `document.elementFromPoint` co 3 px, w trzech kolumnach, w pasie nad licznikiem i w stopce (od dołu licznika do krawędzi karty). Wynik: 0 trafień w `.dp-plan-row` w obu oknach (Plan dnia, Zamknięcie dnia), w motywie jasnym i ciemnym. Przed poprawką trafień było 9–10 na okno.

## Uwaga z werdyktu: test ASAP z terminem

Dopisany test „zadanie ASAP z terminem trafia do grupy ASAP” w `tests/fokus-zamkniecie-dnia.test.mjs`.

## Pole godziny

Zostawione jako tekstowe, zgodnie z poleceniem (decyzja do zgłoszenia Maćkowi).

## Kryteria automatyczne

- `npm test`: 244 testy, 244 pass, 0 fail.
- `release/fokus-db-demo.json` przywrócony (`git restore`); `git status` nie pokazuje go jako zmienionego.
- Zatrzymałem uruchomione przez siebie serwer (8799) i headless Chrome.

## Commity (1)

- 061951f fix: przyklejony licznik i stopka okien planu dnia przykrywaja pas marginesu karty

Do commita trafiły tylko `release/Fokus.html` i `tests/fokus-zamkniecie-dnia.test.mjs`.

## Rekomendacja rady

Brak.
