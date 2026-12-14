/* строка с датой в шапке (стиль «Редактор») */
function fillTopMeta() {
  const n = new Date();
  const dow = (n.toLocaleDateString(i18n.locale, { weekday: 'short' }) || '').replace(/\./g, '');
  const day = n.toLocaleDateString(i18n.locale, { day: 'numeric', month: 'long' });
  $('topDate').textContent = dow.charAt(0).toUpperCase() + dow.slice(1) + ' — ' + day;
  $('topYear').textContent = n.getFullYear();
}

const pad2 = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const timeKey = () => { const d = new Date(); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const clock = sec => `${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)}`;

function humanSec(sec) {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h) return tr(m ? 'duration.hoursMinutes' : 'duration.hours', { h, m });
  if (m && s) return tr('duration.minutesSeconds', { m, s });
  if (m) return tr('duration.minutes', { m });
  return tr('duration.seconds', { s });
}

function recordSession(seconds, kind) {
  const k = dayKey();
  data.history[k] = data.history[k] || { sessions: 0, seconds: 0 };
  data.history[k].sessions += 1;
  data.history[k].seconds += Math.round(seconds);
  data.log.push({ date: k, time: timeKey(), seconds: Math.round(seconds), kind: kind || '' });
  if (data.log.length > 4000) data.log = data.log.slice(-4000);
  bumpActiveTask(seconds);
  persist();
  renderStats();
  renderTasks();
}

/* Активная задача — та, на которую нажали. Пока не выбрано, активна первая незавершённая. */
function normalizeActive() {
  let found = false;
  data.tasks.forEach(t => {
    if (t.done || !t.active || found) delete t.active;
    else found = true;
  });
  if (!found) {
    const first = data.tasks.find(t => !t.done);
    if (first) first.active = true;
  }
}
function activeTask() { return data.tasks.find(t => t.active && !t.done) || data.tasks.find(t => !t.done) || null; }
function nextOpenAfter(index) { return data.tasks.slice(index + 1).find(t => !t.done) || data.tasks.find(t => !t.done) || null; }
function selectTask(task) {
  if (task.done || task.active) return;
  flushLive();                              // набежавшее время остаётся прежней задаче
  data.tasks.forEach(t => { delete t.active; });
  task.active = true;
  persist();
  renderTasks();
}
/* Живое время: текущая сессия постепенно уходит активной задаче, а не только в конце. */
function sessionElapsed() {                 // сколько секунд текущей сессии фокуса уже прошло
  return S.mode === 'focus' ? Math.max(0, S.totalSec - S.leftSec) : 0;
}
function pendingSeconds() {                 // часть сессии, ещё не записанная в задачу
  return Math.max(0, sessionElapsed() - S.credited);
}
function flushLive() {                      // записать эту часть активной задаче — перед сменой активной
  const t = activeTask();
  const pending = pendingSeconds();
  if (t && pending) t.spentSec = (t.spentSec || 0) + pending;
  if (S.credited !== sessionElapsed()) {
    S.credited = sessionElapsed();
    if (data.session) saveSession();        // после перезагрузки этот остаток не должен начислиться дважды
  }
}
function bumpActiveTask(seconds) {          // сессия закончилась: дописываем остаток
  const total = Math.max(0, Math.round(seconds));
  const t = activeTask();
  const rest = Math.max(0, total - S.credited);
  if (t && rest) t.spentSec = (t.spentSec || 0) + rest;
  S.credited = total;
}

/* ---------- цепочка потока ----------
   Растёт за сессии от CHAIN_MIN_SEC (случайный тык в 15 секунд — не звено).
   Живёт не дольше 6 часов и завершается перерывом. */
function expireChain() {
  if (data.chainAt && Date.now() - data.chainAt > 6 * 3600e3) S.chain = 0;
}
function noteChain(spentSec) {
  expireChain();
  if (Math.round(spentSec) < CHAIN_MIN_SEC) return;
  S.chain += 1;
  data.chainAt = Date.now();
  data.bestChain = Math.max(data.bestChain, S.chain);
}

/* ---------- экраны выбора и перерыва живут между перезагрузками ---------- */
let lastChoice = { spent: 0, stopped: false };
function setUi(screen, info) {
  data.ui = { screen, spent: (info && info.spent) || 0, stopped: !!(info && info.stopped) };
  store.save(data);
}
function clearUi() {
  if (data.ui) { data.ui = null; store.save(data); }
}
