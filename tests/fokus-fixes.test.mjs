// Testy regresyjne poprawek z audytu 2026-12-01 — na prawdziwym kodzie z release/Fokus.html
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');

function makeTask(extra = {}) {
  return { id: 'tsk_t', title: 'T', urgencyTag: 'NOT_URGENT', importance: 'IMPORTANT', isAsap: false, dueDate: null, originalDueDate: null, auditLog: [], ...extra };
}

describe('Dupochron: jedna funkcja zmiany terminu / pilności / ważności', () => {
  test('Zmiana samej pilności w zadaniu bez terminu NIE ustawia terminu na dziś', () => {
    const { applyTaskPriorityChanges } = loadFokus({ today: '2026-12-01' });
    const t = makeTask();
    // tak jak w oknie Dupochronu: puste pole daty => null
    const n = applyTaskPriorityChanges(t, { dueDate: null, urgencyTag: 'URGENT', importance: 'IMPORTANT' }, {});
    assert.equal(n, 1);
    assert.equal(t.dueDate, null);
    assert.equal(t.urgencyTag, 'URGENT');
    assert.deepEqual(t.auditLog.map(l => l.changeType), ['URGENCY_CHANGED']);
  });

  test('Pierwsze nadanie terminu zapisuje originalDueDate, kolejne przesunięcia go nie nadpisują', () => {
    const { applyTaskPriorityChanges } = loadFokus();
    const t = makeTask();
    applyTaskPriorityChanges(t, { dueDate: '2026-12-10' }, {});
    assert.equal(t.originalDueDate, '2026-12-10');
    applyTaskPriorityChanges(t, { dueDate: '2026-12-20' }, {});
    applyTaskPriorityChanges(t, { dueDate: null }, {});
    assert.equal(t.originalDueDate, '2026-12-10');
    assert.equal(t.auditLog.length, 3);
    assert.equal(t.auditLog[0].oldValue, '2026-12-20');
    assert.equal(t.auditLog[0].newValue, 'Brak');
  });

  test('Stare zadanie bez originalDueDate dostaje pierwotny termin = poprzedni termin', () => {
    const { applyTaskPriorityChanges } = loadFokus();
    const t = makeTask({ dueDate: '2026-11-05', originalDueDate: null });
    applyTaskPriorityChanges(t, { dueDate: '2026-11-09' }, {});
    assert.equal(t.originalDueDate, '2026-11-05');
  });

  test('Pominięcie powodu zapisuje wpis "bez powodu" bez osoby zlecającej', () => {
    const { applyTaskPriorityChanges } = loadFokus();
    const t = makeTask({ dueDate: '2026-12-01', originalDueDate: '2026-12-01' });
    applyTaskPriorityChanges(t, { dueDate: '2026-12-03', importance: 'NOT_IMPORTANT' }, { personId: null });
    assert.equal(t.auditLog.length, 2);
    t.auditLog.forEach(l => {
      assert.equal(l.initiatedByPersonId, null);
      assert.equal(l.reasonComment, 'Zmiana bez podania powodu');
    });
  });

  test('Brak zmian = brak wpisów w historii', () => {
    const { applyTaskPriorityChanges } = loadFokus();
    const t = makeTask({ dueDate: '2026-12-01', originalDueDate: '2026-12-01' });
    assert.equal(applyTaskPriorityChanges(t, { dueDate: '2026-12-01', urgencyTag: 'NOT_URGENT', importance: 'IMPORTANT', isAsap: false }, {}), 0);
    assert.equal(t.auditLog.length, 0);
  });

  test('W Fokus.html termin/pilność/ważność/ASAP zmienia wyłącznie applyTaskPriorityChanges', () => {
    // poza migracją przy wczytaniu (normalizeTask) jedyne przypisania są w applyTaskPriorityChanges
    const start = html.indexOf('function normalizeTask(');
    const end = html.indexOf('function normalizeDatabase(');
    const withoutMigration = html.slice(0, start) + html.slice(end);
    const assignments = withoutMigration.match(/\b\w+\.(dueDate|urgencyTag|importance|isAsap) = /g) || [];
    assert.equal(assignments.length, 4, 'Znaleziono przypisania: ' + assignments.join(', '));
    assert.ok(!html.includes("document.getElementById('dpNewDate').value = t.dueDate || getTodayISO()"), 'Dupochron nie może podstawiać dzisiejszej daty');
    assert.ok(html.includes('pendingDupochronPrefill'), 'Formularz edycji musi kierować zmiany do Dupochronu');
  });
});

describe('Raporty: okresy kalendarzowe z nawigacją', () => {
  const f = loadFokus({ today: '2026-12-01' }); // wtorek

  test('Tydzień = poniedziałek–piątek bieżącego tygodnia', () => {
    const r = f.getReportPeriodRange('WEEK', '2026-12-01');
    assert.equal(r.from, '2026-11-30');
    assert.equal(r.to, '2026-12-04');
    assert.match(r.label, /Tydzień 49/);
  });

  test('Tydzień liczony z niedzieli należy do tygodnia od poprzedniego poniedziałku', () => {
    const r = f.getReportPeriodRange('WEEK', '2026-12-06');
    assert.equal(r.from, '2026-11-30');
    assert.equal(r.to, '2026-12-04');
  });

  test('Miesiąc = pełny miesiąc kalendarzowy, kwartał = pełny kwartał', () => {
    assert.deepEqual([f.getReportPeriodRange('MONTH', '2026-02-15').from, f.getReportPeriodRange('MONTH', '2026-02-15').to], ['2026-02-01', '2026-02-28']);
    assert.deepEqual([f.getReportPeriodRange('QUARTER', '2026-11-20').from, f.getReportPeriodRange('QUARTER', '2026-11-20').to], ['2026-10-01', '2026-12-31']);
    assert.match(f.getReportPeriodRange('QUARTER', '2026-11-20').label, /^Q4 2026/);
  });

  test('Dzień = jeden dzień', () => {
    const r = f.getReportPeriodRange('DAY', '2026-12-01');
    assert.equal(r.from, '2026-12-01');
    assert.equal(r.to, '2026-12-01');
  });

  test('Przechodzenie do poprzedniego/kolejnego okresu', () => {
    assert.equal(f.getReportPeriodRange('WEEK', f.shiftReportAnchorISO('WEEK', '2026-12-01', -1)).from, '2026-11-23');
    assert.equal(f.getReportPeriodRange('MONTH', f.shiftReportAnchorISO('MONTH', '2026-03-31', -1)).from, '2026-02-01');
    assert.equal(f.getReportPeriodRange('QUARTER', f.shiftReportAnchorISO('QUARTER', '2026-01-15', -1)).from, '2025-10-01');
    assert.equal(f.shiftReportAnchorISO('DAY', '2026-12-01', 1), '2026-12-02');
  });

  test('Stary zapis okresu (TODAY / nieznany) jest bezpiecznie mapowany', () => {
    assert.equal(f.normalizeReportPeriod('TODAY'), 'DAY');
    assert.equal(f.normalizeReportPeriod('XYZ'), 'WEEK');
    assert.equal(f.getReportPeriodRange('ALL').from, null);
  });

  test('Znacznik czasu ISO (UTC) jest przypisywany do lokalnego dnia', () => {
    const local = new Date(2026, 11, 1, 0, 30); // 1 grudnia 00:30 czasu lokalnego
    assert.equal(f.toLocalDateISO(local.toISOString()), '2026-12-01');
    assert.equal(f.toLocalDateISO('2026-12-01'), '2026-12-01');
  });

  test('Widok raportów ma przyciski Dzień/Tydzień/Miesiąc/Kwartał i nawigację ‹ ›', () => {
    for (const label of ["label: 'Dzień'", "label: 'Tydzień'", "label: 'Miesiąc'", "label: 'Kwartał'"]) {
      assert.ok(html.includes(label), 'Brak ' + label);
    }
    assert.ok(html.includes('id="reportPrevBtn"') && html.includes('id="reportNextBtn"'));
    assert.ok(!html.includes('Ostatnie 7 dni'));
  });
});

describe('Pomodoro i usuwanie zadań', () => {
  test('Przełączenie stopera nie używa confirm() i zapisuje czas do właściwego zadania', () => {
    assert.ok(html.includes('id="switchSessionModal"'));
    assert.ok(!html.includes("confirm('Trwa inna sesja Pomodoro"), 'Stare okno confirm() przy przełączaniu powinno zniknąć');
    assert.ok(html.includes('sessionTaskId = timer.taskId'), 'savePomodoroSessionDirect musi przyjmować zadanie sesji');
    assert.ok(html.includes('thenStartTaskId'), 'Nowy stoper ma ruszać dopiero po zapisie poprzedniej sesji');
  });

  test('Zadanie z historią lub sesjami nie może zostać usunięte (tylko porzucone)', () => {
    const db = { tasks: [], timeLogs: [{ id: 'ses_1', taskId: 'tsk_b' }] };
    const { taskHasHistory } = loadFokus({ db });
    assert.equal(taskHasHistory({ id: 'tsk_a', auditLog: [{ changeType: 'CREATED' }] }), false);
    assert.equal(taskHasHistory({ id: 'tsk_b', auditLog: [{ changeType: 'CREATED' }] }), true);
    assert.equal(taskHasHistory({ id: 'tsk_c', auditLog: [{ changeType: 'DUE_DATE_CHANGED' }, { changeType: 'CREATED' }] }), true);
  });

  test('Tryb „plik” przypomina o dziennej kopii zapasowej', () => {
    assert.ok(html.includes('function maybeRemindFileModeBackup('));
  });
});

describe('Skala v5: Pilne/Niepilne + ASAP, Ważne/Nieważne', () => {
  test('Migracja przy wczytaniu: stare ASAP → flaga isAsap + Pilne, 4 poziomy → 2', () => {
    const { normalizeTask } = loadFokus();
    const t = normalizeTask({ id: 'a', title: 'A', urgencyTag: 'ASAP', importance: 'CRITICAL', auditLog: [] });
    assert.equal(t.isAsap, true);
    assert.equal(t.urgencyTag, 'URGENT');
    assert.equal(t.importance, 'IMPORTANT');
    const t2 = normalizeTask({ id: 'b', title: 'B', urgencyTag: 'LAST', importance: 'LOW', auditLog: [] });
    assert.equal(t2.isAsap, false);
    assert.equal(t2.urgencyTag, 'NOT_URGENT');
    assert.equal(t2.importance, 'NOT_IMPORTANT');
  });

  test('Historia zmian zostaje nietknięta — stare wartości są tylko tłumaczone przy wyświetlaniu', () => {
    const { formatAuditValue } = loadFokus();
    assert.equal(formatAuditValue({ changeType: 'URGENCY_CHANGED' }, 'HIGH'), 'Pilne (dawniej HIGH)');
    assert.equal(formatAuditValue({ changeType: 'URGENCY_CHANGED' }, 'NOT_URGENT'), 'Niepilne');
    assert.equal(formatAuditValue({ changeType: 'IMPORTANCE_CHANGED' }, 'LOW'), 'Nieważne (dawniej LOW)');
    assert.equal(formatAuditValue({ changeType: 'DUE_DATE_CHANGED' }, '2026-12-01'), '2026-12-01');
  });

  test('ASAP włączane/wyłączane w istniejącym zadaniu trafia do Dupochronu z osobą zgłaszającą', () => {
    const { applyTaskPriorityChanges, getAsapMarks } = loadFokus();
    const t = { id: 't1', title: 'T', urgencyTag: 'NOT_URGENT', importance: 'IMPORTANT', isAsap: false, auditLog: [] };
    applyTaskPriorityChanges(t, { isAsap: true }, { personId: 'per_grzegorz', reasonComment: 'Pilny telefon' });
    assert.equal(t.isAsap, true);
    assert.equal(t.auditLog[0].changeType, 'ASAP_SET');
    assert.equal(t.auditLog[0].initiatedByPersonId, 'per_grzegorz');
    const marks = getAsapMarks([t]);
    assert.equal(marks.length, 1);
    assert.equal(marks[0].personId, 'per_grzegorz');
    applyTaskPriorityChanges(t, { isAsap: false }, {});
    assert.equal(t.isAsap, false);
    assert.equal(t.auditLog[0].changeType, 'ASAP_CLEARED');
  });

  test('Zadanie ASAP bez wpisu w historii (np. po migracji) liczy się do raportu od daty utworzenia', () => {
    const { getAsapMarks } = loadFokus();
    const marks = getAsapMarks([{ id: 'x', isAsap: true, createdAt: '2026-11-02T08:00:00Z', requesterPersonId: 'per_tomek', auditLog: [] }]);
    assert.equal(marks.length, 1);
    assert.equal(marks[0].inferred, true);
    assert.equal(marks[0].personId, 'per_tomek');
  });
});

describe('Wspólne tworzenie zadania (formularz główny i okienko PiP)', () => {
  function fresh() {
    const db = { tasks: [], people: [{ id: 'per_a', canonicalName: 'Ala', aliases: ['al'] }], categories: [{ id: 'cat_a', name: 'A' }], timeLogs: [], calendarEvents: [] };
    return { db, f: loadFokus({ today: '2026-12-01', db }) };
  }

  test('Brak osoby i kategorii = puste pola (nic nie jest podstawiane)', () => {
    const { db, f } = fresh();
    const { task } = f.createTask({ title: 'Bez przypisania' });
    assert.equal(task.personId, null);
    assert.equal(task.categoryId, null);
    assert.equal(f.getPerson(task.personId).canonicalName, 'Bez osoby');
    assert.equal(f.getCategory(task.categoryId).name, 'Bez kategorii');
    assert.equal(db.tasks.length, 1);
  });

  test('Domyślnie zadanie NIE trafia do Mój Dzień, a limit 6 jest pilnowany', () => {
    const { db, f } = fresh();
    assert.equal(f.createTask({ title: 'X' }).task.inMyDay, false);
    for (let i = 0; i < 6; i++) f.createTask({ title: 'D' + i, inMyDay: true });
    const res = f.createTask({ title: 'Siódme', inMyDay: true });
    assert.equal(res.limitExceeded, true);
    assert.equal(res.task.inMyDay, false);
    assert.equal(db.tasks.filter(t => t.inMyDay).length, 6);
  });

  test('Zadanie utworzone jako ASAP ma wpis ASAP_SET z osobą zlecającą', () => {
    const { f } = fresh();
    const { task } = f.createTask({ title: 'Pożar', personId: 'per_a', isAsap: true, urgencyTag: 'URGENT' });
    assert.equal(task.isAsap, true);
    assert.deepEqual([...task.auditLog.map(l => l.changeType)], ['ASAP_SET', 'CREATED']);
    assert.equal(task.auditLog[0].initiatedByPersonId, 'per_a');
  });

  test('Cykliczność bez ustawień bierze dzień z daty pierwszego wykonania (nie na sztywno 10. / wtorek)', () => {
    const { f } = fresh();
    const weekly = f.createTask({ title: 'W', recurrence: 'WEEKLY', dueDate: '2026-12-04' }).task; // piątek
    assert.equal(weekly.recurrenceRule.weekday, 5);
    const monthly = f.createTask({ title: 'M', recurrence: 'MONTHLY', dueDate: '2026-12-17' }).task;
    assert.equal(monthly.recurrenceRule.day, 17);
  });

  test('Czekam na: obiekt waitingFor ma zawsze ten sam kształt', () => {
    const { f } = fresh();
    const { task } = f.createTask({ title: 'Blok', isWaiting: true, waitingPersonId: 'per_a', waitingFollowUp: '2026-12-05' });
    assert.equal(task.status, 'WAITING_FOR');
    assert.deepEqual(Object.keys(task.waitingFor).sort(), ['followUpDate', 'personId', 'reason', 'sinceISO']);
    assert.equal(task.waitingFor.followUpDate, '2026-12-05');
  });

  test('Formularz PiP używa wspólnego wyboru osoby (aliasy + dodawanie) i nie zaznacza pierwszej osoby', () => {
    assert.ok(html.includes('id="pipNtPersonSearch"'), 'Brak wyszukiwarki osoby w PiP');
    assert.ok(html.includes("renderPersonDropdown(prefix, doc)"), 'PiP nie korzysta ze wspólnego wyboru osoby');
    assert.ok(!html.includes('id="pipNtPersonId" class'), 'W PiP nie może być listy select z osobą');
    assert.ok(!html.includes('id="pipWfPersonSelect"'), 'W PiP „Czekam na” nie może być listy select z osobą');
    assert.ok(html.includes('id="pipNtRecurrenceMonthlyRule"'), 'Brak pełnych ustawień cykliczności w PiP');
    assert.ok(html.includes('id="pipNtAsapBtn"'), 'Brak przycisku ASAP w PiP');
  });

  test('Okienko PiP nie zmienia danych bez podłączonej bazy i nie używa confirm()', () => {
    const start = html.indexOf('function completeActiveTaskFromPiP(');
    const end = html.indexOf('function renderPiPContent(');
    const pipActions = html.slice(start, end);
    assert.ok(pipActions.includes('ensureDbFromPiP()'), 'Akcje PiP muszą sprawdzać podłączenie bazy');
    assert.ok(!/\bconfirm\(/.test(pipActions), 'Akcje PiP nie mogą używać confirm()');
  });
});

describe('Lista „Wszystkie zadania”: filtry wielokrotnego wyboru i zapisane widoki', () => {
  const db = {
    tasks: [
      { id: 'a', title: 'Raport', status: 'TODO', urgencyTag: 'URGENT', importance: 'IMPORTANT', isAsap: true, dueDate: '2026-11-30', personId: 'per_a', categoryId: 'cat_a' },
      { id: 'b', title: 'Analiza', status: 'TODO', urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT', dueDate: '2026-12-02', personId: null, categoryId: null },
      { id: 'c', title: 'Stare', status: 'DONE', urgencyTag: 'NOT_URGENT', importance: 'IMPORTANT', dueDate: null, personId: 'per_a', categoryId: 'cat_a' }
    ],
    people: [{ id: 'per_a', canonicalName: 'Ala', aliases: [] }], categories: [{ id: 'cat_a', name: 'A' }], timeLogs: [], calendarEvents: []
  };
  const f = loadFokus({ today: '2026-12-01', db });
  const ids = (state) => f.filterAllTasks(db.tasks, { search: '', filters: { ...f.ALL_TASKS_EMPTY_FILTERS(), ...state } }, '2026-12-01').map(t => t.id);

  test('Kilka wartości w jednym filtrze działa jak LUB', () => {
    assert.deepEqual(ids({ status: ['TODO', 'DONE'] }), ['a', 'b', 'c']);
    assert.deepEqual(ids({ urgency: ['ASAP', 'NOT_URGENT'] }), ['a', 'b', 'c']);
  });

  test('Filtry „Bez osoby” i „Bez kategorii”', () => {
    assert.deepEqual(ids({ personIds: [''] }), ['b']);
    assert.deepEqual(ids({ categoryIds: [''] }), ['b']);
  });

  test('Filtr terminu po odliczaniu dni roboczych', () => {
    assert.deepEqual(ids({ deadline: ['OVERDUE'] }), ['a']);
    assert.deepEqual(ids({ deadline: ['D0_1'] }), ['b']);
    assert.deepEqual(ids({ deadline: ['NONE'] }), ['c']);
  });

  test('Zapisane widoki są przechowywane w pliku bazy i mają bezpieczną wartość domyślną', () => {
    const { normalizeDatabase } = loadFokus();
    assert.equal(JSON.stringify(normalizeDatabase({ tasks: [] }).savedTaskViews), '[]');
    assert.ok(html.includes('function confirmSaveTaskView('));
    assert.ok(html.includes('function applyTaskView('));
  });
});

describe('Kalendarz: pełne kwadranse', () => {
  const { snapTimeToQuarter, snapMinutesToQuarter } = loadFokus();

  test('Godziny są zaokrąglane do najbliższego kwadransa', () => {
    assert.equal(snapTimeToQuarter('09:07'), '09:00');
    assert.equal(snapTimeToQuarter('09:08'), '09:15');
    assert.equal(snapTimeToQuarter('10:53'), '11:00');
    assert.equal(snapTimeToQuarter('23:59'), '23:45');
    assert.equal(snapTimeToQuarter(''), '');
  });

  test('Czas trwania jest wielokrotnością 15 min (min. 15)', () => {
    assert.equal(snapMinutesToQuarter(5), 15);
    assert.equal(snapMinutesToQuarter(50), 45);
    assert.equal(snapMinutesToQuarter(53), 60);
    assert.equal(snapMinutesToQuarter('90'), 90);
  });

  test('Pole godziny wygląda jak dawniej (--:--), a lista ma wyłącznie kwadranse: 00 na górze, 45 na dole', () => {
    assert.ok(!html.includes('type="time"'), 'Natywny wybór czasu pokazuje bieżące minuty — nie może go być');
    assert.ok(html.includes('id="cemStartTime" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="--:--"'));
    assert.ok(html.includes('id="cemEndTime" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="--:--"'));
    const f = loadFokus();
    assert.deepEqual([...f.CEM_TIME_OPTIONS.minutes], ['00', '15', '30', '45']);
    assert.equal(f.CEM_TIME_OPTIONS.hours[0], '00');
    assert.equal(f.CEM_TIME_OPTIONS.hours[23], '23');
  });

  test('Wpisana ręcznie godzina jest zaokrąglana do kwadransa', () => {
    const { parseTypedTime } = loadFokus();
    assert.equal(parseTypedTime('12:17'), '12:15');
    assert.equal(parseTypedTime('930'), '09:30');
    assert.equal(parseTypedTime('9'), '09:00');
    assert.equal(parseTypedTime('22.49'), '22:45');
    assert.equal(parseTypedTime('25:00'), '');
    assert.equal(parseTypedTime('abc'), '');
  });

  test('Czas trwania ma krok 15 min', () => {
    assert.ok(html.includes('id="cemDurationMinutes" type="number" min="15" max="480" step="15"'));
  });
});

describe('Narzędzie migracji statusów (release/fokus-migracja-statusow.html)', () => {
  const toolPath = new URL('../release/fokus-migracja-statusow.html', import.meta.url);
  const tool = fs.readFileSync(toolPath, 'utf-8');

  test('Mapowanie w narzędziu jest identyczne z mapowaniem w aplikacji', () => {
    const f = loadFokus();
    for (const [old, expected] of Object.entries({ ASAP: 'URGENT', HIGH: 'URGENT', NORMAL: 'NOT_URGENT', LAST: 'NOT_URGENT' })) {
      assert.ok(tool.includes(`${old}: '${expected}'`), `Narzędzie: ${old} → ${expected}`);
      assert.equal(f.normalizeUrgencyTag(old), expected);
    }
    for (const [old, expected] of Object.entries({ CRITICAL: 'IMPORTANT', HIGH: 'IMPORTANT', NORMAL: 'NOT_IMPORTANT', LOW: 'NOT_IMPORTANT' })) {
      assert.ok(tool.includes(`${old}: '${expected}'`), `Narzędzie: ${old} → ${expected}`);
      assert.equal(f.normalizeImportance(old), expected);
    }
  });

  test('Narzędzie nie modyfikuje historii zmian (auditLog)', () => {
    assert.ok(!/auditLog\s*=/.test(tool), 'Narzędzie nie może nadpisywać auditLog');
  });

  test('Baza demo jest już w nowym formacie', () => {
    const demo = JSON.parse(fs.readFileSync(new URL('../release/fokus-db-demo.json', import.meta.url), 'utf-8'));
    demo.tasks.forEach(t => {
      assert.ok(['URGENT', 'NOT_URGENT'].includes(t.urgencyTag), t.title);
      assert.ok(['IMPORTANT', 'NOT_IMPORTANT'].includes(t.importance), t.title);
      assert.equal(typeof t.isAsap, 'boolean');
    });
  });
});

describe('Wykonane kroki milowe: ustawienie wyświetlania', () => {
  const { arrangeMilestonesForDisplay, normalizeDatabase } = loadFokus();
  const steps = [
    { id: 'm1', title: 'zadanie 1', isDone: true },
    { id: 'm2', title: 'zadanie 2', isDone: true },
    { id: 'm3', title: 'zadanie 3', isDone: false },
    { id: 'm4', title: 'zadanie 4', isDone: true }
  ];
  const ids = list => [...list].map(m => m.id);

  test('Zwiń na dole: do zrobienia na górze, wykonane w zwiniętej grupie (w oryginalnej kolejności)', () => {
    const r = arrangeMilestonesForDisplay(steps, 'COLLAPSE', new Set());
    assert.deepEqual(ids(r.visible), ['m3']);
    assert.deepEqual(ids(r.doneGroup), ['m1', 'm2', 'm4']);
    assert.equal(r.nextId, 'm3');
  });

  test('Przenieś na koniec: wykonane pod krokami do zrobienia', () => {
    const r = arrangeMilestonesForDisplay(steps, 'END', new Set());
    assert.deepEqual(ids(r.visible), ['m3', 'm1', 'm2', 'm4']);
    assert.equal(r.doneGroup.length, 0);
  });

  test('Bez zmian: kolejność oryginalna', () => {
    assert.deepEqual(ids(arrangeMilestonesForDisplay(steps, 'KEEP', new Set()).visible), ['m1', 'm2', 'm3', 'm4']);
  });

  test('Świeżo odhaczony krok zostaje chwilę na swoim miejscu', () => {
    const r = arrangeMilestonesForDisplay(steps, 'COLLAPSE', new Set(['m2']));
    assert.deepEqual(ids(r.visible), ['m2', 'm3']);
    assert.deepEqual(ids(r.doneGroup), ['m1', 'm4']);
  });

  test('Odznaczony krok wraca na swoją pozycję (dane nie są przestawiane)', () => {
    const unchecked = steps.map(m => m.id === 'm2' ? { ...m, isDone: false } : m);
    const r = arrangeMilestonesForDisplay(unchecked, 'COLLAPSE', new Set());
    assert.deepEqual(ids(r.visible), ['m2', 'm3']);
    assert.equal(r.nextId, 'm2');
    assert.deepEqual(ids(steps), ['m1', 'm2', 'm3', 'm4']);
  });

  test('Domyślne ustawienie to „Zwiń na dole”, a w Ustawieniach są 3 opcje', () => {
    assert.equal(normalizeDatabase({ tasks: [] }).completedStepsMode, 'COLLAPSE');
    assert.equal(normalizeDatabase({ tasks: [], completedStepsMode: 'XYZ' }).completedStepsMode, 'COLLAPSE');
    for (const v of ['COLLAPSE', 'END', 'KEEP']) {
      assert.ok(html.includes(`name="settingsStepsMode" value="${v}"`), `Brak opcji ${v} w Ustawieniach`);
    }
  });
});

describe('Audyt UX: praca bez internetu i ikony', () => {
  test('Fokus.html nie pobiera niczego z internetu (style i czcionki wbudowane)', () => {
    const withoutComments = html.replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/https?:\/\//.test(withoutComments), 'W pliku nie może być adresów zewnętrznych');
    assert.ok(!/fetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(html), 'Aplikacja nie może wysyłać zapytań sieciowych');
    assert.ok(html.includes('<style id="fokus-tailwind">') && html.includes('/* FOKUS-TAILWIND:END */'));
    assert.ok(html.length > 0 && html.indexOf('.grid{') !== -1 || html.indexOf('.grid{display:grid}') !== -1, 'Style Tailwind muszą być wbudowane');
  });

  test('Interfejs używa ikon SVG zamiast kolorowych emoji (żaba zostaje)', () => {
    const script = html.slice(html.indexOf('<body'));
    const colorEmoji = script.match(/[\u{1F300}-\u{1FAFF}]|[☀-⛿]️?|[⏩-⏺]/gu) || [];
    const allowed = new Set(['🐸']);
    const offending = colorEmoji.filter(e => !allowed.has(e));
    assert.deepEqual(offending, [], 'Pozostałe emoji: ' + offending.join(' '));
    const f = loadFokus();
    assert.match(f.icon('calendar'), /^<svg class="fk-icon/);
    assert.ok(Object.keys(f.ICON_PATHS).length >= 30);
  });
});

describe('Audyt UX: przerwy, przypomnienia, raporty', () => {
  const f = loadFokus({ today: '2026-12-02' });

  test('Propozycja przerwy jest proporcjonalna do czasu pracy', () => {
    assert.equal(f.suggestBreakMinutes(10), 0);
    assert.equal(f.suggestBreakMinutes(25), 5);
    assert.equal(f.suggestBreakMinutes(45), 10);
    assert.equal(f.suggestBreakMinutes(90), 15);
  });

  test('Przypomnienia „Czekam na”: dziś i zaległe są „do zrobienia”', () => {
    const tasks = [
      { id: 'a', status: 'WAITING_FOR', waitingFor: { followUpDate: '2026-12-01' } },
      { id: 'b', status: 'WAITING_FOR', waitingFor: { followUpDate: '2026-12-02' } },
      { id: 'c', status: 'WAITING_FOR', waitingFor: { followUpDate: '2026-12-09' } },
      { id: 'd', status: 'TODO', waitingFor: { followUpDate: '2026-12-01' } }
    ];
    assert.deepEqual([...f.getDueFollowUps(tasks).map(t => t.id)], ['a', 'b']);
    assert.equal(f.getFollowUpInfo(tasks[0]).overdue, true);
    assert.equal(f.getFollowUpInfo(tasks[1]).isToday, true);
    assert.equal(f.getFollowUpInfo(tasks[3]), null);
  });

  test('Trafność estymacji: szacowany vs. faktyczny czas', () => {
    const tasks = [{ id: 'a', title: 'A', estimatedMinutes: 60 }, { id: 'b', title: 'B', estimatedMinutes: 30 }, { id: 'c', title: 'C', estimatedMinutes: 30 }];
    const logs = [{ taskId: 'a', totalMinutes: 90 }, { taskId: 'b', totalMinutes: 30 }];
    const r = f.computeEstimateAccuracy(tasks, logs);
    assert.equal(r.count, 2);
    assert.equal(r.totalEst, 90);
    assert.equal(r.totalActual, 120);
    assert.equal(r.deviationPct, 33);
    assert.equal(r.worst[0].task.id, 'a');
    assert.equal(f.computeEstimateAccuracy([], []).count, 0);
  });

  test('Plan dnia proponuje najpierw ASAP, potem pilne i ważne, potem bliskie terminy', () => {
    const db = {
      tasks: [
        { id: 'late', status: 'TODO', urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT', dueDate: '2026-12-03' },
        { id: 'q1', status: 'TODO', urgencyTag: 'URGENT', importance: 'IMPORTANT' },
        { id: 'asap', status: 'TODO', urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT', isAsap: true },
        { id: 'mine', status: 'TODO', inMyDay: true, urgencyTag: 'URGENT', importance: 'IMPORTANT' },
        { id: 'wait', status: 'WAITING_FOR', urgencyTag: 'URGENT', importance: 'IMPORTANT' }
      ], people: [], categories: [], timeLogs: [], calendarEvents: []
    };
    const g = loadFokus({ today: '2026-12-02', db });
    assert.deepEqual([...g.getDayPlanSuggestions(5).map(t => t.id)], ['asap', 'q1', 'late']);
  });

  test('W kodzie nie ma już systemowych okienek confirm()/prompt()', () => {
    const script = html.slice(html.indexOf('<script>'));
    assert.ok(!/[^.\w]confirm\(/.test(script), 'confirm() nadal w użyciu');
    assert.ok(!/[^.\w]prompt\(/.test(script), 'prompt() nadal w użyciu');
    assert.ok(html.includes('id="fokusConfirmModal"'));
  });
});

describe('Kalendarz: import pliku .ics', () => {
  const f = loadFokus({ today: '2026-12-02' });
  const ics = [
    'BEGIN:VCALENDAR',
    'BEGIN:VEVENT', 'UID:u1', 'SUMMARY:Status z dostawcą', 'DTSTART;TZID=Central European Standard Time:20261203T091700', 'DTEND;TZID=Central European Standard Time:20261203T100000', 'LOCATION:Sala 204', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:u2', 'SUMMARY:Daily', 'DTSTART:20261130T083000', 'DURATION:PT15M', 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:u3', 'SUMMARY:Urlop', 'DTSTART;VALUE=DATE:20261221', 'DTEND;VALUE=DATE:20261224', 'X-MICROSOFT-CDO-BUSYSTATUS:OOF', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:u4', 'SUMMARY:Urodziny', 'DTSTART;VALUE=DATE:20261210', 'DTEND;VALUE=DATE:20261211', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:u5', 'SUMMARY:Stare', 'DTSTART:20260901T100000', 'DTEND:20260901T110000', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:u2', 'RECURRENCE-ID:20261202T083000', 'SUMMARY:Daily (przesunięte)', 'DTSTART:20261202T090000', 'DTEND:20261202T091500', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:u6', 'SUMMARY:Długi temat z \\, przecinkiem', 'DTSTART:20261204T130000', 'DTEND:20261204T', 'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  test('Spotkania, cykliczne Pn–Pt i urlop „poza biurem” są importowane, reszta pominięta', () => {
    const { events, skipped } = f.parseIcsEvents(ics, '2026-12-02');
    const byUid = Object.fromEntries([...events].map(e => [e.icsUid, e]));
    assert.equal(byUid.u1.startTime, '09:15');
    assert.equal(byUid.u1.endTime, '10:00');
    assert.equal(byUid.u1.durationMinutes, 45);
    assert.equal(byUid.u1.notes, 'Sala 204');
    assert.equal(byUid.u2.recurrence, 'DAILY_WORKDAYS');
    assert.equal(byUid.u2.durationMinutes, 15);
    assert.equal(byUid.u3.type, 'VACATION');
    assert.equal(byUid.u3.endDateISO, '2026-12-23');
    assert.ok(!byUid.u4, 'Całodniowe bez „poza biurem” nie zabierają dnia');
    assert.ok(!byUid.u5, 'Stare pojedyncze spotkania są pomijane');
    assert.equal(skipped.allDay, 1);
    assert.equal(skipped.past, 1);
    assert.equal(skipped.exceptions, 1);
  });

  test('Daty UTC (Z) są przeliczane na czas lokalny', () => {
    const r = f.parseIcsDateTime('20261203T080000Z');
    const local = new Date(Date.UTC(2026, 11, 3, 8, 0, 0));
    assert.equal(r.time, `${String(local.getHours()).padStart(2, '0')}:${String(local.getMinutes()).padStart(2, '0')}`);
  });

  test('Kalendarz pokazuje tydzień jako siatkę Pn–Pt i ma przycisk importu', () => {
    assert.ok(html.includes('id="calendarWeekGrid"'));
    assert.ok(html.includes('lg:grid-cols-5'));
    assert.ok(html.includes('id="icsImportInput"'));
  });
});

describe('Widoki zadań: domyślnie „Aktywne”, przycisk „Ustaw jako domyślny”', () => {
  test('Widoki wbudowane to „Aktywne” i „Czekam na” (bez „Wszystkie”)', () => {
    const f = loadFokus();
    assert.deepEqual([...f.BUILTIN_TASK_VIEWS.map(v => v.name)], ['Aktywne', 'Czekam na']);
    assert.deepEqual([...f.BUILTIN_TASK_VIEWS[0].filters.status], ['TODO', 'IN_PROGRESS', 'WAITING_FOR']);
    assert.ok(!html.includes("name: 'Wszystkie'"));
  });

  test('Domyślny widok: „Aktywne”, chyba że użytkownik wybrał inny; usunięty widok wraca do „Aktywne”', () => {
    const { normalizeDatabase } = loadFokus();
    assert.equal(normalizeDatabase({ tasks: [] }).defaultTaskViewId, 'builtin_active');
    const custom = { id: 'view_x', name: 'ASAP dla szefa', filters: { urgency: ['ASAP'] }, sortBy: 'dueDate', sortDir: 'asc' };
    const withCustom = loadFokus({ db: { tasks: [], savedTaskViews: [custom], defaultTaskViewId: 'view_x' } });
    assert.equal(withCustom.getDefaultTaskView().name, 'ASAP dla szefa');
    const missing = loadFokus({ db: { tasks: [], savedTaskViews: [], defaultTaskViewId: 'view_gone' } });
    assert.equal(missing.getDefaultTaskView().id, 'builtin_active');
  });

  test('Macierz używa dokładnie tych samych filtrów co lista, a start aplikacji ustawia widok domyślny', () => {
    const start = html.indexOf('function renderMatrixBento(');
    const body = html.slice(start, html.indexOf('const q1 = []', start));
    assert.ok(body.includes('filterAllTasks(db.tasks, allTasksState)'));
    assert.ok(!body.includes('statusFilterOn'), 'Macierz nie może mieć osobnej reguły „tylko aktywne”');
    assert.ok(html.includes('id="setDefaultTaskViewBtn"'));
    assert.ok(html.includes('applyDefaultTaskView(); // lista i macierz startują z widoku domyślnego'));
  });
});
