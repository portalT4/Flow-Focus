/* ============================================================
   ЗВУК — записи через Web Audio. Буферы декодируются один раз.
   ============================================================ */
const audio = {
  ctx: null, buffers: {}, ambSrc: null, ambGain: null, ambName: 'none',
  ambToken: 0, previewTimer: null, alarmToken: 0, _scheduled: [], pendingAlarm: false,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (!this.master) {                 // общий регулятор громкости
      this.master = this.ctx.createGain();
      this.master.gain.value = S.masterVol;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  setMaster(v) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime, g = this.master.gain;
    try {
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(v, t + 0.12);
    } catch (e) { g.value = v; }
  },
  async load(name, file) {
    if (this.buffers[name]) return this.buffers[name];
    const ctx = this.ensure();
    if (!ctx) throw new Error('no audio');
    const res = await fetch(file);
    if (!res.ok) throw new Error('fetch ' + res.status);
    const arr = await res.arrayBuffer();
    const buf = await new Promise((ok, fail) => {
      const p = ctx.decodeAudioData(arr, ok, fail);
      if (p && p.then) p.then(ok, fail);
    });
    this.buffers[name] = buf;
    return buf;
  },
  preloadAlarm() {
    const def = ALARMS[S.alarm];
    if (def) this.load('alarm:' + S.alarm, def.file).catch(() => {});
  },
  preloadUI() {
    if (this._uiPreloaded) return;
    this._uiPreloaded = true;
    Object.keys(UI_SOUNDS).forEach(k => this.load('ui:' + k, UI_SOUNDS[k]).catch(() => {}));
  },
  async playUI(kind) {
    if (!S.sound || kind === 'none') return;
    const file = UI_SOUNDS[kind] || UI_SOUNDS.tap;
    try {
      const buf = await this.load('ui:' + kind, file);
      const ctx = this.ctx;
      const src = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = 0.5;
      src.buffer = buf;
      src.connect(g).connect(audio.master || ctx.destination);
      src.start();
    } catch (e) { /* тихо: интерфейс не должен ломаться из-за звука */ }
  },
  async playAlarm(key, vol) {
    if (!S.sound) return;
    const def = ALARMS[key];
    if (!def) return;
    try {
      const buf = await this.load('alarm:' + key, def.file);
      const ctx = this.ensure();
      if (!ctx) return;
      this.startBuffer(buf, vol, 0, ++this.alarmToken);
    } catch (e) {
      fallbackBell(vol);           // если файл не открылся (например, file://)
    }
  },
  /* Заранее ставим сигнал в очередь AudioContext. В отличие от setInterval,
     это не душится в фоновой вкладке: аудио-движок держит свои часы сам. */
  async scheduleAlarm(key, vol, atMs) {
    if (!S.sound) return;
    const def = ALARMS[key];
    if (!def) return;
    try {
      const buf = await this.load('alarm:' + key, def.file);
      if (!S.sound) return;
      /* Загрузка и декодирование идут своим темпом: задержку считаем
         заново, уже после того как буфер готов. */
      const whenSec = (atMs - Date.now()) / 1000;
      if (whenSec <= 0.05) return;        // момент прошёл — звонок сделает тик
      const ctx = this.ensure();
      if (!ctx) return;
      this.startBuffer(buf, vol, whenSec, ++this.alarmToken);
    } catch (e) { /* основной сигнал всё равно прозвучит через тик/watchdog */ }
  },
  startBuffer(buf, vol, whenSec, token) {
    const ctx = this.ensure();
    if (!ctx || !buf) return null;
    this._alarmToken = token;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    g.gain.value = vol;
    src.buffer = buf;
    src.connect(g).connect(this.master || ctx.destination);
    const item = { src, at: Date.now() + Math.max(0, whenSec || 0) * 1000, frozen: false };
    /* Следим за состоянием контекста до момента старта: если он засыпал,
       сигнал вряд ли прозвучал — тогда разрешим живой звонок. */
    if (whenSec > 0.05) {
      const watch = setInterval(() => {
        if (ctx.state === 'suspended') item.frozen = true;
        if (Date.now() > item.at + 500) clearInterval(watch);
      }, 250);
    }
    src.onended = () => {
      try { g.disconnect(); src.disconnect(); } catch (e) {}
      const i = this._scheduled.indexOf(item);
      if (i >= 0) this._scheduled.splice(i, 1);
    };
    src.start(ctx.currentTime + Math.max(0, whenSec || 0));
    if (whenSec > 0.05) this._scheduled.push(item);
    return item;
  },
  /* Сигнал уже поставлен в очередь на этот момент? Если да — второй раз
     звонить не нужно: аудио-движок сам начнёт буфер в нужную секунду. */
  hasScheduledAt(atMs, tolMs = 2000) {
    return this._scheduled.some(it => Math.abs(it.at - atMs) <= tolMs);
  },
  /* Пока страница была скрыта или звук заморожен, запланированный буфер
     мог не прозвучать. Тогда его нельзя считать «уже прозвенел». */
  wasFrozen(atMs, tolMs = 2000) {
    const hit = this._scheduled.find(it => Math.abs(it.at - atMs) <= tolMs);
    if (!hit) return false;
    const ctx = this.ctx;
    return !!(ctx && (ctx.state === 'suspended' || hit.frozen));
  },
  /* Снять сигналы, которые ещё не начали звучать. Уже играющий
     не трогаем: обрывать звонок на середине — хуже, чем доиграть. */
  cancelScheduledAlarm(graceMs = 150) {
    const now = Date.now();
    const keep = [];
    this._scheduled.forEach(it => {
      if (it.at - now > graceMs) {
        try { it.src.onended = null; it.src.stop(0); } catch (e) {}
      } else {
        keep.push(it);
      }
    });
    this._scheduled = keep;
  },
  /* Каждое переключение получает токен: если пока грузился новый звук
     пользователь выбрал другой (или нажал паузу), устаревший не заиграет. */
  async setAmbient(name, vol, fade = 1.4) {
    const ctx = this.ensure();
    if (!ctx) return;
    const token = ++this.ambToken;
    if (this.ambSrc && this.ambName === name) {
      this.ambGain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.4);
      return;
    }
    this._fadeCurrent(0.7);            // предыдущий гасим всегда
    this.ambName = name;
    if (name === 'none' || !AMBIENTS[name] || !AMBIENTS[name].file) return;
    try {
      const buf = await this.load('amb:' + name, AMBIENTS[name].file);
      if (token !== this.ambToken) return;   // выбор уже сменился
      const src = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = 0;
      src.buffer = buf;
      src.loop = true;
      src.connect(g).connect(this.master || ctx.destination);
      src.start();
      g.gain.linearRampToValueAtTime(vol, ctx.currentTime + fade);
      this.ambSrc = src;
      this.ambGain = g;
    } catch (e) {
      this.ambSrc = null; this.ambGain = null;
    }
  },
  _fadeCurrent(fade = 0.8) {
    if (this.previewTimer) { clearTimeout(this.previewTimer); this.previewTimer = null; }
    if (!this.ambSrc) return;
    const ctx = this.ctx, src = this.ambSrc, g = this.ambGain;
    const t = ctx.currentTime;
    this.ambSrc = null; this.ambGain = null;   // ссылку снимаем сразу, но источник гасим плавно
    try {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + fade);
      src.stop(t + fade + 0.05);
    } catch (e) {}
  },
  stopAmbient(fade = 0.8) {
    this.ambToken++;                    // отменяем и незавершённые загрузки
    this._fadeCurrent(fade);
  },
  /* предпрослушивание: ровно один трек, ровно один таймер */
  previewAmbient(name, ms = 5000) {
    this.setAmbient(name, S.ambientVol, 0.8);
    if (this.previewTimer) clearTimeout(this.previewTimer);
    this.previewTimer = setTimeout(() => {
      this.previewTimer = null;
      if (S.mode === 'focus' && S.running && S.ambient !== 'none') {
        this.setAmbient(S.ambient, S.ambientVol, 0.8);   // возвращаем фон сессии
      } else {
        this.stopAmbient(0.8);
      }
    }, ms);
  }
};

function fallbackBell(vol = 0.7) {
  const ctx = audio.ensure();
  if (!ctx) return;
  const t = ctx.currentTime;
  [[1, 1], [2.02, 0.5], [2.94, 0.26], [4.2, 0.12]].forEach(([mult, amp]) => {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 659.25 * mult;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * amp * 0.28, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    osc.connect(g).connect(audio.master || ctx.destination);
    osc.start(t); osc.stop(t + 3.3);
  });
}

/* ============================================================
   НАДЁЖНЫЙ СИГНАЛ ОКОНЧАНИЯ
   Тик (setInterval) в фоновой вкладке браузер душит до раза в минуту,
   поэтому момент мы фиксируем двумя механизмами сразу:
   1) таймер в веб-воркере — его браузер не притормаживает так, как setInterval;
   2) планирование напрямую в AudioContext — звук играет «по часам» аудио-движка,
      даже если вкладка спит и тик не успел сработать.
   Плюс watchdog на возврате во вкладку: если время уже вышло, а сигнала не было,
   звук всё равно прозвучит (на случай, когда аудио «замерло» в спящем браузере).
   ============================================================ */
const alarmSched = {
  pauseId: 0,
  sessionId: 0,
  worker: null,
  watchdogArmed: false,
  workerOn() {
    if (this.worker) return;
    try {
      const src = 'let t=null;onmessage=e=>{clearTimeout(t);if(e.data&&e.data.arm){t=setTimeout(()=>postMessage(e.data.kind==="pause"?"pause":"session"),Math.max(0,e.data.ms))}};';
      this.worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      this.worker.onmessage = e => {
        const now = Date.now();
        if (e.data === 'pause') {
          if (S.paused && this.pauseId && now >= this.pauseId - 1500) onPauseEnd(true);
        } else if (e.data === 'session') {
          if (S.running && !S.paused && this.sessionId && now >= this.sessionId - 1500) onTimerEnd(true);
        }
      };
    } catch (e) { this.worker = null; }
  },
  arm(kind, ms) {
    if (kind === 'pause') this.pauseId = Date.now() + ms;
    else this.sessionId = Date.now() + ms;
    this.workerOn();
    if (this.worker) this.worker.postMessage({ arm: true, kind, ms });
    this.armWatchdog();
  },
  clear(kind) {
    if (kind === 'pause') this.pauseId = 0;
    else this.sessionId = 0;
    if (this.worker) this.worker.postMessage({ arm: true, kind, ms: 7 * 24 * 3600e3 });
    this.armWatchdog();
  },
  clearAll() {
    this.clear('pause');
    this.clear('session');
  },
  /* запасной слой: возврат во вкладку после сна */
  armWatchdog() {
    if (this.watchdogArmed) return;
    this.watchdogArmed = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      const now = Date.now();
      const fresh = ms => ms && now - ms < 120e3;      // сигнал опоздал не больше двух минут
      if (S.paused && this.pauseId && now >= this.pauseId) onPauseEnd(!fresh(this.pauseId));
      else if (S.running && !S.paused && this.sessionId && now >= this.sessionId) onTimerEnd(!fresh(this.sessionId));
      else if (!audio.ctx) audio.ensure();             // вернулись во вкладку — будим звук
      setTimeout(flushPendingAlarm, 120);              // звук мог «оттаять» с задержкой
    });
  }
};
/* Планируем звук в AudioContext на момент окончания: даже проснувшийся
   позже тик не «съест» сигнал — звук уже стоит в очереди аудио-движка. */
function scheduleAlarmAt(kind, atMs) {
  if (!S.sound || !ALARMS[S.alarm]) return;
  if (atMs - Date.now() <= 50) return;      // момент уже наступил — звонок сделает тик
  audio.cancelScheduledAlarm();             // в очереди всегда ровно один сигнал
  audio.scheduleAlarm(S.alarm, S.alarmVol * (kind === 'pause' ? 0.85 : 1), atMs);
}
