// Pakiet 3/7: wspólny budżet dnia, okno Dupochronu tylko przy terminie i włączeniu ASAP, zakładki bez liczników
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');
const task = (min) => ({ estimatedMinutes: min });

describe('computeDayBudget: wspólna formuła kafelka 02 i Planu dnia', () => {
  test('progi 240 / 241 / 300 / 301 z minutami spotkań', () => {
    const { computeDayBudget } = loadFokus();
    const cap = { meetingMinutes: 60 };
    assert.equal(computeDayBudget([task(180)], cap).level, 'NEUTRAL'); // 240
    assert.equal(computeDayBudget([task(181)], cap).level, 'WARNING'); // 241
    assert.equal(computeDayBudget([task(240)], cap).level, 'WARNING'); // 300
    assert.equal(computeDayBudget([task(241)], cap).level, 'ALARM');   // 301
  });

  test('sumuje estymacje i spotkania, brak estymacji = 0', () => {
    const { computeDayBudget } = loadFokus();
    const b = computeDayBudget([task(30), task('45'), {}], { meetingMinutes: 15 });
    assert.deepEqual({ ...b }, { taskMinutes: 75, meetingMinutes: 15, committed: 90, level: 'NEUTRAL' });
  });

  test('pusta lista i brak kalendarza', () => {
    const { computeDayBudget } = loadFokus();
    const b = computeDayBudget([], null);
    assert.equal(b.committed, 0);
    assert.equal(b.level, 'NEUTRAL');
  });
});

describe('needsDupochronPrompt: kiedy pokazać okno Dupochronu', () => {
  const t = { dueDate: '2026-12-10', urgencyTag: 'NOT_URGENT', importance: 'IMPORTANT', isAsap: false };
  test('zmiana terminu: okno', () => {
    const { needsDupochronPrompt } = loadFokus();
    assert.equal(needsDupochronPrompt(t, { dueDate: '2026-12-12' }), true);
    assert.equal(needsDupochronPrompt(t, { dueDate: null }), true);
  });
  test('włączenie ASAP: okno', () => {
    const { needsDupochronPrompt } = loadFokus();
    assert.equal(needsDupochronPrompt(t, { isAsap: true }), true);
  });
  test('wyłączenie ASAP, pilność, ważność i ten sam termin: bez okna', () => {
    const { needsDupochronPrompt } = loadFokus();
    assert.equal(needsDupochronPrompt({ ...t, isAsap: true }, { isAsap: false }), false);
    assert.equal(needsDupochronPrompt(t, { urgencyTag: 'URGENT' }), false);
    assert.equal(needsDupochronPrompt(t, { importance: 'NOT_IMPORTANT' }), false);
    assert.equal(needsDupochronPrompt(t, { dueDate: '2026-12-10', urgencyTag: 'URGENT', importance: 'NOT_IMPORTANT', isAsap: false }), false);
  });
  test('termin razem z pilnością: jedno okno obejmujące wszystko', () => {
    const { needsDupochronPrompt } = loadFokus();
    assert.equal(needsDupochronPrompt(t, { dueDate: '2026-12-11', urgencyTag: 'URGENT' }), true);
  });
  test('zmiana pilności bez okna nadal trafia do auditLog', () => {
    const { applyTaskPriorityChanges } = loadFokus();
    const x = { ...t, auditLog: [] };
    assert.equal(applyTaskPriorityChanges(x, { urgencyTag: 'URGENT' }, {}), 1);
    assert.equal(x.auditLog[0].changeType, 'URGENCY_CHANGED');
  });
});

describe('Interfejs: zakładki i okno korekty Overtime', () => {
  test('plik aplikacji nie zawiera navBadge', () => {
    assert.equal(html.includes('navBadge'), false);
  });
  test('okno korekty nie ma szybkiego przycisku Plan (Xm)', () => {
    assert.equal(html.includes('label: `Plan ('), false);
  });
  test('komunikat Overtime bez bursztynowej ramki', () => {
    const m = html.match(/<div[^>]*id="cpsOvertimeNotice"/);
    assert.ok(m);
    assert.equal(/amber/.test(m[0]), false);
  });
});
