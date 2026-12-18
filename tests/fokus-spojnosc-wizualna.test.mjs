// Spójność wizualna: krótki termin, brak niebieskiego i fioletowego, teksty bez numerów i „Deadline”
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadFokus, htmlPath } from './load-fokus.mjs';

const html = fs.readFileSync(htmlPath, 'utf-8');
const withoutTailwind = html.replace(/\/\* FOKUS-TAILWIND:START \*\/[\s\S]*?\/\* FOKUS-TAILWIND:END \*\//, '');

describe('getDeadlineInfo: shortLabel', () => {
  const { getDeadlineInfo } = loadFokus({ today: '2026-12-16' });
  const mk = (dueDate) => ({ dueDate, status: 'TODO' });

  test('po terminie o kilka dni rob.: data i „−N dni rob.”, label bez zmian', () => {
    const d = getDeadlineInfo(mk('2026-12-10'));
    assert.ok(d.shortLabel.startsWith('10 gru · −'), d.shortLabel);
    assert.ok(d.shortLabel.endsWith('dni rob.'), d.shortLabel);
    assert.ok(d.label.includes('po terminie'), d.label);
    assert.ok(d.text.startsWith('po terminie'));
  });

  test('po terminie o 1 dzień rob.', () => {
    assert.equal(getDeadlineInfo(mk('2026-12-15')).shortLabel, '15 gru · −1 dzień rob.');
  });

  test('termin w przyszłości: shortLabel równy label', () => {
    const d = getDeadlineInfo(mk('2026-12-18'));
    assert.equal(d.shortLabel, d.label);
  });

  test('bez terminu: shortLabel równy label', () => {
    const d = getDeadlineInfo({ status: 'TODO' });
    assert.equal(d.shortLabel, d.label);
    assert.equal(d.label, '—');
  });
});

describe('Kolory: tylko neutralne poza ostrzeżeniami', () => {
  test('brak blue- i purple- poza skompilowanymi stylami', () => {
    assert.equal((withoutTailwind.match(/blue-|purple-/g) || []).length, 0);
  });
});

describe('Teksty', () => {
  const forbidden = [
    '● Pilne', '○ Niepilne', 'Ustawienia Wyglądu i Motywu', 'Pływający Stoper', 'Overtime: +', 'w tym +${m.overtimeMin}', '>Deadline<', 'Deadline (opcjonalny)', '1. Co jest do zrobienia', '5. Kroki milowe',
    'Słownik Osób i Aliasów Wyszukiwania', 'Słownik Kategorii Pracy', 'Bilans Tygodnia (ALPEN)', 'Zasoby Czasu', 'Dni Wolne od Pracy',
    'Baza Wiedzy & Architektura Produktywności', 'Przewodnik po Metodykach FOKUS SOLO', 'Eat That Frog (Żaba Dnia)',
    'Budżet ALPEN (5h Skupienia)', 'Eisenhower & Dni Robocze', 'Standard Operacyjny', 'Rytuał Dnia Analityka (Krok po Kroku)',
    'Globalne Skróty Klawiszowe', 'Wyszukiwanie Osób po Aliasach', 'Architektura Danych', '100% Prywatności: Local-First i Power BI',
    'Dla kogo pracowałem? (Wg osób ze słownika)', 'Na co poszedł czas? (Wg kategorii)', 'Grzegorz (Dyrektor)'
  ];
  for (const text of forbidden) {
    test(`brak tekstu: ${text}`, () => {
      assert.ok(!withoutTailwind.includes(text), `W Fokus.html nadal jest: ${text}`);
    });
  }
  test('Instrukcja ma nowe tytuły', () => {
    assert.ok(html.includes('Stoper i Overtime'));
    assert.ok(html.includes('5. Zamknięcie dnia'));
  });
});

describe('Macierz', () => {
  test('renderMatrixQuadrantCard bez parametrów kolorowych akcentów', () => {
    const start = html.indexOf('function renderMatrixQuadrantCard(');
    assert.ok(start > 0);
    const end = html.indexOf('// WIDOK: "WSZYSTKIE ZADANIA"', start);
    const src = html.slice(start, end);
    assert.ok(!src.includes('accentBorder'));
    assert.ok(!src.includes('accentDot'));
  });
});
