(() => {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('flowfocus') || '{}'); } catch {}
  document.documentElement.dataset.theme = saved.theme || 'editorial';

  const supported = ['en', 'ru', 'zh', 'es', 'hi', 'ar', 'pt', 'fr'];
  const normalize = value => {
    const raw = String(value || '').toLowerCase().replace('_', '-');
    if (raw.startsWith('zh')) return 'zh';
    const code = raw.split('-')[0];
    return supported.includes(code) ? code : null;
  };
  const browserLanguages = navigator.languages || [navigator.language];
  const queryLanguage = normalize(new URLSearchParams(location.search).get('lang'));
  const language = queryLanguage
    || normalize(saved.language)
    || browserLanguages.map(normalize).find(Boolean)
    || 'en';

  window.FlowFocusInitial = { language, fromQuery: !!queryLanguage };
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
})();
