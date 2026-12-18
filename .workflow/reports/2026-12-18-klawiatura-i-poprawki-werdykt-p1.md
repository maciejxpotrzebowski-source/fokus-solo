---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-18-klawiatura-i-poprawki.md
galaz: zadanie/2026-12-18-klawiatura-i-poprawki
proba: 1
werdykt: do poprawy
---

# Werdykt weryfikatora: Klawiatura i poprawki po przeglądzie aplikacji

## Werdykt

Do poprawy. Kryteria K1–K7 przechodzą. Nie działa jednak „Ukończ zadanie”, gdy po zapisie otwiera się okno Dupochronu (krok 13): po „Zapisz w historii” albo „Pomiń powód” zadanie zostaje `TODO`. Punkt K8(h) też nie przechodzi: kontener kafelka 01 ma `scrollWidth` 733 przy `clientWidth` 729.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0, `tests 305`, `pass 305`, `fail 0`, `skipped 0`. Plik `release/fokus-db-demo.json` bez zmian po testach. |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-engine.test.mjs`, `tests/fokus-klawiatura.test.mjs`, `tests/fokus-spojnosc-wizualna.test.mjs`, `tests/load-fokus.mjs`. `tests/fokus-spojnosc-wizualna.test.mjs` nie ma na liście „Pliki do zmiany”. Pochodzi wyłącznie z commita `83d5b27` (gałąź `fix/drobiazgi-po-spojnosci`), który krok 1 specyfikacji każe dołączyć przez `merge --ff-only`. Zmiana tylko dopisuje zakazane teksty, więc wzmacnia test. |
| K3 | zaliczone | Przejrzany diff, w tym wzorce kluczy, haseł, tokenów, adresów e-mail i IP oraz `http(s)://`. Nic nie znaleziono. Projekt nie ma skanera sekretów. |
| K4 | zaliczone | Liczba `http(s)://` w `release/Fokus.html`: 1 na gałęzi i 1 na `main`. |
| K5 | zaliczone | `node --test tests/fokus-klawiatura.test.mjs`: kod 0, 6/6. |
| K6 | zaliczone | `0`. |
| K7 | zaliczone | `git diff --quiet main...HEAD -- release/fokus-db-demo.json`: kod 0. |
| K8 | niezaliczone (h) | Sprawdzone w headless Chrome przez CDP (kopia `release/` w scratchpadzie, baza demo w pamięci plus osoba „Gabriela”, `writeDbNow` podmienione, 1280×800). Punkty (a)–(g) oraz (i)–(m) przechodzą. **(h) nie przechodzi:** `main .overflow-y-auto` kafelka 01 ma `scrollWidth 733 > clientWidth 729`; drugi kontener ma 334/334. |
| K9 | ręczne | Zrzuty, jasny i ciemny motyw, 1280×800: (1) formularz `N`, „g” + `↓`; (2) okno ASAP z listy; (3) Dupochron po edycji formularza z „Wróć do edycji”; (4) stopka „✓ Ukończ zadanie”; (5) kafelek 01 z pigułkami; (6) filtr Status = „Czekam na”; (7) Słowniki z fokusem i wyłączonym „Usuń”. |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: fb382e4 / fb382e4
- `git status --porcelain --untracked-files=no` przed / po: puste / puste
- Zgodne: tak

## Problemy do poprawy

1. **„Ukończ zadanie” nie ukańcza zadania po zapisie w oknie Dupochronu** (krok 13, drugi punkt).
   - **Przyczyna:** `confirmDupochronModal` przy zapisanej zmianie (`changed > 0` oraz tryb `WAITING_FOR`) najpierw wywołuje `closeDupochronModal()`. Ta funkcja (ok. 10520) ustawia `dupochronContext.completeAfter = false`. Dopiero potem wywołuje `finishCompleteAfterDupochron(t.id)`, które widzi już `false`.
   - **Jak odtworzyć:** edytuj `tsk_3`, zmień termin i kliknij „Ukończ zadanie”. Okno otwiera się z `completeAfter: true`. Po „Zapisz w historii” zadanie ma status `TODO`, a termin jest zapisany. Tak samo jest po „Pomiń powód”.
   - **Co działa:** tylko ścieżka `changed === 0`.
   - **Poprawka:** zachowaj wartość `completeAfter` przed wywołaniem `closeDupochronModal()`. Dopisz test, który wykryje ten błąd.
2. **K8(h): kafelek 01 nadal ma poziomy nadmiar.**
   - **Przyczyna:** wiersze kroków (`-mx-2`) wystają o 4 px, gdy widoczny jest pionowy pasek przewijania. `overflow-x-hidden` ukrywa poziomy pasek, ale nie zmienia `scrollWidth`.
   - **Propozycja weryfikatora:** `pr-2` zamiast `pr-1` na tym kontenerze.

## Uwagi poza kryteriami

- Przycisk ma tekst `&#10003; Ukończ zadanie` zamiast „✓”, żeby nie złamać testu kolejności w `tests/fokus-lista-kafelek.test.mjs`. Na ekranie wygląda tak samo.
- Własna estymacja działa. Wartości powyżej 240 są przycinane do 240; specyfikacja tego nie opisuje.
- PiP sprawdzony tylko w kodzie.
- „Bez terminu” sprawdzone tylko w kodzie.
