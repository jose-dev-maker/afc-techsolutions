(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const { t } = AFC.i18n;
const { esc } = AFC.mock;

/*
 * The small interfaces inside the glass panes of the services section, drawn
 * in HTML like the mock websites (mock.js) and sized in cqw, so one drawing
 * works at any card size. They are sketches, so the figure that holds them is
 * hidden from screen readers.
 */

const WAVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14c3-5 6-5 9 0s6 5 9 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="17.5" cy="6.5" r="2.4" fill="currentColor"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* Decorative code pattern (not a working QR): three corner marks and a fixed scatter. */
function code() {
  const n = 17;
  let cells = '';
  const corner = (x, y) => (x < 5 && y < 5) || (x > n - 6 && y < 5) || (x < 5 && y > n - 6);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!corner(x, y) && (x * 7 + y * 13 + ((x * y) % 5) * 3) % 4 < 2 && (x + y * 3) % 5 !== 0) cells += `M${x} ${y}h1v1h-1z`;
    }
  }
  const mark = (x, y) => `<rect x="${x + 0.5}" y="${y + 0.5}" width="3" height="3" fill="none" stroke="currentColor"/><rect x="${x + 1.5}" y="${y + 1.5}" width="1" height="1" fill="currentColor"/>`;
  return `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true"><path d="${cells}" fill="currentColor"/>${mark(0, 0)}${mark(n - 4, 0)}${mark(0, n - 4)}</svg>`;
}

const DRAW = {
  app() {
    const u = t('ui.app');
    const glyphs = ['<path d="M5 8l7 5 7-5M5 7h14v10H5z"/>', '<path d="M12 20s6-5.5 6-10a6 6 0 0 0-12 0c0 4.5 6 10 6 10z"/><circle cx="12" cy="10" r="2"/>', '<path d="M5 17l4.5-5 3.5 3.5 2.5-2.5L19 17z"/><circle cx="15.5" cy="8.5" r="1.6"/>', '<path d="M9 17V7l9-2v10"/><circle cx="7" cy="17" r="2"/><circle cx="16" cy="15" r="2"/>', '<path d="M7 5h10v14H7zM10 9h4M10 13h4"/>'];
    return `
      <div class="mini mini--app">
        <div class="mini__note"><span class="mini__icon">${WAVE}</span><span class="mini__say"><b>${esc(u.title)}</b><span>${esc(u.note)}</span></span><i>${esc(u.now)}</i></div>
        <div class="mini__home">
          <span class="mini__app mini__app--own"><span class="mini__icon">${WAVE}</span><em>${esc(u.title)}</em></span>
          ${u.apps.map((a, i) => `<span class="mini__app"><span class="mini__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphs[i]}</g></svg></span><em>${esc(a)}</em></span>`).join('')}
        </div>
      </div>`;
  },
  software() {
    const u = t('ui.software');
    const bars = [38, 52, 45, 63, 88, 100, 30];
    const sums = ['$35', '$80', '$24'];
    return `
      <div class="mini mini--soft">
        <div class="mini__side"><i></i><i></i><i></i><i></i></div>
        <div class="mini__main">
          <p class="mini__head"><b>${esc(u.title)}</b><span class="mini__low">${esc(u.low)}</span></p>
          <div class="mini__cols">
            <div class="mini__sum"><span>${esc(u.total)}</span><strong>$1,240</strong>
              <div class="mini__bars">${bars.map((h, i) => `<span style="--h:${h}%"${i === 5 ? ' class="is-top"' : ''}><em>${esc(u.days[i])}</em></span>`).join('')}</div>
            </div>
            <div class="mini__rows">${u.rows.map((r, i) => `<p><span>${esc(r)}</span><b>${sums[i]}</b></p>`).join('')}</div>
          </div>
        </div>
      </div>`;
  },
  found() {
    const u = t('ui.found');
    return `
      <div class="mini mini--map">
        <svg class="mini__roads" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M0 0h100v22C78 30 66 12 44 20S14 26 0 18z" fill="#bcd3f2"/>
          <g fill="none" stroke="#fff" stroke-linecap="round"><path d="M-4 44C22 36 40 52 104 34" stroke-width="5"/><path d="M28 24c4 20-6 40 2 80" stroke-width="3.5"/><path d="M70 18c-6 22 6 40 0 86" stroke-width="3.5"/><path d="M-4 70c30-6 60 4 108-6" stroke-width="2.5"/></g>
        </svg>
        <svg class="mini__pin" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 29S22 18.5 22 11.5a10 10 0 0 0-20 0C2 18.5 12 29 12 29z" fill="currentColor"/><circle cx="12" cy="11.5" r="3.8" fill="#fff"/></svg>
        <div class="mini__card"><b>${esc(u.name)}</b><span>${esc(u.open)}</span><p>${u.chips.map((c) => `<em>${esc(c)}</em>`).join('')}</p></div>
      </div>`;
  },
  design() {
    const u = t('ui.design');
    const cost = ['$4', '$6', '$5'];
    return `
      <div class="mini mini--print">
        <div class="mini__menu"><b>${esc(u.name)}</b><i>${esc(u.sub)}</i>${u.items.map((x, i) => `<p><span>${esc(x)}</span><span>${cost[i]}</span></p>`).join('')}</div>
        <div class="mini__qr">${code()}<span>${esc(u.scan)}</span></div>
        <div class="mini__biz"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M8 19a6 6 0 0 1 1-11.9A8 8 0 0 1 24 5.5 6.8 6.8 0 0 1 32 19z" fill="currentColor"/></svg><b>${esc(u.name)}</b></div>
      </div>`;
  },
  social() {
    const u = t('ui.social');
    const art = [
      '<rect width="60" height="100" fill="#2D6CDF"/><circle cx="42" cy="26" r="11" fill="#fff" opacity=".9"/><path d="M0 66c10-9 20-9 30 0s20 9 30 0v34H0z" fill="#0d2d6b"/>',
      '<rect width="60" height="100" fill="#E9672B"/><circle cx="30" cy="52" r="17" fill="#ffd9a8"/><path d="M0 60c10-6 20-6 30 0s20 6 30 0v40H0z" fill="#7c2a12"/>',
      '<rect width="60" height="100" fill="#A83B89"/><path d="M12 80C14 40 26 18 34 18s10 26 6 62z" fill="#fff" opacity=".92"/><path d="M27 78c0-24 4-40 8-52" stroke="#A83B89" stroke-width="2" fill="none"/><path d="M0 70c12-6 22-6 32 0s18 6 28 0v30H0z" fill="#5a1b49"/>',
    ];
    return `
      <div class="mini mini--social">
        <p class="mini__user"><span class="mini__icon">${WAVE}</span><b>${esc(u.name)}</b></p>
        <div class="mini__tiles">${u.tiles.map((x, i) => `<div class="mini__tile"><svg viewBox="0 0 60 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art[i]}</svg>${i === 1 ? '<svg class="mini__play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><i class="mini__track"></i>' : ''}<b>${esc(x)}</b></div>`).join('')}</div>
      </div>`;
  },
  care() {
    const u = t('ui.care');
    return `
      <div class="mini mini--care">
        <b class="mini__title">${esc(u.title)}</b>
        <ul>${u.rows.map((r) => `<li><span>${CHECK}</span>${esc(r)}</li>`).join('')}</ul>
      </div>`;
  },
};

AFC.visuals = { draw: (kind) => (DRAW[kind] ? `<div class="mock-host" data-ui>${DRAW[kind]()}</div>` : '') };
})();
