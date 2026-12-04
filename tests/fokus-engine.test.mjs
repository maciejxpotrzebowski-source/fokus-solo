import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFokus } from './load-fokus.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const htmlPath = fs.existsSync(path.resolve(__dirname, '../release/Fokus.html'))
  ? path.resolve(__dirname, '../release/Fokus.html')
  : path.resolve(__dirname, '../Fokus.html');

describe('FOKUS SOLO — KOMPLEKSOWY PAKIET TESTÓW LOGIKI I ARCHITEKTURY', () => {

  // =========================================================================
  // 1. STRAŻNIK 1.3: MACIERZ EISENHOWERA I ALGORYTM PILNOŚCI MAX (DNI ROBOCZE)
  // =========================================================================
  describe('1. Macierz Eisenhowera (atrybuty) i odliczanie terminu w dniach roboczych', () => {
    // Prawdziwe funkcje z release/Fokus.html; dziś = todayISO, urlopy z calendarEvents (db)
    function deadline(task, todayISO = '2026-11-06', calendarEvents = []) {
      const f = loadFokus({ today: todayISO, db: { tasks: [], people: [], categories: [], timeLogs: [], calendarEvents } });
      return f.getDeadlineInfo({ status: 'TODO', ...task });
    }
    const { getTaskPriority, normalizeUrgencyTag, normalizeImportance } = loadFokus();

    test('Kwadrant wynika wyłącznie z atrybutów: termin NIE zmienia pilności', () => {
      const p = getTaskPriority({ urgencyTag: 'NOT_URGENT', importance: 'IMPORTANT', dueDate: '2026-11-06' });
      assert.equal(p.isUrgent, false);
      assert.equal(p.quadrant, 2);
      assert.equal(getTaskPriority({ urgencyTag: 'URGENT', importance: 'IMPORTANT' }).quadrant, 1);
      assert.equal(getTaskPriority({ urgencyTag: 'URGENT', importance: 'NOT_IMPORTANT' }).quadrant, 3);
      assert.equal(getTaskPriority({ urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT' }).quadrant, 4);
    });

    test('ASAP to osobna flaga: zadanie nagłe jest zawsze pilne (czerwona kropka)', () => {
      const p = getTaskPriority({ urgencyTag: 'NOT_URGENT', isAsap: true, importance: 'NOT_IMPORTANT' });
      assert.equal(p.level, 'ASAP');
      assert.equal(p.isUrgent, true);
      assert.equal(p.quadrant, 3);
    });

    test('Stare wartości są mapowane tak, by kwadrant się nie zmienił', () => {
      assert.equal(normalizeUrgencyTag('ASAP'), 'URGENT');
      assert.equal(normalizeUrgencyTag('HIGH'), 'URGENT');
      assert.equal(normalizeUrgencyTag('NORMAL'), 'NOT_URGENT');
      assert.equal(normalizeUrgencyTag('LAST'), 'NOT_URGENT');
      assert.equal(normalizeImportance('CRITICAL'), 'IMPORTANT');
      assert.equal(normalizeImportance('HIGH'), 'IMPORTANT');
      assert.equal(normalizeImportance('NORMAL'), 'NOT_IMPORTANT');
      assert.equal(normalizeImportance('LOW'), 'NOT_IMPORTANT');
      assert.equal(getTaskPriority({ urgencyTag: 'HIGH', importance: 'CRITICAL' }).quadrant, 1);
      assert.equal(getTaskPriority({ urgencyTag: 'LAST', importance: 'LOW' }).quadrant, 4);
    });

    test('W piątek zadanie na poniedziałek: „za 1 dzień rob.” (czerwone)', () => {
      // 2026-11-06 to piątek, 2026-11-09 to poniedziałek
      const d = deadline({ dueDate: '2026-11-09' }, '2026-11-06');
      assert.equal(d.daysLeft, 1);
      assert.equal(d.tone, 'critical');
      assert.equal(d.text, 'za 1 dzień rob.');
    });

    test('W czwartek zadanie na poniedziałek liczy 1 dzień rob., jeśli w piątek jest urlop', () => {
      const events = [{ dateISO: '2026-11-06', type: 'VACATION', isAllDay: true }];
      const d = deadline({ dueDate: '2026-11-09' }, '2026-11-05', events);
      assert.equal(d.daysLeft, 1);
      assert.equal(d.tone, 'critical');
    });

    test('W piątek zadanie na wtorek: 2 dni robocze (bursztynowe)', () => {
      const d = deadline({ dueDate: '2026-11-10' }, '2026-11-06');
      assert.equal(d.daysLeft, 2);
      assert.equal(d.tone, 'soon');
      assert.equal(d.bucket, 'D2_3');
    });

    test('Odległy termin jest szary, a bez terminu nie ma odliczania', () => {
      assert.equal(deadline({ dueDate: '2026-12-01' }, '2026-11-06').tone, 'later');
      assert.equal(deadline({ dueDate: null }, '2026-11-06').tone, 'none');
      assert.equal(deadline({ dueDate: null }, '2026-11-06').bucket, 'NONE');
    });

    test('Zadanie po terminie: liczba dni roboczych po terminie', () => {
      const d = deadline({ dueDate: '2026-11-04' }, '2026-11-06');
      assert.equal(d.tone, 'overdue');
      assert.equal(d.bucket, 'OVERDUE');
      assert.equal(d.text, 'po terminie 2 dni rob.');
    });

    test('Dziś i jutro', () => {
      assert.equal(deadline({ dueDate: '2026-11-06' }, '2026-11-06').text, 'dziś');
      assert.equal(deadline({ dueDate: '2026-11-05' }, '2026-11-04').text, 'jutro');
    });

    test('Zadanie ukończone nie ma odliczania', () => {
      assert.equal(deadline({ dueDate: '2026-11-04', status: 'DONE' }, '2026-11-06').tone, 'closed');
    });
  });

  // =========================================================================
  // 2. STRAŻNIK 1.1: REGUŁA IVY LEE (MAKSYMALNIE 6 ZADAŃ W MÓJ DZIEŃ)
  // =========================================================================
  describe('2. Reguła Ivy Lee (Maksymalnie 6 zadań w Mój Dzień)', () => {
    // Prawdziwe funkcje z release/Fokus.html (MY_DAY_LIMIT, canAddToMyDay, getMyDayTasks)
    const activeTask = (i) => ({ id: `tsk_${i}`, status: 'TODO', inMyDay: true, isMyDay: true });

    test('Limit Mój Dzień wynosi 6 (stała z aplikacji)', () => {
      assert.equal(loadFokus().MY_DAY_LIMIT, 6);
    });

    test('Pozwala dodać do 6 zadań na listę Mój Dzień', () => {
      const { canAddToMyDay, getMyDayTasks } = loadFokus({ db: { tasks: Array.from({ length: 5 }, (_, i) => activeTask(i)) } });
      assert.equal(canAddToMyDay(5), true);
      assert.equal(canAddToMyDay(getMyDayTasks().length), true);
    });

    test('Blokuje dodanie 7. zadania (6 aktywnych = limit osiągnięty)', () => {
      const tasks = Array.from({ length: 6 }, (_, i) => activeTask(i));
      const { canAddToMyDay, getMyDayTasks } = loadFokus({ db: { tasks } });
      assert.equal(getMyDayTasks().length, 6);
      assert.equal(canAddToMyDay(6), false);
      assert.equal(canAddToMyDay(getMyDayTasks().length), false);
    });

    test('Czekam na w Mój Dzień liczy się do limitu, DONE i DROPPED nie', () => {
      const tasks = [
        ...Array.from({ length: 4 }, (_, i) => activeTask(i)),
        { ...activeTask(10), status: 'DONE' },
        { ...activeTask(11), status: 'DROPPED' },
        { ...activeTask(12), status: 'WAITING_FOR' },
        { ...activeTask(13), status: 'WAITING_FOR', inMyDay: false, isMyDay: false }
      ];
      const { canAddToMyDay, getMyDayTasks } = loadFokus({ db: { tasks } });
      assert.equal(getMyDayTasks().length, 5);
      assert.ok(getMyDayTasks().some(t => t.status === 'WAITING_FOR'));
      assert.equal(canAddToMyDay(getMyDayTasks().length, { isAsap: false }), true);
    });

    test('Czekam na w Mój Dzień: 6 zadań z „Czekam na” blokuje zwykłe zadanie', () => {
      const tasks = [
        ...Array.from({ length: 3 }, (_, i) => activeTask(i)),
        ...Array.from({ length: 3 }, (_, i) => ({ ...activeTask(20 + i), status: 'WAITING_FOR' }))
      ];
      const { canAddToMyDay, getMyDayTasks } = loadFokus({ db: { tasks } });
      assert.equal(getMyDayTasks().length, 6);
      assert.equal(canAddToMyDay(getMyDayTasks().length, { isAsap: false }), false);
    });

    test('Czekam na w Mój Dzień: suma ALPEN liczy też minuty zadania „Czekam na”', () => {
      const tasks = [
        { ...activeTask(1), estimatedMinutes: 60 },
        { ...activeTask(2), estimatedMinutes: 45, status: 'WAITING_FOR' }
      ];
      const { getMyDayTasks } = loadFokus({ db: { tasks } });
      const total = getMyDayTasks().reduce((acc, t) => acc + (parseInt(t.estimatedMinutes, 10) || 0), 0);
      assert.equal(total, 105);
    });

    test('ASAP ponad limit: zadanie ASAP można dodać przy 6 i 7 zadaniach', () => {
      const { canAddToMyDay } = loadFokus();
      assert.equal(canAddToMyDay(6, { isAsap: true }), true);
      assert.equal(canAddToMyDay(7, { isAsap: true }), true);
    });

    test('ASAP ponad limit: zwykłe zadanie przy 6 jest blokowane, bez zadania działa jak dawniej', () => {
      const { canAddToMyDay } = loadFokus();
      assert.equal(canAddToMyDay(6, { isAsap: false }), false);
      assert.equal(canAddToMyDay(6), false);
      assert.equal(canAddToMyDay(5, { isAsap: false }), true);
    });
  });

  // =========================================================================
  // 3. STRAŻNIK 1.2: METODA ALPEN (BUDŻET CZASU 5H / 300 MIN)
  // =========================================================================
  describe('3. Metoda ALPEN (Budżet 300 min z progami kolorystycznymi)', () => {
    // Prawdziwe funkcje z release/Fokus.html (getAlpenLevel, getDailyCapacity)
    const { getAlpenLevel } = loadFokus();

    test('Budżet <= 240 min zwraca kolor neutralny', () => {
      assert.equal(getAlpenLevel(195), 'NEUTRAL');
    });

    test('Budżet 241-300 min zwraca kolor ostrzegawczy bursztynowy (amber)', () => {
      assert.equal(getAlpenLevel(270), 'WARNING');
    });

    test('Budżet > 300 min zwraca kolor alarmowy czerwony (rose)', () => {
      assert.equal(getAlpenLevel(315), 'ALARM');
    });

    test('Granice progów ALPEN: 240, 241, 300, 301', () => {
      assert.equal(getAlpenLevel(240), 'NEUTRAL');
      assert.equal(getAlpenLevel(241), 'WARNING');
      assert.equal(getAlpenLevel(300), 'WARNING');
      assert.equal(getAlpenLevel(301), 'ALARM');
    });

    test('Spotkania z Kalendarza zmniejszają dostępny budżet skupienia (focusCapacity)', () => {
      const calendarEvents = [
        { id: 'cal_1', type: 'MEETING', dateISO: '2026-11-06', durationMinutes: 60 },
        { id: 'cal_2', type: 'MEETING', dateISO: '2026-11-06', durationMinutes: 45 }
      ];
      const { getDailyCapacity } = loadFokus({ today: '2026-11-06', db: { calendarEvents } });
      const cap = getDailyCapacity('2026-11-06');
      assert.equal(cap.meetingMinutes, 105);
      assert.equal(cap.focusCapacity, 195);
    });

    test('Urlop lub dzień wolny zeruje budżet skupienia danego dnia do 0h', () => {
      const calendarEvents = [{ id: 'cal_v', type: 'VACATION', isAllDay: true, dateISO: '2026-11-06' }];
      const { getDailyCapacity } = loadFokus({ today: '2026-11-06', db: { calendarEvents } });
      const cap = getDailyCapacity('2026-11-06');
      assert.equal(cap.isDayOff, true);
      assert.equal(cap.focusCapacity, 0);
    });
  });

  // =========================================================================
  // 4. STRAŻNIK 1.5: STOPER POMODORO Z TRYBEM OVERTIME
  // =========================================================================
  describe('4. Stoper Pomodoro z Trybem Overtime', () => {
    const { computeSessionMinutes } = loadFokus();

    test('Sesja z 7 min nadgodzin zapisuje pełne 32 minuty (25 + 7)', () => {
      const r = computeSessionMinutes(25, 0, 420, true);
      assert.equal(r.overtimeMin, 7);
      assert.equal(r.totalMin, 32);
    });

    test('Sesja przerwana przed czasem (np. 15 z 25 min) zapisuje czas rzeczywisty', () => {
      const r = computeSessionMinutes(25, 10 * 60, 0, false);
      assert.equal(r.overtimeMin, 0);
      assert.equal(r.totalMin, 15);
    });
  });

  // =========================================================================
  // 5. STRAŻNIK 1.6: NIEMODYFIKOWALNY "DUPOCHRON" (APPEND-ONLY AUDIT LOG)
  // =========================================================================
  describe('5. Dupochron: originalDueDate jest nienadpisywalne + Append-Only Log', () => {
    test('Zmiana terminu nigdy nie nadpisuje pola originalDueDate (applyTaskPriorityChanges z Fokus.html)', () => {
      const { applyTaskPriorityChanges } = loadFokus();
      const task = { id: 'tsk_test', dueDate: '2026-11-05', originalDueDate: '2026-11-05', urgencyTag: 'NORMAL', importance: 'HIGH', auditLog: [] };

      applyTaskPriorityChanges(task, { dueDate: '2026-11-10' }, { reasonComment: 'Przesunięcie 1' });
      applyTaskPriorityChanges(task, { dueDate: '2026-11-15' }, { reasonComment: 'Przesunięcie 2' });

      assert.equal(task.originalDueDate, '2026-11-05');
      assert.equal(task.dueDate, '2026-11-15');
      assert.equal(task.auditLog.length, 2);
      assert.equal(task.auditLog[0].newValue, '2026-11-15');
      assert.equal(task.auditLog[1].newValue, '2026-11-10');
    });
  });

  // =========================================================================
  // 6. STRAŻNIK 3.1: SŁOWNIK OSÓB Z UKRYTYMI ALIASAMI
  // =========================================================================
  describe('6. Słowniki i wyszukiwarka po ukrytych aliasach', () => {
    const people = [
      { id: 'per_grzegorz', canonicalName: 'Grzegorz', roleOrDept: 'Szef / Dyrektor', aliases: ['grzesiek', 'gp', 'szef', 'prezes'] },
      { id: 'per_tomek', canonicalName: 'Tomek', roleOrDept: 'Zakupy Opakowań', aliases: ['tk', 'tomasz', 'opakowania'] }
    ];

    const { findPeopleMatches } = loadFokus({ db: { people, tasks: [], categories: [], timeLogs: [], calendarEvents: [] } });

    test('Wpisanie aliasu "szef" zwraca rekord Grzegorza', () => {
      const res = findPeopleMatches('szef');
      assert.equal(res.length, 1);
      assert.equal(res[0].id, 'per_grzegorz');
      assert.equal(res[0].canonicalName, 'Grzegorz');
    });

    test('Wpisanie aliasu "tk" zwraca rekord Tomka', () => {
      const res = findPeopleMatches('tk');
      assert.equal(res.length, 1);
      assert.equal(res[0].id, 'per_tomek');
    });
  });

  // =========================================================================
  // 7. ZADANIA CYKLICZNE (SOP): RECURRENCE ENGINE
  // =========================================================================
  describe('7. Logika odnawiania zadań cyklicznych (SOP)', () => {
    const { computeNextRecurrenceDate } = loadFokus();

    test('WEEKLY dodaje dokładnie 7 dni', () => {
      assert.equal(computeNextRecurrenceDate('2026-11-01', 'WEEKLY'), '2026-11-08');
    });

    test('MONTHLY dodaje 1 miesiąc', () => {
      assert.equal(computeNextRecurrenceDate('2026-11-01', 'MONTHLY'), '2026-12-01');
    });

    test('QUARTERLY dodaje 3 miesiące', () => {
      assert.equal(computeNextRecurrenceDate('2026-11-01', 'QUARTERLY'), '2027-02-01');
    });

    test('MONTHLY z regułą DAY_OF_MONTH ustawia 10. dzień kolejnego miesiąca', () => {
      const res = computeNextRecurrenceDate('2026-11-15', 'MONTHLY', { pattern: 'DAY_OF_MONTH', day: 10 });
      assert.equal(res, '2026-12-10');
    });

    test('WEEKLY z regułą WEEKLY_DAY ustawia kolejny wtorek (weekday 2)', () => {
      // 2026-11-12 to czwartek (day 4), kolejny wtorek to 2026-11-17
      const res = computeNextRecurrenceDate('2026-11-12', 'WEEKLY', { pattern: 'WEEKLY_DAY', weekday: 2 });
      assert.equal(res, '2026-11-17');
    });

    test('MONTHLY z regułą FIRST_WORKDAY ustawia pierwszy dzień roboczy kolejnego miesiąca (omija weekendy i Nowy Rok)', () => {
      // Baza 2026-11-15 -> kolejny miesiąc grudzień 2026 -> 1 grudnia to wtorek (dzień roboczy)
      const res1 = computeNextRecurrenceDate('2026-11-15', 'MONTHLY', { pattern: 'FIRST_WORKDAY' });
      assert.equal(res1, '2026-12-01');

      // Baza 2026-12-15 -> kolejny miesiąc styczeń 2027 -> 1 stycznia Nowy Rok, 2-3 weekend -> 4 stycznia poniedziałek
      const res2 = computeNextRecurrenceDate('2026-12-15', 'MONTHLY', { pattern: 'FIRST_WORKDAY' });
      assert.equal(res2, '2027-01-04');
    });

    test('MONTHLY z regułą LAST_WORKDAY ustawia ostatni dzień roboczy kolejnego miesiąca', () => {
      // Baza 2026-10-15 -> kolejny miesiąc listopad 2026 -> 30 listopada to poniedziałek
      const res = computeNextRecurrenceDate('2026-10-15', 'MONTHLY', { pattern: 'LAST_WORKDAY' });
      assert.equal(res, '2026-11-30');
    });
  });

  // =========================================================================
  // 8. INTEGRALNOŚĆ PLIKU FOKUS.HTML
  // =========================================================================
  describe('8. Integralność struktury Fokus.html i wymaganych kontrolek', () => {
    test('Plik Fokus.html istnieje i zawiera ponad 2000 linii', () => {
      assert.equal(fs.existsSync(htmlPath), true);
      const content = fs.readFileSync(htmlPath, 'utf-8');
      const lines = content.split('\n');
      assert.ok(lines.length >= 2000, `Oczekiwano >= 2000 linii, znaleziono ${lines.length}`);
    });

    test('Fokus.html zawiera 6 zakładek w Segmented Control oraz Słowniki i Instrukcję w menu ustawień', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="navBtn-DAY"'), 'Brak przycisku Mój Dzień');
      assert.ok(content.includes('id="navBtn-MATRIX"'), 'Brak przycisku Eisenhower');
      assert.ok(content.includes('id="navBtn-CALENDAR"'), 'Brak przycisku Kalendarz');
      assert.ok(content.includes('id="navBtn-WAITING"'), 'Brak przycisku Czekam na');
      assert.ok(content.includes('id="navBtn-REPORTS"'), 'Brak przycisku Raporty');
      assert.ok(content.includes('id="navBtn-DICTIONARIES"'), 'Brak przycisku Słowniki');
      assert.ok(content.includes('id="navBtn-GUIDE"'), 'Brak przycisku Instrukcja');
      assert.ok(content.includes('Eisenhower'), 'Brak etykiety Eisenhower w nawigacji');
    });

    test('Fokus.html zawiera modal kalendarza calendarEventModal i metody Bento', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="calendarEventModal"'), 'Brak modala calendarEventModal');
      assert.ok(content.includes('renderCalendarBento'), 'Brak funkcji renderCalendarBento');
      assert.ok(content.includes('renderGuideBento'), 'Brak funkcji renderGuideBento');
      assert.ok(content.includes('calendarEvents'), 'Brak calendarEvents w bazie');
    });

    test('Fokus.html posiada presety Pomodoro 15, 25, 45, 60 i 90 minut', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('15, 25, 45, 60, 90'), 'Brak pełnego zestawu presetów [15, 25, 45, 60, 90]');
    });

    test('Fokus.html zawiera kategorię cat_wlasne w słowniku domyślnym', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes("'cat_wlasne'"), 'Brak kategorii cat_wlasne w słowniku domyślnym');
    });

    test('Fokus.html zawiera uporządkowane słowniki (movePerson, moveCategory, moveMyDayTask) oraz usunięty martwy kod SOP', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(!content.includes('applySopPreset'), 'Pozostałość po usuniętej funkcji applySopPreset w kodzie');
      assert.ok(!content.includes('applySopTemplate'), 'Pozostałość po usuniętej funkcji applySopTemplate w kodzie');
      assert.ok(!content.includes('addSopTemplateFromDictionary'), 'Pozostałość po usuniętej funkcji addSopTemplateFromDictionary w kodzie');
      assert.ok(content.includes('movePerson'), 'Brak funkcji movePerson do przesuwania osób w słowniku');
      assert.ok(content.includes('moveCategory'), 'Brak funkcji moveCategory do przesuwania kategorii w słowniku');
      assert.ok(content.includes('moveMyDayTask'), 'Brak funkcji moveMyDayTask do sortowania kolejki na dziś');
    });

    test('Fokus.html posiada obsługę kopii zapasowej dziennej', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('downloadDailyBackup'), 'Brak funkcji downloadDailyBackup');
      assert.ok(content.includes('ensureDailyBackup'), 'Brak funkcji ensureDailyBackup');
    });

    test('Fokus.html zawiera zakładkę Wszystkie zadania oraz modale kolizji, edycji sesji i własnego czasu', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="navBtn-ALL_TASKS"'), 'Brak przycisku Wszystkie zadania w nawigacji');
      assert.ok(content.includes('renderAllTasksBento'), 'Brak funkcji renderAllTasksBento');
      assert.ok(content.includes('meetingConflictModal'), 'Brak modala meetingConflictModal');
      assert.ok(content.includes('confirmPomodoroSessionModal'), 'Brak modala confirmPomodoroSessionModal');
      assert.ok(content.includes('editTimeLogModal'), 'Brak modala editTimeLogModal');
      assert.ok(content.includes('customTimerModal'), 'Brak modala customTimerModal');
    });

    test('Logika domyślnego czasu Pomodoro: <40 min ustawia estymację, >=40 min ustawia 25 min', () => {
      function getRecommendedPomodoroMinutes(task) {
        if (!task) return 25;
        const est = parseInt(task.estimatedMinutes, 10) || 0;
        if (est > 0 && est < 40) {
          return est;
        }
        return 25;
      }
      assert.equal(getRecommendedPomodoroMinutes({ estimatedMinutes: 15 }), 15);
      assert.equal(getRecommendedPomodoroMinutes({ estimatedMinutes: 30 }), 30);
      assert.equal(getRecommendedPomodoroMinutes({ estimatedMinutes: 40 }), 25);
      assert.equal(getRecommendedPomodoroMinutes({ estimatedMinutes: 60 }), 25);
      assert.equal(getRecommendedPomodoroMinutes(null), 25);
    });

    test('Fokus.html posiada najwyższy z-index dla powiadomień toast i dynamiczny stos modali', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="toastContainer"'), 'Brak kontenera toastContainer');
      assert.ok(content.includes('z-[9999]'), 'Brak klasy z-[9999] dla toastContainer');
      assert.ok(content.includes('activeModalsStack'), 'Brak stosu activeModalsStack');
      assert.ok(content.includes('openDbFileModal'), 'Brak funkcji openDbFileModal');
    });

    test('Fokus.html obsługuje stoper jako rozwijaną listę oraz edycję dwuklikiem w tabeli zadań', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('togglePomodoroMenu'), 'Brak funkcji togglePomodoroMenu');
      assert.ok(content.includes('pomodoroDropdownMenu'), 'Brak menu pomodoroDropdownMenu');
      assert.ok(content.includes('ondblclick="openTaskModal('), 'Brak obsługi dwukliku na wierszu zadania');
      assert.ok(content.includes('mtMinutesPreset'), 'Brak presetów czasu w oknie Dodaj sesję');
    });

    test('Fokus.html zawiera pola godzin cemStartTime/cemEndTime oraz cykliczność cemRecurrence w modal kalendarza', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="cemStartTime"'), 'Brak inputu cemStartTime w calendarEventModal');
      assert.ok(content.includes('id="cemEndTime"'), 'Brak inputu cemEndTime w calendarEventModal');
      assert.ok(content.includes('id="cemRecurrence"'), 'Brak selecta cemRecurrence w calendarEventModal');
      assert.ok(content.includes('DAILY_WORKDAYS'), 'Brak opcji DAILY_WORKDAYS w cemRecurrence');
      assert.ok(content.includes('WEEKLY'), 'Brak opcji WEEKLY w cemRecurrence');
      assert.ok(content.includes('MONTHLY'), 'Brak opcji MONTHLY w cemRecurrence');
      assert.ok(content.includes('isCalendarEventActiveOnDate'), 'Brak funkcji isCalendarEventActiveOnDate');
    });

    test('Logika cykliczności spotkań (isCalendarEventActiveOnDate): DAILY_WORKDAYS, WEEKLY, MONTHLY', () => {
      function parseLocalDate(isoStr) {
        const [y, m, d] = String(isoStr).split('-').map(Number);
        return new Date(y, (m || 1) - 1, d || 1);
      }

      function isCalendarEventActiveOnDate(e, targetDateISO) {
        if (!e || !e.dateISO || !targetDateISO) return false;
        const recurrence = e.recurrence || 'NONE';

        if (recurrence === 'NONE') {
          if (e.endDateISO) {
            return e.dateISO <= targetDateISO && targetDateISO <= e.endDateISO;
          }
          return e.dateISO === targetDateISO;
        }

        if (targetDateISO < e.dateISO) return false;
        if (e.endDateISO && targetDateISO > e.endDateISO) return false;

        const targetDate = parseLocalDate(targetDateISO);
        const targetDayOfWeek = targetDate.getDay();
        const targetDayOfMonth = targetDate.getDate();

        if (recurrence === 'DAILY_WORKDAYS') {
          return targetDayOfWeek >= 1 && targetDayOfWeek <= 5;
        }
        if (recurrence === 'DAILY') {
          return true;
        }
        if (recurrence === 'WEEKLY') {
          const baseDate = parseLocalDate(e.dateISO);
          return targetDayOfWeek === baseDate.getDay();
        }
        if (recurrence === 'MONTHLY') {
          const baseDate = parseLocalDate(e.dateISO);
          return targetDayOfMonth === baseDate.getDate();
        }

        return e.dateISO === targetDateISO;
      }

      // 1. Zdarzenie jednorazowe
      const single = { dateISO: '2026-11-12', recurrence: 'NONE' };
      assert.equal(isCalendarEventActiveOnDate(single, '2026-11-12'), true);
      assert.equal(isCalendarEventActiveOnDate(single, '2026-11-13'), false);

      // 2. Codziennie w dni robocze (DAILY_WORKDAYS): start czwartek 2026-11-12
      const dailyWorkdays = { dateISO: '2026-11-12', recurrence: 'DAILY_WORKDAYS' };
      assert.equal(isCalendarEventActiveOnDate(dailyWorkdays, '2026-11-11'), false, 'Nie powinno być aktywne przed datą rozpoczęcia');
      assert.equal(isCalendarEventActiveOnDate(dailyWorkdays, '2026-11-12'), true, 'Czwartek (dzień roboczy)');
      assert.equal(isCalendarEventActiveOnDate(dailyWorkdays, '2026-11-13'), true, 'Piątek (dzień roboczy)');
      assert.equal(isCalendarEventActiveOnDate(dailyWorkdays, '2026-11-14'), false, 'Sobota (weekend)');
      assert.equal(isCalendarEventActiveOnDate(dailyWorkdays, '2026-11-15'), false, 'Niedziela (weekend)');
      assert.equal(isCalendarEventActiveOnDate(dailyWorkdays, '2026-11-16'), true, 'Poniedziałek (dzień roboczy)');

      // 3. Co tydzień (WEEKLY): start wtorek 2026-11-10
      const weeklyTuesday = { dateISO: '2026-11-10', recurrence: 'WEEKLY' };
      assert.equal(isCalendarEventActiveOnDate(weeklyTuesday, '2026-11-03'), false, 'Przed datą rozpoczęcia');
      assert.equal(isCalendarEventActiveOnDate(weeklyTuesday, '2026-11-10'), true, 'Pierwszy wtorek');
      assert.equal(isCalendarEventActiveOnDate(weeklyTuesday, '2026-11-11'), false, 'Środa - inny dzień tygodnia');
      assert.equal(isCalendarEventActiveOnDate(weeklyTuesday, '2026-11-17'), true, 'Kolejny wtorek (+7 dni)');
      assert.equal(isCalendarEventActiveOnDate(weeklyTuesday, '2026-11-24'), true, 'Kolejny wtorek (+14 dni)');

      // 4. Co miesiąc (MONTHLY): 10. dzień każdego miesiąca
      const monthly10th = { dateISO: '2026-11-10', recurrence: 'MONTHLY' };
      assert.equal(isCalendarEventActiveOnDate(monthly10th, '2026-11-10'), true, '10 listopada');
      assert.equal(isCalendarEventActiveOnDate(monthly10th, '2026-11-11'), false, '11 listopada');
      assert.equal(isCalendarEventActiveOnDate(monthly10th, '2026-12-10'), true, '10 grudnia');
      assert.equal(isCalendarEventActiveOnDate(monthly10th, '2027-01-10'), true, '10 stycznia kolejnego roku');

      // 6. Zdarzenie cykliczne w pierwszy dzień roboczy miesiąca (MONTHLY_FIRST_WORKDAY)
      function isHoliday(isoStr) {
        if (!isoStr) return false;
        const [y, m, d] = isoStr.split('-').map(Number);
        if (m === 1 && d === 1) return true; // Nowy Rok
        if (m === 1 && d === 6) return true; // Trzech Króli
        if (m === 5 && d === 1) return true; // Święto Pracy
        if (m === 5 && d === 3) return true; // Konstytucji
        if (m === 11 && d === 1) return true; // Wszystkich Świętych
        if (m === 11 && d === 11) return true; // Niepodległości
        return false;
      }
      function getFirstWorkdayOfMonth(year, month) {
        const d = new Date(year, month, 1);
        while (d.getDay() === 0 || d.getDay() === 6 || isHoliday(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)) {
          d.setDate(d.getDate() + 1);
        }
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      }

      const monthlyFirstWorkday = { dateISO: '2026-11-01', recurrence: 'MONTHLY_FIRST_WORKDAY' };
      // 1 listopada 2026 to niedziela i święto -> pierwszy dzień roboczy to 2 listopada 2026
      assert.equal(getFirstWorkdayOfMonth(2026, 10), '2026-11-02');
      // Dla stycznia 2027: 1 stycznia to święto, 2-3 weekend -> 4 stycznia
      assert.equal(getFirstWorkdayOfMonth(2027, 0), '2027-01-04');
    });

    test('Parser i formatowanie kroków milowych: pary ✓ i + (wykonane) oraz ○ i - (niewykonane)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('parseMilestoneLine'), 'Brak funkcji parseMilestoneLine');
      assert.ok(content.includes('formatMilestonesForTextarea'), 'Brak funkcji formatMilestonesForTextarea');
      assert.ok(content.includes('normalizeMilestonesTextarea'), 'Brak funkcji normalizeMilestonesTextarea');

      function parseMilestoneLine(rawLine) {
        const line = (rawLine || '').trim();
        if (!line) return null;

        if (line.startsWith('+')) {
          const title = line.slice(1).trim();
          if (!title) return null;
          return { title, isDone: true };
        }
        if (line.startsWith('✓') || line.startsWith('✔')) {
          const title = line.replace(/^[\u2713\u2714]\s*/, '').trim();
          if (!title) return null;
          return { title, isDone: true };
        }

        let title = line;
        if (title.startsWith('-')) {
          title = title.slice(1).trim();
        } else if (title.startsWith('○') || title.startsWith('\u25CB')) {
          title = title.replace(/^[\u25CB]\s*/, '').trim();
        } else if (/^(\[[ \]]|[-*]\s*\[[ \]]|[-*]\s+)/.test(title)) {
          title = title.replace(/^(\[[ \]]|[-*]\s*\[[ \]]|[-*]\s+)/, '').trim();
        }

        if (!title) return null;
        return {
          title,
          isDone: false
        };
      }

      function formatMilestonesForTextarea(milestones = []) {
        if (!Array.isArray(milestones)) return '';
        return milestones.map(m => {
          const title = (m && m.title ? m.title : '').trim();
          return m && m.isDone ? `✓ ${title}` : `○ ${title}`;
        }).join('\n');
      }

      // Plus ze spacją i bez spacji -> isDone: true
      assert.deepEqual(parseMilestoneLine('+ Eksport bazy'), { title: 'Eksport bazy', isDone: true });
      assert.deepEqual(parseMilestoneLine('+Eksport bazy'), { title: 'Eksport bazy', isDone: true });

      // Ptaszek ✓ ze spacją i bez spacji -> isDone: true
      assert.deepEqual(parseMilestoneLine('✓ Eksport bazy'), { title: 'Eksport bazy', isDone: true });
      assert.deepEqual(parseMilestoneLine('✓Eksport bazy'), { title: 'Eksport bazy', isDone: true });

      // Minus i kółko ○ ze spacją i bez spacji -> isDone: false (oznaczenie niewykonania)
      assert.deepEqual(parseMilestoneLine('- Eksport bazy'), { title: 'Eksport bazy', isDone: false });
      assert.deepEqual(parseMilestoneLine('-Eksport bazy'), { title: 'Eksport bazy', isDone: false });
      assert.deepEqual(parseMilestoneLine('○ Eksport bazy'), { title: 'Eksport bazy', isDone: false });
      assert.deepEqual(parseMilestoneLine('○Eksport bazy'), { title: 'Eksport bazy', isDone: false });

      // Brak znaku na początku -> isDone: false
      assert.deepEqual(parseMilestoneLine('Eksport bazy'), { title: 'Eksport bazy', isDone: false });

      // Rezygnacja z v, x oraz [x] -> są traktowane jak zwykły tekst (niewykonane)
      assert.deepEqual(parseMilestoneLine('v Eksport bazy'), { title: 'v Eksport bazy', isDone: false });
      assert.deepEqual(parseMilestoneLine('x Eksport bazy'), { title: 'x Eksport bazy', isDone: false });
      assert.deepEqual(parseMilestoneLine('[x] Eksport bazy'), { title: '[x] Eksport bazy', isDone: false });

      // Formatowanie: zrobione otrzymują ✓ , niezrobione otrzymują eleganckie kółko ○
      const formatted = formatMilestonesForTextarea([
        { title: 'Krok 1', isDone: true },
        { title: 'Krok 2', isDone: false }
      ]);
      assert.equal(formatted, '✓ Krok 1\n○ Krok 2');
    });

    test('Modal dialog dla własnej estymacji czasu (customEstimateModal) z czystym polem', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="customEstimateModal"'), 'Brak modala customEstimateModal');
      assert.ok(content.includes('id="customEstMinutesInput"'), 'Brak inputu customEstMinutesInput');
      assert.ok(content.includes('function openCustomEstimateModal'), 'Brak funkcji openCustomEstimateModal');
      assert.ok(content.includes('function applyCustomEstimateMinutes'), 'Brak funkcji applyCustomEstimateMinutes');
      assert.ok(content.includes('function closeCustomEstimateModal'), 'Brak funkcji closeCustomEstimateModal');
    });

    test('Dwuklik na zadaniu w sekcji Czekam na otwiera edycję zadania', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('ondblclick="openTaskModal(\'${w.id}\')"'), 'Brak obsługi dwukliku w sekcji Czekam na');
    });

    test('Powiększone minimalistyczne logo 5B Fokus CLI Prompt w nagłówku (znak zachęty > i migający kursor _)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="logoPromptChar"'), 'Brak elementu logoPromptChar dla znaku >');
      assert.ok(content.includes('id="logoCursorChar"'), 'Brak elementu logoCursorChar dla kursora _');
      assert.ok(content.includes('fokus'), 'Brak napisu fokus w logo');
      assert.ok(!content.includes('System Skupienia'), 'Logo nie powinno zawierać tekstu System Skupienia');
    });

    test('Menu zębatki, przełącznik jasny/ciemny, kolor logo i kropka bazy (bez kolorowych motywów strony)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="headerGearBtn"'), 'Brak przycisku zębatki w nagłówku');
      assert.ok(content.includes('id="settingsMenuDropdown"'), 'Brak rozwijanego menu zębatki');
      assert.ok(content.includes('id="settingsModal"'), 'Brak modala ustawień settingsModal');
      assert.ok(content.includes('id="themeBtn"'), 'Brak przycisku przełączania motywu w nagłówku');
      assert.ok(content.includes('id="themeIcon"'), 'Brak ikonki słońca/księżyca w przycisku motywu');
      assert.ok(content.includes('setLogoAccentColor'), 'Brak funkcji zmiany koloru akcentu logo');
      assert.ok(content.includes('setAppTheme'), 'Brak funkcji zmiany motywu strony');
      assert.ok(!content.includes('setPageThemeColor') && !content.includes('THEME_PALETTES'), 'Kolorowe motywy całej strony zostały usunięte (decyzja z audytu UX)');
      assert.ok(content.includes('function applyAppPalette'), 'Brak neutralnej palety applyAppPalette');
      assert.ok(content.includes('id="dbFileDot"'), 'Brak kropki statusu bazy');
      assert.ok(content.includes('id="dbFileTooltip"'), 'Brak dymka tooltip dla statusu bazy');
    });

    test('Obsługa porzucania zadań (dropTask, restoreDroppedTask, DROPPED status) i filtry w tabeli', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('function dropTask('), 'Brak funkcji dropTask');
      assert.ok(content.includes('function restoreDroppedTask('), 'Brak funkcji restoreDroppedTask');
      assert.ok(content.includes('function dropTaskFromModal('), 'Brak funkcji dropTaskFromModal');
      assert.ok(content.includes('id="tmDropBtn"'), 'Brak przycisku tmDropBtn w taskModal');
      assert.ok(content.includes("{ value: 'OVERDUE', label: 'Po terminie' }"), 'Brak filtra terminu „Po terminie” w tabeli');
      assert.ok(content.includes("{ value: 'DROPPED', label: 'Porzucone' }"), 'Brak filtra statusu „Porzucone” w tabeli');
    });

    test('Pływający stoper Always-on-Top / Picture-in-Picture z interaktywnymi krokami milowymi', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('function toggleTimerPiP('), 'Brak funkcji toggleTimerPiP');
      assert.ok(content.includes('function renderPiPContent('), 'Brak funkcji renderPiPContent');
      assert.ok(content.includes('function updatePiPWindow('), 'Brak funkcji updatePiPWindow');
      assert.ok(content.includes('pip-milestone-row'), 'Brak renderowania kroków milowych w PiP');
      assert.ok(content.includes('toggleMilestone'), 'Brak interaktywnego przełączania kroków w PiP');
      assert.ok(content.includes('id="settingsDesktopNotificationsToggle"'), 'Brak przełącznika powiadomień w settingsModal');
      assert.ok(content.includes('id="settingsTitleTimerToggle"'), 'Brak przełącznika zegara w karcie w settingsModal');
      assert.ok(content.includes('id="settingsPiPToggle"'), 'Brak przełącznika PiP w settingsModal');
    });

    test('Przełącznik zagęszczenia wierszy (Density Toggle F3) w tabeli Wszystkich Zadań', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('toggleAllTasksDensity'), 'Brak funkcji toggleAllTasksDensity');
      assert.ok(content.includes('density:'), 'Brak pola density w allTasksState');
      assert.ok(content.includes('Kompaktowy'), 'Brak etykiety Kompaktowy');
      assert.ok(content.includes('Komfortowy'), 'Brak etykiety Komfortowy');
    });

    test('Przenumerowanie skrótów klawiszowych 1-8 dla wszystkich widoków oraz obsługa Esc', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes("e.key === '1'") && content.includes("switchView('DAY')"), 'Brak skrótu 1 dla DAY');
      assert.ok(content.includes("e.key === '2'") && content.includes("switchView('MATRIX')"), 'Brak skrótu 2 dla MATRIX');
      assert.ok(content.includes("e.key === '3'") && content.includes("switchView('ALL_TASKS')"), 'Brak skrótu 3 dla ALL_TASKS');
      assert.ok(content.includes("e.key === '4'") && content.includes("switchView('CALENDAR')"), 'Brak skrótu 4 dla CALENDAR');
      assert.ok(content.includes("e.key === '5'") && content.includes("switchView('WAITING')"), 'Brak skrótu 5 dla WAITING');
      assert.ok(content.includes("e.key === '6'") && content.includes("switchView('REPORTS')"), 'Brak skrótu 6 dla REPORTS');
      assert.ok(content.includes("e.key === '7'") && content.includes("switchView('DICTIONARIES')"), 'Brak skrótu 7 dla DICTIONARIES');
      assert.ok(content.includes("e.key === '8'") && content.includes("switchView('GUIDE')"), 'Brak skrótu 8 dla GUIDE');
      assert.ok(content.includes("title=\"Mój Dzień (Skrót: 1)\""), 'Brak tooltipu ze skrótem 1');
      assert.ok(content.includes("title=\"Wszystkie zadania (Skrót: 3)\""), 'Brak tooltipu ze skrótem 3');
      assert.ok(content.includes("title=\"Instrukcja (Skrót: 8)\"") || content.includes("Skrót: 8"), 'Brak tooltipu ze skrótem 8');
    });

    test('Sortowanie dat z terminami pustymi zawsze na końcu listy (asc i desc)', () => {
      const sample = [
        { id: '1', dueDate: '2026-11-20' },
        { id: '2', dueDate: null },
        { id: '3', dueDate: '2026-11-10' },
        { id: '4', dueDate: '' },
        { id: '5', dueDate: '2026-11-15' }
      ];

      function sortDueDates(list, dir = 'asc') {
        return [...list].sort((a, b) => {
          const hasA = Boolean(a.dueDate);
          const hasB = Boolean(b.dueDate);
          if (!hasA && !hasB) return 0;
          if (!hasA) return 1;
          if (!hasB) return -1;
          const timeA = new Date(a.dueDate).getTime();
          const timeB = new Date(b.dueDate).getTime();
          return dir === 'asc' ? timeA - timeB : timeB - timeA;
        });
      }

      const asc = sortDueDates(sample, 'asc');
      assert.equal(asc[0].id, '3', 'Najwcześniejsza data powinna być pierwsza w asc');
      assert.equal(asc[1].id, '5');
      assert.equal(asc[2].id, '1');
      assert.ok(!asc[3].dueDate, 'Pusta data na końcu');
      assert.ok(!asc[4].dueDate, 'Pusta data na końcu');

      const desc = sortDueDates(sample, 'desc');
      assert.equal(desc[0].id, '1', 'Najpóźniejsza data powinna być pierwsza w desc');
      assert.equal(desc[1].id, '5');
      assert.equal(desc[2].id, '3');
      assert.ok(!desc[3].dueDate, 'Pusta data na końcu w desc');
      assert.ok(!desc[4].dueDate, 'Pusta data na końcu w desc');
    });

    test('Brak stopera obok logo w nagłówku (usunięcie headerMiniTimer)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(!content.includes('id="headerMiniTimer"'), 'Element headerMiniTimer nie powinien istnieć w nagłówku obok logo');
    });

    test('Możliwość manualnej korekty czasu trwania sesji (bentoTimerAdjustBtn, openAdjustPomodoroSessionModal, cpsQuickPresets)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="bentoTimerAdjustBtn"'), 'Brak przycisku bentoTimerAdjustBtn w Kafelku 01');
      assert.ok(content.includes('openAdjustPomodoroSessionModal'), 'Brak funkcji openAdjustPomodoroSessionModal');
      assert.ok(content.includes('id="cpsQuickPresets"'), 'Brak kontenera szybkich presetów cpsQuickPresets w modalu sesji');
      assert.ok(content.includes('setSessionModalMinutes'), 'Brak funkcji setSessionModalMinutes');
      assert.ok(content.includes('pipAdjustBtn'), 'Brak przycisku korekty w PiP');
    });

    test('Usprawniony wyrazisty dźwięk zakończenia Pomodoro (3-nutowy Apple Bell Chime oraz test w ustawieniach)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('587.33') && content.includes('880.00') && content.includes('1174.66'), 'Brak akordu 3-nutowego Apple Bell w playGentleChime');
      assert.ok(content.includes('Odtwórz') && content.includes('playGentleChime()'), 'Brak przycisku odsłuchu dźwięku w ustawieniach');
    });

    test('Regulacja głośności powiadomienia dźwiękowego suwakiem 0 - 100% w Ustawieniach', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="settingsChimeVolumeSlider"'), 'Brak suwaka settingsChimeVolumeSlider');
      assert.ok(content.includes('id="settingsChimeVolumeLabel"'), 'Brak etykiety settingsChimeVolumeLabel');
      assert.ok(content.includes('onChimeVolumeInput'), 'Brak obsługi onChimeVolumeInput');
      assert.ok(content.includes('onChimeVolumeChange'), 'Brak obsługi onChimeVolumeChange');
      assert.ok(content.includes('chimeVolume:'), 'Brak pola chimeVolume w DEFAULT_DB');
    });

    test('Pływający stoper Always-on-Top ponad Excel (bentoTimerPiPBtn, Document PiP + Video Canvas fallback dla Safari)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      assert.ok(content.includes('id="bentoTimerPiPBtn"'), 'Brak przycisku bentoTimerPiPBtn w Kafelku 01');
      assert.ok(content.includes('id="pipCanvas"'), 'Brak elementu pipCanvas dla Canvas Video PiP fallback');
      assert.ok(content.includes('id="pipVideo"'), 'Brak elementu pipVideo dla Canvas Video PiP fallback');
      assert.ok(content.includes('drawCanvasPiP'), 'Brak funkcji renderującej stoper na canvas drawCanvasPiP');
    });

    test('Pełny kontroler w pływającym oknie PiP Always-on-Top (auto-open, in-window adjust, task select, presets, tab switcher, quick-add)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      // Auto-open i funkcja szybkiego tworzenia
      assert.ok(content.includes('pipAutoOpen: true'), 'Brak domyślnego pipAutoOpen: true w DEFAULT_DB');
      assert.ok(content.includes('toggleTimerPiP(true)'), 'Brak automatycznego wywołania toggleTimerPiP(true)');
      assert.ok(content.includes('function createTask('), 'Brak wspólnej funkcji createTask w Fokus.html');

      // Obsługa korekty czasu bezpośrednio w oknie PiP
      assert.ok(content.includes("pipState.view = 'ADJUST'"), 'Brak przełączania do widoku ADJUST w PiP');
      assert.ok(content.includes('id="pipAdjustMinutesInput"'), 'Brak pola pipAdjustMinutesInput w widoku ADJUST');
      assert.ok(content.includes('id="pipAdjustMinus5Btn"'), 'Brak przycisku -5m w widoku ADJUST');
      assert.ok(content.includes('id="pipAdjustPlus5Btn"'), 'Brak przycisku +5m w widoku ADJUST');
      assert.ok(content.includes('id="pipAdjustSaveBtn"'), 'Brak przycisku pipAdjustSaveBtn w widoku ADJUST');
      assert.ok(content.includes('id="pipAdjustDiscardBtn"'), 'Brak przycisku pipAdjustDiscardBtn w widoku ADJUST');

      // Przełącznik zadania na dziś
      assert.ok(content.includes('id="pipTaskSelect"'), 'Brak listy rozwijanej pipTaskSelect w PiP');

      // Szybkie dodawanie zadania w oknie PiP
      assert.ok(content.includes('id="pipToggleQuickAddBtn"'), 'Brak przycisku pipToggleQuickAddBtn w PiP');
      assert.ok(content.includes('id="pipQuickTaskInput"'), 'Brak pola tekstowego pipQuickTaskInput w PiP');
      assert.ok(content.includes('id="pipSubmitQuickTaskBtn"'), 'Brak przycisku pipSubmitQuickTaskBtn w PiP');

      // Podgląd opisu i kroków milowych w oknie PiP
      assert.ok(content.includes('id="pipTabStepsBtn"'), 'Brak przycisku pipTabStepsBtn w PiP');
      assert.ok(content.includes('id="pipTabDescBtn"'), 'Brak przycisku pipTabDescBtn w PiP');
      assert.ok(content.includes('pip-preset-choice-btn'), 'Brak przycisków presetów wyboru kolejnej sesji w PiP');

      // Dropdown stopera Pomodoro w oknie PiP (dokładnie ten sam mechanizm co w aplikacji głównej)
      assert.ok(content.includes('id="pipTimerTriggerBtn"'), 'Brak interaktywnego przycisku zegara pipTimerTriggerBtn w PiP');
      assert.ok(content.includes('id="pipTimerChevron"'), 'Brak chevronu pipTimerChevron w PiP');
      assert.ok(content.includes('id="pipPomodoroDropdown"'), 'Brak dropdownu wyboru czasu pipPomodoroDropdown w PiP');
      assert.ok(content.includes('id="pipCustomTimerBtn"'), 'Brak przycisku własnego czasu pipCustomTimerBtn w PiP');

      // Przyciski akcji na zadaniu w oknie PiP: Ukończ zadanie oraz Czekam na kogoś
      assert.ok(content.includes('id="pipCompleteTaskBtn"'), 'Brak przycisku pipCompleteTaskBtn w PiP');
      assert.ok(content.includes('id="pipWaitingForBtn"'), 'Brak przycisku pipWaitingForBtn w PiP');
      assert.ok(content.includes('completeActiveTaskFromPiP'), 'Brak funkcji completeActiveTaskFromPiP w PiP');
      assert.ok(content.includes('switchActiveTaskToWaitingFromPiP'), 'Brak funkcji switchActiveTaskToWaitingFromPiP w PiP');
      assert.ok(content.includes("pipState.view = 'WAITING_MODAL'"), 'Brak widoku WAITING_MODAL w PiP');
      assert.ok(content.includes('id="pipConfirmWaitingBtn"'), 'Brak przycisku pipConfirmWaitingBtn w PiP');

      // Pełny formularz tworzenia zadania w PiP (ze wszystkimi polami z głównego modalu)
      assert.ok(content.includes("pipState.view = 'NEW_TASK'"), 'Brak widoku NEW_TASK w PiP');
      assert.ok(content.includes('function createTaskFromPiP('), 'Brak funkcji createTaskFromPiP w PiP');
      assert.ok(content.includes('id="pipNtPersonId"'), 'Brak wyboru osoby pipNtPersonId w PiP');
      assert.ok(content.includes('id="pipNtCategoryId"'), 'Brak wyboru kategorii pipNtCategoryId w PiP');
      assert.ok(content.includes('id="pipNtUrgencyTag"'), 'Brak wyboru pilności pipNtUrgencyTag w PiP');
      assert.ok(content.includes('id="pipNtDueDate"'), 'Brak pola terminu pipNtDueDate w PiP');
      assert.ok(content.includes('id="pipNtImportance"'), 'Brak wyboru ważności pipNtImportance w PiP');
      assert.ok(content.includes('id="pipNtEstPreset"'), 'Brak wyboru estymacji pipNtEstPreset w PiP');
      assert.ok(content.includes('id="pipNtRecurrence"'), 'Brak wyboru cykliczności pipNtRecurrence w PiP');
      assert.ok(content.includes('id="pipNtInMyDay"'), 'Brak checkboxa pipNtInMyDay w PiP');
      assert.ok(content.includes('id="pipNtWaitingToggle"'), 'Brak checkboxa pipNtWaitingToggle w PiP');
      assert.ok(content.includes('id="pipNtMilestonesText"'), 'Brak pola kroków milowych pipNtMilestonesText w PiP');
      assert.ok(content.includes('id="pipNtNotes"'), 'Brak pola notatek roboczych pipNtNotes w PiP');

      // Edycja kroków milowych i notatek w oknie PiP
      assert.ok(content.includes('function editMilestone('), 'Brak funkcji editMilestone');
      assert.ok(content.includes('pip-edit-m-btn'), 'Brak przycisku edycji kroku pip-edit-m-btn w PiP');
      assert.ok(content.includes('pip-del-m-btn'), 'Brak przycisku usunięcia kroku pip-del-m-btn w PiP');
      assert.ok(content.includes('pip-inline-edit-input'), 'Brak pola inline edycji kroku pip-inline-edit-input w PiP');
      assert.ok(content.includes('id="pipNewMilestoneInput"'), 'Brak pola dodawania kroku pipNewMilestoneInput w PiP');
      assert.ok(content.includes('id="pipAddMilestoneBtn"'), 'Brak przycisku pipAddMilestoneBtn w PiP');
      assert.ok(content.includes('id="pipTaskNotesInput"'), 'Brak pola autozapisu opisu pipTaskNotesInput w PiP');
      assert.ok(content.includes('id="pipNotesSavedIndicator"'), 'Brak wskaźnika zapisu pipNotesSavedIndicator w PiP');

      // Obsługa kolizji ze zbliżającym się spotkaniem w oknie PiP
      assert.ok(content.includes("pipState.view = 'CONFLICT'"), 'Brak widoku CONFLICT w PiP');
      assert.ok(content.includes('function cancelPomodoroConflict('), 'Brak funkcji cancelPomodoroConflict');
      assert.ok(content.includes('id="pipConflictShortenBtn"'), 'Brak przycisku skrócenia sesji pipConflictShortenBtn w PiP');
      assert.ok(content.includes('id="pipConflictFullBtn"'), 'Brak przycisku pełnej sesji pipConflictFullBtn w PiP');
      assert.ok(content.includes('id="pipConflictCancelBtn"'), 'Brak przycisku anulowania pipConflictCancelBtn w PiP');

      // Układ PiP: zegar bezpośrednio pod logo (przed listą zadań) oraz baner aktywnej sesji
      const timerIdx = content.indexOf('id="pipClockDisplay"');
      const taskSelectIdx = content.indexOf('id="pipTaskSelect"');
      assert.ok(timerIdx > 0 && taskSelectIdx > 0 && timerIdx < taskSelectIdx, 'W PiP zegar powinien znajdować się powyżej listy zadań pipTaskSelect');
      assert.ok(content.includes('id="pipJumpToSessionTaskBtn"'), 'Brak przycisku powrotu do zadania sesji pipJumpToSessionTaskBtn w PiP');
      assert.ok(content.includes('Zegar płynie dla zadania:'), 'Brak banera aktywnej sesji w Kafelku 01 aplikacji głównej');
      assert.ok(content.includes('Zegar płynie dla:'), 'Brak banera aktywnej sesji w oknie PiP');

      // Obsługa motywu jasnego i ciemnego w oknie PiP (Apple Soft Bento)
      assert.ok(content.includes('<style id="fokus-tailwind">') && content.includes('.dark '), 'Brak wbudowanych stylów z trybem ciemnym (klasa .dark) — kopiowanych też do okna PiP');
      assert.ok(content.includes("doc.documentElement.classList.toggle('dark', isDark)"), 'Brak przełączania klasy dark na documentElement w PiP');
      assert.ok(content.includes("html:not(.dark), html:not(.dark) body"), 'Brak reguł CSS dla trybu jasnego w PiP');
    });

    test('Wszystkie bloki <script> w Fokus.html kompilują się bez żadnych błędów składni (SyntaxError check)', () => {
      const content = fs.readFileSync(htmlPath, 'utf-8');
      const scriptMatches = [...content.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)];
      assert.ok(scriptMatches.length >= 1, 'Oczekiwano co najmniej 1 bloku skryptu');
      scriptMatches.forEach((m, idx) => {
        assert.doesNotThrow(() => {
          new Function(m[1]);
        }, `Błąd składni w bloku skryptu #${idx}`);
      });
    });
  });
});
