(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const { t, onLangChange } = AFC.i18n;
const { FAMILIES, BUNDLES } = AFC.prices;
const { SERVICE_VISUALS } = AFC.data;
const { CONTACT, whatsappHref } = AFC.config;
const { renderMock, esc } = AFC.mock;
const { draw } = AFC.visuals;

const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const money = (n) => `$${n.toLocaleString('en-US')}`;

/* Every plan by id, with the family it belongs to. */
const PLANS = new Map();
FAMILIES.forEach((f) => f.plans.forEach((p) => PLANS.set(p.id, { ...p, family: f })));
const planText = (id) => t(`services.families.${PLANS.get(id).family.id}.plans.${id}`);
const unit = (p) => (p.per === 'month' ? t('services.month') : p.each ? t('services.each') : t('services.once'));

/* ------------------------------------------------------------------
   The visitor's list: pick plans, see the total, send it on WhatsApp
   ------------------------------------------------------------------ */
const chosen = new Set();
const listeners = new Set();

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

/** The WhatsApp message with the whole list, or '' when nothing is chosen. */
function message() {
  if (!chosen.size) return '';
  const lines = [...chosen].map((id) => {
    const p = PLANS.get(id);
    return `- ${planText(id).name}, ${money(p.price)} ${unit(p)}`;
  });
  const { save } = totals();
  if (save) lines.push(t('list.save', { price: money(save) }));
  return [t('list.intro'), ...lines, t('list.total', { total: totalText() }), t('list.end')].join('\n');
}

const changed = () => listeners.forEach((fn) => fn());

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
}

function toggle(id) {
  if (chosen.has(id)) chosen.delete(id);
  else add(id);
  changed();
}

/* ------------------------------------------------------------------
   Markup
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

function planMarkup(p) {
  const txt = planText(p.id);
  return `
    <li class="plan${p.main ? ' plan--main' : ''}">
      <h4 class="plan__name">${esc(txt.name)}</h4>
      <p class="plan__who">${esc(txt.who)}</p>
      <p class="plan__price"><strong>${money(p.price)}</strong> <span>${esc(unit(p))}</span></p>
      ${p.year ? `<p class="plan__year">${esc(t('services.orYear', { price: money(p.year) }))}</p>` : ''}
      <ul class="plan__list" aria-label="${esc(t('services.includes'))}">
        ${txt.list.map((line) => `<li><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg><span>${esc(line)}</span></li>`).join('')}
      </ul>
      <p class="plan__time">${esc(txt.time)}</p>
      <button type="button" class="pick" data-plan="${p.id}" aria-pressed="${chosen.has(p.id)}">
        <svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg><span></span><span class="sr-only">: ${esc(txt.name)}</span>
      </button>
    </li>`;
}

function familyMarkup(f) {
  const v = SERVICE_VISUALS[f.id];
  const txt = t(`services.families.${f.id}`);
  return `
    <li class="service" id="${f.id}" data-family="${f.id}">
      <div class="service__text">
        <h3 class="service__title" data-reveal>${esc(txt.title)}</h3>
        <p class="service__body" data-reveal style="--d:90ms">${esc(txt.text)}</p>
      </div>
      <figure class="service__visual service__visual--${v.kind}" style="--w:${v.w}px;--ratio:${v.ratio};--d:160ms" data-reveal aria-hidden="true">
        <div class="glass tilt" data-tilt><div class="glass__screen">${visualMarkup(v)}</div></div>
      </figure>
      <ul class="plans" data-plans data-count="${f.plans.length}" data-reveal style="--d:120ms">${f.plans.map(planMarkup).join('')}</ul>
      <p class="plans__dots" data-dots aria-hidden="true">${f.plans.map((_, i) => `<i${i ? '' : ' class="is-on"'}></i>`).join('')}</p>
    </li>`;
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
  const pane = cmp.closest('.glass');
  pane.addEventListener('pointerenter', () => {
    hovering = true;
    window.clearTimeout(timer);
    show(true);
  });
  pane.addEventListener('pointerleave', () => {
    hovering = false;
    timer = window.setTimeout(loop, 1600);
  });
}

/* ------------------------------------------------------------------
   Section
   ------------------------------------------------------------------ */
function initServices({ lite = false, reduce = false } = {}) {
  const list = document.querySelector('[data-services]');
  const index = document.querySelector('[data-services-index]');
  const bundleBox = document.querySelector('[data-bundle]');
  if (!list) return;
  let drift = [];
  let watch = null;

  const paintPicks = () => {
    document.querySelectorAll('[data-plan]').forEach((btn) => {
      const on = chosen.has(btn.getAttribute('data-plan'));
      btn.setAttribute('aria-pressed', String(on));
      btn.querySelector('span').textContent = t(on ? 'services.added' : 'services.add');
      btn.querySelector('use').setAttribute('href', on ? '#i-check' : '#i-plus');
    });
    const offer = bundleBox?.querySelector('[data-bundle-add]');
    if (offer) {
      const all = BUNDLES[0].plans.every((want) => chosen.has([].concat(want)[0]));
      offer.setAttribute('aria-pressed', String(all));
      offer.querySelector('span').textContent = t(all ? 'services.added' : 'services.bundleAdd');
      offer.querySelector('use').setAttribute('href', all ? '#i-check' : '#i-plus');
    }
  };

  const render = () => {
    drift.forEach((tw) => {
      tw.scrollTrigger?.kill();
      tw.kill();
    });
    drift = [];
    list.innerHTML = FAMILIES.map(familyMarkup).join('');
    list.querySelectorAll('[data-service-mock]').forEach((host) => {
      renderMock(host, SERVICE_VISUALS[host.closest('[data-family]').getAttribute('data-family')].mock);
    });

    if (index) {
      index.innerHTML = FAMILIES.map((f) => {
        const least = Math.min(...f.plans.map((p) => p.price));
        const monthly = f.plans.every((p) => p.per === 'month');
        const from = t('services.from', { price: money(least) }) + (monthly ? ` ${t('services.month')}` : '');
        return `<li><a href="#${f.id}" data-scroll-to="#${f.id}"><span>${esc(t(`services.families.${f.id}.title`))}</span> <span class="svc-index__from">${esc(from)}</span></a></li>`;
      }).join('');
    }

    if (bundleBox) {
      const b = BUNDLES[0];
      const price = b.plans.reduce((sum, want) => sum + PLANS.get([].concat(want)[0]).price, 0) - b.save;
      bundleBox.innerHTML = `
        <p class="bundle__text" data-reveal>${esc(t('services.bundle', { price: money(price) }))}</p>
        <button type="button" class="pick pick--bundle" data-bundle-add aria-pressed="false" data-reveal style="--d:90ms">
          <svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg><span></span>
        </button>`;
    }
    paintPicks();

    // On a computer the glass panes drift against the scroll and lean toward the
    // pointer. Phones scroll on their own thread, where a tied drift would shake.
    if (!lite && !reduce) {
      list.querySelectorAll('[data-tilt]').forEach((pane, i) => {
        drift.push(
          gsap.fromTo(
            pane,
            { y: 30 + (i % 3) * 8 },
            {
              y: -30 - (i % 3) * 8,
              ease: 'none',
              scrollTrigger: { trigger: pane.closest('.service__visual'), start: 'top bottom', end: 'bottom top', scrub: true },
            },
          ),
        );
        if (!finePointer()) return;
        const rx = gsap.quickTo(pane, 'rotationX', { duration: 0.7, ease: 'power3' });
        const ry = gsap.quickTo(pane, 'rotationY', { duration: 0.7, ease: 'power3' });
        gsap.set(pane, { transformPerspective: 900 });
        pane.addEventListener('pointermove', (e) => {
          const r = pane.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 14);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
        });
        pane.addEventListener('pointerleave', () => {
          rx(0);
          ry(0);
        });
      });
    }

    list.querySelectorAll('[data-compare]').forEach((cmp) => initCompare(cmp, reduce));

    // Which plan of the swipe row is in view (the dots only show on phones).
    list.querySelectorAll('[data-plans]').forEach((row) => {
      const dots = row.parentElement.querySelectorAll('[data-dots] i');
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
    });

    // The index follows the family being read.
    watch?.disconnect();
    if (index) {
      watch = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const link = index.querySelector(`a[href="#${entry.target.id}"]`);
            if (!link) return;
            if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          });
        },
        { rootMargin: '-38% 0px -60% 0px' },
      );
      list.querySelectorAll('.service').forEach((row) => watch.observe(row));
    }
  };

  render();
  onLangChange(() => {
    render();
    // The words change in place: nothing already read should enter again.
    document.querySelectorAll('.services [data-reveal]').forEach((el) => el.classList.add('is-in'));
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-plan]');
    if (btn) toggle(btn.getAttribute('data-plan'));
    const offer = e.target.closest('[data-bundle-add]');
    if (offer) {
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
   The bar at the bottom with the list. It exists only while something is chosen.
   ------------------------------------------------------------------ */
function initList() {
  const bar = document.querySelector('[data-mylist]');
  if (!bar) return;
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
    const { save } = totals();
    items.innerHTML = `
      <ul>${[...chosen]
        .map((id) => {
          const p = PLANS.get(id);
          const { name } = planText(id);
          return `<li><span>${esc(name)}</span><span class="mylist__price">${money(p.price)} <small>${esc(unit(p))}</small></span><button type="button" data-drop="${id}" aria-label="${esc(
            t('list.remove', { name }),
          )}"><svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg></button></li>`;
        })
        .join('')}</ul>
      ${save ? `<p class="mylist__save">${esc(t('list.save', { price: money(save) }))}</p>` : ''}`;
    send.href = whatsappHref(message());
    if (CONTACT.whatsapp) {
      send.target = '_blank';
      send.rel = 'noopener';
    } else {
      send.setAttribute('data-scroll-to', '#contact');
    }
  };

  btn.addEventListener('click', () => {
    open = !open;
    paint();
  });
  items.addEventListener('click', (e) => {
    const x = e.target.closest('[data-drop]');
    if (!x) return;
    toggle(x.getAttribute('data-drop'));
    (chosen.size ? items.querySelector('[data-drop]') : document.querySelector('[data-services-index] a'))?.focus({ preventScroll: true });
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

AFC.services = { initServices, message, onListChange: (fn) => listeners.add(fn) };
})();
