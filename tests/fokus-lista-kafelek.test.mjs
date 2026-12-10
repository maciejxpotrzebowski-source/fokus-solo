// Testy: filtr „Cykliczność”, widok „Cykliczne”, menu ••• bez przezroczystości, belka akcji Kafelka 01
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');

const tasks = [
  { id: 'a', title: 'Tygodniowe', status: 'TODO', recurrence: 'WEEKLY' },
  { id: 'b', title: 'Dodatkowy cykl', status: 'TODO', recurrence: 'NONE', seriesId: 'a' },
  { id: 'c', title: 'Jednorazowe', status: 'TODO' },
  { id: 'd', title: 'Jednorazowe NONE', status: 'TODO', recurrence: 'NONE' }
];
const ids = (f, filters) => f.filterAllTasks(tasks, { search: '', filters }, '2026-11-06').map(t => t.id);

describe('Filtr „Cykliczność”', () => {
  test('RECURRING: zadanie cykliczne i cykl dodatkowy (NONE + seriesId)', () => {
    const f = loadFokus();
    assert.deepEqual(ids(f, { recurrence: ['RECURRING'] }), ['a', 'b']);
  });
  test('ONE_OFF: tylko bez recurrence i bez seriesId', () => {
    const f = loadFokus();
    assert.deepEqual(ids(f, { recurrence: ['ONE_OFF'] }), ['c', 'd']);
  });
  test('Pusty filtr nic nie zawęża', () => {
    const f = loadFokus();
    assert.deepEqual(ids(f, { recurrence: [] }), ['a', 'b', 'c', 'd']);
  });
  test('Stary zapisany widok bez klucza recurrence nie powoduje błędu', () => {
    const f = loadFokus();
    assert.deepEqual(ids(f, { status: ['TODO'] }), ['a', 'b', 'c', 'd']);
  });
});

describe('Widoki wbudowane', () => {
  test('Nazwy i definicja „Cykliczne”', () => {
    const f = loadFokus();
    assert.deepEqual([...f.BUILTIN_TASK_VIEWS.map(v => v.name)], ['Aktywne', 'Czekam na', 'Cykliczne']);
    const v = f.BUILTIN_TASK_VIEWS[2];
    assert.deepEqual([...v.filters.status], ['TODO', 'IN_PROGRESS', 'WAITING_FOR']);
    assert.deepEqual([...v.filters.recurrence], ['RECURRING']);
  });
});

describe('Źródło release/Fokus.html', () => {
  test('Żaden <tr> w widoku listy nie ma opacity-50 ani opacity-40', () => {
    const start = html.indexOf('function renderAllTasksView');
    const from = start >= 0 ? start : html.indexOf('Podwójne kliknięcie: edytuj zadanie') - 3000;
    const section = html.slice(from, html.indexOf('WIDOK 4: "RAPORTY BI"'));
    const trs = section.match(/<tr\b[^>]*>/g) || [];
    assert.ok(trs.length > 0);
    for (const tr of trs) assert.ok(!/opacity-(50|40)/.test(tr), tr);
  });

  test('Kafelek 01: belka akcji przed środkową sekcją, brak dolnej belki', () => {
    assert.ok(!html.includes('DOLNA ZAKOTWICZONA BELKA AKCJI'));
    const bar = html.indexOf('BELKA AKCJI (POD TYTUŁEM)');
    const done = html.indexOf('✓ Ukończ zadanie');
    const mid = html.indexOf('ŚRODKOWA SEKCJA');
    assert.ok(bar > 0 && done > bar && done < mid);
  });
});
