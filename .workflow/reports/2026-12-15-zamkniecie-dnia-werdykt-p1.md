---
spec: /Users/maciek/Developer/Fokus/.workflow/specs/2026-12-15-zamkniecie-dnia.md
galaz: zadanie/2026-12-15-zamkniecie-dnia
proba: 1
werdykt: do poprawy
---

# Werdykt weryfikatora: Zamknięcie dnia wieczorem i kompaktowy Plan dnia ze wszystkimi propozycjami

## Werdykt

Do poprawy. Wszystkie kryteria automatyczne (K1–K8) przechodzą, ale przyklejony licznik i przyklejona stopka nie zasłaniają 28-pikselowego pasa wewnętrznego marginesu okna. Przy przewijaniu wiersze listy widać nad licznikiem i pod przyciskami, a krok 3 specyfikacji wprost tego zabrania.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: kod wyjścia 0, `tests 243`, `pass 243`, `fail 0`, `skipped 0`. Plik `release/fokus-db-demo.json` ma ten sam skrót przed testami i po nich (`63382f9…`). |
| K2 | zaliczone | `CLAUDE.md`, `release/Fokus.html`, `release/INSTRUKCJA_WDROZENIA.md`, `tests/fokus-zamkniecie-dnia.test.mjs`, `tests/load-fokus.mjs`. To dokładnie lista z sekcji „Pliki do zmiany”. |
| K3 | zaliczone | Przejrzany cały diff (bez wiersza ze skompilowanym CSS). Nie ma kluczy, haseł, tokenów, adresów wewnętrznych ani danych osobowych. Dane w testach są fikcyjne. Skanera sekretów w projekcie nie ma. |
| K4 | zaliczone | `grep -c "http://\|https://"` daje 1 na gałęzi i 1 na `main`. |
| K5 | zaliczone | `node --test tests/fokus-zamkniecie-dnia.test.mjs`: kod wyjścia 0, 24/24. |
| K6 | zaliczone | Komenda daje 0 trafień na gałęzi i 0 na `main`, więc nie ma nowych. |
| K7 | zaliczone | `git diff --quiet main...HEAD -- release/fokus-db-demo.json`: kod wyjścia 0. |
| K8 | zaliczone (z zastrzeżeniem, zob. problem 1) | Headless Chrome na kopii `release/` w scratchpadzie, baza demo plus dopisane w pamięci zadania testowe, `writeDbNow` podmienione, dziś 2026-12-16 07:16. (a) 13 wierszy `add` = `getDayPlanSuggestions(Infinity)` (przy 33 kandydatach 33/33); nagłówki „Do rozważenia (13)”, „ASAP · 2”, „Pilne i ważne · 2”, „Z terminem · 4”, „Pozostałe · 5”; najwyższy wiersz 25,5 px; brak „Pokaż wszystkie” i pola wyszukiwania; żaba tylko przy zaznaczonych; dymki „Dla: …”; po przewinięciu licznik i „Zaczynam dzień” w prostokącie `#dayPlanBody`. (b) „Wieczorem” + 07:00 → przycisk „Zamknij dzień i ustal priorytety na jutro”; „Rano” → brak przycisku, pole wyłączone; 25:00 → komunikat „Podaj godzinę w formacie GG:MM”, pole wraca. (c) Mój Dzień = dokładnie wybrane zadania, żaba `myDayOrder` 1 i wybrana, odznaczone zdjęte, `lastDayCloseDate` = 2026-12-16, przycisk znika. (d) 7 zaznaczonych → `#dayCloseApplyBtn.disabled === true`, licznik czerwony „Mój Dzień: 7/6”. Esc zamyka okno. |
| K9 | ręczne | Orkiestrator przygotowuje zrzuty (jasny i ciemny): kafelek 02 z przyciskiem, Plan dnia z ≥ 15 propozycjami i jednym zaznaczonym, Zamknięcie dnia góra i dół listy, Ustawienia „Planowanie dnia”. Robocze zrzuty weryfikatora (ciemny): `/private/tmp/claude-501/s/502036020868/scratchpad/k8/`. |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: d68a85a7719bdc34c4a1b89d01dd49d29ee6923c / d68a85a7719bdc34c4a1b89d01dd49d29ee6923c
- `git status --porcelain --untracked-files=no` przed / po: (puste) / (puste)
- Zgodne: tak

## Problemy do poprawy

1. **Wiersze widać nad przyklejonym licznikiem i pod przyklejoną stopką (krok 3, oba okna)**
   - Gdzie: `release/Fokus.html`, `openDayPlanModal` i `openDayCloseModal`; otoczka licznika `sticky top-0 z-10 bg-white dark:bg-[#1C1C1E] pb-1`, stopka `sticky bottom-0 z-10 …`.
   - Przyczyna: kontenerem przewijania jest `.bento-card` z `padding: 28px`; element `sticky` przykleja się 28 px od krawędzi, a w tym pasie przewijana treść zostaje widoczna.
   - Pomiar (`document.elementFromPoint`): przy długiej liście i przewinięciu do połowy pas 0–28 px nad licznikiem i pod stopką zajmują wiersze.
   - Kierunek poprawki: tło przyklejonych elementów ma przykrywać pas marginesu do samej krawędzi karty (np. `top`/`bottom` -28 px z `pt-7`/`pb-7` i ujemne marginesy poziome) albo przeniesienie paddingu z kontenera przewijania do wnętrza. Wygląd okna poza tym bez zmian.
   - Sprawdzenie: w obu oknach przy ≥ 30 propozycjach `elementFromPoint` w pasie nad licznikiem i pod stopką nie trafia w `.dp-plan-row` ani w nagłówek.

## Uwagi poza kryteriami

- Odstępstwo od kroku 5 do decyzji Maćka: `#settingsDayCloseTime` to `type="text"` (`inputmode="numeric"`, `placeholder="GG:MM"`), bo test `tests/fokus-fixes.test.mjs:320` zabrania `type="time"` w całym pliku. Walidacja i komunikat działają.
- Wyłączony przycisk wygląda jak aktywny (`theme-accent-btn` bez stylu `disabled`) — tak samo było w Planie dnia, nie regresja.
- Wiersz „Czekam na” stracił dymek „Na dziś” na checkboxie; osobę pokazuje dymek wiersza zgodnie ze specyfikacją.
- Test `groupDayPlanSuggestions` nie sprawdza zadania ASAP z terminem (powinno trafić do grupy ASAP); kod działa poprawnie, można dopisać przypadek.
- Weryfikator zatrzymał uruchomione przez siebie procesy (serwer na 8799, headless Chrome); śledzone pliki bez zmian.
