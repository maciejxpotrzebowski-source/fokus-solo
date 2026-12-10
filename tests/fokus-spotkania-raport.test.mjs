import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadFokus } from './load-fokus.mjs';

const weekly = (extra = {}) => ({
  id: 'evt_s', type: 'MEETING', title: 'Statusowka', dateISO: '2026-12-01', endDateISO: '',
  startTime: '09:00', endTime: '09:30', recurrence: 'WEEKLY', durationMinutes: 30,
  isAllDay: false, affectsCapacity: true, notes: '', icsUid: 'abc', ...extra
});
const withEvents = (calendarEvents, today = '2026-12-10') =>
  loadFokus({ today, db: { tasks: [], people: [], categories: [], timeLogs: [], calendarEvents } });

describe('Wyjatki w serii spotkan', () => {
  test('odwolane wystapienie nie wystepuje, pozostale tak; budzet dnia rosnie', () => {
    const f = withEvents([weekly({ skippedDates: ['2026-12-15'] })]);
    const e = f.context.db.calendarEvents[0];
    assert.equal(f.isCalendarEventActiveOnDate(e, '2026-12-15'), false);
    assert.equal(f.isCalendarEventActiveOnDate(e, '2026-12-08'), true);
    assert.equal(f.isCalendarEventActiveOnDate(e, '2026-12-22'), true);
    assert.equal(f.getDailyCapacity('2026-12-15').meetingMinutes, 0);
    assert.equal(f.getDailyCapacity('2026-12-08').meetingMinutes, 30);
  });

  test('skipCalendarOccurrence nie dubluje daty i sortuje', () => {
    const f = loadFokus();
    const e = weekly();
    f.skipCalendarOccurrence(e, '2026-12-22');
    f.skipCalendarOccurrence(e, '2026-12-15');
    f.skipCalendarOccurrence(e, '2026-12-15');
    assert.deepEqual(Array.from(e.skippedDates), ['2026-12-15', '2026-12-22']);
  });

  test('splitCalendarSeries konczy stara serie i tworzy nowa', () => {
    const f = loadFokus();
    const e = weekly({ skippedDates: ['2026-12-08', '2026-12-22'] });
    const next = f.splitCalendarSeries(e, '2026-12-15', { startTime: '10:00' }, 'evt_x');
    assert.equal(e.endDateISO, '2026-12-14');
    assert.equal(next.dateISO, '2026-12-15');
    assert.equal(next.id, 'evt_x');
    assert.equal(next.startTime, '10:00');
    assert.ok(!('icsUid' in next));
    assert.deepEqual(Array.from(e.skippedDates), ['2026-12-08']);
    assert.deepEqual(Array.from(next.skippedDates), ['2026-12-22']);
    assert.equal(f.isCalendarEventActiveOnDate(e, '2026-12-01'), true);
    assert.equal(f.isCalendarEventActiveOnDate(e, '2026-12-15'), false);
  });

  test('splitCalendarSeries z data z formularza ustawia poczatek nowej serii', () => {
    const f = loadFokus();
    const e = weekly();
    const next = f.splitCalendarSeries(e, '2026-12-15', { dateISO: '2026-12-15', startTime: '10:00' }, 'evt_x');
    assert.equal(next.dateISO, '2026-12-15');
    assert.ok(!('skippedDates' in next));
    assert.ok(!('skippedDates' in e));
  });

  test('normalizeDatabase: brak skippedDates zostaje, bledny typ usuniety, tablica filtrowana', () => {
    const f = loadFokus();
    const db = f.normalizeDatabase({ tasks: [], calendarEvents: [
      weekly({ id: 'a' }), weekly({ id: 'b', skippedDates: 'x' }), weekly({ id: 'c', skippedDates: ['2026-12-15', 'zle', 5] })
    ] });
    assert.ok(!('skippedDates' in db.calendarEvents[0]));
    assert.ok(!('skippedDates' in db.calendarEvents[1]));
    assert.deepEqual(Array.from(db.calendarEvents[2].skippedDates), ['2026-12-15']);
  });
});

describe('Czas spotkan w raportach', () => {
  const meeting = (id, dateISO, extra = {}) => ({
    id, type: 'MEETING', title: id, dateISO, endDateISO: '', recurrence: 'NONE', durationMinutes: 30,
    isAllDay: false, affectsCapacity: true, ...extra
  });

  test('dwa spotkania po 30 min w dzien roboczy = 60', () => {
    const f = withEvents([meeting('a', '2026-12-09'), meeting('b', '2026-12-09')]);
    assert.equal(f.computeMeetingMinutes('2026-12-09', '2026-12-09', '2026-12-10'), 60);
  });

  test('weekend i urlop daja 0', () => {
    const f = withEvents([
      meeting('a', '2026-12-05'),
      meeting('b', '2026-12-09'),
      { ...meeting('v', '2026-12-09'), type: 'VACATION', isAllDay: true, durationMinutes: 300 }
    ]);
    assert.equal(f.computeMeetingMinutes('2026-12-05', '2026-12-05', '2026-12-10'), 0);
    assert.equal(f.computeMeetingMinutes('2026-12-09', '2026-12-09', '2026-12-10'), 0);
  });

  test('dni po todayISO sie nie licza', () => {
    const f = withEvents([meeting('a', '2026-12-09'), meeting('b', '2026-12-11')]);
    assert.equal(f.computeMeetingMinutes('2026-12-09', '2026-12-31', '2026-12-10'), 30);
  });

  test('fromISO = null liczy od najwczesniejszego spotkania; brak spotkan = 0', () => {
    const f = withEvents([meeting('a', '2026-12-08'), meeting('b', '2026-12-09')]);
    assert.equal(f.computeMeetingMinutes(null, null, '2026-12-10'), 60);
    assert.equal(withEvents([]).computeMeetingMinutes(null, null, '2026-12-10'), 0);
  });
});

describe('ASAP wg historii oznaczen', () => {
  const log = (changeType, timestamp) => ({ changeType, timestamp });
  const f = loadFokus();

  test('bez wpisow: wg isAsap', () => {
    assert.equal(f.wasTaskAsapAt({ isAsap: true, auditLog: [] }, '2026-12-01T09:00:00'), true);
    assert.equal(f.wasTaskAsapAt({ isAsap: false, auditLog: [] }, '2026-12-01T09:00:00'), false);
  });

  test('SET o 10:00', () => {
    const t = { isAsap: true, auditLog: [log('ASAP_SET', '2026-12-01T10:00:00')] };
    assert.equal(f.wasTaskAsapAt(t, '2026-12-01T09:00:00'), false);
    assert.equal(f.wasTaskAsapAt(t, '2026-12-01T11:00:00'), true);
  });

  test('SET 10:00 i CLEARED 12:00', () => {
    const t = { isAsap: false, auditLog: [log('ASAP_CLEARED', '2026-12-01T12:00:00'), log('ASAP_SET', '2026-12-01T10:00:00')] };
    assert.equal(f.wasTaskAsapAt(t, '2026-12-01T11:00:00'), true);
    assert.equal(f.wasTaskAsapAt(t, '2026-12-01T13:00:00'), false);
  });

  test('sam CLEARED o 12:00: wczesniej bylo ASAP', () => {
    const t = { isAsap: false, auditLog: [log('ASAP_CLEARED', '2026-12-01T12:00:00')] };
    assert.equal(f.wasTaskAsapAt(t, '2026-12-01T09:00:00'), true);
    assert.equal(f.wasTaskAsapAt(t, '2026-12-01T13:00:00'), false);
  });

  test('sesja z sama data porownywana jako poludnie', () => {
    const t = { isAsap: true, auditLog: [log('ASAP_SET', '2026-12-01T10:00:00')] };
    assert.equal(f.wasTaskAsapAt(t, '2026-12-01T12:00:00'), true);
    const t2 = { isAsap: true, auditLog: [log('ASAP_SET', '2026-12-01T13:00:00')] };
    assert.equal(f.wasTaskAsapAt(t2, '2026-12-01T12:00:00'), false);
  });
});
