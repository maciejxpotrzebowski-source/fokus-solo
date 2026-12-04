# Uwagi orkiestratora po próbie 1 (pakiet 2)

Werdykt weryfikatora: zaliczone (K1–K7). Przy przygotowaniu K9 (zrzuty) orkiestrator znalazł błąd wyglądu, który łamie krok 8 specyfikacji:

1. **Nakładanie w wierszu kolejki Mój Dzień.** Druga linia wiersza (np. „11 lis · po terminie 16 dni rob. · 45m”) nie jest skracana i wchodzi pod przyciski ↑ ↓ „#1” i gwiazdkę po prawej; tekst odliczania i estymacja nakładają się na przyciski. Widać to w trybie ciemnym przy szerokości okna ok. 800 px dla zadań po terminie (długi tekst „po terminie N dni rob.”). Zrzut: `p2-nakladanie.jpg` (scratchpad orkiestratora).
   Oczekiwane: tekst wiersza (tytuł i linia z osobą/terminem/estymacją) nigdy nie wchodzi pod przyciski — kolumna tekstu ma `min-w-0` i skraca się (`truncate`), przyciski mają stałą szerokość (`shrink-0`) i własne miejsce. Termin z odliczaniem ma pierwszeństwo przed estymacją przy skracaniu.

Do poprawy w próbie 2. Pozostałe kryteria i kroki bez zmian.
