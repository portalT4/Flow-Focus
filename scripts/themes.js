const THEMES = [
  { id: 'editorial', chips: ['#0a0a09', '#d9a441', '#f0ebe0'] },
  { id: 'editor', chips: ['#c9cbce', '#17191b', '#17191b'] },
  { id: 'swiss', chips: ['#ffffff', '#e2231a', '#111111'] },
  { id: 'brutal', chips: ['#fbf7ee', '#ffd400', '#101010'] },
  { id: 'terminal', chips: ['#0b0f0c', '#35e07f', '#d9ffe8'] },
  { id: 'paper', chips: ['#f7f3ec', '#bf6b43', '#2a2621'] },
  { id: 'riso', chips: ['#f6f0e2', '#f4622f', '#1f1c17', '#0078bf'] },
  { id: 'blueprint', chips: ['#0f2b45', '#ffc53d', '#e9f2fa'] },
];
const themeToggle = $('themeToggle'), themePop = $('themePop');

function themeLabel(theme, index) {
  return tr('theme.aria', {
    number: String(index + 1).padStart(2, '0'),
    name: tr(`theme.${theme.id}`),
  });
}

function buildThemePop() {
  const grid = document.createElement('div');
  grid.className = 'theme-grid';
  THEMES.forEach((theme, i) => {
    const b = document.createElement('button');
    b.className = 'theme-card';
    b.dataset.theme = theme.id;
    b.dataset.snd = 'select';
    b.setAttribute('aria-label', themeLabel(theme, i));
    b.style.background = theme.chips[0];
    const n = document.createElement('span');
    n.className = 'tc-num';
    n.textContent = String(i + 1).padStart(2, '0');
    n.style.color = theme.chips[2];
    const bar = document.createElement('span');
    bar.className = 'tc-bar';
    bar.style.background = theme.chips[3]
      ? `linear-gradient(90deg, ${theme.chips[1]} 50%, ${theme.chips[3]} 50%)`
      : theme.chips[1];
    b.appendChild(n); b.appendChild(bar);
    b.onclick = () => { closeThemePop(); setTheme(theme.id); };
    grid.appendChild(b);
  });

  const row = document.createElement('div');
  row.className = 'language-row';
  const label = document.createElement('label');
  label.htmlFor = 'languageSelect';
  label.dataset.i18n = 'language.label';
  const select = document.createElement('select');
  select.id = 'languageSelect';
  select.dataset.i18nAriaLabel = 'language.aria';
  select.setAttribute('aria-label', tr('language.aria'));
  i18n.languages.forEach(language => {
    const option = document.createElement('option');
    option.value = language.code;
    option.textContent = language.name;
    select.appendChild(option);
  });
  select.value = i18n.code;
  select.onchange = () => setLanguage(select.value);
  row.append(label, select);
  themePop.append(grid, row);
  i18n.apply(row);
}

function closeThemePop() {
  themePop.hidden = true;
  themeToggle.setAttribute('aria-expanded', 'false');
}

function setTheme(id) {
  if (!THEMES.some(theme => theme.id === id)) id = 'editorial';
  document.documentElement.dataset.theme = id;
  data.theme = id;
  store.save(data);
  refreshThemeUI();
}

function refreshThemeUI() {
  let id = document.documentElement.dataset.theme || 'editorial';
  if (!THEMES.some(theme => theme.id === id)) {
    id = 'editorial';
    document.documentElement.dataset.theme = id;
  }
  [...themePop.querySelectorAll('.theme-card')].forEach(b => {
    const index = THEMES.findIndex(theme => theme.id === b.dataset.theme);
    b.classList.toggle('active', b.dataset.theme === id);
    b.setAttribute('aria-label', themeLabel(THEMES[index], index));
  });
}

function setLanguage(code) {
  i18n.set(code);
  data.language = i18n.code;
  store.save(data);
  $('languageSelect').value = i18n.code;
  refreshThemeUI();
  fillTopMeta();
  renderSoundUI();
  refreshPresets();
  updateContinueLabel();
  renderPauseQuestion();
  if (S.paused) {
    renderPausePresets();
    renderPauseStatus();
  }
  if (S.lineKey) els.stateLine.textContent = tr(S.lineKey);
  setSub(S.subKey);
  setMode(S.mode);
  if (S.mode === 'choice') renderChoiceCopy();
  [els.fHint, els.nHint, els.bHint, els.pHint].forEach(el => {
    if (el._i18nKey) el.textContent = tr(el._i18nKey);
  });
  renderTasks();
  renderStats();
}

themeToggle.onclick = e => {
  e.stopPropagation();
  const open = themePop.hidden;
  themePop.hidden = !open;
  themeToggle.setAttribute('aria-expanded', String(open));
};
document.addEventListener('click', e => {
  if (!themePop.hidden && !e.target.closest('.theme-wrap')) closeThemePop();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !themePop.hidden) closeThemePop();
});
buildThemePop();
