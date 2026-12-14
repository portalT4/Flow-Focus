/* ============================================================
   Flow Focus — таймер = ритуал входа в поток, а не клетка.
   После сессии НЕТ принудительного перерыва — только выбор.
   Время считается по меткам времени, а не по тикам setInterval:
   в фоновой вкладке таймер не врёт.
   ============================================================ */

const FOCUS_PRESETS = [5, 10, 15, 20, 25, 30, 45];
const BREAK_PRESETS = [5, 10, 15, 20, 30, 45];
const PAUSE_PRESETS = [[60, '1'], [180, '3'], [300, '5'], [600, '10'], [900, '15']];
const DEFAULT_FOCUS = 15 * 60;
const DEFAULT_BREAK = 30 * 60;
const MIN_DURATION = 15;        // секунд — меньше просто нет смысла
const MAX_DURATION = 3 * 60 * 60;
const CHAIN_MIN_SEC = 2 * 60;   // цепочка потока растёт только за сессии от 2 минут
const CIRC = 892.2;             // 2π·142
const TASK_MIN_MIN = 1, TASK_MIN_MAX = 999;   // рабочие минуты задачи
const TASK_MIN_STEP = 5;                      // шаг кнопок −/+

/* Сигнал по умолчанию — короткий двойной звон колокола. */
const ALARMS = {
  alarm:  { file: 'assets/audio/alarm.mp3' },
  bell:   { file: 'assets/audio/bell.mp3' },
  chime:  { file: 'assets/audio/chime.mp3' },
  wood:   { file: 'assets/audio/wood.mp3' },
  signal: { file: 'assets/audio/signal.mp3' },
};
const AMBIENTS = {
  none:  {},
  rain:  { file: 'assets/audio/rain.mp3' },
  cafe:  { file: 'assets/audio/cafe.mp3' },
  brown: { file: 'assets/audio/brown.mp3' },
  white: { file: 'assets/audio/white.mp3' },
};
const UI_SOUNDS = {
  tap:     'assets/audio/ui-tap.mp3',
  select:  'assets/audio/ui-select.mp3',
  confirm: 'assets/audio/ui-confirm.mp3',
  toggle:  'assets/audio/ui-toggle.mp3',
  remove:  'assets/audio/ui-remove.mp3',
};
