/* ============================================================
   ОТРИСОВКА
   ============================================================ */
function draw() {
  const m = Math.floor(S.leftSec / 60), s = S.leftSec % 60;
  const html = pad2(m) + '<span class="colon">:</span>' + pad2(s);
  if (els.time.innerHTML !== html) els.time.innerHTML = html;
  els.time.classList.toggle('long', m >= 100);
  const p = S.totalSec ? S.leftSec / S.totalSec : 0;
  els.ring.style.strokeDashoffset = CIRC * (1 - p);
  updateTitle(m, s);
}
function updateTitle(m, s) {
  if (S.paused) {
    document.title = tr('title.pause', {
      time: clock(S.leftSec),
      mode: S.mode === 'break' ? tr('title.pauseBreak') : '',
    });
    return;
  }
  if (!S.running || S.mode === 'idle' || S.mode === 'choice' || S.mode === 'breakSetup') {
    document.title = tr('meta.title');
    return;
  }
  document.title = tr('title.running', {
    time: `${pad2(m)}:${pad2(s)}`,
    mode: tr(S.mode === 'break' ? 'title.break' : 'title.flow'),
  });
}
function setLine(key, cls) {
  S.lineKey = key;
  els.stateLine.textContent = tr(key);
  els.stateLine.className = 'state-line ' + (cls || '');
}
function setSub(key) {
  S.subKey = key || null;
  els.sub.textContent = key ? tr(key) : '';
}
function renderPauseQuestion(mode = S.mode) {
  els.pauseQ.textContent = tr(mode === 'break' ? 'pause.questionBreak' : 'pause.questionFocus');
}
function setMode(mode) {
  S.mode = mode;
  const isBreak = mode === 'break';
  document.body.classList.toggle('break-mode', isBreak || mode === 'breakSetup');
  els.ringWrap.classList.toggle('flowing', mode === 'focus' && S.running);
  els.timerSection.style.display = (mode === 'choice' || mode === 'breakSetup') ? 'none' : 'block';
  /* на экране выбора есть свои кнопки — вкладки там только мешают */
  els.modeBar.style.display = mode === 'choice' ? 'none' : '';
  els.choice.classList.toggle('show', mode === 'choice');
  els.breakSetup.classList.toggle('show', mode === 'breakSetup');
  els.focusSetup.style.display = mode === 'idle' ? 'block' : 'none';
  els.pausePanel.classList.toggle('show', S.paused);

  els.start.disabled = S.running;
  els.pause.disabled = !S.running;
  els.endEarly.hidden = !(mode === 'focus' && (S.running || S.paused));
  els.endBreak.hidden = !(mode === 'break' && (S.running || S.paused));
  els.start.textContent = tr(S.paused ? 'controls.resume' : 'controls.start');
  els.chain.classList.toggle('show', S.chain >= 2);
  els.chain.textContent = tr('chain.label', { count: S.chain });
  refreshModeTabs();
  draw();
}

/* ============================================================
   СЕССИЯ И ПАУЗА
   ============================================================ */
function saveSession() {
  data.session = {
    mode: S.mode, totalSec: S.totalSec, leftSec: S.leftSec,
    running: S.running, paused: S.paused,
    endAt: S.endAt, pauseEndAt: S.pauseEndAt, pauseChosen: S.pauseChosen, pauseEnded: S.pauseEnded,
    chain: S.chain,
    credited: S.credited,
  };
  store.save(data);
}
function clearSession() {
  data.session = null;
  store.save(data);
}

function beginRunning(mode) {
  clearUi();
  S.mode = mode;
  S.running = true;
  S.paused = false;
  S.pauseEndAt = null;
  S.pauseLeft = null;
  S.pauseEnded = false;
  S.endAt = Date.now() + S.leftSec * 1000;
  armSessionAlarm();
  if (mode === 'focus') { expireChain(); S.credited = 0; }   // новая сессия — с нуля
  if (mode === 'break') S.chain = 0;             // перерыв завершает цепочку потока
  setMode(mode);
  if (mode === 'break') {
    setLine('state.break', 'break');
    setSub('sub.break');
    syncAmbient(false);
  } else {
    setLine('state.working', 'focus');
    setSub('sub.focus');
    syncAmbient(true);
    renderTasks();                          // задача сразу показывает бегущее время
  }
  saveSession();
  draw();
  if (S.mode === 'focus') audio.preloadAlarm();   // сигнал уже в памяти к концу сессии
}

function startTimer() {
  if (S.running) return;
  if (S.paused) return resumeTimer();
  beginRunning(S.mode === 'break' ? 'break' : 'focus');
}

function pauseTimer() {
  if (!S.running) return;
  /* фиксируем остаток по метке времени — тики не важны */
  S.leftSec = Math.max(0, Math.ceil((S.endAt - Date.now()) / 1000));
  S.running = false;
  S.paused = true;
  S.pauseEndAt = null;
  S.pauseLeft = null;
  S.pauseEnded = false;
  S.pauseChosen = 'indef';
  alarmSched.clear('session');
  audio.cancelScheduledAlarm();
  renderPauseQuestion();
  syncAmbient(false);                 // на паузе фон замолкает
  setLine('state.pause', 'pause');
  setSub('sub.pause');
  clearTimeInputs(els.pMin, els.pSec);
  hint(els.pHint, '');
  renderPausePresets();
  renderPauseStatus();
  setMode(S.mode);
  saveSession();
}

function resumeTimer() {
  if (!S.paused) return;
  S.paused = false;
  S.pauseEndAt = null;
  S.pauseLeft = null;
  S.pauseEnded = false;
  S.pauseChosen = 'indef';
  S.running = true;
  S.endAt = Date.now() + S.leftSec * 1000;
  armSessionAlarm();
  setMode(S.mode);
  if (S.mode === 'break') {
    setLine('state.break', 'break');
    setSub('sub.break');
  } else {
    setLine('state.working', 'focus');
    setSub('sub.focus');
    syncAmbient(true);
  }
  saveSession();
  draw();
}

function setPauseDuration(sec) {
  if (!S.paused) return;
  S.pauseChosen = sec ? sec : 'indef';
  if (!sec) {                       // бессрочно
    S.pauseEndAt = null;
    S.pauseLeft = null;
  } else {
    S.pauseEndAt = Date.now() + sec * 1000;
    S.pauseLeft = sec;
  }
  S.pauseEnded = false;
  if (sec) armPauseAlarm(); else { alarmSched.clear('pause'); audio.cancelScheduledAlarm(); }
  renderPausePresets();
  renderPauseStatus();
  saveSession();
}

/* Пауза / сессия заканчиваются в одном месте, чтобы сигнал не потерялся.
   Параметр тихий: секунды и так истекли по часам, звонить не нужно —
   пауза закончилась, пока вкладка спала. */
function onPauseEnd(quiet) {
  if (!S.paused || S.pauseEnded) return;
  S.pauseEnded = true;
  const endedAt = S.pauseEndAt || Date.now();
  S.pauseEndAt = null;
  S.pauseLeft = 0;
  alarmSched.clear('pause');
  if (!quiet) playAlarmSound('pause', endedAt);
  else audio.cancelScheduledAlarm();
  setLine('state.pauseEnded', 'pause');
  setSub('sub.pauseEnded');
  renderPausePresets();
  renderPauseStatus();
  saveSession();
}

/* ---------- сигнал окончания: всегда через него ---------- */
function armSessionAlarm() {
  if (!S.running || S.paused || !S.endAt) return;
  const ms = S.endAt - Date.now();
  if (ms <= 0) return;
  alarmSched.arm('session', ms);
  scheduleAlarmAt('session', S.endAt);
}
function armPauseAlarm() {
  if (!S.paused || !S.pauseEndAt) return;
  alarmSched.arm('pause', Math.max(0, S.pauseEndAt - Date.now()));
  scheduleAlarmAt('pause', S.pauseEndAt);
}
/* Звонок ровно один. Если сигнал уже стоит в очереди AudioContext и его
   время наступило — он зазвучит сам, второй не нужен. */
function playAlarmSound(kind, atMs) {
  if (!S.sound) return;
  const at = atMs || Date.now();
  const ctx = audio.ensure();
  /* Браузер мог «заморозить» звук до первого действия пользователя.
     Тогда ни запланированный сигнал, ни новый не прозвучит — запоминаем
     его и отдаём на первом клике или возврате во вкладку. */
  if (!ctx || ctx.state === 'suspended') {
    audio.pendingAlarm = true;
    if (ctx) ctx.resume().catch(() => {});
    return;
  }
  /* Если буфер уже стоит в очереди, но контекст был заморожен (вкладка
     спала / браузер придержал звук), запланированный сигнал не прозвучит.
     В этом случае дубль нужен — это не «второй звонок», а первый живой. */
  if (audio.hasScheduledAt(at) && !audio.wasFrozen(at)) return;
  audio.cancelScheduledAlarm();
  audio.playAlarm(S.alarm, S.alarmVol * (kind === 'pause' ? 0.85 : 1));
}
/* Разморозить звук и отдать сигнал, который не смог прозвучать. */
function flushPendingAlarm() {
  if (!audio.pendingAlarm) return;
  const ctx = audio.ensure();
  if (ctx && ctx.state === 'suspended') { ctx.resume().catch(() => {}); }
  if (ctx && ctx.state !== 'suspended') {
    audio.pendingAlarm = false;
    audio.playAlarm(S.alarm, S.alarmVol);
  }
}

function renderPausePresets() {
  const box = els.pausePresets;
  box.innerHTML = '';
  const options = [['indef', tr('pause.indefinite')]].concat(PAUSE_PRESETS.map(([sec, label]) => [String(sec), label]));
  options.forEach(([key, label], i) => {
    if (i > 0) {
      const sep = document.createElement('span');
      sep.className = 'sep'; sep.textContent = '·';
      box.appendChild(sep);
    }
    const b = document.createElement('button');
    b.dataset.snd = 'select';
    b.textContent = label;
    const chosen = S.pauseChosen || 'indef';
    const isActive = key === 'indef' ? chosen === 'indef' : Number(key) === chosen;
    if (isActive) b.classList.add('active');
    b.onclick = () => setPauseDuration(key === 'indef' ? null : Number(key));
    box.appendChild(b);
  });
}

function renderPauseStatus() {
  const el = els.pauseStatus;
  el.classList.remove('timed', 'over');
  if (S.pauseEnded) {
    el.classList.add('over');
    el.textContent = tr('pause.endedStatus');
    return;
  }
  if (S.pauseEndAt && S.pauseLeft != null) {
    el.classList.add('timed');
    el.textContent = tr('pause.remaining', { time: clock(Math.max(0, S.pauseLeft)) });
    return;
  }
  el.textContent = tr(S.mode === 'break' ? 'pause.indefiniteBreak' : 'pause.indefiniteFocus');
}

function syncAmbient(on) {
  if (on && S.sound && S.ambient !== 'none') audio.setAmbient(S.ambient, S.ambientVol);
  else audio.stopAmbient(1.0);
}

function goIdle(lineKey) {
  S.running = false;
  S.paused = false;
  S.pauseEndAt = null;
  S.pauseLeft = null;
  S.pauseEnded = false;
  S.totalSec = S.focusSec;
  S.leftSec = S.focusSec;
  alarmSched.clearAll();
  /* Сигнал не должен отменяться: его могли включить за мгновение до этого
     (конец перерыва), и cancel обрывал звонок в самом начале. Отменяем
     только то, что ещё не начало звучать. */
  audio.cancelScheduledAlarm(400);
  syncAmbient(false);
  setMode('idle');
  setLine(lineKey || 'state.ready', '');
  setSub(null);
  clearSession();
  clearUi();
  persist();
  renderTasks();                            // сессии больше нет — задача показывает записанное
  draw();
}

/* timerId определяет сессию: повторные вызовы (тик, воркер, watchdog, AudioContext)
   за одну и ту же сессию не должны записывать время и звонить дважды. */
let timerDoneId = 0;
function onTimerEnd(quiet) {
  if (!S.running || S.paused) return;
  const id = S.endAt || 0;
  if (id && timerDoneId === id) return;
  timerDoneId = id;
  alarmSched.clear('session');
  const endedAt = S.endAt || Date.now();
  if (S.mode === 'focus') {
    /* --- фокус завершён: НЕ навязываем перерыв. Предлагаем выбор. --- */
    noteChain(S.totalSec);
    recordSession(S.totalSec, 'полная');
    if (!quiet) playAlarmSound('session', endedAt);
    else audio.cancelScheduledAlarm();
    S.running = false;
    S.paused = false;
    showChoice(S.totalSec);
    clearSession();
  } else if (S.mode === 'break') {
    if (!quiet) playAlarmSound('session', endedAt);
    else audio.cancelScheduledAlarm();
    S.chain = 0;
    goIdle('state.breakEnded');
  }
}

function renderChoiceCopy() {
  const { spent, stopped } = lastChoice;
  const chained = S.chain >= 2;
  const titleKey = chained ? 'choice.titleChained' : 'choice.title';
  $('choiceTitle').dataset.i18nHtml = titleKey;
  $('choiceTitle').innerHTML = tr(titleKey);
  const variables = {
    duration: humanSec(spent),
    chain: S.chain,
    sessions: tr('plural.session', { count: S.chain }),
  };
  const textKey = chained
    ? (stopped ? 'choice.chainStopped' : 'choice.chain')
    : (stopped ? 'choice.ledeStopped' : 'choice.lede');
  $('choiceText').textContent = tr(textKey, variables);
}
function showChoice(elapsedSec, stopped) {
  const spent = elapsedSec || S.totalSec;
  lastChoice = { spent, stopped: !!stopped };
  setUi('choice', lastChoice);
  renderChoiceCopy();
  clearTimeInputs(els.nMin, els.nSec);
  hint(els.nHint, '');
  updateContinueLabel();
  setMode('choice');
  renderStats();
  renderTasks();
}
function showBreakSetup() {
  setMode('breakSetup');
  S.totalSec = S.breakSec;
  S.leftSec = S.breakSec;
  setUi('breakSetup', lastChoice);
  refreshPresets();
  draw();
}
function startBreak() {
  S.totalSec = S.breakSec;
  S.leftSec = S.breakSec;
  beginRunning('break');
}

/* ---------- режимы: «Фокус» и «Перерыв» как вкладки, независимые от сессии ----------
   Раньше перерыв начинался только с экрана выбора после сессии. Теперь он
   доступен всегда: переключение сверху открывает экран перерыва со своим
   временем, а кнопка «Начать перерыв» запускает его без привязки к фокусу. */
function setModeTab(mode) {
  /* mode: 'focus' | 'break' */
  const tabScreen = S.mode === 'break' || S.mode === 'breakSetup' ? 'break' : 'focus';
  /* Клик по уже активной вкладке ничего не трогает — даже на паузе:
     пауза и сессия должны пережить случайное нажатие. */
  if (mode === tabScreen) return;
  if (S.running || S.paused) {
    /* Уходим с текущей вкладки во время сессии или паузы: аккуратно
       завершаем её, как «Завершить сейчас», чтобы время не потерялось. */
    stopCurrent(mode === 'break' ? 'breakSetup' : 'idle');
  }
  if (mode === 'break') {
    /* Если только что была сессия/выбор — экран перерыва, иначе сразу настройка */
    showBreakSetup();
  } else {
    goIdle('state.ready');
  }
  refreshModeTabs();
}
/* Остановить текущее (сессию или паузу), запомнив прожитое время,
   и перейти в нужный экран без экрана выбора. */
function stopCurrent(next) {
  const spent = Math.max(0, S.totalSec - S.leftSec);
  const wasBreak = S.mode === 'break';
  S.running = false;
  S.paused = false;
  S.pauseEndAt = null;
  S.pauseLeft = null;
  S.pauseEnded = false;
  alarmSched.clearAll();
  audio.cancelScheduledAlarm();
  syncAmbient(false);
  if (!wasBreak && spent >= 15) {
    recordSession(spent, 'частичная');       // noteChain уже сделан за сессию
  }
  if (wasBreak || spent < 15) S.chain = 0;
  clearSession();
  clearUi();
  if (next === 'breakSetup') {
    showBreakSetup();
  } else {
    goIdle('state.ready');
  }
  refreshModeTabs();
}
function refreshModeTabs() {
  if (!els.modeFocus || !els.modeBreak) return;
  const onBreak = S.mode === 'break' || S.mode === 'breakSetup';
  els.modeFocus.setAttribute('aria-selected', String(!onBreak));
  els.modeBreak.setAttribute('aria-selected', String(onBreak));
  document.body.classList.toggle('break-mode', onBreak);
}

/* ---------- действия ---------- */
els.start.onclick = startTimer;
els.pause.onclick = pauseTimer;
els.endEarly.onclick = () => {
  /* работает и на паузе: записываем реально прожитое время */
  const spent = Math.max(0, S.totalSec - S.leftSec);
  S.running = false;
  S.paused = false;
  S.pauseEndAt = null;
  alarmSched.clearAll();
  audio.cancelScheduledAlarm();
  syncAmbient(false);
  if (spent < 15) {                       // меньше 15 секунд — это отмена, а не сессия
    goIdle('state.ready');
    return;
  }
  noteChain(spent);
  recordSession(spent, 'частичная');
  showChoice(spent, true);
  clearSession();
};
els.endBreak.onclick = () => {
  S.chain = 0;
  goIdle('state.breakStopped');
};
els.continueBtn.onclick = () => {          // главный сценарий: не разрывать поток
  S.totalSec = S.focusSec;
  S.leftSec = S.focusSec;
  beginRunning('focus');
};
els.toBreakBtn.onclick = () => { setModeTab('break'); };
els.breakStart.onclick = startBreak;
els.modeFocus.onclick = () => setModeTab('focus');
els.modeBreak.onclick = () => setModeTab('break');
els.finishBtn.onclick = () => {            // осознанный конец дня
  S.chain = 0;
  goIdle('state.doneToday');
};
