// Pakiet 5/7: archiwizacja osób w słowniku
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');

function makeDb() {
  return {
    people: [
      { id: 'per_a', canonicalName: 'Anna', roleOrDept: 'Finanse', aliases: ['an'] },
      { id: 'per_b', canonicalName: 'Bartek Nowak', roleOrDept: 'Logistyka', aliases: ['bn', 'Bartus'], archivedAt: '2026-03-10' },
      { id: 'per_c', canonicalName: 'Celina', roleOrDept: '', aliases: [] }
    ],
    tasks: [
      { id: 't1', status: 'DONE', requesterPersonId: 'per_b', personId: 'per_b', auditLog: [{ id: 'l1', initiatedByPersonId: 'per_b' }] },
      { id: 't2', status: 'TODO', requesterPersonId: 'per_a', personId: 'per_a', auditLog: [] },
      { id: 't3', status: 'WAITING_FOR', requesterPersonId: null, waitingFor: { personId: 'per_c' }, auditLog: [] },
      { id: 't4', status: 'DROPPED', waitingForPersonId: 'per_a', auditLog: [{ id: 'l2', initiatedByPersonId: 'per_c' }] }
    ],
    categories: [], timeLogs: [{ id: 'ses1', personId: 'per_c' }], calendarEvents: []
  };
}

describe('Archiwizacja osób', () => {
  test('getPersonReferences: aktywne vs ukończone oraz wpisy historii', () => {
    const f = loadFokus({ db: makeDb() });
    const d = makeDb();
    assert.deepEqual({ ...f.getPersonReferences(d, 'per_b') }, { activeTasks: 0, allTasks: 1, auditEntries: 1, sessions: 0 });
    assert.deepEqual({ ...f.getPersonReferences(d, 'per_a') }, { activeTasks: 1, allTasks: 2, auditEntries: 0, sessions: 0 });
    assert.deepEqual({ ...f.getPersonReferences(d, 'per_c') }, { activeTasks: 1, allTasks: 1, auditEntries: 1, sessions: 1 });
  });

  test('getPersonReferences: osoba bez odniesień ma same zera (można ją usunąć)', () => {
    const f = loadFokus({ db: makeDb() });
    const d = makeDb();
    d.people.push({ id: 'per_z', canonicalName: 'Literówka', aliases: [] });
    assert.deepEqual({ ...f.getPersonReferences(d, 'per_z') }, { activeTasks: 0, allTasks: 0, auditEntries: 0, sessions: 0 });
  });

  test('findPeopleMatches pomija zarchiwizowanych, getPerson dalej zwraca ich nazwisko', () => {
    const f = loadFokus({ db: makeDb() });
    assert.deepEqual(f.findPeopleMatches('').map(p => p.id), ['per_a', 'per_c']);
    assert.equal(f.findPeopleMatches('bn').length, 0);
    assert.equal(f.findPeopleMatches('Logistyka').length, 0);
    assert.equal(f.getPerson('per_b').canonicalName, 'Bartek Nowak');
    assert.ok(!f.getPerson('per_b').isPlaceholder);
  });

  test('findArchivedPersonMatch: nazwa, alias, wielkość liter, spacje; aktywna osoba nie pasuje', () => {
    const f = loadFokus({ db: makeDb() });
    const d = makeDb();
    assert.equal(f.findArchivedPersonMatch(d, '  bartek NOWAK ').id, 'per_b');
    assert.equal(f.findArchivedPersonMatch(d, 'BARTUS').id, 'per_b');
    assert.equal(f.findArchivedPersonMatch(d, 'Anna'), null);
    assert.equal(f.findArchivedPersonMatch(d, 'Ktoś inny'), null);
    assert.equal(f.findArchivedPersonMatch(d, ''), null);
  });

  test('stara baza bez archivedAt: wszyscy aktywni', () => {
    const d = makeDb();
    d.people.forEach(p => delete p.archivedAt);
    const f = loadFokus({ db: d });
    assert.equal(f.findPeopleMatches('').length, 3);
    assert.equal(f.findArchivedPersonMatch(d, 'Bartek Nowak'), null);
  });

  test('UI: Archiwizuj/Przywróć, sekcja Zarchiwizowane, pytanie w PiP przez pipAsk', () => {
    assert.match(html, /archivePerson\(/);
    assert.match(html, /restorePerson\(/);
    assert.match(html, /Zarchiwizowane \(/);
    assert.match(html, /pipAsk\(\{ title: 'Ta sama osoba\?'/);
  });

  test('findExactPersonMatches: alias i nazwa zarchiwizowanej osoby nie sa dopasowywane (archiw)', () => {
    const d = makeDb();
    const f = loadFokus({ db: d });
    assert.deepEqual(f.findExactPersonMatches(d, 'bn').map(p => p.id), []);
    assert.deepEqual(f.findExactPersonMatches(d, 'Bartek Nowak').map(p => p.id), []);
    assert.deepEqual(f.findExactPersonMatches(d, ' AN ').map(p => p.id), ['per_a']);
    assert.deepEqual(f.findExactPersonMatches(d, 'celina').map(p => p.id), ['per_c']);
  });
});
