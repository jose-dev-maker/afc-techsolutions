(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const { t, getLang, onLangChange } = AFC.i18n;
const { FAMILIES } = AFC.prices;
const { PAGES, PROJECTS, TEAM } = AFC.data;
const { SITE_URL, CONTACT, whatsappHref, mailHref } = AFC.config;
const { renderMock, esc, ideaHref } = AFC.mock;
const { title, fromText, paintVisual, lean, lines, itemsMarkup, totalText, toggle, size, onListChange } = AFC.services;

/*
 * The parts that belong to a single page. Each one looks for its own element
 * and does nothing when the page doesn't have it.
 */

const IDS = FAMILIES.map((f) => f.id);
const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"></use></svg>`;
const ready = (root) => root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));

/** Paint now and again on every language change; what was already read doesn't enter twice. */
function live(host, paint) {
  if (!host) return;
  paint();
  onLangChange(() => {
    paint();
    ready(host);
  });
}

/* ------------------------------------------------------------------
   Home: one line per service; on a computer, the pane beside the list shows
   the one under the pointer
   ------------------------------------------------------------------ */
function initOffer({ lite, reduce }) {
  const list = document.querySelector('[data-offer]');
  if (!list) return;
  live(list, () => {
    list.innerHTML = IDS.map(
      (id, i) => `
      <li data-reveal style="--d:${i * 45}ms"><a href="${PAGES[id]}" data-id="${id}">
        <span class="offer__name">${esc(title(id))}</span> <span class="offer__from">${esc(fromText(id))}</span>
      </a></li>`,
    ).join('');
  });

  const stage = document.querySelector('[data-offer-stage]');
  if (!stage || lite) return;
  let shown = IDS[0];
  let timer = 0;
  const paint = () => paintVisual(stage, shown, { reduce });
  const mark = () => list.querySelectorAll('a').forEach((a) => a.classList.toggle('is-on', a.getAttribute('data-id') === shown));
  const show = (id) => {
    if (id === shown) return;
    shown = id;
    mark();
    window.clearTimeout(timer);
    stage.classList.add('is-out');
    timer = window.setTimeout(
      () => {
        paint();
        stage.classList.remove('is-out');
      },
      reduce ? 0 : 190,
    );
  };
  paint();
  mark();
  lean(stage, { lite, reduce, drift: 0, area: stage.closest('.offer') });
  onLangChange(() => {
    paint();
    mark();
  });
  const pick = (e) => {
    const a = e.target.closest('a[data-id]');
    if (a) show(a.getAttribute('data-id'));
  };
  list.addEventListener('pointerover', pick);
  list.addEventListener('focusin', pick);
}

/* ------------------------------------------------------------------
   Services and "goes well with": each service with its drawing in large
   ------------------------------------------------------------------ */
function initTiles(list, ids, { lite, reduce, heading = 'h2' }) {
  if (!list) return;
  live(list, () => {
    list.innerHTML = ids
      .map(
        (id, i) => `
        <li class="tile" data-reveal style="--d:${(i % 2) * 90}ms">
          <a class="tile__link" href="${PAGES[id]}">
            <span class="tile__text">
              <${heading} class="tile__title">${esc(title(id))}</${heading}>
              <span class="tile__body">${esc(t(`services.families.${id}.text`))}</span>
              <span class="tile__from">${esc(fromText(id))}${icon('i-arrow')}</span>
            </span>
            <span class="tile__visual" data-tile="${id}" aria-hidden="true"></span>
          </a>
        </li>`,
      )
      .join('');
    list.querySelectorAll('[data-tile]').forEach((host) => {
      paintVisual(host, host.getAttribute('data-tile'), { reduce });
      lean(host, { lite, reduce, drift: 0, area: host.closest('.tile') });
    });
  });
}

/* ------------------------------------------------------------------
   Work: every sample in large; each one opens ready to be made yours
   ------------------------------------------------------------------ */
function initGallery({ lite }) {
  const list = document.querySelector('[data-gallery]');
  if (!list) return;
  const clients = PROJECTS.filter((p) => p.type === 'client');
  const samples = PROJECTS.filter((p) => p.type !== 'client' && !(lite && p.phone === false));
  const item = (p, i) => {
    const shot = p.image
      ? `<img src="${esc(p.image)}" alt="" width="1200" height="750" loading="lazy" decoding="async">`
      : `<span class="mock-host" data-mock="${PROJECTS.indexOf(p)}"></span>`;
    const client = p.type === 'client';
    const href = client ? p.url : ideaHref(p.preset);
    return `
      <li class="piece" data-reveal style="--d:${(i % 2) * 90}ms">
        <a class="piece__link sample" href="${esc(href)}"${client ? ' target="_blank" rel="noopener"' : ''}>
          <span class="sample__shot" aria-hidden="true">${shot}</span>
          <span class="piece__line"><span class="sample__name">${esc(p.name)}</span><span class="sample__kind">${esc(p.kind?.[getLang()] || '')}</span></span>
          <span class="piece__do">${esc(t(client ? 'pages.work.visit' : 'pages.work.make'))}${icon('i-arrow')}</span>
        </a>
      </li>`;
  };
  // With work of clients to show, the page stops introducing itself as examples.
  if (clients.length) {
    for (const key of ['title', 'lead']) {
      const el = document.querySelector(`[data-i18n="pages.work.${key}"]`);
      el.setAttribute('data-i18n', `pages.work.${key}Clients`);
      el.textContent = t(`pages.work.${key}Clients`);
    }
  }
  live(list, () => {
    const group = (key, items) => (items.length ? `${clients.length ? `<h2 class="sec-title">${esc(t(key))}</h2>` : ''}<ul class="gallery">${items.map(item).join('')}</ul>` : '');
    list.innerHTML = group('pages.work.clients', clients) + group('pages.work.samples', samples);
    list.querySelectorAll('[data-mock]').forEach((host) => renderMock(host, PROJECTS[Number(host.getAttribute('data-mock'))].preset));
  });
}

/* ------------------------------------------------------------------
   About: the people, once datos.js has them
   ------------------------------------------------------------------ */
function initTeam() {
  const section = document.querySelector('[data-team]');
  if (!section || !TEAM.length) return;
  section.hidden = false;
  const list = section.querySelector('[data-team-list]');
  live(list, () => {
    list.innerHTML = TEAM.map(
      (p) => `
      <li class="person" data-reveal>
        ${p.photo ? `<img src="${esc(p.photo)}" alt="" width="640" height="800" loading="lazy" decoding="async">` : ''}
        <h3>${esc(p.name)}</h3><p>${esc(p.role[getLang()] || p.role.en)}</p>
      </li>`,
    ).join('');
  });
}

/* ------------------------------------------------------------------
   Contact: the form writes the message; WhatsApp or the email app sends it
   ------------------------------------------------------------------ */
function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  const needs = form.querySelector('[data-needs]');
  const listBox = form.querySelector('[data-contact-list]');
  const missing = form.querySelector('#c-missing');
  const mail = form.querySelector('[data-send-mail]');
  const q = new URLSearchParams(window.location.search);
  const picked = new Set(IDS.includes(q.get('service')) ? [q.get('service')] : []);
  const field = (name) => form.elements[name].value.trim();

  if (q.get('idea')) form.elements.text.value = q.get('idea').slice(0, 600);
  mail.hidden = !CONTACT.email;

  const needName = (id) => (id === 'unsure' ? t('pages.contact.form.unsure') : title(id));
  const paintNeeds = () => {
    needs.innerHTML = [...IDS, 'unsure']
      .map((id) => `<label class="chip"><input type="checkbox" name="need" value="${id}"${picked.has(id) ? ' checked' : ''}><span>${esc(needName(id))}</span></label>`)
      .join('');
  };
  const paintList = () => {
    listBox.hidden = !size();
    listBox.innerHTML = size()
      ? `<p class="field__label">${esc(t('pages.contact.list'))}</p><div class="contact__items">${itemsMarkup()}<p class="contact__total">${esc(t('list.total', { total: totalText() }))}</p></div>`
      : '';
  };
  paintNeeds();
  paintList();
  onLangChange(() => {
    paintNeeds();
    paintList();
  });
  onListChange(paintList);

  needs.addEventListener('change', (e) => {
    if (e.target.checked) picked.add(e.target.value);
    else picked.delete(e.target.value);
  });
  listBox.addEventListener('click', (e) => {
    const x = e.target.closest('[data-drop-plan]');
    if (!x) return;
    toggle(x.getAttribute('data-drop-plan'));
    (listBox.querySelector('[data-drop-plan]') || form.elements.text).focus({ preventScroll: true });
  });

  const compose = () => {
    const name = field('name');
    const business = field('business');
    const chosenNeeds = [...IDS, 'unsure'].filter((id) => picked.has(id)).map(needName);
    return [
      t(business ? 'pages.contact.message.helloBusiness' : 'pages.contact.message.hello', { name, business }),
      chosenNeeds.length ? t('pages.contact.message.need', { need: chosenNeeds.join(', ') }) : '',
      field('text'),
      lines().join('\n'),
    ]
      .filter(Boolean)
      .join('\n\n');
  };

  /** The name is the only thing asked for. Says what is missing next to the field. */
  const complete = () => {
    const ok = Boolean(field('name'));
    missing.hidden = ok;
    form.elements.name.setAttribute('aria-invalid', String(!ok));
    if (!ok) form.elements.name.focus();
    return ok;
  };
  form.elements.name.addEventListener('input', () => {
    if (missing.hidden || !field('name')) return;
    missing.hidden = true;
    form.elements.name.setAttribute('aria-invalid', 'false');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!complete()) return;
    const message = compose();
    // Until config.js has the number, WhatsApp opens with the message and asks who to send it to.
    window.open(CONTACT.whatsapp ? whatsappHref(message) : `https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });
  mail.addEventListener('click', () => {
    if (complete()) window.location.href = mailHref(t('pages.contact.subject', { name: field('business') || field('name') }), compose());
  });
}

/* ------------------------------------------------------------------
   For search engines: the offers of a service, with the prices of today
   ------------------------------------------------------------------ */
function initOffersData(page) {
  const family = FAMILIES.find((f) => f.id === page);
  if (!family) return;
  const el = document.createElement('script');
  el.type = 'application/ld+json';
  live(el, () => {
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: title(page),
      description: t(`pages.${page}.lead`),
      url: SITE_URL + PAGES[page],
      inLanguage: getLang(),
      provider: { '@id': `${SITE_URL}#afc` },
      offers: family.plans.map((p) => ({
        '@type': 'Offer',
        name: t(`services.families.${page}.plans.${p.id}.name`),
        priceSpecification: {
          '@type': p.per === 'month' ? 'UnitPriceSpecification' : 'PriceSpecification',
          price: p.price,
          priceCurrency: 'USD',
          ...(p.per === 'month' ? { unitCode: 'MON' } : {}),
        },
      })),
    });
  });
  document.head.append(el);
}

function initPages({ page, lite = false, reduce = false }) {
  initOffer({ lite, reduce });
  initTiles(document.querySelector('[data-tiles]'), IDS, { lite, reduce });
  const related = document.querySelector('[data-related]');
  if (related) initTiles(related, related.getAttribute('data-related').split(' '), { lite, reduce, heading: 'h3' });
  initGallery({ lite });
  initTeam();
  initContactForm();
  initOffersData(page);
}

AFC.pages = { initPages };
})();
