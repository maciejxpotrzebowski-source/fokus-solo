import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');
const f = loadFokus({ today: '2026-11-04' }); // środa

function fnSource(name) {
  const start = html.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `brak funkcji ${name}`);
  const next = html.indexOf('\n    function ', start + 10);
  return html.slice(start, next === -1 ? undefined : next);
}

describe('Tryb edycji listy: czyste funkcje', () => {
  test('getNextInlineEditField', () => {
    assert.equal(f.getNextInlineEditField('title', 1), 'person');
    assert.equal(f.getNextInlineEditField('estimate', 1), null);
    assert.equal(f.getNextInlineEditField('title', -1), null);
    assert.equal(f.getNextInlineEditField('dueDate', -1), 'importance');
    assert.equal(f.getNextInlineEditField('x', 1), null);
  });

  test('canInlineEditCell', () => {
    assert.equal(f.canInlineEditCell({ status: 'DONE' }, 'title'), false);
    assert.equal(f.canInlineEditCell({ status: 'DROPPED' }, 'title'), false);
    assert.equal(f.canInlineEditCell({ status: 'TODO', isAsap: true }, 'urgency'), false);
    assert.equal(f.canInlineEditCell({ status: 'TODO', isAsap: true }, 'importance'), true);
    assert.equal(f.canInlineEditCell({ status: 'TODO' }, 'status'), false);
    assert.equal(f.canInlineEditCell({ status: 'TODO' }, 'urgency'), true);
  });

  test('clampEstimateMinutes', () => {
    assert.equal(f.clampEstimateMinutes('40'), 40);
    assert.equal(f.clampEstimateMinutes('0'), 1);
    assert.equal(f.clampEstimateMinutes('999'), 240);
    assert.equal(f.clampEstimateMinutes(''), null);
    assert.equal(f.clampEstimateMinutes('abc'), null);
  });

  test('moveMilestoneInList zamienia kroki i nie rusza wejścia', () => {
    const list = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }, { id: 'c', title: 'C' }];
    const copy = JSON.parse(JSON.stringify(list));
    const out = f.moveMilestoneInList(list, 'a', 'b');
    assert.deepEqual(out.map(m => m.id), ['b', 'a', 'c']);
    assert.deepEqual(list, copy);
    assert.deepEqual(f.moveMilestoneInList(list, 'zz', 'b').map(m => m.id), ['a', 'b', 'c']);
    assert.deepEqual(f.moveMilestoneInList(list, 'a', 'a').map(m => m.id), ['a', 'b', 'c']);
    assert.deepEqual(list, copy);
  });

  test('isDupochronAuditEntry i isImportantAuditEntry', () => {
    assert.equal(f.isDupochronAuditEntry({ changeType: 'DUE_DATE_CHANGED' }), true);
    assert.equal(f.isDupochronAuditEntry({ changeType: 'MILESTONE_DONE' }), false);
    assert.equal(f.isDupochronAuditEntry({ changeType: 'STATUS_CHANGED', initiatedByPersonId: 'per_1' }), true);
    assert.equal(f.isImportantAuditEntry({ changeType: 'MILESTONE_DONE' }), false);
    assert.equal(f.isImportantAuditEntry({ changeType: 'MANUAL_NOTE' }), true);
  });

  test('getWaitingSinceLabel (dziś = środa, bez dni wolnych)', () => {
    const none = new Set();
    const w = (iso) => ({ status: 'WAITING_FOR', waitingFor: { sinceISO: iso } });
    assert.equal(f.getWaitingSinceLabel(w('2026-11-04T08:00:00'), '2026-11-04', none), 'od dziś');
    assert.equal(f.getWaitingSinceLabel(w('2026-11-03T08:00:00'), '2026-11-04', none), 'od 1 dnia rob.');
    assert.equal(f.getWaitingSinceLabel(w('2026-10-30T08:00:00'), '2026-11-04', none), 'od 3 dni rob.');
    assert.equal(f.getWaitingSinceLabel({ status: 'TODO', waitingSince: '2026-11-03T08:00:00' }, '2026-11-04', none), '');
    assert.equal(f.getWaitingSinceLabel({ status: 'WAITING_FOR' }, '2026-11-04', none), '');
    assert.equal(f.getWaitingSinceLabel({ status: 'WAITING_FOR', waitingSince: '2026-11-03T08:00:00' }, '2026-11-04', none), 'od 1 dnia rob.');
  });
});

describe('Tryb edycji listy: źródło release/Fokus.html', () => {
  test('są kluczowe elementy', () => {
    for (const s of ['id="allTasksEditModeBtn"', 'Edytuj w tabeli', 'Tylko ważne zmiany', 'deleteMilestoneWithUndo', 'STEP_CLICK_DELAY_MS', 'id="stepRenameInput"', 'Podwójne kliknięcie: edytuj zadanie']) {
      assert.ok(html.includes(s), s);
    }
  });

  test('deleteOrDropTask: historia → porzucenie, bez historii → potwierdzenie', () => {
    const src = fnSource('deleteOrDropTask');
    assert.ok(src.includes('taskHasHistory'));
    assert.ok(src.includes('dropTask'));
    assert.ok(src.includes('fokusConfirm'));
  });

  test('„×” kroku w oknie głównym używa deleteMilestoneWithUndo', () => {
    const src = fnSource('renderCard01StepsAndNotes');
    assert.ok(src.includes("deleteMilestoneWithUndo('${t.id}'"));
    assert.ok(!/onclick="event\.stopPropagation\(\); deleteMilestone\(/.test(src));
  });

  test('Historia zmian nie ma własnego przewijania', () => {
    assert.ok(!fnSource('renderCard01AuditHistory').includes('max-h-[260px]'));
  });

  test('commitInlineEdit zaczyna od requireDb i kieruje termin przez Dupochron', () => {
    const src = fnSource('commitInlineEdit');
    assert.ok(src.includes('requireDb()'));
    assert.ok(src.includes("openDupochronModal(t.id, 'DEADLINE'"));
    assert.ok(src.includes('applyTaskPriorityChanges'));
  });
});
