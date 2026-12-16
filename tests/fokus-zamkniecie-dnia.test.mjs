// Zamknięcie dnia wieczorem i kompaktowy Plan dnia ze wszystkimi propozycjami
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');
const baseDb = (extra = {}) => ({ tasks: [], people: [], categories: [], timeLogs: [], calendarEvents: [], ...extra });
const make = (today, extra = {}) => loadFokus({ today, db: baseDb(extra) });
const at = (iso, hhmm) => new Date(`${iso}T${hhmm}:00`);

describe('getNextWorkdayISO', () => {
  test('piątek -> poniedziałek', () => {
    assert.equal(make('2026-12-18').getNextWorkdayISO('2026-12-18'), '2026-12-21');
  });
  test('Wigilia, święta i weekend pominięte', () => {
    assert.equal(make('2026-12-23').getNextWorkdayISO('2026-12-23'), '2026-12-28');
  });
  test('dzień urlopu pominięty', () => {
    const f = make('2026-12-14', { calendarEvents: [{ id: 'v', type: 'VACATION', isAllDay: true, dateISO: '2026-12-15' }] });
    assert.equal(f.getNextWorkdayISO('2026-12-14'), '2026-12-16');
  });
});

describe('dayPlanAutoOpenAllowed', () => {
  test('MORNING w dzień roboczy', () => {
    assert.equal(make('2026-12-16', { dayPlanMode: 'MORNING' }).dayPlanAutoOpenAllowed('2026-12-16'), true);
  });
  test('plan dnia już był dziś', () => {
    assert.equal(make('2026-12-16', { lastDayPlanDate: '2026-12-16' }).dayPlanAutoOpenAllowed('2026-12-16'), false);
  });
  test('sobota', () => {
    assert.equal(make('2026-12-19', { dayPlanMode: 'MORNING' }).dayPlanAutoOpenAllowed('2026-12-19'), false);
  });
  test('EVENING po zamknięciu dnia', () => {
    const f = make('2026-12-21', { dayPlanMode: 'EVENING', lastDayCloseDate: '2026-12-18' });
    assert.equal(f.dayPlanAutoOpenAllowed('2026-12-21'), false);
  });
  test('EVENING bez zamknięcia', () => {
    assert.equal(make('2026-12-21', { dayPlanMode: 'EVENING' }).dayPlanAutoOpenAllowed('2026-12-21'), true);
  });
  test('BOTH po zamknięciu dnia', () => {
    const f = make('2026-12-21', { dayPlanMode: 'BOTH', lastDayCloseDate: '2026-12-18' });
    assert.equal(f.dayPlanAutoOpenAllowed('2026-12-21'), true);
  });
});

describe('shouldShowDayCloseButton', () => {
  test('MORNING nigdy', () => {
    assert.equal(make('2026-12-16', { dayPlanMode: 'MORNING' }).shouldShowDayCloseButton(at('2026-12-16', '20:00')), false);
  });
  test('EVENING: 15:29 nie, 15:30 tak', () => {
    const f = make('2026-12-16', { dayPlanMode: 'EVENING', dayCloseTime: '15:30' });
    assert.equal(f.shouldShowDayCloseButton(at('2026-12-16', '15:29')), false);
    assert.equal(f.shouldShowDayCloseButton(at('2026-12-16', '15:30')), true);
  });
  test('dzień już zamknięty', () => {
    const f = make('2026-12-16', { dayPlanMode: 'EVENING', lastDayCloseDate: '2026-12-16' });
    assert.equal(f.shouldShowDayCloseButton(at('2026-12-16', '18:00')), false);
  });
  test('sobota', () => {
    const f = make('2026-12-19', { dayPlanMode: 'EVENING' });
    assert.equal(f.shouldShowDayCloseButton(at('2026-12-19', '18:00')), false);
  });
  test('BOTH z godziną 17:00', () => {
    const f = make('2026-12-16', { dayPlanMode: 'BOTH', dayCloseTime: '17:00' });
    assert.equal(f.shouldShowDayCloseButton(at('2026-12-16', '16:59')), false);
    assert.equal(f.shouldShowDayCloseButton(at('2026-12-16', '17:00')), true);
  });
});

describe('getDayCloseTargetLabel', () => {
  const { getDayCloseTargetLabel: g } = loadFokus();
  test('etykiety', () => {
    assert.equal(g('2026-12-15', '2026-12-14'), 'jutro');
    assert.equal(g('2026-12-21', '2026-12-18'), 'poniedziałek');
    assert.equal(g('2026-12-16', '2026-12-14'), 'środę');
    assert.equal(g('2026-12-28', '2026-12-23'), 'poniedziałek');
  });
});

describe('computeDaySummary', () => {
  const day = '2026-12-16';
  const tasks = [
    { id: 't1', status: 'DONE', completedAt: `${day}T10:00:00`, isAsap: true,
      auditLog: [{ changeType: 'ASAP_SET', timestamp: `${day}T08:00:00` }] },
    { id: 't2', status: 'DONE', completedAt: `${day}T11:00:00`, auditLog: [] },
    { id: 't3', status: 'DONE', completedAt: '2026-12-15T11:00:00', auditLog: [] }
  ];
  const timeLogs = [
    { id: 'l1', taskId: 't2', date: day, totalMinutes: 50 },
    { id: 'l2', taskId: 't1', date: day, totalMinutes: 30, startedAt: `${day}T09:00:00` },
    { id: 'l3', taskId: 't2', date: '2026-12-15', totalMinutes: 20 }
  ];
  const meeting = { id: 'm', type: 'MEETING', title: 'Spotkanie', dateISO: day, startTime: '10:00', endTime: '11:00', durationMinutes: 60, recurrence: 'NONE', affectsCapacity: true };
  test('wykonane, skupienie i ASAP', () => {
    const s = make(day, { tasks, timeLogs, calendarEvents: [meeting] }).computeDaySummary(day);
    assert.equal(s.doneCount, 2);
    assert.equal(s.doneAsapCount, 1);
    assert.equal(s.focusMinutes, 80);
    assert.equal(s.asapMinutes, 30);
    assert.equal(s.meetingMinutes, 60);
  });
  test('dzień wolny: spotkania 0', () => {
    const f = make('2026-12-19', { tasks, timeLogs, calendarEvents: [{ ...meeting, dateISO: '2026-12-19' }] });
    assert.equal(f.computeDaySummary('2026-12-19').meetingMinutes, 0);
  });
});

describe('normalizeDatabase: nowe pola', () => {
  const { normalizeDatabase } = loadFokus();
  test('brak pól -> domyślne', () => {
    const n = normalizeDatabase({ tasks: [] });
    assert.equal(n.dayPlanMode, 'MORNING');
    assert.equal(n.dayCloseTime, '15:30');
    assert.equal(n.lastDayCloseDate, null);
  });
  test('błędne wartości', () => {
    const n = normalizeDatabase({ tasks: [], dayPlanMode: 'X', dayCloseTime: '25:00', lastDayCloseDate: 'wczoraj' });
    assert.equal(n.dayPlanMode, 'MORNING');
    assert.equal(n.dayCloseTime, '15:30');
    assert.equal(n.lastDayCloseDate, null);
  });
  test('poprawne wartości zostają', () => {
    const n = normalizeDatabase({ tasks: [], dayPlanMode: 'BOTH', dayCloseTime: '16:45', lastDayCloseDate: '2026-12-15' });
    assert.equal(n.dayPlanMode, 'BOTH');
    assert.equal(n.dayCloseTime, '16:45');
    assert.equal(n.lastDayCloseDate, '2026-12-15');
  });
});

describe('propozycje: wszystkie i grupy', () => {
  test('Infinity zwraca wszystkie, domyślnie 5', () => {
    const tasks = Array.from({ length: 8 }, (_, i) => ({ id: `t${i}`, title: `Z${i}`, status: 'TODO', urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT' }));
    const f = make('2026-12-16', { tasks });
    assert.equal(f.getDayPlanSuggestions(Infinity).length, 8);
    assert.equal(f.getDayPlanSuggestions().length, 5);
  });
  test('grupy w stałej kolejności', () => {
    const f = loadFokus();
    const asapImportant = { id: 'a', isAsap: true, importance: 'IMPORTANT' };
    const q1 = { id: 'q', urgencyTag: 'URGENT', importance: 'IMPORTANT' };
    const due = { id: 'd', urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT', dueDate: '2026-12-30' };
    const other = { id: 'o', urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT' };
    const groups = f.groupDayPlanSuggestions([other, due, q1, asapImportant]);
    assert.deepEqual(Array.from(groups.map(g => g.key)), ['ASAP', 'Q1', 'DUE', 'OTHER']);
    assert.deepEqual(Array.from(groups.map(g => g.label)), ['ASAP', 'Pilne i ważne', 'Z terminem', 'Pozostałe']);
    assert.deepEqual(Array.from(groups.map(g => g.tasks[0].id)), ['a', 'q', 'd', 'o']);
  });
  test('zadanie ASAP z terminem trafia do grupy ASAP', () => {
    const f = loadFokus();
    const asapDue = { id: 'ad', isAsap: true, urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT', dueDate: '2026-12-30' };
    const groups = f.groupDayPlanSuggestions([asapDue]);
    assert.deepEqual(Array.from(groups.map(g => g.key)), ['ASAP']);
  });
  test('brak pustych grup i pusta lista', () => {
    const f = loadFokus();
    assert.deepEqual(Array.from(f.groupDayPlanSuggestions([{ id: 'o', urgencyTag: 'NOT_URGENT', importance: 'NOT_IMPORTANT' }]).map(g => g.key)), ['OTHER']);
    assert.deepEqual(Array.from(f.groupDayPlanSuggestions([])), []);
  });
});

describe('Fokus.html: elementy interfejsu', () => {
  test('obecność kluczowych elementów', () => {
    assert.ok(html.includes('id="dayCloseModal"'));
    assert.ok(html.includes('name="settingsDayPlanMode"'));
    assert.ok(html.includes('id="settingsDayCloseTime"'));
    assert.ok(html.includes('Zamknij dzień i ustal priorytety na'));
    assert.ok(html.includes('getDayPlanSuggestions(Infinity)'));
    assert.ok(!html.includes('Pokaż wszystkie'));
  });
});
