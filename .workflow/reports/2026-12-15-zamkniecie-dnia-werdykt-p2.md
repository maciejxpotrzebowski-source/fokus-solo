---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-15-zamkniecie-dnia.md
galaz: zadanie/2026-12-15-zamkniecie-dnia
proba: 2
werdykt: do poprawy
---

# Werdykt weryfikatora: Zamknięcie dnia wieczorem i kompaktowy Plan dnia ze wszystkimi propozycjami

## Werdykt

Do poprawy. Kryteria automatyczne K1–K8 przechodzą, a problem z próby 1 jest usunięty: wiersze nie prześwitują już nad licznikiem ani pod stopką. Ta sama poprawka (pseudoelement `.dp-sticky-top::before`) psuje jednak nagłówek obu okien, gdy lista nie jest przewinięta: ucina dół tytułu, a w trybie „Rano i wieczorem” przecina napis z kroku 8 („Lista ułożona przy zamknięciu dnia … Potwierdź albo popraw.”), przez co nie da się go przeczytać.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod wyjścia 0, 244/244. Skrót `release/fokus-db-demo.json` przed i po ten sam (`63382f9…`). |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-zamkniecie-dnia.test.mjs`, `tests/load-fokus.mjs` — dokładnie lista z „Pliki do zmiany”. |
| K3 | zaliczone | Diff bez sekretów i danych osobowych; brak usuniętych asercji ani `skip`. |
| K4 | zaliczone | 1 na gałęzi i 1 na `main`. |
| K5 | zaliczone | 25/25, w tym „zadanie ASAP z terminem trafia do grupy ASAP”. |
| K6 | zaliczone | 0 trafień na gałęzi i na `main`. |
| K7 | zaliczone | kod wyjścia 0. |
| K8 | zaliczone (kroki działają, ale zob. problem 1) | (a) 10 = 10 i 32 = 32 wierszy `add`; nagłówki grup; wiersz 25,5 px; żaba tylko przy zaznaczonych; przewinięcie 25–100%: licznik i przycisk w prostokącie okna; przeciek wierszy 0 w obu oknach i motywach. (b) przycisk przy „Wieczorem” 07:00, brak przy „Rano”, walidacja 25:00. (c) Mój Dzień = dokładnie zaznaczone, żaba #1, `lastDayCloseDate` = 2026-12-16, przycisk znika. (d) 7 zaznaczonych → przycisk wyłączony, licznik czerwony. Esc zamyka. |
| K9 | ręczne | Zrzuty po poprawce problemu 1 (jasny i ciemny), w tym Plan dnia w trybie „Rano i wieczorem” po zamknięciu dnia. Robocze zrzuty: `/private/tmp/claude-501/s/502036020868/scratchpad/v2/shots/`. |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 061951fd70233e8b46a1a71b975a25e5c62d5268 / 061951fd70233e8b46a1a71b975a25e5c62d5268
- `git status --porcelain --untracked-files=no` przed / po: ` M .workflow/specs/2026-12-15-zamkniecie-dnia.md` (licznik poprawek, zmiana orkiestratora) / to samo
- Zgodne: tak

## Problemy do poprawy

1. **Pseudoelement przyklejonego licznika przykrywa dół nagłówka okna (regresja z 061951f, kroki 3 i 8, oba okna, oba motywy)**
   - Gdzie: `release/Fokus.html`, reguła `.dp-sticky-top::before, .dp-sticky-bottom::after { content:''; position:absolute; left:-28px; right:-28px; height:28px; background:inherit; } .dp-sticky-top::before { top:-28px; }`.
   - Przyczyna: pseudoelement istnieje zawsze; bez przewinięcia licznik stoi 20 px (`space-y-5`) pod nagłówkiem, więc pas 28 px wchodzi 8 px w nagłówek (z `z-10`).
   - Pomiar przy `scrollTop = 0`: tytuł „Środa, 16 gru” i „Plan na czwartek, 17 gru” ucięte o ok. 4 px; napis z kroku 8 w trybie `BOTH` przykryty w 7 z ok. 16 px. Zrzuty: `crop-title-dark.png`, `crop-close.png`, `crop-both.png`, `crop-light-both.png` w katalogu wyżej.
   - Kierunek: pas tła ma przykrywać margines tylko przy przyklejonym liczniku albo nie może nachodzić na nagłówek w naturalnym położeniu (np. przeniesienie górnego i dolnego paddingu z kontenera przewijania do wnętrza). Wygląd nieprzewiniętego okna jak w próbie 1.
   - Sprawdzenie: przy `scrollTop = 0` `elementFromPoint` na dolnych 3 px `h2` i napisu z kroku 8 trafia w nagłówek; test przecieku z próby 1 (≥ 30 propozycji, 25–100%) nadal 0 trafień.

## Uwagi poza kryteriami

- Komunikat „Plan na jutro: 4 zadań w Mój Dzień” ma złą odmianę (powinno być „4 zadania”); ta sama formuła jest w `applyDayPlan` na `main`, a specyfikacja każe ją powtórzyć — do zgłoszenia Maćkowi jako drobna poprawka (`pluralPl` istnieje).
- `#settingsDayCloseTime` nadal `type="text"` z powodu testu `tests/fokus-fixes.test.mjs` (zakaz `type="time"`); odstępstwo do decyzji Maćka.
- Weryfikator pracował na kopii w scratchpadzie i zatrzymał swoje procesy (port 8811, headless Chrome 9345).
