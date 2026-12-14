/* ============================================================
   ПРЕСЕТЫ И СВОЁ ВРЕМЯ (минуты + секунды)
   ============================================================ */
function renderPresets(container, list, activeSec, onPick) {
  container.innerHTML = '';
  list.forEach((m, i) => {
    if (i > 0) {
      const sep = document.createElement('span');
      sep.className = 'sep'; sep.textContent = '·';
      container.appendChild(sep);
    }
    const b = document.createElement('button');
    b.dataset.snd = 'select';
    if (m * 60 === activeSec) b.className = 'active';
    b.textContent = m;
    b.title = tr('preset.title', { count: m, minutes: tr('plural.minute', { count: m }) });
    b.onclick = () => onPick(m);
    container.appendChild(b);
  });
}
function setFocusDuration(total) {          // длина сессии: и перед стартом, и на экране выбора после сессии
  S.focusSec = total;
  persist();
  syncAddMinutes();
  if (S.mode === 'idle') {
    S.totalSec = total;
    S.leftSec = total;
    draw();
  }
  refreshPresets();
  renderFinishAt();
  updateContinueLabel();
}
function updateContinueLabel() {
  els.continueBtn.textContent = tr('choice.continue', { duration: humanSec(S.focusSec) });
}
function setBreakDuration(total) {          // длина перерыва: пресет или своё время — без старта
  S.breakSec = total;
  persist();
  if (S.mode === 'breakSetup') {
    S.totalSec = total;
    S.leftSec = total;
    draw();
    refreshPresets();
  }
}
function refreshPresets() {
  renderPresets(els.focusPresets, FOCUS_PRESETS, S.focusSec, m => {
    setFocusDuration(m * 60);
    clearTimeInputs(els.fMin, els.fSec);
  });
  renderPresets(els.nextPresets, FOCUS_PRESETS, S.focusSec, m => {
    setFocusDuration(m * 60);
    clearTimeInputs(els.nMin, els.nSec);
    hint(els.nHint, '');
  });
  renderPresets(els.breakPresets, BREAK_PRESETS, S.breakSec, m => {
    setBreakDuration(m * 60);
    clearTimeInputs(els.bMin, els.bSec);
  });
}
function clearTimeInputs(minEl, secEl) { minEl.value = ''; secEl.value = ''; }

function readDuration(minEl, secEl) {
  /* Number, а не parseInt: «1e3» и «0.5» должны значить 1000 и 0.5, а не 1 и 0 */
  const mRaw = minEl.value.trim(), sRaw = secEl.value.trim();
  const m = Number(mRaw), s = Number(sRaw);
  const mm = (mRaw === '' || !Number.isFinite(m)) ? 0 : m;
  const ss = (sRaw === '' || !Number.isFinite(s)) ? 0 : s;
  return { m: mm, s: ss, total: Math.round(mm * 60 + ss) };
}
function hint(el, key) {
  el._i18nKey = key || null;
  el.textContent = key ? tr(key) : '';
  el.classList.toggle('show', !!key);
  clearTimeout(el._t);
  if (key) el._t = setTimeout(() => {
    el._i18nKey = null;
    el.classList.remove('show');
    el.textContent = '';
  }, 4000);
}

function applyFocusDuration() {
  const { m, s, total } = readDuration(els.fMin, els.fSec);
  if (!total) return hint(els.fHint, 'validation.enterDuration');
  if (s > 59) return hint(els.fHint, 'validation.secondsRange');
  if (total < MIN_DURATION) return hint(els.fHint, 'validation.minDuration');
  if (total > MAX_DURATION) return hint(els.fHint, 'validation.maxDuration');
  setFocusDuration(total);
  els.fMin.blur(); els.fSec.blur();
  hint(els.fHint, '');
}
function applyNextDuration() {              // своё время для следующей сессии
  const { s, total } = readDuration(els.nMin, els.nSec);
  if (!total) return hint(els.nHint, 'validation.enterDuration');
  if (s > 59) return hint(els.nHint, 'validation.secondsRange');
  if (total < MIN_DURATION) return hint(els.nHint, 'validation.minDuration');
  if (total > MAX_DURATION) return hint(els.nHint, 'validation.maxDuration');
  setFocusDuration(total);
  els.nMin.blur(); els.nSec.blur();
  hint(els.nHint, '');
}
function applyBreakDuration() {
  const { m, s, total } = readDuration(els.bMin, els.bSec);
  if (!total) return hint(els.bHint, 'validation.enterDuration');
  if (s > 59) return hint(els.bHint, 'validation.secondsRange');
  if (total < MIN_DURATION) return hint(els.bHint, 'validation.minDuration');
  if (total > MAX_DURATION) return hint(els.bHint, 'validation.maxDuration');
  setBreakDuration(total);
  clearTimeInputs(els.bMin, els.bSec);
  hint(els.bHint, '');
  els.bMin.blur(); els.bSec.blur();
}
function applyPauseDuration() {
  if (!S.paused) return;
  const { m, s, total } = readDuration(els.pMin, els.pSec);
  if (!total) return hint(els.pHint, 'validation.enterDuration');
  if (s > 59) return hint(els.pHint, 'validation.secondsRange');
  if (total < MIN_DURATION) return hint(els.pHint, 'validation.minDuration');
  if (total > MAX_DURATION) return hint(els.pHint, 'validation.maxDuration');
  setPauseDuration(total);
  clearTimeInputs(els.pMin, els.pSec);
  hint(els.pHint, '');
  els.pMin.blur(); els.pSec.blur();
}
els.pApply.onclick = applyPauseDuration;
[els.pMin, els.pSec].forEach(el => el.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); applyPauseDuration(); }
}));

els.fApply.onclick = applyFocusDuration;
els.nApply.onclick = applyNextDuration;
[els.nMin, els.nSec].forEach(el => el.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); applyNextDuration(); }
}));
els.breakCustomBtn.onclick = applyBreakDuration;
[els.fMin, els.fSec].forEach(el => el.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); applyFocusDuration(); }
}));
[els.bMin, els.bSec].forEach(el => el.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); applyBreakDuration(); }
}));
