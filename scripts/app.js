/* ============================================================
   ТИКЕР — один на всё, точность по меткам времени
   ============================================================ */
let lastPauseShown = null;
/* Сигнал опоздал: вкладка спала и проспала момент. Если прошло больше
   нескольких секунд, звонок уже был (его поставили в аудио заранее) —
   второй раз не звоним, только досчитываем состояние. */
const LATE_MS = 5000;
function tick() {
  if (S.paused) {
    if (S.pauseEndAt) {
      const raw = S.pauseEndAt - Date.now();
      const left = Math.max(0, Math.ceil(raw / 1000));
      if (left !== S.pauseLeft) {
        S.pauseLeft = left;
        renderPauseStatus();
      }
      if (left <= 0) onPauseEnd(raw < -LATE_MS);
    }
    return;
  }
  if (!S.running || !S.endAt) return;
  const raw = S.endAt - Date.now();
  const left = Math.max(0, Math.ceil(raw / 1000));
  if (left !== S.leftSec) {
    S.leftSec = left;
    draw();
    if (S.mode === 'focus') renderLiveTask();
  }
  if (left <= 0) onTimerEnd(raw < -LATE_MS);
}
setInterval(tick, 250);

/* клики: у каждой кнопки свой короткий звук */
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  audio.ensure();
  audio.playUI(b.dataset.snd || 'tap');
}, true);
document.addEventListener('pointerdown', () => audio.preloadUI(), { once: true });

/* ============================================================
   КЛАВИАТУРА
   ============================================================ */
document.addEventListener('keydown', e => {
  // Пробел и цифры в кнопках и полях принадлежат самим элементам, не таймеру.
  if (e.defaultPrevented || e.isComposing || (e.target.closest && e.target.closest('input, textarea, select, button, [contenteditable]:not([contenteditable="false"])'))) return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (S.paused) { audio.playUI('confirm'); resumeTimer(); }
    else if (S.running) { audio.playUI('tap'); pauseTimer(); }
    else if (S.mode === 'idle' || S.mode === 'break') { audio.playUI('confirm'); startTimer(); }
    else if (S.mode === 'breakSetup') { audio.playUI('confirm'); startBreak(); }
    /* на экране выбора пробел намеренно ничего не делает — чтобы не продлить сессию случайно */
  } else if ((e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') && !S.running && !S.paused) {
    audio.playUI('tap');
    goIdle('state.ready');
  } else if (e.key >= '1' && e.key <= '7' && S.mode === 'idle' && !S.paused) {
    const m = FOCUS_PRESETS[Number(e.key) - 1];
    if (m) {
      audio.playUI('select');
      setFocusDuration(m * 60);
      clearTimeInputs(els.fMin, els.fSec);
    }
  }
});

/* ============================================================
   ВОССТАНОВЛЕНИЕ ПОСЛЕ ПЕРЕЗАГРУЗКИ
   ============================================================ */
function restoreSession() {
  const s = data.session;
  if (!s || (s.mode !== 'focus' && s.mode !== 'break')) return false;
  const now = Date.now();

  S.totalSec = s.totalSec;
  S.chain = s.chain || 0;
  if (s.mode === 'break') S.chain = 0;      // перерыв завершает цепочку (в т.ч. старые записи)
  S.credited = s.credited || 0;

  if (s.paused) {
    S.paused = true;
    S.running = false;
    S.leftSec = Math.max(0, s.leftSec || 0);
    S.pauseEndAt = s.pauseEndAt || null;
    S.pauseChosen = s.pauseChosen || 'indef';
    S.pauseEnded = !!s.pauseEnded;
    if (S.pauseEnded) {
      S.pauseEndAt = null;
      S.pauseLeft = 0;
    } else if (S.pauseEndAt && S.pauseEndAt <= now) {
      S.pauseEnded = true;
      S.pauseEndAt = null;
      S.pauseLeft = 0;
    } else {
      S.pauseLeft = S.pauseEndAt ? Math.ceil((S.pauseEndAt - now) / 1000) : null;
    }
    renderPauseQuestion(s.mode);
    setLine(S.pauseEnded ? 'state.pauseEnded' : 'state.pause', 'pause');
    setSub('sub.pause');
    if (S.pauseEndAt) alarmSched.arm('pause', Math.max(0, S.pauseEndAt - now));
    renderPausePresets();
    renderPauseStatus();
    setMode(s.mode);
    renderTasks();
    return true;
  }

  const left = Math.ceil((s.endAt - now) / 1000);
  if (left > 0) {
    S.leftSec = left;
    S.endAt = s.endAt;
    S.running = true;
    S.paused = false;
    setMode(s.mode);
    if (s.mode === 'break') {
      setLine('state.break', 'break');
      setSub('sub.break');
    } else {
      setLine('state.working', 'focus');
      setSub('sub.focus');
      syncAmbient(true);
    }
    alarmSched.arm('session', Math.max(0, s.endAt - now));
    draw();
    renderTasks();
    return true;
  }

  /* сессия закончилась, пока вкладка была закрыта */
  if (s.mode === 'focus') {
    S.running = false; S.paused = false;
    noteChain(s.totalSec);
    recordSession(s.totalSec, 'полная');
    showChoice(s.totalSec);
  } else {
    S.chain = 0;
    goIdle('state.breakEndedAway');
  }
  clearSession();
  return true;
}

/* ============================================================
   СТАРТ
   ============================================================ */
/* Браузер разрешает звук только после действия пользователя. Первый клик
   по странице «размораживает» AudioContext и подгружает сигнал, чтобы
   звонок в конце сессии или паузы не остался тихим. */
function wakeAudio() {
  const ctx = audio.ensure();
  audio.preloadAlarm();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  flushPendingAlarm();
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
  document.addEventListener(ev, wakeAudio, { capture: true, passive: true }));

els.introDismiss.onclick = () => { els.intro.hidden = true; };
syncAddMinutes();
renderSoundUI();
refreshThemeUI();
fillTopMeta();
refreshPresets();
setMode('idle');
renderTasks();
renderStats();
draw();
if (!restoreSession()) {
  const ui = data.ui;
  if (ui && (ui.screen === 'choice' || ui.screen === 'breakSetup')) {
    /* экран выбора и экран перерыва переживают перезагрузку */
    lastChoice = { spent: ui.spent || 0, stopped: !!ui.stopped };
    if (ui.screen === 'choice') showChoice(lastChoice.spent, lastChoice.stopped);
    else showBreakSetup();
  } else {
    setDurationInitial();
  }
}
function setDurationInitial() {
  S.totalSec = S.focusSec;
  S.leftSec = S.focusSec;
  draw();
}
persist();
