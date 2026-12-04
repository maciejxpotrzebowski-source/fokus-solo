// Pakiet 4/7: „Czekam na” jako widok listy „Wszystkie zadania” (zamiast zakładki)
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');

describe('Czekam na: widok listy zamiast zakładki', () => {
  test('pasek ma 5 zakładek w pigułce, bez navBtn-WAITING; Słowniki i Instrukcja w menu', () => {
    const header = html.slice(html.indexOf('id="navBtn-DAY"') - 200, html.indexOf('id="navBtn-REPORTS"') + 300);
    for (const v of ['DAY', 'MATRIX', 'ALL_TASKS', 'CALENDAR', 'REPORTS']) assert.ok(header.includes(`id="navBtn-${v}"`), v);
    assert.equal(html.includes('navBtn-WAITING'), false);
    assert.equal(html.includes("switchView('WAITING')"), false);
    assert.equal(html.includes('renderWaitingBento'), false);
    assert.ok(html.includes('id="navBtn-DICTIONARIES"') && html.includes('id="navBtn-GUIDE"'));
  });

  test('builtin_waiting: status WAITING_FOR, sortowanie po followUpDate, „Aktywne” pierwsze', () => {
    const f = loadFokus();
    assert.equal(f.BUILTIN_TASK_VIEWS[0].id, 'builtin_active');
    const w = f.BUILTIN_TASK_VIEWS.find(v => v.id === 'builtin_waiting');
    assert.ok(w);
    assert.deepEqual([...w.filters.status], ['WAITING_FOR']);
    assert.equal(w.sortBy, 'followUpDate');
    assert.equal(w.sortDir, 'asc');
  });

  test('sortowanie po dacie przypomnienia: puste na końcu (także malejąco)', () => {
    const f = loadFokus();
    const mk = (id, d) => ({ id, waitingFor: d ? { followUpDate: d } : null });
    const list = [mk('a', null), mk('b', '2026-12-09'), mk('c', '2026-12-01'), mk('d', null)];
    assert.deepEqual([...list].sort((x, y) => f.compareByFollowUpDate(x, y, 'asc')).map(t => t.id), ['c', 'b', 'a', 'd']);
    assert.deepEqual([...list].sort((x, y) => f.compareByFollowUpDate(x, y, 'desc')).map(t => t.id), ['b', 'c', 'a', 'd']);
  });

  test('menu ••• ma „Odblokuj”, pigułka pokazuje datę przypomnienia i dymek', () => {
    assert.ok(html.includes("item('REOPEN', 'Odblokuj'"));
    assert.ok(html.includes('showWaitingTip(event'));
    assert.equal(html.includes('slotów w Mój Dzień'), false);
  });
});
