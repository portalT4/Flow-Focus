const $ = id => document.getElementById(id);
const els = {
  intro: $('intro'), introDismiss: $('introDismiss'),
  stateLine: $('stateLine'), time: $('timeDisplay'), sub: $('subLine'),
  ring: $('ringProg'), ringWrap: $('ringWrap'), chain: $('chainLine'),
  focusPresets: $('focusPresets'), breakPresets: $('breakPresets'),
  focusSetup: $('focusSetup'), timerSection: $('timerSection'),
  fMin: $('fMin'), fSec: $('fSec'), fApply: $('fApply'), fHint: $('fHint'),
  nextPresets: $('nextPresets'), nMin: $('nMin'), nSec: $('nSec'), nApply: $('nApply'), nHint: $('nHint'),
  choice: $('choiceBlock'), breakSetup: $('breakSetup'),
  start: $('startBtn'), pause: $('pauseBtn'),
  endEarly: $('endEarlyBtn'), endBreak: $('endBreakBtn'),
  continueBtn: $('continueBtn'), toBreakBtn: $('toBreakBtn'), finishBtn: $('finishBtn'),
  bMin: $('bMin'), bSec: $('bSec'), breakCustomBtn: $('breakCustomBtn'), bHint: $('bHint'),
  breakStart: $('breakStartBtn'),
  modeFocus: $('modeFocus'), modeBreak: $('modeBreak'), modeBar: $('modeBar'),
  pausePanel: $('pausePanel'), pauseQ: $('pauseQ'), pausePresets: $('pausePresets'), pauseStatus: $('pauseStatus'),
  pMin: $('pMin'), pSec: $('pSec'), pApply: $('pApply'), pHint: $('pHint'),
  soundToggle: $('soundToggle'), soundPanel: $('soundPanel'),
  alarmOpts: $('alarmOpts'), ambientOpts: $('ambientOpts'),
  masterVol: $('masterVol'), masterVal: $('masterVal'),
  alarmVol: $('alarmVol'), alarmVal: $('alarmVal'),
  ambientVol: $('ambientVol'), ambientVal: $('ambientVal'),
  previewAlarm: $('previewAlarm'), previewAmbient: $('previewAmbient'),
  statsBtn: $('statsBtn'), statsCard: $('statsCard'),
  taskForm: $('taskForm'), taskInput: $('taskInput'), taskEstimate: $('taskEstimate'), taskCancel: $('taskCancel'),
  addTaskTrigger: $('addTaskTrigger'),
  taskList: $('taskList'), emptyTasks: $('emptyTasks'), taskNote: $('taskNote'),
  finishAt: $('finishAt'), clearDoneBtn: $('clearDoneBtn'), resetTimesBtn: $('resetTimesBtn'),
  stSessions: $('stSessions'), stMinutes: $('stMinutes'), stChain: $('stChain'),
  chart: $('chart'), totals: $('totals'), exportBtn: $('exportBtn'),
};

/* ---------- состояние ---------- */
const S = {
  mode: 'idle',            // idle | focus | choice | breakSetup | break
  running: false,
  paused: false,
  focusSec: DEFAULT_FOCUS,
  breakSec: DEFAULT_BREAK,
  totalSec: DEFAULT_FOCUS,
  leftSec: DEFAULT_FOCUS,
  endAt: null,             // когда закончится сессия (мс)
  credited: 0,             // сколько секунд текущей сессии уже записано в задачи
  pauseEndAt: null,        // когда закончится пауза (мс), null = бессрочно
  pauseLeft: null,
  pauseEnded: false,
  pauseChosen: 'indef',
  chain: 0,
  masterVol: 0.8,          // общая громкость; 0 = выключено
  sound: true,             // = masterVol > 0
  alarm: 'alarm',
  alarmVol: 0.75,
  ambient: 'none',
  ambientVol: 0.30,
  lineKey: 'state.ready',
  subKey: null,
};

/* ---------- хранилище ---------- */
const store = {
  load() { try { return JSON.parse(localStorage.getItem('flowfocus') || '{}'); } catch { return {}; } },
  save(d) { try { localStorage.setItem('flowfocus', JSON.stringify(d)); } catch {} }
};
let data = store.load();
if (!data.language || !window.FlowFocusInitial?.fromQuery) data.language = i18n.code;
data.history = data.history || {};      // 'YYYY-MM-DD': { sessions, seconds }
data.log = data.log || [];              // [{ date, time, seconds, kind }]
data.bestChain = data.bestChain || 0;
data.tasks = data.tasks || [];
data.settings = data.settings || {};
data.session = data.session || null;

/* миграция старых данных: минуты → секунды */
Object.keys(data.history).forEach(k => {
  const h = data.history[k];
  if (!h) return;
  if (typeof h.seconds !== 'number') h.seconds = Math.round((h.minutes || 0) * 60);
  delete h.minutes;
});
/* миграция настроек: focusMin/breakMin → секунды */
const st = data.settings;
if (typeof st.focusSec !== 'number' && st.focusMin) st.focusSec = st.focusMin * 60;
if (typeof st.breakSec !== 'number' && st.breakMin) st.breakSec = st.breakMin * 60;
if (Number.isFinite(st.masterVol)) S.masterVol = Math.max(0, Math.min(1, st.masterVol));
else if (st.sound === false) S.masterVol = 0;      // старая настройка «звук выкл»
S.sound = S.masterVol > 0;
if (st.alarm && ALARMS[st.alarm]) S.alarm = st.alarm;
/* Один раз переводим старый выбор «колокол» на сигнал по умолчанию. */
if (st.alarmVersion !== 1) { S.alarm = 'alarm'; st.alarmVersion = 1; }
if (Number.isFinite(st.alarmVol)) S.alarmVol = Math.max(0, Math.min(1, st.alarmVol));
if (st.ambient && AMBIENTS[st.ambient]) S.ambient = st.ambient;
if (Number.isFinite(st.ambientVol)) S.ambientVol = Math.max(0, Math.min(1, st.ambientVol));
if (Number.isFinite(st.focusSec) && st.focusSec >= MIN_DURATION) S.focusSec = Math.min(st.focusSec, MAX_DURATION);
if (Number.isFinite(st.breakSec) && st.breakSec >= MIN_DURATION) S.breakSec = Math.min(st.breakSec, MAX_DURATION);
S.totalSec = S.focusSec;
S.leftSec = S.focusSec;

/* задачи: план и факт хранятся в минутах; старый план в сессиях переносим по текущей длине сессии */
const sessionMin = Math.max(1, Math.round(S.focusSec / 60));
data.tasks.forEach(t => {
  if (!Number.isInteger(t.minutes) || t.minutes < 1) {
    const est = Number(t.est);
    t.minutes = (Number.isFinite(est) && est >= 1 ? Math.round(est) : 1) * sessionMin;
  }
  t.minutes = Math.min(t.minutes, TASK_MIN_MAX);
  if (typeof t.spentSec !== 'number' || !Number.isFinite(t.spentSec) || t.spentSec < 0) {
    const sessions = Number(t.sessions);
    t.spentSec = (Number.isFinite(sessions) && sessions > 0 ? Math.round(sessions) : 0) * S.focusSec;
  }
  delete t.est;
  delete t.sessions;
});

/* цепочка живёт не дольше 6 часов — иначе «серия» врёт */
if (data.chainAt && Date.now() - data.chainAt > 6 * 3600e3) data.chain = 0;
S.chain = data.chain || 0;

function persist() {
  normalizeActive();
  data.settings = {
    masterVol: S.masterVol, alarm: S.alarm, alarmVol: S.alarmVol,
    ambient: S.ambient, ambientVol: S.ambientVol,
    focusSec: S.focusSec, breakSec: S.breakSec,
    alarmVersion: 1,
  };
  data.chain = S.chain;
  store.save(data);
}
