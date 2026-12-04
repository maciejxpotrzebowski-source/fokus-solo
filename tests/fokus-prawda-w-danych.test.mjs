// Pakiet 1/7 „prawda w danych”: Wigilia, etykiety statusu, przywrócenie i cofnięcie ukończenia
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');

function setup(tasks, extra = {}) {
  const db = { tasks, people: [{ id: 'per_a', canonicalName: 'Anna Kowalska', aliases: [] }], categories: [], timeLogs: [], calendarEvents: [], ...extra };
  const api = loadFokus({ today: '2026-12-07', db });
  return { db, api };
}

function task(extra = {}) {
  return { id: 'tsk_1', title: 'Zadanie', status: 'TODO', inMyDay: false, isMyDay: false, auditLog: [{ id: 'log_0', changeType: 'CREATED' }], ...extra };
}

describe('Wigilia jest dniem wolnym od 2025', () => {
  test('Wigilia 2026-12-24 i 2025-12-24 to święto, 2024-12-24 jest dniem roboczym', () => {
    const { isHoliday, getPolishHolidayDetails } = loadFokus();
    assert.equal(isHoliday('2026-12-24'), true);
    assert.equal(isHoliday('2025-12-24'), true);
    assert.equal(isHoliday('2024-12-24'), false);
    assert.equal(getPolishHolidayDetails(2026)['2026-12-24'], 'Wigilia Bożego Narodzenia');
  });

  test('Wigilia: odliczanie 23.12.2026 -> 28.12.2026 pomija 24-27 (1 dzień roboczy)', () => {
    const { countBusinessDays } = loadFokus({ today: '2026-12-23' });
    // 24 (Wigilia), 25, 26 (święta), 27 (niedziela) pominięte; 28 (poniedziałek) = 1 dzień roboczy
    assert.equal(countBusinessDays('2026-12-23', '2026-12-28', new Set(['2026-12-24', '2026-12-25', '2026-12-26'])), 1);
    assert.equal(countBusinessDays('2026-12-23', '2026-12-28'), 1);
  });
});

describe('getStatusLabel', () => {
  test('zwraca etykietę dla 5 statusów (z osobą blokującą dla WAITING_FOR)', () => {
    const { api } = setup([]);
    assert.equal(api.getStatusLabel({ status: 'TODO' }), 'Do zrobienia');
    assert.equal(api.getStatusLabel({ status: 'IN_PROGRESS' }), 'W toku');
    assert.equal(api.getStatusLabel({ status: 'WAITING_FOR', waitingForPersonId: 'per_a' }), 'Czekam na: Anna Kowalska');
    assert.equal(api.getStatusLabel({ status: 'WAITING_FOR', waitingFor: { personId: 'per_a' } }), 'Czekam na: Anna Kowalska');
    assert.equal(api.getStatusLabel({ status: 'DONE' }), 'Ukończone');
    assert.equal(api.getStatusLabel({ status: 'DROPPED' }), 'Porzucone');
  });

  test('wpis o ukończeniu podaje rzeczywisty poprzedni status, nie „W toku”', () => {
    const { db, api } = setup([task({ status: 'TODO' })]);
    api.completeTaskData(db, 'tsk_1');
    assert.equal(db.tasks[0].auditLog[0].oldValue, 'Do zrobienia');
    assert.equal(db.tasks[0].auditLog[0].newValue, 'Ukończone');
  });
});

describe('Przywróć: reopenDoneTaskData', () => {
  test('ukończone zadanie wraca do „Do zrobienia”, bez Mój Dzień, z wpisem w historii', () => {
    const { db, api } = setup([task({ status: 'DONE', completedAt: '2026-12-07T10:00:00Z', completedAtISO: '2026-12-07T10:00:00Z', inMyDay: true, isMyDay: true })]);
    const res = api.reopenDoneTaskData(db, 'tsk_1');
    const t = db.tasks[0];
    assert.ok(res);
    assert.equal(t.status, 'TODO');
    assert.equal(t.completedAt, null);
    assert.equal(t.completedAtISO, null);
    assert.equal(t.inMyDay, false);
    assert.equal(t.isMyDay, false);
    const e = t.auditLog[0];
    assert.deepEqual([e.changeType, e.oldValue, e.newValue, e.reasonComment], ['STATUS_CHANGED', 'Ukończone', 'Do zrobienia', 'Przywrócono do pracy']);
    assert.equal(t.auditLog.length, 2); // append-only
  });

  test('zadanie nieukończone nie jest przywracane (brak fałszywego „odblokowania”)', () => {
    const { db, api } = setup([task({ status: 'WAITING_FOR' })]);
    assert.equal(api.reopenDoneTaskData(db, 'tsk_1'), null);
    assert.equal(db.tasks[0].auditLog.length, 1);
  });

  test('przywrócenie usuwa klon cykliczny bez historii', () => {
    const { db, api } = setup([task({ recurrence: 'WEEKLY', dueDate: '2026-12-07' })]);
    const done = api.completeTaskData(db, 'tsk_1');
    assert.equal(db.tasks.length, 2);
    assert.equal(db.tasks.find(t => t.id === 'tsk_1').recurrenceNextTaskId, done.clone.id);
    const res = api.reopenDoneTaskData(db, 'tsk_1');
    assert.equal(res.cloneResult, 'REMOVED');
    assert.equal(db.tasks.length, 1);
    assert.equal(db.tasks[0].recurrenceNextTaskId, undefined);
  });

  test('przywrócenie zostawia klon z sesją i czyści wskaźnik', () => {
    const { db, api } = setup([task({ recurrence: 'WEEKLY', dueDate: '2026-12-07' })]);
    const done = api.completeTaskData(db, 'tsk_1');
    db.timeLogs.push({ id: 'ses_1', taskId: done.clone.id, totalMinutes: 25 });
    const res = api.reopenDoneTaskData(db, 'tsk_1');
    assert.equal(res.cloneResult, 'KEPT');
    assert.equal(db.tasks.length, 2);
    assert.equal(db.tasks.find(t => t.id === 'tsk_1').recurrenceNextTaskId, undefined);
  });

  test('przywrócenie zostawia klon z własnym wpisem w historii', () => {
    const { db, api } = setup([task({ recurrence: 'WEEKLY', dueDate: '2026-12-07' })]);
    const done = api.completeTaskData(db, 'tsk_1');
    done.clone.auditLog.unshift({ id: 'log_x', changeType: 'MANUAL_NOTE', reasonComment: 'x' });
    assert.equal(api.reopenDoneTaskData(db, 'tsk_1').cloneResult, 'KEPT');
    assert.equal(db.tasks.length, 2);
  });
});

describe('Cofnij ukończenie: undoCompleteTaskData', () => {
  test('przywraca status, Mój Dzień i kolejność; dwa wpisy w historii (append-only)', () => {
    const { db, api } = setup([task({ status: 'IN_PROGRESS', inMyDay: true, isMyDay: true, myDayOrder: 2 })]);
    const done = api.completeTaskData(db, 'tsk_1');
    const t = db.tasks[0];
    assert.equal(t.status, 'DONE');
    const res = api.undoCompleteTaskData(db, 'tsk_1', done.snapshot);
    assert.ok(res);
    assert.equal(t.status, 'IN_PROGRESS');
    assert.equal(t.inMyDay, true);
    assert.equal(t.isMyDay, true);
    assert.equal(t.myDayOrder, 2);
    assert.equal(t.completedAt, null);
    assert.equal(t.auditLog.length, 3);
    assert.deepEqual([t.auditLog[0].oldValue, t.auditLog[0].newValue, t.auditLog[0].reasonComment], ['Ukończone', 'W toku', 'Cofnięto ukończenie']);
    assert.deepEqual([t.auditLog[1].oldValue, t.auditLog[1].newValue], ['W toku', 'Ukończone']); // wpis o ukończeniu zostaje
    assert.equal(t.auditLog[2].changeType, 'CREATED');
  });

  test('zadanie, które czekało, wraca do „Czekam na” z danymi osoby', () => {
    const wf = { personId: 'per_a', reason: 'wsad', sinceISO: '2026-12-01T08:00:00Z' };
    const { db, api } = setup([task({ status: 'WAITING_FOR', waitingFor: wf, waitingForPersonId: 'per_a', waitingForReason: 'wsad', waitingSince: wf.sinceISO })]);
    const done = api.completeTaskData(db, 'tsk_1');
    assert.equal(db.tasks[0].auditLog[0].oldValue, 'Czekam na: Anna Kowalska');
    api.undoCompleteTaskData(db, 'tsk_1', done.snapshot);
    const t = db.tasks[0];
    assert.equal(t.status, 'WAITING_FOR');
    assert.equal(t.waitingForPersonId, 'per_a');
    assert.equal(JSON.stringify(t.waitingFor), JSON.stringify(wf));
    assert.equal(t.auditLog[0].newValue, 'Czekam na: Anna Kowalska');
  });

  test('cofnięcie usuwa klon cykliczny bez historii', () => {
    const { db, api } = setup([task({ recurrence: 'WEEKLY', dueDate: '2026-12-07', inMyDay: true, isMyDay: true, myDayOrder: 1 })]);
    const done = api.completeTaskData(db, 'tsk_1');
    assert.equal(db.tasks.length, 2);
    const res = api.undoCompleteTaskData(db, 'tsk_1', done.snapshot);
    assert.equal(res.cloneResult, 'REMOVED');
    assert.equal(db.tasks.length, 1);
  });

  test('cofnięcie szanuje limit 6 w Mój Dzień', () => {
    const others = Array.from({ length: 6 }, (_, i) => task({ id: 'tsk_o' + i, status: 'TODO', inMyDay: true, isMyDay: true, myDayOrder: i + 1 }));
    const { db, api } = setup([task({ status: 'TODO', inMyDay: true, isMyDay: true, myDayOrder: 7 }), ...others]);
    const done = api.completeTaskData(db, 'tsk_1');
    const res = api.undoCompleteTaskData(db, 'tsk_1', done.snapshot);
    assert.equal(res.myDayRestored, false);
    assert.equal(db.tasks[0].inMyDay, false);
    assert.equal(db.tasks[0].status, 'TODO');
  });

  test('przeterminowane cofnięcie (zadanie ukończone ponownie lub już cofnięte) nic nie zmienia', () => {
    const { db, api } = setup([task()]);
    const done = api.completeTaskData(db, 'tsk_1');
    assert.ok(api.undoCompleteTaskData(db, 'tsk_1', done.snapshot));
    assert.equal(api.undoCompleteTaskData(db, 'tsk_1', done.snapshot), null);
    assert.equal(db.tasks[0].auditLog.length, 3);
  });
});

describe('Zapis i wskaźniki w kodzie aplikacji', () => {
  test('zadne oldValue nie jest na sztywno „W toku”', () => {
    assert.equal((html.match(/oldValue: 'W toku'/g) || []).length, 0);
  });

  test('beforeunload ostrzega także po nieudanym zapisie (hasUnsavedChanges)', () => {
    assert.match(html, /if \(saveTimer \|\| hasUnsavedChanges\)/);
    assert.match(html, /ponowię za 5 s/);
  });

  test('akcja REOPEN dla ukończonego zadania nie idzie przez unblockWaitingTask', () => {
    assert.doesNotMatch(html, /action === 'REOPEN'\) unblockWaitingTask/);
    assert.match(html, /reopenDoneTask\(taskId\)/);
  });
});
