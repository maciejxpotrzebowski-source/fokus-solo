// Wczytuje PRAWDZIWE funkcje domenowe z release/Fokus.html do izolowanego kontekstu `vm`,
// aby testy sprawdzały kod aplikacji, a nie jego kopię.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const htmlPath = path.resolve(__dirname, '../release/Fokus.html');

const FUNCTIONS = [
  'formatLocalYMD', 'parseLocalDate', 'getPolishHolidayDetails', 'isHoliday',
  'getFirstWorkdayOfMonth', 'getLastWorkdayOfMonth', 'getCombinedFreeDays', 'countBusinessDays',
  'isCalendarEventActiveOnDate', 'getDailyCapacity', 'computeEffectiveUrgency',
  'computeNextRecurrenceDate', 'generateId', 'applyTaskPriorityChanges',
  'normalizeReportPeriod', 'getIsoWeekNumber', 'getReportPeriodRange', 'shiftReportAnchorISO',
  'toLocalDateISO', 'normalizeTask', 'normalizeDatabase', 'taskHasHistory'
];
const CONSTS = ['URGENCY_WEIGHT', 'PL_MONTHS', 'PL_MONTHS_SHORT', 'PL_WEEKDAYS', 'DEFAULT_DB'];

function matchBlock(src, openIdx) {
  // openIdx wskazuje na '{' — zwraca indeks pasującego '}'
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  throw new Error('Niezamknięty blok od pozycji ' + openIdx);
}

function extractFunction(src, name) {
  const start = src.indexOf(`function ${name}(`);
  if (start === -1) throw new Error(`Brak funkcji ${name} w Fokus.html`);
  // koniec listy parametrów (parametry mogą zawierać nawiasy i {} w wartościach domyślnych)
  let i = src.indexOf('(', start);
  let depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')') { depth--; if (depth === 0) break; }
  }
  const bodyOpen = src.indexOf('{', i);
  return src.slice(start, matchBlock(src, bodyOpen) + 1);
}

function extractConst(src, name) {
  const start = src.indexOf(`const ${name} = `);
  if (start === -1) throw new Error(`Brak stałej ${name} w Fokus.html`);
  const valueStart = start + `const ${name} = `.length;
  const opener = src[valueStart];
  if (opener === '{' || opener === '[') {
    let depth = 0;
    for (let i = valueStart; i < src.length; i++) {
      if (src[i] === '{' || src[i] === '[') depth++;
      else if (src[i] === '}' || src[i] === ']') {
        depth--;
        if (depth === 0) return src.slice(start, i + 1) + ';';
      }
    }
  }
  throw new Error(`Nieobsługiwana stała ${name}`);
}

let cachedScript = null;
function buildScript() {
  if (cachedScript) return cachedScript;
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const parts = [
    ...CONSTS.map(n => extractConst(html, n)),
    ...FUNCTIONS.map(n => extractFunction(html, n)),
    'function getTodayISO() { return __today; }',
    `globalThis.__exports = { ${[...FUNCTIONS, ...CONSTS, 'getTodayISO'].join(', ')} };`
  ];
  cachedScript = new vm.Script(parts.join('\n\n'), { filename: 'Fokus.html (wyciąg funkcji domenowych)' });
  return cachedScript;
}

/**
 * @param {{ today?: string, db?: object }} opts — `today` podmienia getTodayISO(), `db` to globalna baza aplikacji
 */
export function loadFokus({ today = '2026-11-06', db = null } = {}) {
  const context = vm.createContext({
    __today: today,
    db: db || { tasks: [], people: [], categories: [], timeLogs: [], calendarEvents: [] },
    crypto: globalThis.crypto,
    console
  });
  buildScript().runInContext(context);
  const api = context.__exports;
  api.setToday = (iso) => { context.__today = iso; };
  api.context = context;
  return api;
}
