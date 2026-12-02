---
spec: .workflow/specs/2026-12-03-testy-prawdziwy-kod.md
galaz: zadanie/2026-12-03-testy-prawdziwy-kod
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Testy strażników na prawdziwym kodzie

## Podsumowanie

Wydzielono z `release/Fokus.html` czyste funkcje `canAddToMyDay` (+ `MY_DAY_LIMIT`), `getAlpenLevel` i `computeSessionMinutes`, podmieniono nimi wszystkie kopie logiki, a sekcje 2, 3, 4 i 6 testów przepisano tak, by sprawdzały prawdziwy kod. Poprawiono też zdanie w `CLAUDE.md` (Attention Residue).

## Commity

| Hash | Opis |
| --- | --- |
| `95ac297` | refactor: wydzielenie straznikow limitu 6, ALPEN i czasu sesji |
| `6fbfe04` | test: straznicy testowani na prawdziwym kodzie |
| `07dc267` | docs: korekta uzasadnienia zasady jednego skupienia |

## Zmienione pliki

- `release/Fokus.html` – nowe funkcje i stała, podmiana 5 porównań z limitem, 2 wyrażeń ALPEN i 7 kopii wzoru czasu sesji.
- `tests/load-fokus.mjs` – dopisane `MY_DAY_LIMIT` oraz cztery funkcje do loadera.
- `tests/fokus-engine.test.mjs` – sekcje 2, 3, 4, 6 oparte na prawdziwych funkcjach.
- `CLAUDE.md` – korekta zdania w §1.1.

## Realizacja kroków

| Krok ze specyfikacji | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | `MY_DAY_LIMIT` w jednej linii przed `toggleTaskMyDay` |
| 2 | zrobione | teksty komunikatów i `/6` bez zmian |
| 3 | zrobione | `getAlpenLevel` przed `getDailyCapacity`; te same klasy CSS przez mapę poziom → klasa |
| 4 | zrobione | `computeSessionMinutes` przed `getCurrentTimerMeasurement`; 7 wywołań; zmienne pomocnicze były nieużywane dalej |
| 5 | zrobione | |
| 6 | zrobione | zob. odstępstwa (drobne) |
| 7 | zrobione | |
| 8 | zrobione | 3 commity |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | kod 0; tests 126, pass 126, fail 0 (K1) |
| K4 grep lokalnych funkcji | 0 |
| K5 grep | 25 (≥5) |
| K6 grep | brak wyników, kod 1 |
| K7 grep | 0 |
| K8 grep | 8 |
| K8b grep | 1 |
| K9 | 0 |
| K10 | 0 |
| K2 `git diff --name-only main...HEAD -- . ':!.workflow'` | CLAUDE.md, release/Fokus.html, tests/fokus-engine.test.mjs, tests/load-fokus.mjs |
| K3 | brak `http(s)://` w dodanych liniach |
| `git status --porcelain` | tylko `?? .workflow/start-plan.md` |

K11 i K12 (ręczne) nie wykonywane przeze mnie.

## Odstępstwa od specyfikacji

- Wynik `computeSessionMinutes` pochodzi z innego kontekstu `vm`, więc `assert.deepEqual` z literałem obiektu zawodzi (różne prototypy). Wartości oczekiwane (7/32 i 0/15) są te same, ale sprawdzane polami: `overtimeMin`, `totalMin`.
- Przy `MY_DAY_LIMIT` jest dodatkowy komentarz nad stałą (obok wymaganego komentarza w linii). Bez wpływu na działanie.
- Test urlopu używa `calendarEvents` z `type: 'VACATION'`, `isAllDay: true`; spotkania z `type: 'MEETING'` i `durationMinutes`.

## Blokady

Brak.

## Rekomendacja rady

Brak. Refaktor dotyka zapisu sesji Pomodoro (okno główne i PiP), więc przed scaleniem warto wykonać ręcznie K12.
