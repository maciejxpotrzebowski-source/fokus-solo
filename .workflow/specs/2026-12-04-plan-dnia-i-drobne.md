---
id: 2026-12-04-plan-dnia-i-drobne
status: w realizacji
wrazliwa: nie
typ-testu: trwaly
galaz: zadanie/2026-12-04-plan-dnia-i-drobne
galaz-bazowa: main
poprawki: 0
---

# Pakiet 3/7: Plan dnia z minutami i przypomnieniami, mniej okien Dupochronu, czyste zakładki, okno Overtime

## Cel

Rano w Planie dnia widać budżet minut i przypomnienia „Czekam na” na samej górze, z możliwością dodania ich na dziś.
Zmiana pilności i ważności nie otwiera okna Dupochronu. Zakładki nie mają liczników. Okno korekty po Overtime
nie odrzuca Overtime jednym kliknięciem i nie ma bursztynowego baneru.

## Kontekst

Decyzje Maćka z 2026-12-04 (C7, D11, E12, „moje 1”, „moje 2”, limit w Planie dnia). Startuje z `main` po scaleniu pakietu 2
(zadania „Czekam na” są już w kolejce Mój Dzień i w limicie). Stan w `release/Fokus.html` (linie przybliżone):
- Plan dnia: `openDayPlanModal` (~10530), sekcja przypomnień „Przypomnienia »Czekam na« na dziś” jest na dole i tylko do odczytu (~10589–10597);
  `updateDayPlanCounter` (~10610) liczy sztuki `N/6`; `applyDayPlan` blokuje > 6; „Pomiń” (`skipDayPlan`) zamyka bez zmian.
- Budżet dnia na kafelku 02 (~5140–5180): `totalCommitted = suma estymacji + dailyCap.meetingMinutes`, kolor `getAlpenLevel(totalCommitted)`.
  Plan dnia pokazuje osobno „Czas na skupienie dziś” (~10570) — dwie różne formuły.
- Dupochron: `toggleTaskAsap` (~9111) i zapis formularza (~9698–9711, ~9150) otwierają `openDupochronModal` przy każdej zmianie
  ASAP, pilności i ważności. `applyTaskPriorityChanges(t, changes, meta)` (~8955) zapisuje wpis; bez meta wpisuje „Zmiana bez podania powodu”.
- Zakładki: liczniki `navBadge-*` (~138–150), wypełniane ~5075–5092.
- Okno korekty sesji po Overtime (~2738–2776): bursztynowa ramka `bg-amber-500/10 border` (~2744) i szybki przycisk `Plan (Xm)` (~2772),
  który jednym kliknięciem zapisuje sam czas planowany.

## Zakres

### Pliki do zmiany

- `release/Fokus.html`
- `tests/load-fokus.mjs`
- `tests/*.test.mjs`
- `CLAUDE.md` (§1.3, §1.5, §6, §7)
- `release/INSTRUKCJA_WDROZENIA.md`

### Poza zakresem

- Usunięcie zakładki „Czekam na” (pakiet 4) — w tym pakiecie zakładka zostaje, traci tylko licznik.
- Podpowiadanie dat przypomnień (Maciek odrzucił).
- Automatyczne dodawanie czegokolwiek do Mój Dzień bez zaznaczenia przez użytkownika.

## Kroki

1. **Wspólna formuła budżetu.** Wydziel czystą funkcję `computeDayBudget(tasks, dailyCap)` → `{ taskMinutes, meetingMinutes, committed, level }`
   (`committed = suma estimatedMinutes + meetingMinutes`, `level = getAlpenLevel(committed)`). Użyj jej na kafelku 02 i w Planie dnia.
2. **Licznik Planu dnia.** `updateDayPlanCounter` pokazuje „Mój Dzień: N/6 · Zadania X h Y min + spotkania Z = W / 5 h” (font-mono),
   kolor tekstu wg `level` (neutralny / `amber-500` / `rose-500`), liczony na żywo z zaznaczonych pozycji. Blokada > 6 zostaje;
   „Pomiń” dalej zamyka okno bez zmian.
3. **Przypomnienia na górze.** Sekcję przypomnień „Czekam na” (dziś i zaległe, `getDueFollowUps`) przenieś na początek Planu dnia.
   Każdy wiersz ma checkbox „na dziś” (domyślnie odznaczony, klasa `dp-plan-check`, wliczany do licznika i limitu), osobę, tytuł i datę
   (czerwona, gdy zaległa). Zaznaczone trafiają do Mój Dzień w `applyDayPlan`. Zadanie „Czekam na” może być wybrane jako żaba.
4. **Dupochron tylko dla terminu i włączenia ASAP.** Zmiana pilności, ważności oraz wyłączenie ASAP (przełącznik i formularz, okno główne i PiP)
   idą bezpośrednio przez `applyTaskPriorityChanges(t, changes, {})` bez okna. Okno zostaje dla zmiany `dueDate` i dla włączenia ASAP.
   Gdy w formularzu zmienia się jednocześnie termin i pilność, okno pojawia się raz (dla terminu) i obejmuje wszystkie zmiany.
5. **Zakładki bez liczników.** Usuń `navBadge-*` z HTML i kod, który je wypełnia. Bez kropek w zamian.
6. **Okno korekty Overtime.** Usuń szybki przycisk `Plan (Xm)`; zostają: zapis łącznego czasu (domyślny) i ręczna korekta liczbą.
   Ramkę z `amber` zastąp neutralnym tekstem (`text-zinc-500`, bez tła i ramki).
7. **CLAUDE.md:** §1.3 i §6 — okno Dupochronu tylko przy terminie i włączeniu ASAP, pozostałe zmiany atrybutów bez okna (wpis w `auditLog` zostaje);
   §1.5 — Plan dnia: przypomnienia na górze z „na dziś”, budżet minut na żywo; §7 — zaktualizuj odpowiednie punkty.
8. Testy, wpis w changelogu.

## Kryteria akceptacji

W tabeli `\|` to ucieczka Markdown: w komendzie wpisz zwykły znak `|` (alternatywa w wyrażeniu regularnym albo potok).
Typ „kroki” = orkiestrator przechodzi je sam w podglądzie przeglądarki; „ręczne” = orkiestrator przygotowuje zrzuty, Maciek tylko ocenia.

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, `fail 0` | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | tylko pliki z sekcji „Pliki do zmiany” | automat |
| K3 | przegląd diffu + `git diff main...HEAD \| grep -nE "https?://"` | brak sekretów i nowych adresów | automat |
| K4 | `grep -c "navBadge" release/Fokus.html` | `0` | automat |
| K5 | `grep -c "label: \`Plan (" release/Fokus.html` | `0` | automat |
| K6 | `grep -nE "cpsOvertimeNotice\|noticeEl.className" release/Fokus.html \| grep -c amber` | `0` (okno korekty Overtime bez bursztynowej ramki; poprawione 2026-12-05 — pierwotne kryterium liczyło też 5 innych, istniejących wcześniej ramek spoza zakresu) | automat |
| K7 | `node --test --test-name-pattern="computeDayBudget" tests/*.test.mjs` | `pass` ≥ 3 (progi 240/241/300/301 z minutami spotkań), `fail 0` | automat |
| K8 | Orkiestrator w podglądzie (kopia bazy demo): zmiana ważności w formularzu i wyłączenie ASAP nie otwierają okna, a wpis jest w Historii; włączenie ASAP i zmiana terminu otwierają okno; w Planie dnia zaznaczanie zmienia minuty i kolor na żywo; przypomnienie zaznaczone „na dziś” trafia do Mój Dzień | wszystkie przejścia zgodne | kroki |
| K9 | Zrzuty: pasek zakładek bez liczników, Plan dnia z przypomnieniami na górze i licznikiem minut, okno korekty Overtime (jasny i ciemny) | Maciek ocenia wygląd | ręczne |

## Testy

- **Trwałe:** `computeDayBudget` (progi z uwzględnieniem spotkań); test, że `index.html` nie zawiera `navBadge`;
  jeśli logika „czy pokazać okno Dupochronu” zostanie wydzielona (zalecane: `needsDupochronPrompt(changes)`), test dla terminu,
  włączenia ASAP, wyłączenia ASAP, pilności i ważności.

## Ryzyka i pytania otwarte

- Raport „Kto zgłasza ASAP” liczy tylko włączenia ASAP — nie traci danych. Rejestr zmian będzie miał mniej powodów przy pilności/ważności (akceptowane).

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-04
