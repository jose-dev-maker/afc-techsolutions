(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const en = AFC.dict.en;
const es = AFC.dict.es;
const { DEFAULT_LANG } = AFC.config;

const DICTS = { en, es };
const listeners = new Set();
let current = readInitialLang();

function readInitialLang() {
  const fromDoc = document.documentElement.getAttribute('data-lang');
  return DICTS[fromDoc] ? fromDoc : DEFAULT_LANG;
}

function lookup(dict, key) {
  return key.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), dict);
}

/** Translate a key. Falls back to English, then to the key itself. */
function t(key, vars) {
  let value = lookup(DICTS[current], key);
  if (value === undefined) value = lookup(DICTS.en, key);
  if (value === undefined) return key;
  if (typeof value === 'string') {
    if (value.includes('{$')) value = withPrices(value);
    if (vars) value = value.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
  }
  return value;
}

/** Prices inside a sentence: {$business} or {$webcare.year} take the number from precios.js. */
const money = (n) => `$${n.toLocaleString('en-US')}`;
const PRICED = Object.fromEntries(AFC.prices.FAMILIES.flatMap((f) => f.plans.map((p) => [p.id, p])));
function withPrices(text) {
  return text.replace(/\{\$(\w+)(?:\.(\w+))?\}/g, (whole, id, field) => {
    const n = PRICED[id]?.[field || 'price'];
    return n === undefined ? whole : money(n);
  });
}

const getLang = () => current;
const onLangChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Write every [data-i18n] text and [data-i18n-attr] attribute. */
function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = t(el.getAttribute('data-i18n'));
    if (typeof value === 'string' && el.textContent !== value) el.textContent = value;
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.getAttribute('data-i18n-attr')
      .split(',')
      .forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
  });
  const page = document.documentElement.getAttribute('data-page') || 'home';
  document.title = t(`pages.${page}.meta.title`);
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t(`pages.${page}.meta.description`));
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === current));
  });
}

/** Switch language with a short blur crossfade on the text. */
function setLang(next, { animate = true } = {}) {
  if (!DICTS[next] || next === current) return;
  const html = document.documentElement;
  const swap = () => {
    current = next;
    html.lang = next;
    html.setAttribute('data-lang', next);
    try {
      localStorage.setItem('afc-lang', next);
    } catch (e) {
      /* private mode */
    }
    applyStatic();
    listeners.forEach((fn) => fn(next));
  };
  if (!animate || html.classList.contains('reduce-motion')) {
    swap();
    return;
  }
  html.classList.add('is-switching-lang');
  window.setTimeout(() => {
    swap();
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('is-switching-lang')));
  }, 190);
}

function initI18n() {
  applyStatic();
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang-btn')));
  });
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(current === 'en' ? 'es' : 'en'));
  });
}

AFC.i18n = { t, money, getLang, onLangChange, applyStatic, setLang, initI18n };
})();
