(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const { MOCK_COLORS, PAGES } = AFC.data;
const { t } = AFC.i18n;

/*
 * The visitor's imagined website, drawn in HTML. Used by the live builder,
 * the service cards and the samples.
 */

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function onColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.3 ? '#16121c' : '#ffffff';
}

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || 'A').slice(0, 2);
  return letters.toUpperCase();
}

const ART = {
  restaurant: () => `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="54" cy="56" r="34" fill="currentColor" opacity=".16"/>
      <circle cx="54" cy="56" r="25" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".55"/>
      <circle cx="47" cy="51" r="7.5" fill="currentColor"/>
      <circle cx="61" cy="61" r="5.2" fill="currentColor" opacity=".72"/>
      <circle cx="59" cy="46" r="3.4" fill="currentColor" opacity=".5"/>
      <path d="M15 16v24M11 16v9a4 4 0 0 0 8 0v-9" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M90 15c-5.5 2-6.5 10-6.5 16h6.5v22" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  shop: () => `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="11" y="14" width="36" height="48" rx="5" fill="currentColor" opacity=".18"/>
      <rect x="53" y="30" width="36" height="48" rx="5" fill="currentColor" opacity=".3"/>
      <circle cx="29" cy="35" r="11" fill="currentColor"/>
      <rect x="62" y="40" width="18" height="22" rx="3.5" fill="currentColor" opacity=".85"/>
      <rect x="15" y="68" width="28" height="4" rx="2" fill="currentColor" opacity=".5"/>
      <rect x="57" y="84" width="28" height="4" rx="2" fill="currentColor" opacity=".5"/>
    </svg>`,
  studio: () => `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M16 88V50a17 17 0 0 1 34 0v38z" fill="currentColor" opacity=".2"/>
      <path d="M54 88V36a17 17 0 0 1 34 0v52z" fill="currentColor" opacity=".42"/>
      <path d="M29 88V60a4 4 0 0 1 8 0v28z" fill="currentColor"/>
      <rect x="8" y="88" width="84" height="2.6" fill="currentColor" opacity=".6"/>
      <circle cx="80" cy="18" r="6.5" fill="currentColor" opacity=".7"/>
    </svg>`,
  clinic: () => `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="48" r="33" fill="currentColor" opacity=".15"/>
      <path d="M50 28v40M30 48h40" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>
      <path d="M20 84c10-8 22-8 30 0s20 8 30 0" stroke="currentColor" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/>
    </svg>`,
  personal: (name) => `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="45" r="30" fill="currentColor" opacity=".22"/>
      <circle cx="50" cy="38" r="12" fill="currentColor" opacity=".9"/>
      <path d="M26 72c4-13 14-19 24-19s20 6 24 19z" fill="currentColor" opacity=".9"/>
      <text x="50" y="93" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" letter-spacing="1">${esc(initials(name))}</text>
    </svg>`,
};

function mockMarkup({ business = 'restaurant', mood = 'calm', color = 'orchid', name = '' } = {}) {
  const copy = t(`mock.${business}`);
  const accent = MOCK_COLORS[color] || MOCK_COLORS.orchid;
  const brand = (name || '').trim() || t('builder.defaultName');
  const title = copy.titles[mood].replace('{name}', brand);
  const art = (ART[business] || ART.restaurant)(brand);
  return `
    <div class="mock" data-ui data-mood="${mood}" style="--m-accent:${accent};--m-on:${onColor(accent)}">
      <div class="mock__nav">
        <span class="mock__logo">${esc(brand)}</span>
        <span class="mock__links">${copy.nav.map((n) => `<span>${esc(n)}</span>`).join('')}</span>
        <span class="mock__pill">${esc(copy.cta)}</span>
      </div>
      <div class="mock__hero">
        <div>
          <p class="mock__title">${esc(title)}</p>
          <p class="mock__sub">${esc(copy.sub)}</p>
          <span class="mock__btn">${esc(copy.cta)}</span>
        </div>
        <div class="mock__art">${art}</div>
      </div>
      <div class="mock__cards">${copy.cards.map((c) => `<span class="mock__card">${esc(c)}</span>`).join('')}</div>
    </div>`;
}

/** Render a mock into a host. With `animate`, the old one blurs out and the new one blurs in. */
function renderMock(host, opts, { animate = false } = {}) {
  if (!host) return;
  const html = mockMarkup(opts);
  const old = host.querySelector('.mock');
  if (!animate || !old || document.documentElement.classList.contains('reduce-motion')) {
    host.innerHTML = html;
    return;
  }
  host._token = (host._token || 0) + 1;
  const token = host._token;
  old.classList.add('is-out');
  window.setTimeout(() => {
    if (token !== host._token) return;
    host.innerHTML = html;
    const fresh = host.querySelector('.mock');
    fresh.classList.add('is-out');
    requestAnimationFrame(() => requestAnimationFrame(() => fresh.classList.remove('is-out')));
  }, 170);
}

function slugify(name) {
  return (
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 24) || 'yourbrand'
  );
}

/** Link that opens the "Imagine yours" page with this idea already set. */
function ideaHref({ business, mood, color, name }) {
  return `${PAGES.imagine}?${new URLSearchParams({ b: business, m: mood, c: color, n: name })}`;
}

/**
 * Screenshot of a client's website. `portrait` says when the frame is tall and the
 * phone capture goes in it: a media query, or true for always.
 */
function shotMarkup({ image, phoneImage }, portrait) {
  const img = (src, w, h) => `<img src="${esc(src)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">`;
  if (phoneImage && portrait === true) return img(phoneImage, 1000, 1250);
  if (!phoneImage) return img(image, 1600, 1200);
  return `<picture><source media="${portrait}" srcset="${esc(phoneImage)}" width="1000" height="1250">${img(image, 1600, 1200)}</picture>`;
}

AFC.mock = { esc, mockMarkup, renderMock, slugify, ideaHref, shotMarkup };
})();
