// Pakiet 6/7: serie zadań cyklicznych (seriesId, dodatkowe cykle, raport serii)
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadFokus } from './load-fokus.mjs';

function mk(extra = {}) {
  return { id: 'tsk_1', title: 'Marża', status: 'TODO', recurrence: 'MONTHLY', personId: 'per_a', requesterPersonId: 'per_a',
    createdAtISO: '2026-10-01T08:00:00.000Z', estimatedMinutes: 60, auditLog: [{ id: 'l', changeType: 'CREATED' }], milestones: [], ...extra };
}
function setup(tasks, timeLogs = []) {
  const db = { tasks, people: [{ id: 'per_a', canonicalName: 'Anna', aliases: [] }], categories: [], timeLogs, calendarEvents: [] };
  return { db, api: loadFokus({ today: '2026-12-07', db }) };
}

describe('seriesId: uzupelnianie starych danych', () => {
  test('grupuje po tytule (bez wielkosci liter i spacji), recurrence i osobie; seriesId = najwczesniejsze zadanie', () => {
    const { api } = setup([]);
    const tasks = [
      mk({ id: 'tsk_3', title: ' marża ', createdAtISO: '2026-12-01T08:00:00.000Z' }),
      mk({ id: 'tsk_1' }),
      mk({ id: 'tsk_2', title: 'MARŻA', createdAtISO: '2026-11-01T08:00:00.000Z' }),
      mk({ id: 'tsk_4', title: 'Marża', recurrence: 'WEEKLY', createdAtISO: '2026-09-01T08:00:00.000Z' }),
      mk({ id: 'tsk_5', personId: 'per_b', requesterPersonId: 'per_b', createdAtISO: '2026-08-01T08:00:00.000Z' })
    ];
    api.backfillSeriesIds(tasks);
    assert.deepEqual(tasks.map(t => t.seriesId), ['tsk_1', 'tsk_1', 'tsk_1', 'tsk_4', 'tsk_5']);
  });

  test('normalizeDatabase jest idempotentne i nie zmienia innych pol; zadania bez recurrence nietkniete', () => {
    const { api } = setup([]);
    const raw = { tasks: [mk({ id: 'tsk_1' }), mk({ id: 'tsk_2', createdAtISO: '2026-11-01T08:00:00.000Z' }), mk({ id: 'tsk_9', title: 'Inne', recurrence: 'NONE' }), mk({ id: 'tsk_8', title: 'Bez pola', recurrence: undefined })] };
    const first = api.normalizeDatabase(JSON.parse(JSON.stringify(raw)));
    assert.equal(first.tasks[0].seriesId, 'tsk_1');
    assert.equal(first.tasks[1].seriesId, 'tsk_1');
    assert.equal('seriesId' in first.tasks[2], false);
    assert.equal('seriesId' in first.tasks[3], false);
    const snapshot = JSON.stringify(first.tasks);
    const second = api.normalizeDatabase(JSON.parse(JSON.stringify(first)));
    assert.equal(JSON.stringify(second.tasks), snapshot);
    // poza seriesId nic sie nie zmienilo wzgledem samego normalizeTask
    const plain = api.normalizeDatabase(JSON.parse(JSON.stringify({ tasks: [mk({ id: 'tsk_1' })] }))).tasks[0];
    const { seriesId, ...rest } = plain;
    const base = api.normalizeTask(mk({ id: 'tsk_1' }));
    assert.deepEqual(rest, base);
  });

  test('istniejacy seriesId w grupie jest zachowany i przejmowany przez stare zadania bez pola', () => {
    const { api } = setup([]);
    const tasks = [mk({ id: 'tsk_new', seriesId: 'tsk_1', createdAtISO: '2026-12-01T08:00:00.000Z' }), mk({ id: 'tsk_old', createdAtISO: '2026-11-01T08:00:00.000Z' })];
    api.backfillSeriesIds(tasks);
    assert.deepEqual(tasks.map(t => t.seriesId), ['tsk_1', 'tsk_1']);
  });
});

describe('seriesId: nowe cykle', () => {
  test('klon po ukonczeniu dziedziczy seriesId, a pierwsze zadanie dostaje seriesId = swoje id', () => {
    const { db, api } = setup([mk({ id: 'tsk_1', dueDate: '2026-12-10' })]);
    const r = api.completeTaskData(db, 'tsk_1');
    assert.equal(r.task.seriesId, 'tsk_1');
    assert.equal(r.clone.seriesId, 'tsk_1');
    assert.notEqual(r.clone.id, 'tsk_1');
    assert.equal(r.clone.isExtraCycle, undefined);
    const r2 = api.completeTaskData(db, r.clone.id);
    assert.equal(r2.clone.seriesId, 'tsk_1');
  });
});

describe('Seria: dodatkowy cykl', () => {
  test('tworzy zadanie bez terminu, poza Moj Dzien, z seriesId i isExtraCycle; harmonogram serii bez zmian', () => {
    const src = mk({ id: 'tsk_1', dueDate: '2026-12-31', categoryId: 'cat_x', importance: 'NOT_IMPORTANT', urgencyTag: 'URGENT', estimatedMinutes: 90, inMyDay: true,
      milestones: [{ id: 'm1', title: 'Krok A', isDone: true }, { id: 'm2', title: 'Krok B', isDone: false }] });
    const { db, api } = setup([src]);
    const t = api.createExtraCycle('tsk_1');
    assert.ok(t);
    assert.equal(t.seriesId, 'tsk_1');
    assert.equal(t.isExtraCycle, true);
    assert.equal(t.recurrence, 'NONE');
    assert.equal(t.dueDate, null);
    assert.equal(t.inMyDay, false);
    assert.equal(t.title, 'Marża');
    assert.equal(t.requesterPersonId, 'per_a');
    assert.equal(t.categoryId, 'cat_x');
    assert.equal(t.importance, 'NOT_IMPORTANT');
    assert.equal(t.urgencyTag, 'URGENT');
    assert.equal(t.estimatedMinutes, 90);
    assert.deepEqual(t.milestones.map(m => [m.title, m.isDone]), [['Krok A', false], ['Krok B', false]]);
    assert.equal(t.auditLog[t.auditLog.length - 1].changeType, 'CREATED');
    assert.equal(t.auditLog[t.auditLog.length - 1].reasonComment, 'Dodatkowy cykl serii');
    assert.equal(db.tasks[0].id, t.id);
    assert.equal(src.dueDate, '2026-12-31');
    assert.equal(src.recurrence, 'MONTHLY');
  });

  test('zadanie spoza serii i bez cyklu nie ma dodatkowego cyklu', () => {
    const { api } = setup([mk({ id: 'tsk_1', recurrence: 'NONE' })]);
    assert.equal(api.createExtraCycle('tsk_1'), null);
  });
});

describe('computeSeriesReport', () => {
  const log = (id, taskId, date, min) => ({ id, taskId, date, totalMinutes: min });
  const tasks = () => [
    mk({ id: 't1', seriesId: 't1', status: 'DONE', completedAt: '2026-10-15T10:00:00.000Z', estimatedMinutes: 60, createdAtISO: '2026-10-01T08:00:00.000Z' }),
    mk({ id: 't2', seriesId: 't1', status: 'DONE', completedAt: '2026-11-15T10:00:00.000Z', estimatedMinutes: 60, createdAtISO: '2026-11-01T08:00:00.000Z' }),
    mk({ id: 't3', title: 'Marża listopad', seriesId: 't1', isExtraCycle: true, recurrence: 'NONE', status: 'DONE', completedAt: '2026-11-20T10:00:00.000Z', estimatedMinutes: 30, createdAtISO: '2026-11-18T08:00:00.000Z' }),
    mk({ id: 't4', seriesId: 't1', status: 'TODO', createdAtISO: '2026-12-01T08:00:00.000Z', title: 'Marża' }),
    mk({ id: 'x1', title: 'Pusta', seriesId: 'x1', status: 'DONE', completedAt: '2026-11-15T10:00:00.000Z' }),
    mk({ id: 'z1', title: 'Bez serii', status: 'DONE' })
  ];
  const logs = [log('a', 't1', '2026-10-14', 100), log('b', 't2', '2026-11-14', 80), log('c', 't3', '2026-11-19', 40), log('d', 't4', '2026-12-02', 10)];

  test('cala historia: cykle planowe i dodatkowe osobno, srednie, estymacja, ostatnie cykle; pomija serie bez czasu', () => {
    const { api } = setup([]);
    const r = api.computeSeriesReport(tasks(), logs, { from: null, to: null });
    assert.equal(r.length, 1);
    const s = r[0];
    assert.equal(s.name, 'Marża'); // tytul najnowszego cyklu (t4)
    assert.equal(s.plannedCount, 2);
    assert.equal(s.extraCount, 1);
    assert.equal(s.totalMinutes, 230);
    assert.equal(s.avgPlanned, 90);
    assert.equal(s.avgExtra, 40);
    assert.equal(s.avgAll, 73);
    assert.equal(s.avgEstimate, 50);
    assert.equal(s.lastCycles.join(','), '100,80,40');
  });

  test('okres: sesje wg daty, cykle wg completedAt', () => {
    const { api } = setup([]);
    const r = api.computeSeriesReport(tasks(), logs, { from: '2026-11-01', to: '2026-11-30' });
    assert.equal(r.length, 1);
    assert.equal(r[0].totalMinutes, 120);
    assert.equal(r[0].plannedCount, 1);
    assert.equal(r[0].extraCount, 1);
    assert.equal(r[0].avgPlanned, 80);
    assert.equal(r[0].lastCycles.join(','), '80,40');
    assert.equal(api.computeSeriesReport(tasks(), logs, { from: '2026-09-01', to: '2026-09-30' }).length, 0);
  });

  test('seria z samym czasem dodatkowym: srednia planowych to null; sortowanie po lacznym czasie', () => {
    const { api } = setup([]);
    const t = [
      mk({ id: 'a1', title: 'A', seriesId: 'a1', status: 'TODO' }),
      mk({ id: 'a2', title: 'A', seriesId: 'a1', isExtraCycle: true, recurrence: 'NONE', status: 'DONE', completedAt: '2026-11-02T10:00:00.000Z' }),
      mk({ id: 'b1', title: 'B', seriesId: 'b1', status: 'DONE', completedAt: '2026-11-03T10:00:00.000Z' })
    ];
    const r = api.computeSeriesReport(t, [log('1', 'a2', '2026-11-02', 20), log('2', 'b1', '2026-11-03', 50)], { from: null, to: null });
    assert.equal(r.map(x => x.name).join(','), 'B,A');
    assert.equal(r[1].avgPlanned, null);
    assert.equal(r[1].avgExtra, 20);
  });
});

describe('seri: odmiana liczebnikow (pluralPl)', () => {
  test('seri: cykl/cykle/cykli i dodatkowy/dodatkowe/dodatkowych dla 0,1,2,4,5,12,14,22,25', () => {
    const { api } = setup([]);
    const cykl = n => api.pluralPl(n, 'cykl', 'cykle', 'cykli');
    const dod = n => api.pluralPl(n, 'dodatkowy', 'dodatkowe', 'dodatkowych');
    const oczekiwane = { 0: ['cykli', 'dodatkowych'], 1: ['cykl', 'dodatkowy'], 2: ['cykle', 'dodatkowe'], 4: ['cykle', 'dodatkowe'],
      5: ['cykli', 'dodatkowych'], 12: ['cykli', 'dodatkowych'], 14: ['cykli', 'dodatkowych'], 22: ['cykle', 'dodatkowe'], 25: ['cykli', 'dodatkowych'] };
    for (const [n, [c, d]] of Object.entries(oczekiwane)) {
      assert.equal(cykl(Number(n)), c, `cykl ${n}`);
      assert.equal(dod(Number(n)), d, `dodatkowy ${n}`);
    }
  });
});
