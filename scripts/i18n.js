const i18n = (() => {
  const languages = [
    { code: 'en', name: 'English', locale: 'en-US' },
    { code: 'ru', name: 'Русский', locale: 'ru-RU' },
    { code: 'zh', name: '中文', locale: 'zh-CN' },
    { code: 'es', name: 'Español', locale: 'es-ES' },
    { code: 'hi', name: 'हिन्दी', locale: 'hi-IN' },
    { code: 'ar', name: 'العربية', locale: 'ar' },
    { code: 'pt', name: 'Português', locale: 'pt-BR' },
    { code: 'fr', name: 'Français', locale: 'fr-FR' },
  ];
  const dictionaries = window.FlowFocusLocales || {};
  let current = languages.find(item => item.code === window.FlowFocusInitial?.language)
    || languages.find(item => item.code === 'en');
  let pluralRules = new Intl.PluralRules(current.locale);

  function normalize(value) {
    const raw = String(value || '').toLowerCase().replace('_', '-');
    if (raw.startsWith('zh')) return 'zh';
    const short = raw.split('-')[0];
    return languages.some(item => item.code === short) ? short : null;
  }

  function translate(key, variables = {}) {
    const dictionary = dictionaries[current.code] || dictionaries.en || {};
    const fallback = dictionaries.en || {};
    let value = dictionary[key] ?? fallback[key] ?? key;
    if (value && typeof value === 'object') {
      const count = Number(variables.count || 0);
      const category = count === 0 && value.zero ? 'zero' : pluralRules.select(count);
      value = value[category] ?? value.other;
    }
    return String(value).replace(/\{(\w+)\}/g, (match, name) =>
      Object.prototype.hasOwnProperty.call(variables, name) ? String(variables[name]) : match);
  }

  function apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = translate(el.dataset.i18n);
    });
    root.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = translate(el.dataset.i18nHtml);
    });
    ['aria-label', 'title', 'placeholder'].forEach(attribute => {
      root.querySelectorAll(`[data-i18n-${attribute}]`).forEach(el => {
        el.setAttribute(attribute, translate(el.getAttribute(`data-i18n-${attribute}`)));
      });
    });
  }

  function set(code) {
    const normalized = normalize(code) || 'en';
    current = languages.find(item => item.code === normalized);
    pluralRules = new Intl.PluralRules(current.locale);
    document.documentElement.lang = current.code === 'zh' ? 'zh-CN' : current.code;
    document.documentElement.dir = current.code === 'ar' ? 'rtl' : 'ltr';
    apply();
  }

  set(current.code);

  return {
    languages,
    normalize,
    t: translate,
    apply,
    set,
    get code() { return current.code; },
    get locale() { return current.locale; },
  };
})();

const tr = (key, variables) => i18n.t(key, variables);
