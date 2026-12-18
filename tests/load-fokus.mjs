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
  'isCalendarEventActiveOnDate', 'skipCalendarOccurrence', 'splitCalendarSeries', 'computeMeetingMinutes', 'wasTaskAsapAt', 'getDailyCapacity', 'computeNextRecurrenceDate', 'generateId',
  'applyTaskPriorityChanges', 'createTask', 'getMyDayTasks', 'parseMilestoneLine',
  'getTaskPriority', 'normalizeUrgencyTag', 'normalizeImportance', 'getUrgencyLabel', 'getImportanceLabel',
  'getDeadlineInfo', 'formatDateShort', 'getAsapMarks', 'formatAuditValue', 'buildRecurrenceRule', 'buildWaitingFor',
  'snapTimeToQuarter', 'snapMinutesToQuarter', 'parseTypedTime', 'arrangeMilestonesForDisplay', 'getPerson', 'getCategory', 'filterAllTasks',
  'normalizeReportPeriod', 'getIsoWeekNumber', 'getReportPeriodRange', 'shiftReportAnchorISO',
  'toLocalDateISO', 'normalizeTask', 'normalizeDatabase', 'taskHasHistory',
  'timeToMinutes', 'minutesToTime', 'parseIcsDateTime', 'parseIcsDuration', 'mapIcsRrule', 'parseIcsEvents',
  'computeEstimateAccuracy', 'getAllTaskViews', 'getDefaultTaskView', 'suggestBreakMinutes', 'canAddToMyDay', 'getAlpenLevel', 'computeDayBudget', 'needsDupochronPrompt', 'getAttributeChangesForQuadrant', 'dropRemovesAsap', 'computeSessionMinutes', 'findPeopleMatches', 'movePersonHighlight', 'getPersonReferences', 'findArchivedPersonMatch', 'findExactPersonMatches', 'getFollowUpInfo', 'getDueFollowUps', 'getDayPlanSuggestions', 'getNextWorkdayISO', 'isDayClosedFor', 'dayPlanAutoOpenAllowed', 'shouldShowDayCloseButton', 'getDayCloseTargetLabel', 'computeDaySummary', 'groupDayPlanSuggestions', 'getStatusLabel', 'compareByFollowUpDate', 'pushStatusAudit', 'releaseRecurrenceClone', 'completeTaskData', 'backfillSeriesIds', 'computeSeriesReport', 'pluralPl', 'createExtraCycle', 'reopenDoneTaskData', 'undoCompleteTaskData', 'icon',
  'formatClock', 'getTimerDisplay', 'getSessionMeetings', 'mergeTimeRanges', 'intersectTimeRanges', 'subtractTimeRanges', 'computeSessionDeductions',
  'getQuarterKey', 'formatQuarterLabel', 'getGoal', 'getGoalPickerOptions', 'setTaskGoal', 'getGoalReferences', 'computeGoalReport', 'shiftQuarterKey', 'getGoalQuarterChoices',
  'getNextInlineEditField', 'canInlineEditCell', 'clampEstimateMinutes', 'moveMilestoneInList', 'isDupochronAuditEntry', 'isImportantAuditEntry', 'getWaitingSinceLabel'
];
const CONSTS = ['MY_DAY_LIMIT', 'ICON_PATHS', 'CEM_TIME_OPTIONS', 'ALL_TASKS_EMPTY_FILTERS', 'DEFAULT_TASK_VIEW_ID', 'BUILTIN_TASK_VIEWS', 'URGENCY_LABEL', 'LEGACY_URGENCY_MAP', 'LEGACY_IMPORTANCE_MAP', 'PL_MONTHS', 'PL_MONTHS_SHORT', 'PL_WEEKDAYS', 'DEFAULT_DB', 'GOAL_STATUS_LABEL', 'INLINE_EDIT_FIELDS'];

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
  // stała jednoliniowa (np. funkcja strzałkowa)
  const lineEnd = src.indexOf('\n', start);
  return src.slice(start, lineEnd === -1 ? undefined : lineEnd);
}

let cachedScript = null;
function buildScript() {
  if (cachedScript) return cachedScript;
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const parts = [
    ...CONSTS.map(n => extractConst(html, n)),
    ...FUNCTIONS.map(n => extractFunction(html, n)),
    // „Dziś” w testach jest stałe — podmieniamy funkcje zależne od zegara systemowego
    'function getTodayISO() { return __today; }',
    'function addDaysISO(days) { const d = parseLocalDate(__today); d.setDate(d.getDate() + days); return formatLocalYMD(d); }',
    `globalThis.__exports = { ${[...FUNCTIONS, ...CONSTS, 'getTodayISO', 'addDaysISO'].join(', ')} };`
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
