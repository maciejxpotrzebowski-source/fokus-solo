// Cele kwartalne: model danych, kwartaly, wybor celu, historia zmian, dziedziczenie przez cykle, raport celow
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadFokus } from './load-fokus.mjs';

// tablice z kontekstu vm maja inny prototyp - kopiujemy do tablic z tego kontekstu przed deepEqual
const A = (x) => Array.from(x);

function setup(extra = {}) {
  const db = { tasks: [], people: [], categories: [], timeLogs: [], calendarEvents: [], goals: [], ...extra };
  return { db, api: loadFokus({ today: '2026-12-07', db }) };
}
const goal = (id, extra = {}) => ({ id, name: 'Cel ' + id, quarter: '2026-Q4', status: 'ACTIVE', notes: '', createdAt: '2026-10-01T08:00:00.000Z', ...extra });

describe('cele kwartalne: migracja', () => {
  test('cel: baza bez goals dostaje pusta tablice, zadania bez goalId sie nie zmieniaja', () => {
    const { api } = setup();
    const raw = { tasks: [{ id: 'tsk_1', title: 'A', status: 'TODO', auditLog: [], milestones: [] }] };
    const out = api.normalizeDatabase(JSON.parse(JSON.stringify(raw)));
    assert.deepEqual(A(out.goals), []);
    assert.equal('goalId' in out.tasks[0], false);
    assert.deepEqual(A(api.DEFAULT_DB.goals), []);
  });

  test('cel: brak statusu i notatek -> ACTIVE i pusty tekst, nieznany status tez ACTIVE', () => {
    const { api } = setup();
    const out = api.normalizeDatabase({ tasks: [], goals: [{ id: 'goal_1', name: 'X', quarter: '2026-Q4' }, { id: 'goal_2', name: 'Y', status: 'DZIWNY', notes: 'n' }, { id: 'goal_3', name: 'Z', status: 'DONE' }] });
    assert.equal(out.goals[0].status, 'ACTIVE');
    assert.equal(out.goals[0].notes, '');
    assert.equal(out.goals[1].status, 'ACTIVE');
    assert.equal(out.goals[1].notes, 'n');
    assert.equal(out.goals[2].status, 'DONE');
  });
});

describe('cele kwartalne: kwartaly', () => {
  test('getQuarterKey: granice kwartalow bez przesuniecia UTC', () => {
    const { api } = setup();
    assert.equal(api.getQuarterKey('2026-03-31'), '2026-Q1');
    assert.equal(api.getQuarterKey('2026-04-01'), '2026-Q2');
    assert.equal(api.getQuarterKey('2026-12-31'), '2026-Q4');
    assert.equal(api.getQuarterKey('2027-01-01'), '2027-Q1');
    assert.equal(api.getQuarterKey('2026-09-30'), '2026-Q3');
    assert.equal(api.getQuarterKey(''), '');
  });

  test('formatQuarterLabel i wybor kwartalow celu (4 wstecz, 1 w przod, obecna wartosc)', () => {
    const { api } = setup();
    assert.equal(api.formatQuarterLabel('2026-Q4'), 'Q4 2026');
    assert.equal(api.shiftQuarterKey('2026-Q4', 1), '2027-Q1');
    assert.equal(api.shiftQuarterKey('2026-Q1', -1), '2025-Q4');
    assert.deepEqual(A(api.getGoalQuarterChoices(null, '2026-12-07')), ['2025-Q4', '2026-Q1', '2026-Q2', '2026-Q3', '2026-Q4', '2027-Q1']);
    assert.ok(api.getGoalQuarterChoices('2024-Q2', '2026-12-07').includes('2024-Q2'));
  });
});

describe('cele kwartalne: wybor i referencje', () => {
  test('getGoalPickerOptions: tylko aktywne, grupy po kwartale od najnowszego, zamkniety cel zadania obecny', () => {
    const { api } = setup();
    const goals = [goal('a', { quarter: '2026-Q3' }), goal('b', { quarter: '2026-Q4' }), goal('c', { quarter: '2026-Q4', status: 'DONE' }), goal('d', { quarter: '2026-Q2', status: 'NOT_DONE' })];
    const plain = api.getGoalPickerOptions(goals, null);
    assert.deepEqual(A(plain.map(g => g.quarter)), ['2026-Q4', '2026-Q3']);
    assert.deepEqual(A(plain.flatMap(g => g.goals.map(x => x.id))), ['b', 'a']);
    const withClosed = api.getGoalPickerOptions(goals, 'd');
    assert.deepEqual(A(withClosed.map(g => g.quarter)), ['2026-Q4', '2026-Q3', '2026-Q2']);
    assert.ok(withClosed[2].goals.some(g => g.id === 'd'));
  });

  test('getGoal zwraca zastepniki, a getGoalReferences liczy zadania celu', () => {
    const { api, db } = setup({ goals: [goal('g1')], tasks: [{ id: 't1', goalId: 'g1' }, { id: 't2', goalId: 'g1' }, { id: 't3' }] });
    assert.equal(api.getGoal('g1').name, 'Cel g1');
    assert.equal(api.getGoal(null).name, 'Bez celu');
    assert.equal(api.getGoal('nie_ma').name, 'Nieznany cel');
    assert.equal(api.getGoalReferences(db, 'g1'), 2);
    assert.equal(api.getGoalReferences(db, 'g2'), 0);
  });
});

describe('cele kwartalne: historia zmian', () => {
  test('setTaskGoal: wpis GOAL_CHANGED z id (nie nazwa) na poczatku, brak wpisu bez zmiany', () => {
    const { api } = setup({ goals: [goal('g1'), goal('g2')] });
    const t = { id: 't1', auditLog: [{ id: 'l0', changeType: 'CREATED' }] };
    assert.equal(api.setTaskGoal(t, 'g1'), 1);
    assert.equal(t.goalId, 'g1');
    assert.equal(t.auditLog.length, 2);
    assert.equal(t.auditLog[0].changeType, 'GOAL_CHANGED');
    assert.equal(t.auditLog[0].fieldChanged, 'Cel');
    assert.equal(t.auditLog[0].oldValue, null);
    assert.equal(t.auditLog[0].newValue, 'g1');
    assert.equal(t.auditLog[1].id, 'l0');
    assert.equal(api.setTaskGoal(t, 'g1'), 0);
    assert.equal(t.auditLog.length, 2);
    assert.equal(api.setTaskGoal(t, 'g2'), 1);
    assert.equal(t.auditLog[0].oldValue, 'g1');
    assert.equal(api.setTaskGoal(t, ''), 1);
    assert.equal(t.goalId, null);
    assert.equal(t.auditLog[0].newValue, null);
    assert.equal(t.auditLog.length, 4);
    assert.equal(t.auditLog[3].id, 'l0');
  });

  test('formatAuditValue dla GOAL_CHANGED: nazwa celu albo Bez celu', () => {
    const { api } = setup({ goals: [goal('g1', { name: 'Raport marz' })] });
    const log = { changeType: 'GOAL_CHANGED' };
    assert.equal(api.formatAuditValue(log, 'g1'), 'Raport marz');
    assert.equal(api.formatAuditValue(log, null), 'Bez celu');
  });
});

describe('cele kwartalne: tworzenie i cykle', () => {
  test('createTask z goalId i bez (bez dodatkowego wpisu w historii)', () => {
    const { api } = setup({ goals: [goal('g1')] });
    const a = api.createTask({ title: 'Z celem', goalId: 'g1' });
    const b = api.createTask({ title: 'Bez celu' });
    assert.equal(a.task.goalId, 'g1');
    assert.equal(b.task.goalId, null);
    assert.equal(a.task.auditLog.every(l => l.changeType !== 'GOAL_CHANGED'), true);
  });

  test('klon cykliczny i dodatkowy cykl dziedzicza goalId', () => {
    const { api, db } = setup({ goals: [goal('g1')] });
    const t = api.createTask({ title: 'Marza', goalId: 'g1', recurrence: 'WEEKLY', dueDate: '2026-12-08' }).task;
    const done = api.completeTaskData(db, t.id);
    assert.ok(done && done.clone);
    assert.equal(done.clone.goalId, 'g1');
    const extra = api.createExtraCycle(t.id);
    assert.equal(extra.goalId, 'g1');
  });
});

describe('cele kwartalne: raport celu', () => {
  const tasks = [
    { id: 't1', goalId: 'g1', status: 'DONE', completedAt: '2026-12-03T10:00:00', title: 'Wykonane w okresie' },
    { id: 't2', goalId: 'g1', status: 'DONE', completedAt: '2026-11-03T10:00:00', title: 'Wykonane poza okresem' },
    { id: 't3', goalId: 'g2', status: 'TODO', title: 'Tylko sesje' },
    { id: 't4', goalId: 'g3', status: 'DONE', completedAt: '2026-10-03T10:00:00', title: 'Stare' },
    { id: 't5', status: 'DONE', completedAt: '2026-12-03T10:00:00', title: 'Bez celu' }
  ];
  const logs = [
    { id: 's1', taskId: 't1', date: '2026-12-03', totalMinutes: 30 },
    { id: 's2', taskId: 't2', date: '2026-11-03', totalMinutes: 50 },
    { id: 's3', taskId: 't3', date: '2026-12-04', totalMinutes: 90 },
    { id: 's4', taskId: 't5', date: '2026-12-04', totalMinutes: 15 },
    { id: 's5', taskId: 't3', date: '2026-12-05', totalMinutes: 0 }
  ];
  const goals = [goal('g1'), goal('g2'), goal('g3'), goal('g4')];

  test('raport celow: okres - ukonczone zadania i sesje tylko z okresu, sortowanie po czasie, cel bez danych pominiety', () => {
    const { api } = setup();
    const rep = api.computeGoalReport(goals, tasks, logs, { from: '2026-12-01', to: '2026-12-31' });
    assert.deepEqual(A(rep.map(r => r.goal.id)), ['g2', 'g1']);
    assert.equal(rep[0].minutes, 90);
    assert.equal(rep[0].doneTasks.length, 0);
    assert.equal(rep[1].minutes, 30);
    assert.deepEqual(A(rep[1].doneTasks.map(t => t.id)), ['t1']);
  });

  test('raport celow: cala historia (from null) obejmuje wszystko, a cel z samym ukonczonym zadaniem bez sesji jest widoczny', () => {
    const { api } = setup();
    const rep = api.computeGoalReport(goals, tasks, logs, { from: null, to: null });
    assert.deepEqual(A(rep.map(r => r.goal.id)), ['g2', 'g1', 'g3']);
    assert.equal(rep.find(r => r.goal.id === 'g1').minutes, 80);
    assert.equal(rep.find(r => r.goal.id === 'g1').doneTasks.length, 2);
    assert.equal(rep.find(r => r.goal.id === 'g3').minutes, 0);
  });
});
