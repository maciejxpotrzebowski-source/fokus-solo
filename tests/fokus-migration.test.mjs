import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadFokus } from './load-fokus.mjs';

describe('MIGRACJE SCHEMATU I BEZPIECZEŃSTWO DANYCH (LOCAL-FIRST)', () => {
  // Prawdziwa funkcja migracji z release/Fokus.html
  const { normalizeDatabase, DEFAULT_DB } = loadFokus();

  test('Import bazy v3 z kluczami peopleDictionary i timeSessions mapuje się na people i timeLogs', () => {
    const legacyDb = {
      schemaVersion: '3.0.0-chrome-solo',
      peopleDictionary: [{ id: 'per_legacy', canonicalName: 'Jan Kowalski', aliases: ['jk'] }],
      categoryDictionary: [{ id: 'cat_legacy', name: 'Stara kategoria', colorHex: '#123456' }],
      timeSessions: [{ id: 'ses_1', taskId: 'tsk_1', totalMinutes: 45 }],
      tasks: [
        {
          id: 'tsk_1',
          title: 'Stare zadanie',
          personId: 'per_legacy',
          contextNotes: 'Notatka robocza',
          checklist: [{ id: 'c1', title: 'Krok 1', isDone: true }],
          waitingFor: { personId: 'per_legacy', reason: 'Czekam na akcept', sinceISO: '2026-11-01' }
        }
      ]
    };

    const normalized = normalizeDatabase(legacyDb);
    assert.equal(normalized.people.length, 1);
    assert.equal(normalized.people[0].id, 'per_legacy');
    assert.equal(normalized.timeLogs.length, 1);
    assert.equal(normalized.timeSessions.length, 1);

    const task = normalized.tasks[0];
    assert.equal(task.requesterPersonId, 'per_legacy');
    assert.equal(task.notesAndContext, 'Notatka robocza');
    assert.equal(task.milestones.length, 1);
    assert.equal(task.waitingForPersonId, 'per_legacy');
    assert.equal(task.waitingForReason, 'Czekam na akcept');
  });

  test('Import bazy ze starymi płaskimi polami waitingForPersonId tworzy obiekt waitingFor', () => {
    const flatTaskDb = {
      tasks: [
        {
          id: 'tsk_flat',
          title: 'Płaskie zadanie',
          requesterPersonId: 'per_grzegorz',
          waitingForPersonId: 'per_grzegorz',
          waitingForReason: 'Brak danych ERP',
          waitingSince: '2026-11-02T10:00:00Z'
        }
      ]
    };

    const normalized = normalizeDatabase(flatTaskDb);
    const task = normalized.tasks[0];
    assert.ok(task.waitingFor);
    assert.equal(task.waitingFor.personId, 'per_grzegorz');
    assert.equal(task.waitingFor.reason, 'Brak danych ERP');
    assert.equal(task.waitingFor.sinceISO, '2026-11-02T10:00:00Z');
  });

  test('Brakująca kategoria cat_wlasne zostaje automatycznie uzupełniona', () => {
    const dbWithoutWlasne = {
      categories: [{ id: 'cat_erp', name: 'ERP', colorHex: '#000' }]
    };
    const normalized = normalizeDatabase(dbWithoutWlasne);
    assert.ok(normalized.categories.some(c => c.id === 'cat_wlasne'));
  });

  test('Brakująca tablica calendarEvents zostaje zainicjalizowana przy migracji schematu', () => {
    const dbWithoutCalendar = {
      schemaVersion: '4.1-bento-solo',
      tasks: []
    };
    const normalized = normalizeDatabase(dbWithoutCalendar);
    assert.ok(Array.isArray(normalized.calendarEvents));
  });

  test('Import bazy nie współdzieli tablic z domyślną bazą (DEFAULT_DB pozostaje czysta)', () => {
    const imported = normalizeDatabase({ tasks: [] });
    imported.calendarEvents.push({ id: 'evt_x', dateISO: '2026-12-01', type: 'MEETING' });
    imported.people.push({ id: 'per_x', canonicalName: 'X', aliases: [] });
    assert.equal(DEFAULT_DB.calendarEvents.length, 0);
    assert.ok(!DEFAULT_DB.people.some(p => p.id === 'per_x'));
    const second = normalizeDatabase({ tasks: [] });
    assert.equal(second.calendarEvents.length, 0);
  });
});
