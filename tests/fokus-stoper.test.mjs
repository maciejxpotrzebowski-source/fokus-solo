// Stoper od zera, bez auto-pauzy, sugestia czasu po spotkaniach i nieaktywności
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');
const at = (h, m) => new Date(2026, 11, 15, h, m).getTime();

describe('Wyświetlanie zegara (wariant B)', () => {
  const { getTimerDisplay } = loadFokus();

  test('przed limitem: czas od zera i plan', () => {
    const d = getTimerDisplay(30, 740, 0, false);
    assert.equal(d.elapsed, '17:40');
    assert.equal(d.plan, '30:00');
    assert.equal(d.planMinutes, 30);
    assert.equal(d.isOver, false);
    assert.equal(d.progressPct, 59);
  });

  test('po limicie: liczy dalej, pasek pełny', () => {
    const d = getTimerDisplay(30, 0, 720, true);
    assert.equal(d.elapsed, '42:00');
    assert.equal(d.isOver, true);
    assert.equal(d.progressPct, 100);
  });

  test('przed startem: 00:00 i 0%', () => {
    const d = getTimerDisplay(30, 1800, 0, false);
    assert.equal(d.elapsed, '00:00');
    assert.equal(d.progressPct, 0);
  });

  test('ponad godzinę po limicie', () => {
    assert.equal(getTimerDisplay(90, 0, 3600, true).elapsed, '150:00');
  });
});

describe('Sugestia czasu sesji', () => {
  const { computeSessionDeductions } = loadFokus();

  test('przykład z makiety: spotkanie i przerwy bez podwójnego liczenia', () => {
    const r = computeSessionDeductions({
      runSegments: [{ start: at(9, 12), end: at(10, 1) }],
      idlePeriods: [
        { start: at(9, 15), end: at(9, 21) },
        { start: at(9, 31), end: at(9, 45) },
        { start: at(9, 50), end: at(9, 56) }
      ],
      meetings: [{ start: at(9, 30), end: at(9, 45), title: 'Daily' }],
      totalMinutes: 49,
      now: at(10, 1)
    });
    assert.equal(r.meetingMinutes, 15);
    assert.equal(r.idleOutsideMinutes, 12);
    assert.equal(r.deductMinutes, 27);
    assert.equal(r.suggestedMinutes, 22);
    assert.equal(r.items.length, 3);
    assert.equal(r.items[0].type, 'IDLE');
    assert.equal(r.items[0].start, at(9, 15));
    assert.equal(r.items[0].minutes, 6);
    assert.equal(r.items[1].type, 'MEETING');
    assert.equal(r.items[1].start, at(9, 30));
    assert.equal(r.items[1].minutes, 15);
    assert.equal(r.items[1].idleInside.length, 1);
    assert.equal(r.items[1].idleInside[0].start, at(9, 31));
    assert.equal(r.items[1].idleInside[0].end, at(9, 45));
    assert.equal(r.items[2].type, 'IDLE');
    assert.equal(r.items[2].start, at(9, 50));
    assert.equal(r.items[2].minutes, 6);
  });

  test('pauza się nie liczy', () => {
    const r = computeSessionDeductions({
      runSegments: [{ start: at(9, 0), end: at(9, 30) }, { start: at(10, 0), end: at(10, 30) }],
      idlePeriods: [],
      meetings: [{ start: at(9, 45), end: at(10, 15), title: 'Spotkanie' }],
      totalMinutes: 60,
      now: at(10, 30)
    });
    assert.equal(r.meetingMinutes, 15);
  });

  test('otwarta przerwa kończy się w now', () => {
    const r = computeSessionDeductions({
      runSegments: [{ start: at(9, 0), end: null }],
      idlePeriods: [{ start: at(9, 20), end: null }],
      meetings: [],
      totalMinutes: 30,
      now: at(9, 30)
    });
    assert.equal(r.idleOutsideMinutes, 10);
    assert.equal(r.suggestedMinutes, 20);
  });

  test('brak spotkań i przerw: nic do odjęcia', () => {
    const r = computeSessionDeductions({ runSegments: [{ start: at(9, 0), end: at(9, 40) }], idlePeriods: [], meetings: [], totalMinutes: 40, now: at(9, 40) });
    assert.equal(r.deductMinutes, 0);
    assert.equal(r.suggestedMinutes, 40);
    assert.equal(r.items.length, 0);
  });

  test('odjęcie większe od zmierzonego: sugestia to 1 minuta', () => {
    const r = computeSessionDeductions({
      runSegments: [{ start: at(9, 0), end: at(9, 20) }],
      idlePeriods: [{ start: at(9, 0), end: at(9, 20) }],
      meetings: [],
      totalMinutes: 20,
      now: at(9, 20)
    });
    assert.equal(r.deductMinutes, 20);
    assert.equal(r.suggestedMinutes, 1);
  });
});

describe('Spotkania sesji z kalendarza', () => {
  const day = '2026-12-15';
  const seg = [{ start: at(9, 0), end: at(10, 0) }];
  const base = { dateISO: day, recurrence: 'NONE', type: 'MEETING', startTime: '09:30', endTime: '09:45', title: 'Daily' };
  const meetingsFor = (events) => loadFokus({ db: { tasks: [], people: [], categories: [], timeLogs: [], calendarEvents: events } }).getSessionMeetings(seg, at(10, 0));

  test('zwykłe spotkanie jest zwracane z godzinami lokalnymi', () => {
    const r = meetingsFor([{ id: 'e1', ...base }]);
    assert.equal(r.length, 1);
    assert.equal(r[0].start, at(9, 30));
    assert.equal(r[0].end, at(9, 45));
    assert.equal(r[0].title, 'Daily');
  });

  test('urlop, affectsCapacity false, całodniowe i pominięte wystąpienie nie są zwracane', () => {
    const r = meetingsFor([
      { id: 'e2', ...base, type: 'VACATION' },
      { id: 'e3', ...base, affectsCapacity: false },
      { id: 'e4', ...base, isAllDay: true },
      { id: 'e5', ...base, recurrence: 'DAILY', skippedDates: [day] }
    ]);
    assert.equal(r.length, 0);
  });

  test('koniec z durationMinutes, gdy brak endTime', () => {
    const r = meetingsFor([{ id: 'e6', ...base, endTime: undefined, durationMinutes: 30 }]);
    assert.equal(r.length, 1);
    assert.equal(r[0].end, at(10, 0));
  });
});

describe('Ustawienie bezczynności i statyczne kontrole', () => {
  test('migracja idleThresholdMinutes', () => {
    const { normalizeDatabase } = loadFokus();
    assert.equal(normalizeDatabase({ tasks: [] }).idleThresholdMinutes, 0);
    assert.equal(normalizeDatabase({ tasks: [], idleThresholdMinutes: 5 }).idleThresholdMinutes, 5);
    assert.equal(normalizeDatabase({ tasks: [], idleThresholdMinutes: 7 }).idleThresholdMinutes, 0);
  });

  test('ikona info istnieje', () => {
    assert.ok(loadFokus().ICON_PATHS.info);
  });

  test('brak auto-pauzy, prompt() i znaku + przed czasem', () => {
    for (const bad of ['Auto-pauza', '180 * 60', 'window.prompt', 'pipWindow.prompt', '+${formatClock(']) {
      assert.ok(!html.includes(bad), `nie powinno być: ${bad}`);
    }
  });

  test('nowe elementy interfejsu istnieją', () => {
    for (const needle of ['id="settingsIdleThreshold"', 'id="cpsSuggestion"', 'id="cpsInfoBtn"', 'id="pipCustomTimerInput"']) {
      assert.ok(html.includes(needle), `brak: ${needle}`);
    }
  });
});

describe('Obserwacja bezczynności po wczytaniu bazy (odtworzony stoper)', () => {
  function extractFn(name) {
    const start = html.indexOf(`function ${name}(`);
    assert.ok(start >= 0, `brak funkcji ${name}`);
    let i = html.indexOf('{', start), depth = 0;
    for (; i < html.length; i++) {
      if (html[i] === '{') depth++;
      else if (html[i] === '}' && --depth === 0) break;
    }
    return html.slice(start, i + 1);
  }

  function makeEnv(running) {
    let created = 0;
    class FakeDetector {
      constructor() { created++; this.userState = 'active'; }
      addEventListener() {}
      start() { return Promise.resolve(); }
    }
    const ctx = {
      window: { IdleDetector: FakeDetector }, AbortController, Date,
      timer: { running, idlePeriods: [], runSegments: [{ start: 1, end: null }] },
      db: { idleThresholdMinutes: 0 },
      savePomodoroState() {},
    };
    vm.createContext(ctx);
    vm.runInContext(['let idleWatch = null;', 'stopIdleWatch', 'startIdleWatch', 'resumeIdleWatchAfterDbLoad'
      ].map(n => n.startsWith('let') ? n : extractFn(n)).join('\n') +
      '\nthis.getWatch = () => idleWatch;', ctx);
    return { ctx, created: () => created };
  }

  test('start przy bazie jeszcze bez progu nie obserwuje, wczytanie bazy z progiem 5 uruchamia obserwację', () => {
    const env = makeEnv(true);
    vm.runInContext('startIdleWatch()', env.ctx); // jak w loadPomodoroState przed wczytaniem pliku
    assert.equal(env.created(), 0);
    assert.equal(env.ctx.getWatch(), null);
    vm.runInContext('db = { idleThresholdMinutes: 5 }; resumeIdleWatchAfterDbLoad();', env.ctx);
    assert.equal(env.created(), 1);
    assert.notEqual(env.ctx.getWatch(), null);
  });

  test('zatrzymany stoper: wczytanie bazy nie uruchamia obserwacji', () => {
    const env = makeEnv(false);
    vm.runInContext('db = { idleThresholdMinutes: 5 }; resumeIdleWatchAfterDbLoad();', env.ctx);
    assert.equal(env.created(), 0);
    assert.equal(env.ctx.getWatch(), null);
  });

  test('każda ścieżka wczytania bazy z pliku wznawia obserwację', () => {
    const load = extractFn('loadFromCurrentHandle');
    assert.equal((load.match(/resumeIdleWatchAfterDbLoad\(\)/g) || []).length, 2);
    assert.ok(/db = normalizeDatabase\(imported\);\s*resumeIdleWatchAfterDbLoad\(\)/.test(html));
  });
});
