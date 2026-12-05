// Pakiet 7/7: przeciaganie miedzy cwiartkami macierzy
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadFokus } from './load-fokus.mjs';

const api = loadFokus({ today: '2026-12-07', db: { tasks: [], people: [], categories: [], timeLogs: [], calendarEvents: [] } });
const mk = (urgencyTag, importance, isAsap = false) => ({ id: 'tsk_1', title: 'X', status: 'TODO', urgencyTag, importance, isAsap, auditLog: [] });
const QUAD = { 1: ['URGENT', 'IMPORTANT'], 2: ['NOT_URGENT', 'IMPORTANT'], 3: ['URGENT', 'NOT_IMPORTANT'], 4: ['NOT_URGENT', 'NOT_IMPORTANT'] };

describe('getAttributeChangesForQuadrant', () => {
  test('kazda para cwiartek: po zastosowaniu zmian zadanie jest w docelowej cwiartce', () => {
    for (const from of [1, 2, 3, 4]) for (const to of [1, 2, 3, 4]) {
      const t = mk(...QUAD[from]);
      const ch = api.getAttributeChangesForQuadrant(t, to);
      api.applyTaskPriorityChanges(t, ch, {});
      assert.equal(api.getTaskPriority(t).quadrant, to, `${from} -> ${to}`);
    }
  });
  test('ta sama cwiartka: brak zmian', () => {
    for (const q of [1, 2, 3, 4]) assert.deepEqual({ ...api.getAttributeChangesForQuadrant(mk(...QUAD[q]), q) }, {});
    assert.deepEqual({ ...api.getAttributeChangesForQuadrant(mk('NOT_URGENT', 'IMPORTANT', true), 1) }, {});
  });
  test('przejscie do niepilnych zdejmuje ASAP (z I do II)', () => {
    const t = mk('NOT_URGENT', 'IMPORTANT', true);
    const ch = api.getAttributeChangesForQuadrant(t, 2);
    assert.equal(ch.isAsap, false);
    api.applyTaskPriorityChanges(t, ch, {});
    assert.equal(t.isAsap, false);
    assert.equal(api.getTaskPriority(t).quadrant, 2);
    assert.ok(t.auditLog.length >= 1);
  });
  test('przejscie do pilnych nie rusza ASAP, zmienia tylko ta os, ktora trzeba', () => {
    assert.deepEqual({ ...api.getAttributeChangesForQuadrant(mk('NOT_URGENT', 'IMPORTANT'), 1) }, { urgencyTag: 'URGENT' });
    assert.deepEqual({ ...api.getAttributeChangesForQuadrant(mk('URGENT', 'IMPORTANT'), 3) }, { importance: 'NOT_IMPORTANT' });
  });
  test('nieprawidlowa cwiartka: brak zmian', () => {
    assert.deepEqual({ ...api.getAttributeChangesForQuadrant(mk('URGENT', 'IMPORTANT'), 7) }, {});
  });
});

describe('dropRemovesAsap', () => {
  test('ASAP do cwiartek niepilnych (2, 4) wylacza ASAP', () => {
    const t = mk('URGENT', 'IMPORTANT', true);
    assert.equal(api.dropRemovesAsap(t, 2), true);
    assert.equal(api.dropRemovesAsap(t, 4), true);
  });
  test('ASAP do cwiartek pilnych (1, 3) nie pyta', () => {
    const t = mk('URGENT', 'IMPORTANT', true);
    assert.equal(api.dropRemovesAsap(t, 3), false);
    assert.equal(api.dropRemovesAsap(t, 1), false);
  });
  test('zadanie bez ASAP nigdy nie pyta', () => {
    for (const q of [1, 2, 3, 4]) assert.equal(api.dropRemovesAsap(mk('URGENT', 'IMPORTANT'), q), false);
  });
});
