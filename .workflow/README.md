# .workflow – praca z agentami Claude Code

Ten katalog to kontrakt między rolami systemu agentów. Role nie rozmawiają ze sobą,
tylko przekazują sobie pliki: specyfikację, raport wykonawcy i werdykt weryfikatora.

Pełna dokumentacja systemu: dokument „System agentów Claude Code – charakterystyka i plan wdrożenia”.
Szablony pochodzą z repozytorium `claude-agenci` (skill `przygotuj-projekt`); zmieniaj je tam, nie tutaj.

## Struktura

```
.workflow/
├── README.md                 ten plik
├── templates/                szablony (w gicie)
│   ├── spec.md
│   ├── raport-wykonanie.md
│   └── werdykt.md
├── specs/                    specyfikacje zwykłych zadań (w gicie)
├── reports/                  raporty i werdykty zwykłych zadań (w gicie)
└── private/                  POZA GITEM (.gitignore) – wszystko wrażliwe
    ├── audits/               raporty rady
    ├── specs/                specyfikacje zadań bezpieczeństwa
    └── reports/              raporty i werdykty zadań bezpieczeństwa
```

## Publiczne czy prywatne

Repozytorium jest publiczne. Zadanie jest **wrażliwe**, jeśli dotyczy choćby jednego z punktów:

- podatności lub błędu, który da się wykorzystać (autoryzacja, walidacja danych, wstrzykiwanie, uprawnienia),
- sekretów, kluczy, tokenów, haseł,
- konfiguracji bezpieczeństwa (CORS, nagłówki, reguły dostępu, infrastruktura).

Zadanie wrażliwe: specyfikacja, raport i werdykt trafiają do `.workflow/private/`.
Raporty rady (`audits/`) są **zawsze** prywatne. **W razie wątpliwości wybieraj wersję prywatną.**

Przy zadaniach wrażliwych:

- commity i nazwa gałęzi są neutralne, np. `fix: walidacja danych w module X`, bez opisu podatności,
- plik raz wypchnięty do publicznego repozytorium uznaj za ujawniony; późniejsze usunięcie z historii tego nie cofa.

## Nazewnictwo

| Element | Wzór | Przykład |
| --- | --- | --- |
| Identyfikator zadania | `RRRR-MM-DD-temat` | `2026-12-02-eksport-csv` |
| Specyfikacja | `specs/<id>.md` | `specs/2026-12-02-eksport-csv.md` |
| Raport wykonawcy | `reports/<id>-wykonanie.md` | `reports/2026-12-02-eksport-csv-wykonanie.md` |
| Werdykt | `reports/<id>-werdykt.md` | `reports/2026-12-02-eksport-csv-werdykt.md` |
| Audyt rady | `private/audits/<id>.md` | `private/audits/2026-12-02-ux-onboarding.md` |
| Gałąź | `zadanie/<id>` | `zadanie/2026-12-02-eksport-csv` |

`temat` to 2–4 słowa małymi literami, bez polskich znaków, połączone myślnikami.

## Kto co pisze

| Plik | Autor | Czytelnik |
| --- | --- | --- |
| specyfikacja | `/spec` (w sesji konsultanta) | implementer, verifier |
| raport wykonawcy | implementer | verifier, Ty |
| werdykt | verifier | orkiestrator `/wykonaj`, Ty |
| audyt | `/rada` | `/spec`, Ty |

Specyfikacja jest jedynym źródłem prawdy dla wykonawcy. Wykonawca jej nie zmienia;
gdy coś nie pasuje, zgłasza blokadę w raporcie.

## Statusy specyfikacji

`szkic` → `zatwierdzona` (tylko Ty) → `w realizacji` → `zaliczona` / `do poprawy` / `zablokowana`

Wykonanie startuje wyłącznie od statusu `zatwierdzona`.

## Zasady stałe

1. Każde zadanie ma osobną gałąź `zadanie/<id>`. Implementer robi małe lokalne commity.
2. Push robi orkiestrator `/wykonaj` tylko po Twojej zgodzie; Claude Code dodatkowo pyta o każdy `git push`
   (reguła `ask` w `~/.claude/settings.json`). Merge robisz Ty.
3. Weryfikator sam uruchamia komendy z kryteriów; nie opiera się na wynikach z raportu wykonawcy.
4. Po niezaliczonej weryfikacji są maksymalnie 2 poprawki, potem decyzja wraca do Ciebie.
5. Każda specyfikacja ma kryterium „brak sekretów w diffie” i kryterium zakresu plików.

## Test na sucho (bramka fazy 1)

Przejdź raz cały obieg ręcznie, bez agentów, na drobnym zadaniu (np. poprawka literówki w README):

- [ ] Skopiuj `templates/spec.md` do `specs/<id>.md`, wypełnij, ustaw status `zatwierdzona`.
- [ ] Utwórz gałąź `zadanie/<id>`, wprowadź zmianę, zrób commit.
- [ ] Wypełnij `reports/<id>-wykonanie.md` z szablonu.
- [ ] Uruchom każdą komendę z kryteriów i wypełnij `reports/<id>-werdykt.md`.
- [ ] Sprawdź, czy `git push` wymaga zgody: poproś Claude Code o push i potwierdź, że pojawia się pytanie.
- [ ] W Claude Code wpisz `/agents` i sprawdź, czy widać konsultanta, council-advisor, implementera i verifier.
- [ ] Sprawdź, że `git status` nie pokazuje plików z `.workflow/private/`.

Bramka jest zaliczona, gdy każdy szablon dał się wypełnić bez zgadywania. Jeśli czegoś
brakowało, popraw szablon, zanim przejdziesz do fazy 2.
