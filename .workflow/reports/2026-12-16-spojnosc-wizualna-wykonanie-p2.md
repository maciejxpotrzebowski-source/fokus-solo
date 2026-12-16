---
spec: .workflow/specs/2026-12-16-spojnosc-wizualna.md
galaz: zadanie/2026-12-16-spojnosc-wizualna
proba: 2
wynik: gotowe
---

# Raport wykonawcy: spójność wizualna (próba 2, poprawka K8a)

## Podsumowanie

Zwężono tabelę „Wszystkie zadania”, żeby przy 1280 px mieściła się bez poziomego przewijania. Zmiany tylko w klasach CSS, bez zmian działania i bez usuwania kolumn.

## Commity

| Hash | Opis |
| --- | --- |
| `b61985c` | fix: wezsza tabela Wszystkie zadania przy 1280 px |

## Zmienione pliki

- `release/Fokus.html` – `thPad`/`tdPad`: poziomy odstęp komórek `px-3`/`px-2.5` -> `px-2`; kolumna Zadanie `max-w-xs` (320) -> `max-w-[16rem]` (256) poniżej `2xl`; Kategoria `max-w-[10rem]` -> `max-w-[8rem]`; przebudowane style Tailwind.

## Szacunek (nie mierzone, brak przeglądarki)

Nadmiar 55 px. Oszczędności: odstępy 9 kolumn x 8 px = 72 px (komfortowy; w kompaktowym 9 x 4 = 36 px), Zadanie do 64 px (gdy tytuł dłuższy niż 256 px), Kategoria do 32 px (gdy nazwa dłuższa niż 128 px). Razem ok. 168 px, czyli luz ok. 110 px. Gwarantowane bez względu na dane: 72 px, czyli ok. 17 px luzu. Przy danych z długim tytułem i kategorią (jak w pomiarze) ok. 110 px. Pigułka „Czekam na” bez zmian (skrócenie nie było potrzebne). Do zmierzenia przez orkiestratora, także 1366 px (powinno być luźniej).

## Komendy

| Komenda | Wynik |
| --- | --- |
| `npm run build:css` | OK |
| `npm test` | 296 pass, 0 fail; `release/fokus-db-demo.json` przywrócony |

## Odstępstwa od specyfikacji

Brak.

## Rekomendacja rady

Brak.
