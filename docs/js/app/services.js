(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const { t, money, onLangChange } = AFC.i18n;
const { FAMILIES, BUNDLES } = AFC.prices;
const { PAGES, SERVICE_VISUALS } = AFC.data;
const { CONTACT, whatsappHref } = AFC.config;
const { renderMock, esc } = AFC.mock;
const { draw } = AFC.visuals;

/*
 * Plans, prices and the visitor's list, for whichever page asks for them:
 *   [data-plans-of="id"]   the sheet with the plans of one service
 *   [data-price-list]      every plan of every service, in rows
 *   [data-services-index]  the index that follows those rows
 *   [data-bundle]          the offer for someone opening a business
 *   [data-visual="id"]     the glass pane with the drawing of a service
 *   [data-from="id"]       "from $250"
 */

const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"></use></svg>`;

/* Every plan by id, with the family it belongs to. */
const PLANS = new Map();
FAMILIES.forEach((f) => f.plans.forEach((p) => PLANS.set(p.id, { ...p, family: f })));
const title = (id) => t(`services.families.${id}.title`);
const planText = (id) => t(`services.families.${PLANS.get(id).family.id}.plans.${id}`);
const unit = (p) => (p.per === 'month' ? t('services.month') : p.each ? t('services.each') : t('services.once'));

/** "from $250", or "from $25 a month" when every plan of the service is monthly. */
function fromText(id) {
  const { plans } = FAMILIES.find((f) => f.id === id);
  const from = t('services.from', { price: money(Math.min(...plans.map((p) => p.price))) });
  return plans.every((p) => p.per === 'month') ? `${from} ${t('services.month')}` : from;
}

/* ------------------------------------------------------------------
   The visitor's list: pick plans, see the total, send it on WhatsApp.
   It is kept in the browser, so it goes along from page to page.
   ------------------------------------------------------------------ */
const KEY = 'afc-list';
const chosen = new Set(readList());
const listeners = new Set();

function readList() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((id) => PLANS.has(id)) : [];
  } catch (e) {
    return []; // private mode, or something else wrote there
  }
}

function changed() {
  try {
    localStorage.setItem(KEY, JSON.stringify([...chosen]));
  } catch (e) {
    /* private mode: the list lives on this page only */
  }
  listeners.forEach((fn) => fn());
}

function reload() {
  chosen.clear();
  readList().forEach((id) => chosen.add(id));
  listeners.forEach((fn) => fn());
}
// Chosen in another tab, or before coming back with the back button.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) reload();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) reload();
});

function bundleFor(ids) {
  // Each entry of a bundle is a plan id, or several ids where any of them counts.
  return BUNDLES.filter((b) => b.plans.every((want) => [].concat(want).some((id) => ids.has(id)))).sort((a, b) => b.save - a.save)[0];
}

function totals() {
  let once = 0;
  let month = 0;
  chosen.forEach((id) => {
    const p = PLANS.get(id);
    if (p.per === 'month') month += p.price;
    else once += p.price;
  });
  const bundle = bundleFor(chosen);
  const save = bundle ? bundle.save : 0;
  return { once: once - save, month, save };
}

function totalText() {
  const { once, month } = totals();
  const parts = [];
  if (once) parts.push(t('list.once', { price: money(once) }));
  if (month) parts.push(t('list.month', { price: money(month) }));
  return parts.join(` ${t('list.and')} `);
}

/** The list written line by line, with its total; empty when nothing is chosen. */
function lines() {
  if (!chosen.size) return [];
  const out = [...chosen].map((id) => {
    const p = PLANS.get(id);
    return `- ${planText(id).name}, ${money(p.price)} ${unit(p)}`;
  });
  const { save } = totals();
  if (save) out.push(t('list.save', { price: money(save) }));
  out.push(t('list.total', { total: totalText() }));
  return out;
}

/** The WhatsApp message with the whole list, or '' when nothing is chosen. */
const message = () => (chosen.size ? [t('list.intro'), ...lines(), t('list.end')].join('\n') : '');

function add(id) {
  const { family } = PLANS.get(id);
  // One plan per group: a store already includes the website, so they swap.
  const group = (f) => f.group || f.id;
  if (family.pick === 'one') {
    [...chosen].forEach((other) => {
      if (group(PLANS.get(other).family) === group(family)) chosen.delete(other);
    });
  }
  chosen.add(id);
  PLANS.get(id).includes?.forEach((other) => chosen.delete(other));
}

/** Already inside another chosen plan: it isn't charged twice. */
const covered = (id) => [...chosen].some((other) => PLANS.get(other).includes?.includes(id));

function toggle(id) {
  if (chosen.has(id)) chosen.delete(id);
  else add(id);
  changed();
}

/** The chosen plans with their price and a button to take each one out. */
const itemsMarkup = () => `
  <ul>${[...chosen]
    .map((id) => {
      const p = PLANS.get(id);
      const { name } = planText(id);
      return `<li><span>${esc(name)}</span><span class="mylist__price">${money(p.price)} <small>${esc(unit(p))}</small></span><button type="button" data-drop-plan="${id}" aria-label="${esc(
        t('list.remove', { name }),
      )}">${icon('i-close')}</button></li>`;
    })
    .join('')}</ul>
  ${totals().save ? `<p class="mylist__save">${esc(t('list.save', { price: money(totals().save) }))}</p>` : ''}`;

/* ------------------------------------------------------------------
   Markup
   ------------------------------------------------------------------ */
const pickMarkup = (id, name) => `
  <button type="button" class="pick" data-plan="${id}" aria-pressed="${chosen.has(id)}">
    ${icon('i-plus')}<span></span><span class="sr-only">: ${esc(name)}</span>
  </button>`;

const priceMarkup = (p) => `
  <p class="plan__price"><strong>${money(p.price)}</strong> <span>${esc(unit(p))}</span></p>
  ${p.year ? `<p class="plan__year">${esc(t('services.orYear', { price: money(p.year) }))}</p>` : ''}`;

const includesMarkup = (txt) => `
  <ul class="plan__list" aria-label="${esc(t('services.includes'))}">
    ${txt.list.map((line) => `<li>${icon('i-check')}<span>${esc(line)}</span></li>`).join('')}
  </ul>`;

/** One plan inside the sheet of its service page. */
function planMarkup(p) {
  const txt = planText(p.id);
  return `
    <li class="plan${p.main ? ' plan--main' : ''}">
      <h3 class="plan__name">${esc(txt.name)}</h3>
      <p class="plan__who">${esc(txt.who)}</p>
      ${priceMarkup(p)}
      ${includesMarkup(txt)}
      <p class="plan__time">${esc(txt.time)}</p>
      ${pickMarkup(p.id, txt.name)}
    </li>`;
}

/** One plan as a row of the prices page. */
function rowMarkup(p) {
  const txt = planText(p.id);
  return `
    <li class="prow" data-row="${p.id}">
      <div class="prow__what">
        <h3 class="plan__name">${esc(txt.name)}</h3>
        <p class="plan__who">${esc(txt.who)}</p>
      </div>
      <div class="prow__price">${priceMarkup(p)}</div>
      ${pickMarkup(p.id, txt.name)}
      <details class="prow__more">
        <summary><span>${esc(t('pages.prices.details'))}<span class="sr-only">: ${esc(txt.name)}</span></span>${icon('i-caret')}</summary>
        ${includesMarkup(txt)}
        <p class="plan__time">${esc(txt.time)}</p>
      </details>
    </li>`;
}

/** An optional line under the title of a service, from its `hint` in the texts. */
const hintMarkup = (id) => {
  const { hint } = t(`services.families.${id}`);
  return hint ? `<p class="pfam__hint">${esc(hint)}</p>` : '';
};

const familyMarkup = (f) => `
  <section class="pfam" id="${f.id}" aria-labelledby="t-${f.id}">
    <div class="pfam__head">
      <h2 class="pfam__title" id="t-${f.id}">${esc(title(f.id))}</h2>
      <a class="link" href="${PAGES[f.id]}">${esc(t('pages.services.open'))}<span class="sr-only">: ${esc(title(f.id))}</span></a>
      ${hintMarkup(f.id)}
    </div>
    <ul class="prows">${f.plans.map(rowMarkup).join('')}</ul>
  </section>`;

/* ------------------------------------------------------------------
   The glass pane with the drawing of a service
   ------------------------------------------------------------------ */
function visualMarkup(v) {
  if (v.kind === 'redesign') {
    return `
      <div class="compare" data-compare data-ui>
        <div class="compare__layer is-on" data-layer="before">
          <div class="oldsite">
            <div class="oldsite__in">
              <div class="oldsite__bar">${esc(v.mock.name)}</div>
              <p class="oldsite__h">${esc(t('services.old.title'))}</p>
              <p class="oldsite__p">${esc(t('services.old.text'))}</p>
              <p class="oldsite__link">${esc(t('services.old.link'))}</p>
            </div>
          </div>
        </div>
        <div class="compare__layer" data-layer="after"><div class="mock-host" data-service-mock></div></div>
        <span class="compare__tag" data-compare-tag>${esc(t('services.before'))}</span>
      </div>`;
  }
  if (v.kind === 'mock') return '<div class="mock-host" data-service-mock></div>';
  return draw(v.kind);
}

/* The old website blurs and rebuilds itself into the new one while it is on screen. */
function initCompare(cmp, still) {
  const before = cmp.querySelector('[data-layer="before"]');
  const after = cmp.querySelector('[data-layer="after"]');
  const tag = cmp.querySelector('[data-compare-tag]');
  let showingAfter = false;
  let timer = 0;
  let hovering = false;
  const show = (toAfter) => {
    showingAfter = toAfter;
    before.classList.toggle('is-on', !toAfter);
    after.classList.toggle('is-on', toAfter);
    tag.textContent = t(toAfter ? 'services.after' : 'services.before');
  };
  const loop = () => {
    window.clearTimeout(timer);
    if (hovering || !cmp.isConnected) return;
    show(!showingAfter);
    timer = window.setTimeout(loop, showingAfter ? 3400 : 1900);
  };
  if (still) {
    show(true);
    return;
  }
  new IntersectionObserver(([entry]) => {
    window.clearTimeout(timer);
    if (entry.isIntersecting) timer = window.setTimeout(loop, 1200);
  }).observe(cmp);
  if (!finePointer()) return;
  cmp.addEventListener('pointerenter', () => {
    hovering = true;
    window.clearTimeout(timer);
    show(true);
  });
  cmp.addEventListener('pointerleave', () => {
    hovering = false;
    timer = window.setTimeout(loop, 1600);
  });
}

/** Draws service `id` inside `host`. Call it again to change the drawing or the language. */
function paintVisual(host, id, { reduce = false } = {}) {
  const v = SERVICE_VISUALS[id];
  [...host.classList].filter((c) => c.startsWith('visual--')).forEach((c) => host.classList.remove(c));
  host.classList.add('visual', `visual--${v.kind}`);
  host.style.setProperty('--ratio', v.ratio);
  host.style.setProperty('--w', `${v.w}px`);
  if (!host.querySelector('.glass')) host.innerHTML = '<div class="glass tilt"><div class="glass__screen"></div></div>';
  host.querySelector('.glass__screen').innerHTML = visualMarkup(v);
  host.querySelectorAll('[data-service-mock]').forEach((el) => renderMock(el, v.mock));
  host.querySelectorAll('[data-compare]').forEach((cmp) => initCompare(cmp, reduce));
}

/**
 * On a computer the glass panes drift against the scroll and lean toward the
 * pointer. Phones scroll on their own thread, where a tied drift would shake.
 */
function lean(host, { lite, reduce, drift = 30, area = host } = {}) {
  if (lite || reduce) return;
  const pane = host.querySelector('.glass');
  if (drift) {
    gsap.fromTo(pane, { y: drift }, { y: -drift, ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  if (!finePointer()) return;
  const rx = gsap.quickTo(pane, 'rotationX', { duration: 0.7, ease: 'power3' });
  const ry = gsap.quickTo(pane, 'rotationY', { duration: 0.7, ease: 'power3' });
  gsap.set(pane, { transformPerspective: 900 });
  area.addEventListener('pointermove', (e) => {
    const r = area.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - 0.5) * 14);
    rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
  });
  area.addEventListener('pointerleave', () => {
    rx(0);
    ry(0);
  });
}

/* ------------------------------------------------------------------
   Plans and prices on the page
   ------------------------------------------------------------------ */
/** Which plan of the swipe row is in view (the dots only show on phones). */
function followDots(row, dots) {
  let queued = false;
  row.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const step = row.firstElementChild.offsetWidth + 10;
        const at = Math.min(dots.length - 1, Math.round(row.scrollLeft / step));
        dots.forEach((d, i) => d.classList.toggle('is-on', i === at));
      });
    },
    { passive: true },
  );
}

function initServices({ lite = false, reduce = false } = {}) {
  const sheet = document.querySelector('[data-plans-of]');
  const rows = document.querySelector('[data-price-list]');
  const index = document.querySelector('[data-services-index]');
  const bundleBox = document.querySelector('[data-bundle]');
  const visuals = [...document.querySelectorAll('[data-visual]')];
  let watch = null;

  const paintPicks = () => {
    document.querySelectorAll('[data-plan]').forEach((btn) => {
      const id = btn.getAttribute('data-plan');
      const on = chosen.has(id);
      const inside = covered(id);
      btn.disabled = inside;
      btn.setAttribute('aria-pressed', String(on));
      btn.querySelector('span').textContent = t(inside ? 'services.included' : on ? 'services.added' : 'services.add');
      btn.querySelector('use').setAttribute('href', on || inside ? '#i-check' : '#i-plus');
    });
    const offer = bundleBox?.querySelector('[data-bundle-add]');
    if (offer) {
      const all = BUNDLES[0].plans.every((want) => chosen.has([].concat(want)[0]));
      offer.setAttribute('aria-pressed', String(all));
      offer.querySelector('span').textContent = t(all ? 'services.added' : 'services.bundleAdd');
      offer.querySelector('use').setAttribute('href', all ? '#i-check' : '#i-plus');
    }
  };

  const renderSheet = () => {
    const { plans } = FAMILIES.find((f) => f.id === sheet.getAttribute('data-plans-of'));
    sheet.innerHTML = `
      <ul class="plans" data-count="${plans.length}" data-reveal>${plans.map(planMarkup).join('')}</ul>
      <p class="plans__dots" aria-hidden="true">${plans.map((_, i) => `<i${i ? '' : ' class="is-on"'}></i>`).join('')}</p>`;
    followDots(sheet.querySelector('.plans'), sheet.querySelectorAll('.plans__dots i'));
  };

  const renderRows = () => {
    // What was unfolded stays unfolded when the language changes.
    const open = [...rows.querySelectorAll('.prow:has(details[open])')].map((row) => row.getAttribute('data-row'));
    rows.innerHTML = FAMILIES.map(familyMarkup).join('');
    open.forEach((id) => {
      rows.querySelector(`[data-row="${id}"] details`).open = true;
    });
  };

  const renderIndex = () => {
    index.innerHTML = FAMILIES.map(
      (f) => `<li><a href="#${f.id}" data-scroll-to="#${f.id}"><span>${esc(title(f.id))}</span> <span class="svc-index__from">${esc(fromText(f.id))}</span></a></li>`,
    ).join('');
    // The index follows the service being read.
    watch?.disconnect();
    watch = new IntersectionObserver(
      (entries) => {
        // Between two services the last one stays marked.
        const now = entries.find((entry) => entry.isIntersecting);
        if (!now) return;
        index.querySelectorAll('a').forEach((link) => {
          if (link.getAttribute('href') === `#${now.target.id}`) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      },
      { rootMargin: '-38% 0px -60% 0px' },
    );
    document.querySelectorAll('.pfam').forEach((fam) => watch.observe(fam));
  };

  const renderBundle = () => {
    const b = BUNDLES[0];
    const price = b.plans.reduce((sum, want) => sum + PLANS.get([].concat(want)[0]).price, 0) - b.save;
    bundleBox.innerHTML = `
      <p class="bundle__text" data-reveal>${esc(t('services.bundle', { price: money(price) }))}</p>
      <button type="button" class="pick pick--bundle" data-bundle-add aria-pressed="false" data-reveal style="--d:90ms">${icon('i-plus')}<span></span></button>`;
  };

  const render = () => {
    document.querySelectorAll('[data-from]').forEach((el) => {
      el.textContent = fromText(el.getAttribute('data-from'));
    });
    visuals.forEach((host) => paintVisual(host, host.getAttribute('data-visual'), { reduce }));
    if (sheet) renderSheet();
    if (rows) renderRows();
    if (index) renderIndex();
    if (bundleBox) renderBundle();
    paintPicks();
  };

  render();
  visuals.forEach((host) => lean(host, { lite, reduce }));
  onLangChange(() => {
    render();
    // The words change in place: nothing already read should enter again.
    document.querySelectorAll('[data-plans-of] [data-reveal], [data-bundle] [data-reveal]').forEach((el) => el.classList.add('is-in'));
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-plan]');
    if (btn) toggle(btn.getAttribute('data-plan'));
    if (e.target.closest('[data-bundle-add]')) {
      const ids = BUNDLES[0].plans.map((want) => [].concat(want)[0]);
      if (ids.every((id) => chosen.has(id))) ids.forEach((id) => chosen.delete(id));
      else ids.forEach(add);
      changed();
    }
  });
  listeners.add(paintPicks);
  initList();
}

/* ------------------------------------------------------------------
   The bar at the bottom with the list. It exists only while something is
   chosen; the contact page has the list inside its form instead.
   ------------------------------------------------------------------ */
function initList() {
  const bar = document.querySelector('[data-mylist]');
  if (!bar || document.querySelector('[data-contact-list]')) return;
  const items = bar.querySelector('[data-mylist-items]');
  const btn = bar.querySelector('[data-mylist-toggle]');
  const count = bar.querySelector('[data-mylist-count]');
  const total = bar.querySelector('[data-mylist-total]');
  const send = bar.querySelector('[data-mylist-send]');
  let open = false;

  const paint = () => {
    const n = chosen.size;
    document.documentElement.classList.toggle('has-list', n > 0);
    bar.classList.toggle('is-on', n > 0);
    bar.inert = n === 0;
    if (!n) open = false;
    items.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', t(open ? 'list.hide' : 'list.show'));
    if (n) {
      count.textContent = t('list.count')[n === 1 ? 0 : 1].replace('{n}', n);
      total.textContent = totalText();
    }
    items.innerHTML = itemsMarkup();
    // Without a number yet, the contact page receives the list.
    send.href = whatsappHref(message());
    if (CONTACT.whatsapp) {
      send.target = '_blank';
      send.rel = 'noopener';
    }
  };

  btn.addEventListener('click', () => {
    open = !open;
    paint();
  });
  items.addEventListener('click', (e) => {
    const x = e.target.closest('[data-drop-plan]');
    if (!x) return;
    toggle(x.getAttribute('data-drop-plan'));
    (chosen.size ? items.querySelector('[data-drop-plan]') : document.querySelector('#main'))?.focus({ preventScroll: true });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      open = false;
      paint();
      btn.focus();
    }
  });
  listeners.add(paint);
  onLangChange(paint);
  paint();
}

AFC.services = {
  initServices,
  message,
  lines,
  itemsMarkup,
  totalText,
  toggle,
  title,
  fromText,
  paintVisual,
  lean,
  size: () => chosen.size,
  onListChange: (fn) => listeners.add(fn),
};
})();
