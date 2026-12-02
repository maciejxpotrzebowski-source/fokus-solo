---
id: 2026-12-02-status-metodyk
status: w realizacji         # szkic | zatwierdzona | w realizacji | zaliczona | do poprawy | zablokowana
wrazliwa: nie            # tak → plik w .workflow/private/specs/, neutralne commity
typ-testu: jednorazowy   # trwaly (nowy test w repozytorium) | jednorazowy (sprawdzenie bez testu)
galaz: zadanie/2026-12-02-status-metodyk
galaz-bazowa: main
poprawki: 0              # licznik poprawek po weryfikacji, maks. 2
---

# Uczciwy status metodyk: heurystyki zamiast „potwierdzonych naukowo”

## Cel

Konstytucja (CLAUDE.md), README i zakładka „Instrukcja” w aplikacji przestają twierdzić, że techniki FOKUS SOLO są „potwierdzone naukowo”. Przy każdej regule z §1 konstytucji widać, czy ma oparcie w badaniach, czy jest heurystyką, czy decyzją Maćka. Reguły, limity i kod działają jak dotąd.

## Kontekst

Rada (2026-12-02) oceniła techniki z §1:
- **Badania:** osad uwagi — dotyczy przełączania się między niedokończonymi zadaniami, nie długości listy; goal-gradient — przyspieszenie blisko nagrody, zastosowanie do checklisty to analogia; skłonność do wybierania pilnego zamiast ważnego — uzasadnia oś ważności, nie dowodzi skuteczności macierzy.
- **Heurystyki:** Ivy Lee (anegdota; oryginalnie lista pisana wieczorem na następny dzień), „Eat That Frog” (poradnik), ALPEN 60/40, Pomodoro / Overtime / przerwy proporcjonalne (dowody słabe).
- **Decyzja Maćka (2026-12-02):** w tekstach bez cytowań (autorów, lat, tytułów) — same etykiety statusu.
- **Decyzje Maćka:** liczba 6, budżet **300 min (zostaje — decyzja Maćka, nie zmieniamy na 288)**, 3–5 kroków, progi przerw, Dupochron.

Rada zaleciła zmianę tekstu, nie kodu. Limity 6 / 300 min i testy zostają bez zmian.

Miejsca z tym twierdzeniem (stan na `main`, commit f4da09f):
- `CLAUDE.md:72` — „potwierdzonych naukowo technik produktywności”,
- `README.md:51` — „Ograniczenie liczby zadań do 6 eliminuje zjawisko *Attention Residue*…”,
- `release/Fokus.html:7816` — baner Instrukcji: „łącząc 6 potwierdzonych naukowo technik zarządzania uwagą”,
- `release/Fokus.html:7828` — kafelek Ivy Lee: „Przeładowanie list to-do wywołuje zjawisko <em>Attention Residue</em> (osad uwagi).”

## Zakres

### Pliki do zmiany

- `CLAUDE.md`
- `README.md`
- `release/Fokus.html`

### Poza zakresem

- Kod, limity (6 zadań, 300 min, progi 240/300), stałe, klasy CSS, wygląd — bez zmian. Nie uruchamiać `npm run build:css`.
- Testy, w tym duplikaty logiki w `tests/fokus-engine.test.mjs` (osobne zadanie, jeśli Maciek zdecyduje).
- Ruch planu dnia z rana na wieczór, konfigurowalne limity, sekcja „Moje dowody” w Raportach — nie robimy.
- `release/INSTRUKCJA_WDROZENIA.md` (nie zawiera tych twierdzeń).

## Kroki

1. `CLAUDE.md:72` — zamień zdanie „Jego skuteczność wynika z rygorystycznego wdrożenia potwierdzonych naukowo technik produktywności.” na:
   „Opiera się na konsekwentnym stosowaniu sprawdzonych w praktyce heurystyk produktywności: część ma oparcie w badaniach, część to świadome decyzje Maćka (status przy każdej regule). Reguły obowiązują, bo tak zdecydował właściciel, a zmienia je tylko Maciek.”
   Reszta akapitu („Podczas dodawania nowych funkcji… bezwzględnie obowiązują…”) bez zmian.
2. W `CLAUDE.md` dodaj jako **pierwszy punkt** pod każdym z nagłówków 1.1–1.6 linię w formacie `* **Status:** …` z treścią:
   - 1.1: `* **Status:** limit 6 i plan dnia — heurystyka (Ivy Lee, anegdota historyczna; oryginalnie listę pisano wieczorem na następny dzień), liczba 6 to decyzja Maćka. „Eat That Frog” — heurystyka z literatury poradnikowej. Jedno skupienie — inspirowane badaniami nad osadem uwagi, które dotyczą przełączania się między niedokończonymi zadaniami; zwijanie wierszy to przeniesienie tej idei na interfejs.`
   - 1.2: `* **Status:** heurystyka. Budżet 300 min to decyzja Maćka (okrągły punkt odniesienia), a nie wynik badań ani dokładne wyliczenie 60% z 8 h.`
   - 1.3: `* **Status:** heurystyka decyzyjna. Badania pokazują, że ludzie przedkładają zadania pilne nad ważne — to uzasadnia osobną oś ważności, ale nie dowodzi skuteczności samej macierzy.`
   - 1.4: `* **Status:** efekt goal-gradient ma oparcie w badaniach (przyspieszenie w miarę zbliżania się do celu); zastosowanie do checklisty kroków to analogia, a liczba 3–5 kroków to konwencja.`
   - 1.5: `* **Status:** heurystyka; dowody na skuteczność Pomodoro i przerw proporcjonalnych są słabe i niejednoznaczne. Overtime i progi przerw to decyzje Maćka.`
   - 1.6: `* **Status:** decyzja Maćka (dowód organizacyjny), nie technika produktywności.`
   Nie zmieniaj pozostałych punktów w sekcjach 1.1–1.6.
3. `README.md:51` — zamień „Ograniczenie liczby zadań do 6 eliminuje zjawisko *Attention Residue* i zmusza do selekcji najważniejszych celów.” na „Ograniczenie liczby zadań do 6 zmusza do selekcji najważniejszych celów.”
4. `release/Fokus.html:7816` — w tej jednej linii zamień „łącząc 6 potwierdzonych naukowo technik zarządzania uwagą.” na „łącząc 6 sprawdzonych w praktyce technik zarządzania uwagą — część z nich ma oparcie w badaniach psychologicznych.”
5. `release/Fokus.html:7828` — w tej jednej linii zamień „Przeładowanie list to-do wywołuje zjawisko <em>Attention Residue</em> (osad uwagi).” na „Krótka lista wymusza wybór tego, co naprawdę ważne.” Pozostała treść linii bez zmian.
6. Commit: `docs: status metodyk zamiast potwierdzonych naukowo` (Conventional Commits, temat bez polskich znaków).

## Kryteria akceptacji

| # | Komenda | Oczekiwany wynik | Typ |
| --- | --- | --- | --- |
| K1 | `npm test` | kod wyjścia 0, brak niezaliczonych testów | automat |
| K2 | `git diff --name-only main...HEAD -- . ':!.workflow'` | dokładnie: `CLAUDE.md`, `README.md`, `release/Fokus.html` | automat |
| K3 | przegląd `git diff main...HEAD` | brak kluczy, haseł, tokenów, adresów `http(s)://` i danych osobowych | automat |
| K4 | `grep -n -i "naukowo" CLAUDE.md README.md release/Fokus.html` | brak wyników (kod wyjścia 1) | automat |
| K5 | `grep -c '^\* \*\*Status:\*\*' CLAUDE.md` | `6` | automat |
| K6 | `grep -c "Attention Residue" README.md release/Fokus.html` | `README.md:0` i `release/Fokus.html:0` | automat |
| K7 | `git diff -U0 main...HEAD -- release/Fokus.html \| grep -c '^[+-] '` | `4` (dwie linie usunięte, dwie dodane — tylko tekst) | automat |
| K8 | `git diff -U0 main...HEAD -- release/Fokus.html \| grep '^[+-] ' \| grep -c -E 'class=\|baseBudget\|300'` | `0` (zmienione linie to czysty tekst, bez klas i liczb) | automat |
| K8b | `grep '^\* \*\*Status:\*\*' CLAUDE.md \| grep -c -E '[0-9]{4}'` | `0` (żadnych lat ani cytowań w liniach statusu) | automat |
| K9 | Zakładka ⚙️ → Instrukcja w trybie jasnym i ciemnym | baner i kafelek Ivy Lee wyglądają jak przedtem, zmienił się tylko tekst | ręczne |

## Testy

- **Jednorazowe:** kryteria K4–K8 (grep na tekście i rozmiarze diffu) oraz K9 ręcznie. Nowych testów nie dodajemy — to zmiana treści.

## Ryzyka i pytania otwarte

- Nie dopisuj cytowań (autorów, lat, tytułów) — decyzja Maćka; rada podawała je z pamięci, bez sprawdzenia w źródłach.
- Osobna rozbieżność (poza zakresem): `tests/fokus-engine.test.mjs:105–120` i `:163–170` mają własne kopie `toggleTaskMyDay` i `calculateAlpenStatus`, więc limit 6 i progi ALPEN nie są testowane na prawdziwym kodzie (wbrew CLAUDE.md „nie kopiujemy logiki do testów”).

## Zatwierdzenie

- [x] Zatwierdzone przez Maćka: 2026-12-02 (wersja bez cytowań)
