---
spec: .workflow/specs/2026-12-02-status-metodyk.md
galaz: zadanie/2026-12-02-status-metodyk
proba: 1
werdykt: zaliczone
---

# Werdykt weryfikatora: Uczciwy status metodyk: heurystyki zamiast „potwierdzonych naukowo”

## Werdykt

Zaliczone. Wszystkie kryteria automatyczne (K1–K8b) przechodzą, zmienione są tylko trzy pliki ze specyfikacji, a nowe teksty są identyczne z brzmieniem z kroków 1–5.

## Kryteria

| # | Wynik | Dowód |
| --- | --- | --- |
| K1 | zaliczone | `npm test`: tests 123, pass 123, fail 0, skipped 0, kod wyjścia 0 |
| K2 | zaliczone | `CLAUDE.md`, `README.md`, `release/Fokus.html` (nic więcej) |
| K3 | zaliczone | przegląd diffu i grep dodanych linii (`https?://`, token, hasło, secret, api_key, e-maile, IP) — brak trafień; w diffie tylko teksty dokumentacji i UI |
| K4 | zaliczone | `grep -n -i "naukowo" …` — brak wyników, kod 1 |
| K5 | zaliczone | `6` |
| K6 | zaliczone | `README.md:0`, `release/Fokus.html:0` |
| K7 | zaliczone | `4` |
| K8 | zaliczone | `0` (sprawdzone z `\|` i ze zwykłym `|`) |
| K8b | zaliczone | `0` |
| K9 | ręczne | ⚙️ → Instrukcja w trybie jasnym i ciemnym: baner i kafelek „Reguła Ivy Lee (Max 6 Zadań)” wyglądają jak przedtem; sprawdzić zawijanie dłuższego zdania w banerze (`max-w-2xl`) |

## Kontrola nienaruszalności

- `HEAD` przed / po weryfikacji: 93ee0d02870065eafd96b8b4b1a99524e87683dc / 93ee0d02870065eafd96b8b4b1a99524e87683dc
- `git status --porcelain --untracked-files=no` przed / po: (pusty) / (pusty)
- Zgodne: tak

## Problemy do poprawy

Brak.

## Uwagi poza kryteriami

- Zgodność z krokami 1–6 sprawdzona tekst po tekście (linie `* **Status:**` porównane programowo ze specyfikacją).
- `CLAUDE.md` §1.1, punkt „Zasada Jednego Skupienia”, nadal mówi „aby nie wywoływać zjawiska *Attention Residue* (osadu uwagi)”. Specyfikacja kazała nie ruszać pozostałych punktów, więc to nie błąd, ale zostaje niespójność — ewentualnie osobne zadanie.
- Commit `c924daa` zmienia tylko `.workflow/` i nie wpływa na zakres.
