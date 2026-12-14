const daySeconds = k => (data.history[k] || {}).seconds || 0;
const dayMinutes = k => Math.round(daySeconds(k) / 60);
const daySessions = k => (data.history[k] || {}).sessions || 0;

function renderStats() {
  const today = dayKey();
  const todaySessions = daySessions(today), todayMinutes = dayMinutes(today);
  els.stSessions.textContent = todaySessions;
  els.stSessions.nextElementSibling.textContent = tr('stats.sessionsToday', { count: todaySessions });
  els.stMinutes.textContent = todayMinutes;
  els.stMinutes.nextElementSibling.textContent = tr('stats.minutesFlow', { count: todayMinutes });
  els.stChain.textContent = data.bestChain;

  const rows = [];
  let max = 1, weekMinutes = 0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = dayKey(d);
    const mins = dayMinutes(k);
    const label = d.toLocaleDateString(i18n.locale, { weekday: 'short' }).replace(/\./g, '');
    weekMinutes += mins;
    rows.push({ label, mins, today: i === 0 });
    max = Math.max(max, mins);
  }
  els.chart.innerHTML = '';
  rows.forEach(r => {
    const col = document.createElement('div');
    col.className = 'bar-col';
    const bar = document.createElement('div');
    bar.className = 'bar' + (r.today ? ' today' : '');
    bar.style.height = Math.max(3, (r.mins / max) * 66) + 'px';
    bar.title = tr('stats.barTitle', { count: r.mins, unit: tr('time.min') });
    const lab = document.createElement('small');
    lab.textContent = r.label;
    col.appendChild(bar); col.appendChild(lab);
    els.chart.appendChild(col);
  });

  let totalMin = 0, activeDays = 0;
  Object.keys(data.history).forEach(k => {
    totalMin += dayMinutes(k);
    if (daySeconds(k) > 0) activeDays++;
  });

  let streak = 0;
  const cursor = new Date();
  if (!daySeconds(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (daySeconds(dayKey(cursor)) > 0) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const totalLabel = totalMin >= 60
    ? tr('stats.totalHours', { count: Math.round(totalMin / 6) / 10 })
    : tr('stats.totalMinutes', { count: totalMin });
  els.totals.innerHTML = `
    <span><b>${weekMinutes}</b> ${tr('stats.week', { count: weekMinutes })}</span>
    <span><b>${streak}</b> ${tr('stats.streak', { count: streak })}</span>
    <span><b>${totalLabel}</b> ${tr('stats.total')}</span>
    <span><b>${activeDays}</b> ${tr('stats.daysFocus', { count: activeDays })}</span>`;
}

els.exportBtn.onclick = () => {
  const kinds = { 'полная': tr('csv.full'), 'частичная': tr('csv.partial') };
  const rows = [['date', 'time', 'minutes', 'seconds', 'kind']].concat(
    data.log.map(e => [e.date, e.time, Math.round((e.seconds || 0) / 60), e.seconds || 0, kinds[e.kind] || e.kind || ''])
  );
  const csv = rows.map(r => r.join(';')).join('\r\n');
  const text = '\uFEFF' + csv;
  const a = document.createElement('a');
  a.download = 'flow-focus-' + dayKey() + '.csv';
  try {
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  } catch (e) {
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(text);
    a.click();
  }
};
