/* ============================================================
   ЗВУК: панель и настройки
   ============================================================ */
function buildOpts(container, entries, snd) {
  container.innerHTML = '';
  entries.forEach(([key, label]) => {
    const b = document.createElement('button');
    b.dataset.k = key;
    b.dataset.snd = snd || 'toggle';
    b.textContent = label;
    container.appendChild(b);
  });
}
function renderSoundUI() {
  buildOpts(els.alarmOpts, Object.keys(ALARMS).map(key => [key, tr(`alarm.${key}`)]), 'none');
  buildOpts(els.ambientOpts, Object.keys(AMBIENTS).map(key => [key, tr(`ambient.${key}`)]), 'none');
  refreshSoundUI();
}
function refreshSoundUI() {
  [...els.alarmOpts.children].forEach(b => b.classList.toggle('active', b.dataset.k === S.alarm));
  [...els.ambientOpts.children].forEach(b => b.classList.toggle('active', b.dataset.k === S.ambient));
  els.masterVol.value = Math.round(S.masterVol * 100);
  els.masterVal.textContent = Math.round(S.masterVol * 100) + '%';
  els.alarmVol.value = Math.round(S.alarmVol * 100);
  els.alarmVal.textContent = Math.round(S.alarmVol * 100) + '%';
  els.ambientVol.value = Math.round(S.ambientVol * 100);
  els.ambientVal.textContent = Math.round(S.ambientVol * 100) + '%';
  els.soundToggle.classList.toggle('on', els.soundPanel.classList.contains('show'));
}

els.masterVol.oninput = () => {
  const wasMuted = !S.sound;
  S.masterVol = els.masterVol.value / 100;
  S.sound = S.masterVol > 0.001;
  audio.ensure();
  audio.setMaster(S.masterVol);
  els.masterVal.textContent = Math.round(S.masterVol * 100) + '%';
  if (!S.sound) {
    audio.stopAmbient(0.4);
  } else if (wasMuted && S.mode === 'focus' && S.running) {
    syncAmbient(true);              // вернули звук — возвращаем и фон
  }
};
els.masterVol.onchange = () => persist();   // в хранилище — по отпусканию, не на каждый шаг слайдера
els.alarmOpts.onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  S.alarm = b.dataset.k;
  persist();
  refreshSoundUI();
  audio.preloadAlarm();
  if (S.sound) audio.playAlarm(S.alarm, S.alarmVol);
  /* сессия идёт — переставляем будущий сигнал на новый звук */
  if (S.paused) { audio.cancelScheduledAlarm(); armPauseAlarm(); }
  else if (S.running) { audio.cancelScheduledAlarm(); armSessionAlarm(); }
};
els.ambientOpts.onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  S.ambient = b.dataset.k;
  persist();
  refreshSoundUI();
  if (!S.sound) return;
  if (S.ambient === 'none') return audio.stopAmbient(0.6);
  if (S.mode === 'focus' && S.running) return audio.setAmbient(S.ambient, S.ambientVol);
  audio.previewAmbient(S.ambient, 3200);
};
els.soundToggle.onclick = () => {
  const open = els.soundPanel.classList.toggle('show');
  els.soundToggle.classList.toggle('on', open);
  if (open) { audio.ensure(); audio.preloadUI(); }
};
els.statsBtn.onclick = () => {
  renderStats();
  if (els.statsCard.scrollIntoView) els.statsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
els.alarmVol.oninput = () => {
  S.alarmVol = els.alarmVol.value / 100;
  els.alarmVal.textContent = Math.round(S.alarmVol * 100) + '%';
};
els.alarmVol.onchange = () => {
  persist();
  if (S.sound) audio.playAlarm(S.alarm, S.alarmVol);
};
els.ambientVol.oninput = () => {
  S.ambientVol = els.ambientVol.value / 100;
  els.ambientVal.textContent = Math.round(S.ambientVol * 100) + '%';
  if (audio.ambSrc) audio.ambGain.gain.linearRampToValueAtTime(S.ambientVol, audio.ctx.currentTime + 0.15);
};
els.ambientVol.onchange = () => persist();
els.previewAlarm.onclick = () => { audio.ensure(); audio.playAlarm(S.alarm, S.alarmVol); };
els.previewAmbient.onclick = () => {
  audio.ensure();
  audio.previewAmbient(S.ambient === 'none' ? 'rain' : S.ambient, 5000);
};
