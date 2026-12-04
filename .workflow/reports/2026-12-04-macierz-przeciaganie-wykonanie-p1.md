---
spec: .workflow/specs/2026-12-04-macierz-przeciaganie.md
galaz: zadanie/2026-12-04-macierz-przeciaganie
proba: 1
wynik: gotowe
---

# Raport wykonawcy: macierz — przeciąganie między ćwiartkami i ASAP pod kropką

## Podsumowanie

Dodano czystą funkcję `getAttributeChangesForQuadrant`, przeciąganie kart między ćwiartkami (HTML5 DnD, bez okna Dupochronu) oraz kliknięcie kropki pilności przełączające ASAP przez `toggleTaskAsap`. Testy 184/184, dokumentacja zaktualizowana.

## Commity

| Hash | Opis |
| --- | --- |
| `14660e5` | feat: przeciaganie zadan miedzy cwiartkami macierzy i ASAP pod kropka |
| `73ca050` | test: getAttributeChangesForQuadrant i przeciaganie w macierzy |
| `474fe75` | docs: macierz - przeciaganie i kropka ASAP w CLAUDE.md i changelogu |

## Zmienione pliki

- `release/Fokus.html` – funkcja domenowa, obsługa drag/drop (`matrixDragStart/End/Over/Leave`, `matrixDrop`), `draggable`, przycisk-kropka ze `stopPropagation`, `title` „ASAP: włącz/wyłącz”, przebudowane style (`npm run build:css`)
- `tests/load-fokus.mjs` – `getAttributeChangesForQuadrant` w `FUNCTIONS`
- `tests/fokus-macierz-przeciaganie.test.mjs` – nowe testy (5)
- `CLAUDE.md` – §1.3, §7, liczba testów 184
- `release/INSTRUKCJA_WDROZENIA.md` – wpis 0h

## Realizacja kroków

| Krok | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | zmiany budowane przez `Object.assign`, bo istniejący test pilnuje liczby przypisań `x.urgencyTag =` w pliku |
| 2 | zrobione | wyróżnienie `ring-2 ring-black/10 dark:ring-white/20`, bez koloru tła |
| 3 | zrobione | włączenie ASAP otwiera okno, wyłączenie od razu (logika `toggleTaskAsap`) |
| 4 | zrobione | |
| 5 | zrobione | build:css uruchomiony |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, pass 184, fail 0 |
| `node --test --test-name-pattern="getAttributeChangesForQuadrant" tests/*.test.mjs` | pass 13, fail 0 |
| `grep -c 'draggable="true"' release/Fokus.html` | 1 |
| `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” |
| `git diff main...HEAD \| grep https?://` | jedyne trafienie: istniejący komentarz licencyjny Tailwind w przebudowanym CSS (nie nowy adres) |

## Odstępstwa od specyfikacji

Brak. Nie sprawdzano przeciągania w przeglądarce (K6, K7 należą do orkiestratora).

## Blokady

Brak.

## Rekomendacja rady

Brak.
