---
spec: .workflow/specs/2026-12-04-prawda-w-danych.md
galaz: zadanie/2026-12-04-prawda-w-danych
proba: 1
wynik: gotowe
---

# Raport wykonawcy: Pakiet 1/7 - prawda w danych

## Podsumowanie

Zrealizowano kroki 1-11: Wigilia jako dzień wolny, `getStatusLabel` w wpisach Dupochronu, przywrócenie ukończonego zadania, obsługa klona cyklicznego, pytanie o stoper przy ukończeniu, „Cofnij” (toast i PiP), `hasUnsavedChanges` z jednym ponowieniem zapisu, wskaźnik zapisu w notatkach, komentarz skrótów, testy i changelog.

## Commity

| Hash | Opis |
| --- | --- |
| `faadf94` | feat: prawda w danych - Wigilia, statusy w historii, cofniecie ukonczenia, odporny zapis |

(Jeden commit zamiast kilku: zmiany w `Fokus.html` przeplatają się w tych samych miejscach.)

## Zmienione pliki

- `release/Fokus.html` - wszystkie zmiany funkcjonalne; przebudowane style (`npm run build:css`, nowe klasy przycisku i toastu).
- `tests/load-fokus.mjs` - nowe funkcje w `FUNCTIONS` (`getStatusLabel`, `pushStatusAudit`, `releaseRecurrenceClone`, `completeTaskData`, `reopenDoneTaskData`, `undoCompleteTaskData`).
- `tests/fokus-prawda-w-danych.test.mjs` - nowy plik, 17 testów.
- `release/INSTRUKCJA_WDROZENIA.md` - wpis 0b.

## Realizacja kroków

| Krok | Status | Uwagi |
| --- | --- | --- |
| 1 | zrobione | `year >= 2025` |
| 2 | zrobione | `getStatusLabel`; trzy miejsca `oldValue` (complete, Dupochron „czekam na”, PiP), etykieta liczona przed zmianą statusu |
| 3 | zrobione | `reopenDoneTask` + `reopenDoneTaskData`; `REOPEN` rozróżnia DONE / WAITING_FOR |
| 4 | zrobione | `recurrenceNextTaskId`, `releaseRecurrenceClone` (REMOVED / KEPT) |
| 5 | zrobione | `completeTask` jest teraz `async`; okno trzyprzyciskowe przez `fokusChoice` (rozszerzone `fokusDialog` o `extraLabel`) |
| 6 | zrobione | `showToast(msg, opts)`; w PiP `showPiPNotice(text, action, durationMs)` z przyciskiem „Cofnij” |
| 7 | zrobione | czyste funkcje danych + dodane do `FUNCTIONS` |
| 8 | zrobione | `hasUnsavedChanges`, jedno ponowienie po 5 s przez `queueFlush` (flaga `saveRetryPending` blokuje pętlę ponowień) |
| 9 | zrobione | `setNotesIndicator` / `notifyNotesSaveState` (okno główne i PiP) |
| 10 | zrobione | |
| 11 | zrobione | |

## Komendy uruchomione przez wykonawcę

| Komenda | Wynik |
| --- | --- |
| `npm test` | 0, 143 pass, fail 0 |
| `node --test --test-name-pattern="Wigilia" tests/*.test.mjs` | pass 5, fail 0 |
| `node --test --test-name-pattern="przywróc\|Przywróc\|cofn\|Cofn" tests/*.test.mjs` | pass 11, fail 0 |
| `grep -c "oldValue: 'W toku'"` | 0 |
| `grep -c "12-24"` | 1 |
| `grep -c "action === 'REOPEN') unblockWaitingTask"` | 0 |
| `grep -c hasUnsavedChanges` | 5 |
| `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko 4 pliki z sekcji „Pliki do zmiany” |
| `git diff main...HEAD \| grep https?://` | brak |
| `npm run build:css` | OK |

`release/fokus-db-demo.json` nie zmienił się. K10 i K11 (podgląd w przeglądarce, zrzuty) nie były wykonywane - to zadanie orkiestratora.

## Odstępstwa od specyfikacji

Drobne uzupełnienia, nieprzewidziane w specyfikacji:
- `completeTaskData(db, taskId)` jako dodatkowa czysta funkcja (dla testowalności); nie ukończy zadania już ukończonego.
- Migawka cofnięcia zawiera `doneAt`: stare „Cofnij” nie działa, gdy zadanie zostało w międzyczasie ukończone ponownie.
- Cofnięcie szanuje limit 6 w Mój Dzień: gdy lista jest pełna, zadanie wraca z poprzednim statusem, ale do puli (komunikat o tym informuje).
- Okno „Ukończ” używa przycisku pośredniego dodanego do istniejącego `fokusConfirmModal` (ukryty domyślnie, nie zmienia innych okien).
- Poza trzema miejscami ze specyfikacji nie było kolejnych `oldValue: 'W toku'` (K4 = 0).

## Blokady

Brak.

## Rekomendacja rady

Brak. Dotknięta jest warstwa zapisu (obszar wrażliwy), ale zmiana jest ograniczona: flaga, jedno ponowienie przez istniejący `saveChain`, bez zmiany logiki zapisu pliku.
