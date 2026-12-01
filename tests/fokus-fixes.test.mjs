// Testy regresyjne poprawek z audytu 2026-12-01 — na prawdziwym kodzie z release/Fokus.html
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');

function makeTask(extra = {}) {
  return { id: 'tsk_t', title: 'T', urgencyTag: 'NORMAL', importance: 'HIGH', dueDate: null, originalDueDate: null, auditLog: [], ...extra };
}

describe('Dupochron: jedna funkcja zmiany terminu / pilności / ważności', () => {
  test('Zmiana samej pilności w zadaniu bez terminu NIE ustawia terminu na dziś', () => {
    const { applyTaskPriorityChanges } = loadFokus({ today: '2026-12-01' });
    const t = makeTask();
    // tak jak w oknie Dupochronu: puste pole daty => null
    const n = applyTaskPriorityChanges(t, { dueDate: null, urgencyTag: 'ASAP', importance: 'HIGH' }, {});
    assert.equal(n, 1);
    assert.equal(t.dueDate, null);
    assert.equal(t.urgencyTag, 'ASAP');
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
    applyTaskPriorityChanges(t, { dueDate: '2026-12-03', importance: 'NORMAL' }, { personId: null });
    assert.equal(t.auditLog.length, 2);
    t.auditLog.forEach(l => {
      assert.equal(l.initiatedByPersonId, null);
      assert.equal(l.reasonComment, 'Zmiana bez podania powodu');
    });
  });

  test('Brak zmian = brak wpisów w historii', () => {
    const { applyTaskPriorityChanges } = loadFokus();
    const t = makeTask({ dueDate: '2026-12-01', originalDueDate: '2026-12-01' });
    assert.equal(applyTaskPriorityChanges(t, { dueDate: '2026-12-01', urgencyTag: 'NORMAL', importance: 'HIGH' }, {}), 0);
    assert.equal(t.auditLog.length, 0);
  });

  test('W Fokus.html termin/pilność/ważność zmienia wyłącznie applyTaskPriorityChanges', () => {
    const assignments = html.match(/\b\w+\.(dueDate|urgencyTag|importance) = /g) || [];
    // dozwolone tylko 3 przypisania wewnątrz applyTaskPriorityChanges (t.dueDate / t.urgencyTag / t.importance)
    assert.equal(assignments.length, 3, 'Znaleziono przypisania: ' + assignments.join(', '));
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
