---
spec: .workflow/specs/2026-12-03-testy-prawdziwy-kod.md
galaz: zadanie/2026-12-03-testy-prawdziwy-kod
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Testy strażników na prawdziwym kodzie (limit 6, ALPEN, Overtime, aliasy)

## Werdykt

Zaliczone. Wszystkie kryteria automatyczne (K1–K10) przechodzą, zakres plików się zgadza, w zmianach nie ma sekretów, a przepisane testy sprawdzają prawdziwy kod z `release/Fokus.html` — potwierdzone testem mutacyjnym.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod 0; tests 126, pass 126, fail 0, skipped 0 |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `tests/fokus-engine.test.mjs`, `tests/load-fokus.mjs` |
| K3 | zaliczone | przegląd diffu i grep (`https?://`, key, password, hasło, token, secret, e-mail) — jedyne trafienie to opis K3 w specyfikacji; w kodzie i testach tylko dane fikcyjne |
| K4 | zaliczone | `0` |
| K5 | zaliczone | `25` (≥ 5) |
| K6 | zaliczone | brak wyników, kod 1 |
| K7 | zaliczone | `0` |
| K8 | zaliczone | `8` (definicja + 7 wywołań: 3 okno główne, 3 bloki PiP, `fallbackMinutes` w `ADJUST`) |
| K8b | zaliczone | `1` |
| K9 | zaliczone | `0` |
| K10 | zaliczone | `0` |
| K11 | ręczne | Mój Dzień (jasny i ciemny): suma ≤ 240 / 241–300 / > 300 min → pasek neutralny / bursztynowy / czerwony; liczba bez koloru / `amber-500` / `rose-500` |
| K12 | ręczne | 7. zadanie przez gwiazdkę, nowe zadanie z „Dodaj do Mój Dzień” i Plan dnia (licznik `7/6` czerwony, przycisk nieaktywny) — ten sam toast i blokada; sesja z Overtime w oknie głównym i w PiP (plakietka stanu, ekran `ADJUST`) zapisuje plan + Overtime |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 07dc2678e83bfdc6fb7ec39b8c4a3fc9679e6278 / 07dc2678e83bfdc6fb7ec39b8c4a3fc9679e6278
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- Test mutacyjny (na kopii poza repozytorium): `currentCount <= MY_DAY_LIMIT` → 1 test pada; `MY_DAY_LIMIT = 7` → 2; próg ALARM 310 → 1; pominięcie Overtime w `totalMin` → 1.
- `MY_DAY_LIMIT` stoi ok. linii 8542; używają jej też funkcje zdefiniowane dalej — brak ryzyka TDZ, bo inicjalizacja aplikacji jest na końcu skryptu.
- Wzór czasu sesji przeniesiony 1:1 (w PiP zostało zbędne sprawdzenie `timer.isOvertime` wewnątrz `if (timer.isOvertime)`, jak przed zmianą). Komunikaty, etykieta `N/6` i klasy CSS bez zmian.
- Testy: 123 → 126 (doszły: stała `MY_DAY_LIMIT`, pomijanie `DONE`/`WAITING_FOR` w `getMyDayTasks`, granice 240/241/300/301).
- Drobiazg: nad `const MY_DAY_LIMIT = 6;` dwa niemal jednakowe komentarze.
- Do decyzji Maćka: CLAUDE.md §5 mówi o „123 testach”, teraz jest 126.
