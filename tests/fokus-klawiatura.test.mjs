import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');

function extractFn(name) {
  const start = html.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `Brak funkcji ${name}`);
  const open = html.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < html.length; i++) {
    if (html[i] === '{') depth++;
    else if (html[i] === '}') { depth--; if (depth === 0) return html.slice(start, i + 1); }
  }
  throw new Error('Nie znaleziono końca funkcji ' + name);
}

function inputTag(id) {
  const m = html.match(new RegExp(`<input id="${id}"[^>]*>`));
  assert.ok(m, `Brak pola ${id}`);
  return m[0];
}

test('movePersonHighlight: nawigacja strzałkami po liście podpowiedzi', () => {
  const { movePersonHighlight } = loadFokus();
  assert.equal(movePersonHighlight(-1, 3, 'ArrowDown'), 0);
  assert.equal(movePersonHighlight(0, 3, 'ArrowDown'), 1);
  assert.equal(movePersonHighlight(2, 3, 'ArrowDown'), 2);
  assert.equal(movePersonHighlight(0, 3, 'ArrowUp'), 0);
  assert.equal(movePersonHighlight(2, 3, 'ArrowUp'), 1);
  assert.equal(movePersonHighlight(1, 0, 'ArrowDown'), -1);
  assert.equal(movePersonHighlight(1, 3, 'Enter'), 1);
});

test('Pola osób w głównym oknie obsługują klawiaturę', () => {
  for (const id of ['tmPersonSearch', 'tmWaitingPersonSearch', 'dpPersonSearch']) {
    assert.ok(inputTag(id).includes('handlePersonSearchKeydown'), `${id} bez handlePersonSearchKeydown`);
  }
});

test('PiP podpina handlePersonSearchKeydown co najmniej w 2 miejscach', () => {
  const calls = html.split("addEventListener('keydown', (e) => handlePersonSearchKeydown(").length - 1;
  assert.ok(calls >= 2, `Wywołań w PiP: ${calls}`);
});

test('Brak nieaktualnych tekstów i okna własnej estymacji', () => {
  for (const txt of [
    'zwolni slot', 'sekcji Oczekujące', 'Sesja Pomodoro ukończona', 'po wybiciu 00:00',
    'po ukończeniu 25 min', 'Kontekst i Notatki', "'Widok komfortowy'", 'id="customEstimateModal"'
  ]) {
    assert.ok(!html.includes(txt), `Nadal jest tekst: ${txt}`);
  }
});

test('Są „Wróć do edycji” i „Ukończ zadanie” w formularzu', () => {
  assert.ok(html.includes('Wróć do edycji'));
  assert.ok(html.includes('id="tmCompleteBtn"'));
});

test('Zamknięcie okna Dupochronu niczego nie zapisuje', () => {
  assert.ok(!extractFn('closeDupochronModal').includes('confirmDupochronModal'));
});

test('confirmDupochronModal zachowuje completeAfter przed zamknięciem okna', () => {
  const body = extractFn('confirmDupochronModal');
  const keep = body.indexOf('const completeAfter = dupochronContext.completeAfter');
  const close = body.indexOf('closeDupochronModal();');
  const restore = body.indexOf('dupochronContext.completeAfter = completeAfter');
  assert.ok(keep >= 0 && close > keep && restore > close,
    'completeAfter musi być zapamiętane przed closeDupochronModal() i przywrócone po nim');
});
