/**
 * Genera las páginas de docs/ (una por apartado) con el mismo menú y el mismo pie.
 *
 *   node tools/build.mjs
 *
 * Solo hace falta al cambiar el menú, el pie o la estructura de una página, al
 * añadir una página o al cambiar SITE_URL. Los precios y los textos se cambian en
 * docs/js/contenido/ y la web los lee sola, sin ejecutar nada; volver a generar
 * después solo pone al día la copia en inglés que leen los buscadores.
 *
 * No necesita instalar nada: solo Node.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const read = (...p) => readFileSync(join(...p), 'utf8').trim();
const part = (name) => read(ROOT, 'tools', 'partes', name);

/* ------------------------------------------------------------------
   Contenido: los mismos archivos que lee el navegador
   ------------------------------------------------------------------ */
const CONTENT = ['config', 'precios', 'datos', 'textos-en', 'textos-es', 'paginas-en', 'paginas-es'];
const box = { window: {}, document: { documentElement: { getAttribute: () => null } }, URLSearchParams, console };
vm.createContext(box);
for (const name of CONTENT) vm.runInContext(read(DOCS, 'js', 'contenido', `${name}.js`), box, { filename: `${name}.js` });
vm.runInContext(read(DOCS, 'js', 'app', 'i18n.js'), box, { filename: 'i18n.js' });
const { dict, config, data, prices, i18n } = box.window.AFC;
const { PAGES } = data;
const SERVICES = prices.FAMILIES.map((f) => f.id);
const hasClients = data.PROJECTS.some((p) => p.type === 'client');

/* Los dos idiomas tienen que tener exactamente las mismas claves y listas. */
function compare(a, b, path = '') {
  const out = [];
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return [path];
  if (a && typeof a === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(k in a) || !(k in b)) out.push(`${path}.${k}`);
      else out.push(...compare(a[k], b[k], `${path}.${k}`));
    }
  }
  return out;
}
const uneven = compare(dict.en, dict.es);
if (uneven.length) {
  console.error('Textos distintos entre inglés y español:\n  ' + uneven.join('\n  '));
  process.exit(1);
}

/* ------------------------------------------------------------------
   Piezas pequeñas
   ------------------------------------------------------------------ */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const t = (key) => {
  const v = i18n.t(key);
  if (v === key) throw new Error(`Falta el texto: ${key}`);
  return v;
};
/** Un elemento con texto traducible: tx('h2', 'pages.prices.title', 'class="x"') */
const tx = (tag, key, attrs = '') => `<${tag}${attrs ? ` ${attrs}` : ''} data-i18n="${key}">${esc(t(key))}</${tag}>`;
/** Atributos traducibles: at({ 'aria-label': 'nav.label' }) */
const at = (map) => {
  const pairs = Object.entries(map);
  return `data-i18n-attr="${pairs.map(([a, k]) => `${a}:${k}`).join(',')}" ${pairs.map(([a, k]) => `${a}="${esc(t(k))}"`).join(' ')}`;
};
const icon = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"></use></svg>`;
const delay = (i, step = 80) => `style="--d:${i * step}ms"`;

const btn = (key, href, { cls = 'btn--accent', ico = 'i-arrow', first = false, attrs = '' } = {}) =>
  `<a class="btn ${cls}" href="${href}"${attrs ? ` ${attrs}` : ''}>${first && ico ? icon(ico) : ''}${tx('span', key)}${!first && ico ? icon(ico) : ''}</a>`;
const link = (key, href, attrs = '') => tx('a', key, `class="link" href="${href}"${attrs ? ` ${attrs}` : ''}`);
/** Botón de escribir: abre WhatsApp cuando hay número; si no, va a la página de contacto. */
const write = (key, msg, opts = {}) => btn(key, PAGES.contact, { ...opts, attrs: `data-wa data-wa-msg="${msg}"` });

/* ------------------------------------------------------------------
   Apartados que se repiten en varias páginas
   ------------------------------------------------------------------ */
/** Cabecera de una página. `visual` va a la derecha. */
const head = ({ id, title, lead, back = '', actions = '', visual = '', cls = '', velvet = '1 0.42 0.8', cloth = 1 }) => `
      <section class="phead ${cls}" aria-labelledby="page-title" data-velvet="${velvet}" data-cloth="${cloth}">
        <div class="phead__text">
          ${back}
          ${tx('h1', title, 'class="phead__title" id="page-title"')}
          ${lead ? tx('p', lead, 'class="phead__lead"') : ''}
          ${actions ? `<div class="phead__actions">${actions}</div>` : ''}
        </div>
        ${visual}
      </section>`;

/** Lista de frases con su explicación: [{ t, d }] */
const claims = (key, cls = '') => `<ul class="claims ${cls}">
            ${t(key)
              .map((_, i) => `<li data-reveal ${delay(i % 3)}>${tx('h3', `${key}.${i}.t`)}${tx('p', `${key}.${i}.d`)}</li>`)
              .join('\n            ')}
          </ul>`;

/** Pasos unidos por una línea, como los nodos del logo: [{ w, d }] */
const steps = (key) => `<ol class="steps">
            ${t(key)
              .map((_, i) => `<li data-reveal ${delay(i)}>${tx('h3', `${key}.${i}.w`)}${tx('p', `${key}.${i}.d`)}</li>`)
              .join('\n            ')}
          </ol>`;

/** Preguntas que se abren al tocarlas: [{ q, a }] */
const asks = (key) => `<div class="asks">
            ${t(key)
              .map((_, i) => `<details class="ask"><summary>${tx('span', `${key}.${i}.q`)}${icon('i-plus')}</summary>${tx('p', `${key}.${i}.a`)}</details>`)
              .join('\n            ')}
          </div>`;

const ticks = (key) => `<ul class="ticks">
            ${t(key)
              .map((_, i) => `<li data-reveal ${delay(i, 60)}>${icon('i-check')}${tx('span', `${key}.${i}`)}</li>`)
              .join('\n            ')}
          </ul>`;

/** Dos columnas: el título a la izquierda acompaña a lo que se lee a la derecha. */
const split = ({ id = '', title, cls = '', left = '', right, velvet = '', attrs = '' }) => `
      <section class="split ${cls}"${id ? ` id="${id}"` : ''}${velvet ? ` data-velvet="${velvet}"` : ''}${attrs ? ` ${attrs}` : ''}>
        <div class="split__side">
          ${tx('h2', title, 'class="split__title" data-reveal')}
          ${left}
        </div>
        <div class="split__main">
          ${right}
        </div>
      </section>`;

/** Lo que dicen los clientes. Escondido hasta que datos.js tenga reseñas; `max` es cuántas se enseñan. */
const words = ({ max = '', cls = '', left }) =>
  split({ id: 'words', title: 'pages.reviews.words', cls, left, right: `<ul class="words" data-reviews="${max}"></ul>`, attrs: 'data-if-reviews hidden' });

/* ------------------------------------------------------------------
   Páginas
   ------------------------------------------------------------------ */
const home = () => `
      ${part('historia.html')
        .replace(/href="#contact" data-wa/g, `href="${PAGES.contact}" data-wa`)
        .replace(/<a class="link" href="#services" data-scroll-to="#services" data-i18n="hero.more">.*?<\/a>/, `${link('hero.more', PAGES.services)}\n              ${link('pages.home.prices', PAGES.prices)}`)}

      <!-- ============ FRASE DE INTRODUCCIÓN ============ -->
      <section class="intro" aria-label="AFC Tech Solutions" id="intro">
        <p class="intro__text" data-intro data-reveal></p>
      </section>

      <!-- ============ PUERTAS A CADA SERVICIO ============ -->
      <section class="offer" id="services" aria-labelledby="offer-title" data-velvet="0.9 0.1 0.5" data-velvet-m="0.3">
        <div class="offer__side">
          ${tx('h2', 'pages.home.offer.title', 'class="offer__title" id="offer-title" data-reveal')}
          ${tx('p', 'pages.home.offer.lead', 'class="offer__lead" data-reveal')}
          <div class="offer__stage" data-offer-stage aria-hidden="true"></div>
        </div>
        <div class="offer__main">
          <ul class="offer__list" data-offer>
            ${SERVICES.map((id) => `<li><a href="${PAGES[id]}">${esc(t(`services.families.${id}.title`))}</a></li>`).join('\n            ')}
          </ul>
          ${btn('pages.home.offer.all', PAGES.prices)}
        </div>
      </section>

      <!-- ============ IMAGINA LA TUYA ============ -->
      <section class="builder builder--teaser" id="imagine" aria-labelledby="builder-title" data-velvet="0.75 0.3 0.68" data-velvet-m="0.36">
        <h2 class="builder__title" id="builder-title">
          ${tx('span', 'builder.title.0', 'class="builder__line builder__line--muted"')}
          ${tx('span', 'builder.title.1', 'class="builder__line"')}
        </h2>
        <div class="builder__object" data-builder-object>
          <a class="browser" data-browser data-teaser href="${PAGES.imagine}" ${at({ 'aria-label': 'pages.home.imagine' })}>
            <span class="browser__bar">
              <span class="browser__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="browser__url" data-builder-url>yourbrand.com</span>
            </span>
            <span class="browser__view" aria-hidden="true"><span class="mock-host" data-builder-mock></span></span>
          </a>
        </div>
        <div class="builder__lead" data-reveal>
          ${tx('p', 'builder.lead')}
          ${btn('pages.home.imagine', PAGES.imagine)}
        </div>
      </section>

      <!-- ============ MUESTRAS ============ -->
      <section class="work" id="work" aria-labelledby="work-title">
        <div class="work__list" data-work data-reveal>
          ${tx('h2', hasClients ? 'work.headWork' : 'work.headSamples', 'class="samples__title" id="work-title"')}
        </div>
        <div class="work__foot" data-reveal>
          <p class="work__note" data-work-note></p>
          ${link('pages.home.work', PAGES.work)}
        </div>
      </section>

      <!-- ============ RESEÑAS (cuando las haya) ============ -->${words({ max: 3, left: link('pages.reviews.all', PAGES.reviews, 'data-reveal') })}

      <!-- ============ CON LO QUE PUEDES CONTAR ============ -->${split({
        id: 'trust',
        cls: 'split--field',
        title: 'pages.home.trust.title',
        left: link('pages.home.trust.more', PAGES.process, 'data-reveal'),
        right: claims('pages.home.trust.list'),
      })}`;

const services = () => `${head({
  title: 'pages.services.title',
  lead: 'pages.services.lead',
  actions: `${btn('pages.home.offer.all', PAGES.prices)}`,
  cls: 'phead--short',
  cloth: 2,
})}
      <section class="tiles-wrap" ${at({ 'aria-label': 'services.indexLabel' })} data-velvet="0.9 0.5 0.85">
        <ul class="tiles" data-tiles>
          ${SERVICES.map((id) => `<li><a href="${PAGES[id]}"><h2>${esc(t(`services.families.${id}.title`))}</h2><p>${esc(t(`services.families.${id}.text`))}</p></a></li>`).join('\n          ')}
        </ul>
      </section>
      <section class="bundle-wrap" data-velvet="0.6 0.2 0.6">
        <div class="bundle" data-bundle></div>
      </section>`;

const service = (id, n) => `${head({
  title: `services.families.${id}.title`,
  lead: `pages.${id}.lead`,
  back: `<a class="back" href="${PAGES.services}">${icon('i-arrow')}${tx('span', 'pages.service.all')}</a>`,
  actions: `<a class="btn btn--accent" href="#plans" data-scroll-to="#plans">${tx('span', 'pages.service.see')}${icon('i-down')}</a><p class="phead__from" data-from="${id}"></p>`,
  visual: `<figure class="phead__visual" data-visual="${id}" aria-hidden="true"></figure>`,
  cls: 'phead--service',
  velvet: '1 0.46 0.82',
  cloth: (n % 5) + 1,
})}${split({ title: 'pages.service.points', cls: 'split--field', right: claims(`pages.${id}.points`, 'claims--big') })}
      <section class="splans" id="plans" aria-labelledby="plans-title" data-velvet="0.8 0.06 0.5">
        ${tx('h2', 'pages.service.plans', 'class="sec-title" id="plans-title" data-reveal')}
        <div data-plans-of="${id}"></div>
        <div class="splans__foot" data-reveal>
          ${tx('p', 'services.terms', 'class="note"')}
          <div class="splans__ask">${tx('p', 'pages.service.other')}${link('pages.service.otherCta', `${PAGES.contact}?service=${id}`)}</div>
        </div>
      </section>
      <section class="howto" data-velvet="0">
        <div class="howto__needs">
          ${tx('h2', 'pages.service.needs', 'class="howto__title" data-reveal')}
          ${ticks(`pages.${id}.needs`)}
        </div>
        <div class="howto__steps">
          ${tx('h2', `pages.${id}.stepsTitle`, 'class="howto__title" data-reveal')}
          ${steps(`pages.${id}.steps`)}
        </div>
      </section>${split({ title: 'pages.service.questions', cls: 'split--line', right: asks(`pages.${id}.faqs`) })}
      <section class="related" data-velvet="0.85 0.4 0.8">
        ${tx('h2', 'pages.service.related', 'class="sec-title" data-reveal')}
        <ul class="related__list" data-related="${t(`pages.${id}.related`).join(' ')}">
          ${t(`pages.${id}.related`)
            .map((r) => `<li><a href="${PAGES[r]}">${esc(t(`services.families.${r}.title`))}</a></li>`)
            .join('\n          ')}
        </ul>
      </section>`;

const pricesPage = () => `${head({ title: 'pages.prices.title', lead: 'pages.prices.lead', cls: 'phead--short', cloth: 3 })}
      <section class="pricing" id="prices" ${at({ 'aria-label': 'nav.prices' })} data-velvet="0.55 0.72 1">
        <nav class="svc-index" ${at({ 'aria-label': 'services.indexLabel' })}>
          <ul data-services-index></ul>
        </nav>
        <div class="pricing__list" data-price-list></div>
      </section>
      <section class="bundle-wrap" data-velvet="0.7 0.5 0.85">
        <div class="bundle" data-bundle></div>
      </section>${split({ id: 'pay', title: 'pages.prices.pay.title', cls: 'split--field', right: claims('pages.prices.pay.list') })}${split({
        id: 'others',
        title: 'pages.prices.others.title',
        left: tx('p', 'pages.prices.others.lead', 'class="split__lead" data-reveal'),
        right: `<dl class="costs">
            ${t('pages.prices.others.list')
              .map((_, i) => `<div data-reveal ${delay(i, 50)}>${tx('dt', `pages.prices.others.list.${i}.t`)}${tx('dd', `pages.prices.others.list.${i}.d`)}</div>`)
              .join('\n            ')}
          </dl>`,
      })}${split({ title: 'pages.prices.questions', cls: 'split--line', left: link('nav.questions', PAGES.questions, 'data-reveal'), right: asks('pages.prices.faqs') })}`;

const work = () => `${head({ title: `pages.work.title${hasClients ? 'Clients' : ''}`, lead: `pages.work.lead${hasClients ? 'Clients' : ''}`, cls: 'phead--short', cloth: 4 })}
      <section class="gallery-wrap" ${at({ 'aria-label': 'nav.work' })} data-velvet="0.9 0.15 0.55">
        <div data-gallery></div>
      </section>${words({ max: 3, left: link('pages.reviews.all', PAGES.reviews, 'data-reveal') })}
      <section class="ending" data-velvet="0.8 0.45 0.8">
        ${tx('h2', 'pages.work.end', 'class="sec-title" data-reveal')}
        ${tx('p', 'pages.work.endText', 'class="ending__text" data-reveal')}
        ${btn('pages.work.endCta', PAGES.imagine, { attrs: 'data-reveal' })}
      </section>`;

const imagine = () => `
      <section class="builder builder--page" id="imagine" aria-labelledby="page-title" data-velvet="0.95 0.3 0.7" data-cloth="5">
        <h1 class="builder__title" id="page-title">
          ${tx('span', 'builder.title.0', 'class="builder__line builder__line--muted"')}
          ${tx('span', 'builder.title.1', 'class="builder__line"')}
        </h1>
        <div class="builder__object" data-builder-object>
          <div class="browser" data-browser>
            <div class="browser__bar">
              <span class="browser__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="browser__url" data-builder-url>yourbrand.com</span>
            </div>
            <div class="browser__view" role="img" ${at({ 'aria-label': 'builder.previewLabel' })}>
              <div class="mock-host" data-builder-mock></div>
            </div>
          </div>
        </div>
        ${tx('p', 'builder.lead', 'class="builder__lead"')}
        <form class="builder__panel" data-builder-form novalidate>
          ${['business', 'mood', 'color']
            .map((g) => `<fieldset class="field">${tx('legend', `builder.${g}`, 'class="field__label"')}<div class="${g === 'color' ? 'swatches' : 'chips'}" data-options="${g}"></div></fieldset>`)
            .join('\n          ')}
          <div class="field">
            ${tx('label', 'builder.name', 'class="field__label" for="builder-name"')}
            <input class="input" id="builder-name" name="name" type="text" maxlength="28" autocomplete="organization" data-builder-name ${at({ placeholder: 'builder.namePlaceholder' })} />
          </div>
          <div class="builder__send">
            <a class="btn btn--accent" href="${PAGES.contact}" data-builder-wa>${icon('i-chat')}${tx('span', 'builder.send')}</a>
            ${link('builder.mail', PAGES.contact, 'data-builder-mail')}
          </div>
          ${tx('p', 'builder.note', 'class="builder__note" data-builder-note')}
        </form>
      </section>${split({ title: 'pages.imagine.next', cls: 'split--field', right: steps('pages.imagine.steps') })}`;

const process = () => `${head({ title: 'pages.process.title', lead: 'pages.process.lead', cls: 'phead--short', cloth: 1 })}
      <!-- un verbo cada vez, con las partículas detrás -->
      <section class="process" id="process" aria-labelledby="page-title" data-velvet="0">
        <ol class="process__list" data-process></ol>
      </section>${split({
        id: 'days',
        title: 'pages.process.days',
        cls: 'split--field',
        left: tx('p', 'pages.process.daysNote', 'class="split__lead" data-reveal'),
        right: steps('pages.websites.steps'),
      })}${split({
        id: 'your-part',
        title: 'pages.process.yours',
        left: tx('p', 'pages.process.yoursLead', 'class="split__lead" data-reveal'),
        right: ticks('pages.websites.needs'),
      })}${split({ id: 'after', title: 'pages.process.after', cls: 'split--line', left: link('nav.prices', PAGES.prices, 'data-reveal'), right: claims('pages.process.afterList') })}`;

const about = () => `${head({
  title: 'pages.about.title',
  lead: 'pages.about.lead',
  visual: '<div class="phead__symbol" data-symbol aria-hidden="true"><img src="img/symbol.webp" alt="" width="722" height="736" /></div>',
  velvet: '0.5 0.62 0.95',
  cls: 'phead--about',
  cloth: 2,
})}${split({
  title: 'pages.about.storyTitle',
  cls: 'split--field',
  right: t('pages.about.story')
    .map((_, i) => tx('p', `pages.about.story.${i}`, 'class="statement" data-reveal'))
    .join('\n          '),
})}
      <section class="ways" aria-labelledby="ways-title">
        ${tx('h2', 'pages.about.ways', 'class="sec-title" id="ways-title" data-reveal')}
        ${claims('pages.about.list', 'claims--grid')}
      </section>
      <section class="team" data-team hidden>
        ${tx('h2', 'pages.about.team', 'class="sec-title"')}
        <ul class="team__list" data-team-list></ul>
      </section>`;

const reviews = () => `
      <section class="contact" aria-labelledby="page-title" data-velvet="1 0.2 0.62" data-cloth="2">
        <div class="contact__text">
          ${tx('h1', 'pages.reviews.title', 'class="phead__title" id="page-title"')}
          ${tx('p', 'pages.reviews.lead', 'class="phead__lead"')}
          <p class="contact__note" data-if-reviews hidden>${link('pages.reviews.all', '#words', 'data-scroll-to="#words"')}</p>
        </div>
        <div class="contact__form">
          <div class="greview" data-google-write hidden>
            ${btn('pages.reviews.google.write', '#', { ico: 'i-star', first: true, attrs: 'target="_blank" rel="noopener"' })}
            ${tx('p', 'pages.reviews.google.note', 'class="note"')}
          </div>
          <!-- Sin enlace de Google en config.js, el formulario va abierto y sin título -->
          <details class="rform" data-review-more open>
            <summary hidden>${tx('span', 'pages.reviews.google.none')}${icon('i-caret')}</summary>
            <form data-review-form novalidate>
              <fieldset class="field" role="radiogroup" data-field="stars" aria-describedby="r-stars-missing">
                ${tx('legend', 'pages.reviews.form.stars', 'class="field__label"')}
                <div class="rate">
                  ${t('pages.reviews.form.star')
                    .map((_, i) => `<label class="rate__star"><input type="radio" name="stars" value="${i + 1}" />${icon('i-star')}${tx('span', `pages.reviews.form.star.${i}`, 'class="sr-only"')}</label>`)
                    .join('\n              ')}
                </div>
                ${tx('p', 'pages.reviews.form.starsMissing', 'class="field__error" id="r-stars-missing" role="alert" hidden')}
              </fieldset>
              <div class="field">
                ${tx('label', 'pages.reviews.form.text', 'class="field__label" for="r-text"')}
                <textarea class="input input--area" id="r-text" name="text" data-field="text" rows="6" maxlength="800" required aria-describedby="r-text-missing" ${at({ placeholder: 'pages.reviews.form.textHint' })}></textarea>
                ${tx('p', 'pages.reviews.form.textMissing', 'class="field__error" id="r-text-missing" role="alert" hidden')}
              </div>
              <div class="field contact__pair">
                <div class="field">
                  ${tx('label', 'pages.contact.form.name', 'class="field__label" for="r-name"')}
                  <input class="input" id="r-name" name="name" data-field="name" type="text" maxlength="60" autocomplete="name" required aria-describedby="r-name-missing" />
                  ${tx('p', 'pages.reviews.form.nameMissing', 'class="field__error" id="r-name-missing" role="alert" hidden')}
                </div>
                <div class="field">
                  <label class="field__label" for="r-business">${tx('span', 'pages.contact.form.business')} (${tx('span', 'pages.contact.form.optional')})</label>
                  <input class="input" id="r-business" name="business" type="text" maxlength="80" autocomplete="organization" />
                </div>
              </div>
              <div class="contact__send">
                <button type="submit" class="btn btn--accent">${icon('i-chat')}${tx('span', 'pages.reviews.form.send')}</button>
              </div>
              ${tx('p', 'pages.reviews.form.note', 'class="note"')}
            </form>
          </details>
        </div>
      </section>${words({
        cls: 'split--field',
        left: `${tx('p', 'pages.reviews.wordsLead', 'class="split__lead" data-reveal')}${link('pages.reviews.google.read', '#', 'data-google-read target="_blank" rel="noopener" hidden')}`,
      })}`;

const questions = () => `${head({ title: 'pages.questions.title', lead: 'pages.questions.lead', cls: 'phead--short', cloth: 3 })}
      ${t('pages.questions.groups')
        .map((_, i) => split({ title: `pages.questions.groups.${i}.t`, cls: i ? 'split--line split--tight' : 'split--first', right: asks(`pages.questions.groups.${i}.list`) }))
        .join('')}`;

const contact = () => `
      <section class="contact" aria-labelledby="page-title" data-velvet="1 0.2 0.62" data-cloth="4">
        <div class="contact__text">
          ${tx('h1', 'pages.contact.title', 'class="phead__title" id="page-title"')}
          ${tx('p', 'pages.contact.lead', 'class="phead__lead"')}
          <div class="contact__direct" data-direct hidden>
            ${tx('h2', 'pages.contact.direct', 'class="contact__label"')}
            <ul data-direct-list></ul>
          </div>
          ${tx('p', 'pages.contact.languages', 'class="contact__note"')}
        </div>
        <form class="contact__form" data-contact-form novalidate>
          <div class="contact__pair">
            <div class="field">
              ${tx('label', 'pages.contact.form.name', 'class="field__label" for="c-name"')}
              <input class="input" id="c-name" name="name" type="text" maxlength="60" autocomplete="name" required aria-describedby="c-missing" />
            </div>
            <div class="field">
              <label class="field__label" for="c-business">${tx('span', 'pages.contact.form.business')} (${tx('span', 'pages.contact.form.optional')})</label>
              <input class="input" id="c-business" name="business" type="text" maxlength="80" autocomplete="organization" />
            </div>
          </div>
          ${tx('p', 'pages.contact.form.missing', 'class="field__error" id="c-missing" role="alert" hidden')}
          <fieldset class="field">
            ${tx('legend', 'pages.contact.form.need', 'class="field__label"')}
            <div class="chips" data-needs></div>
          </fieldset>
          <div class="field contact__list" data-contact-list hidden></div>
          <div class="field">
            ${tx('label', 'pages.contact.form.text', 'class="field__label" for="c-text"')}
            <textarea class="input input--area" id="c-text" name="text" rows="5" maxlength="1200" ${at({ placeholder: 'pages.contact.form.textHint' })}></textarea>
          </div>
          <div class="contact__send">
            <button type="submit" class="btn btn--accent">${icon('i-chat')}${tx('span', 'pages.contact.form.whatsapp')}</button>
            ${tx('button', 'pages.contact.form.mail', 'type="button" class="link link--button" data-send-mail hidden')}
          </div>
          ${tx('p', 'pages.contact.form.note', 'class="note"')}
        </form>
      </section>${split({ title: 'pages.contact.next', cls: 'split--field', right: steps('pages.contact.steps') })}`;

const legal = (id) => `
      <article class="legal" data-velvet="0">
        ${tx('h1', `pages.${id}.title`, 'class="phead__title" id="page-title"')}
        ${tx('p', `pages.${id}.lead`, 'class="phead__lead"')}
        <div class="legal__body">
          ${t(`pages.${id}.sections`)
            .map((s, i) => `<section>${tx('h2', `pages.${id}.sections.${i}.t`)}${s.p.map((_, k) => tx('p', `pages.${id}.sections.${i}.p.${k}`)).join('')}</section>`)
            .join('\n          ')}
          ${tx('p', `pages.${id}.updated`, 'class="note"')}
        </div>
      </article>`;

const notfound = () => `
      <section class="lost" aria-labelledby="page-title" data-velvet="1 0.2 0.8" data-cloth="5">
        ${tx('h1', 'pages.notfound.title', 'class="phead__title" id="page-title"')}
        ${tx('p', 'pages.notfound.lead', 'class="phead__lead"')}
        <ul class="lost__links">
          ${['home', 'services', 'prices', 'work', 'contact'].map((id) => `<li>${link(id === 'home' ? 'nav.start' : `nav.${id}`, PAGES[id])}</li>`).join('\n          ')}
        </ul>
      </section>`;

/* ------------------------------------------------------------------
   Menú y pie
   ------------------------------------------------------------------ */
const MENU = ['prices', 'work', 'process', 'about'];

const nav = (page) => {
  const here = (id) => (page === id || (id === 'services' && SERVICES.includes(page)) ? ` aria-current="${page === id ? 'page' : 'true'}"` : '');
  const item = (id) => `<li>${tx('a', `nav.${id}`, `href="${PAGES[id]}"${here(id)}`)}</li>`;
  return `
    <header class="nav" data-nav>
      <a class="nav__logo" href="${PAGES.home}" ${at({ 'aria-label': 'nav.home' })}>
        <svg viewBox="0 0 208 53" aria-hidden="true"><use href="#afc-horizontal" /></svg>
      </a>
      <nav class="nav__main" ${at({ 'aria-label': 'nav.label' })}>
        <ul class="nav__links">
          <li class="nav__more" data-drop>
            ${tx('a', 'nav.services', `href="${PAGES.services}"${here('services')}`)}
            <button type="button" class="nav__caret" aria-expanded="false" aria-controls="drop" data-drop-btn ${at({ 'aria-label': 'nav.showServices' })}>${icon('i-caret')}</button>
            <div class="drop" id="drop">
              <ul class="drop__list">
                ${SERVICES.map((id) => `<li><a href="${PAGES[id]}"${here(id)}>${tx('span', `services.families.${id}.title`)}<span class="drop__from" data-from="${id}"></span></a></li>`).join('\n                ')}
              </ul>
            </div>
          </li>
          ${MENU.map(item).join('\n          ')}
        </ul>
      </nav>
      <div class="nav__end">
        <div class="lang" role="group" ${at({ 'aria-label': 'nav.langLabel' })}>
          <button type="button" class="lang__btn" data-lang-btn="en" aria-pressed="true">EN</button>
          <button type="button" class="lang__btn" data-lang-btn="es" aria-pressed="false">ES</button>
        </div>
        <a class="btn btn--accent btn--small nav__cta" href="${PAGES.contact}"${here('contact')}>${tx('span', 'nav.cta')}</a>
        <button type="button" class="nav__menu-btn" aria-expanded="false" aria-controls="menu" data-menu-btn>${tx('span', 'nav.menu')}</button>
      </div>
    </header>

    <div class="menu" id="menu" hidden data-menu>
      <ul class="menu__links">
        ${['services', 'prices', 'work', 'imagine', 'process', 'about'].map(item).join('\n        ')}
      </ul>
      <div class="menu__foot">
        <a class="btn btn--accent menu__cta" href="${PAGES.contact}">${icon('i-chat')}${tx('span', 'nav.cta')}</a>
        ${link('nav.questions', PAGES.questions)}
        ${link('nav.reviews', PAGES.reviews)}
      </div>
    </div>`;
};

/** `closing`: el cierre grande con la idea; `word`: las letras gigantes. */
const footer = ({ closing = true, word = false }) => `
    <footer class="footer${closing ? '' : ' footer--plain'}" id="contact"${closing ? ' aria-labelledby="footer-title"' : ''}>
      ${
        closing
          ? `<div class="footer__top">
        <h2 class="footer__title" id="footer-title" data-reveal>
          ${tx('span', 'footer.title.0', 'class="footer__line"')}
          ${tx('span', 'footer.title.1', 'class="footer__line"')}
        </h2>
        <div class="footer__act" data-reveal>
          ${tx('p', 'footer.support', 'class="footer__support"')}
          ${write('footer.write', 'contact', { cls: 'btn--ink', ico: 'i-chat', first: true })}
        </div>
      </div>`
          : ''
      }
      <nav class="footer__map" ${at({ 'aria-label': 'footer.map' })}>
        <div class="footer__col footer__col--wide">
          <p class="footer__head"><a href="${PAGES.services}" data-i18n="nav.services">${esc(t('nav.services'))}</a></p>
          <ul>
            ${SERVICES.map((id) => `<li>${tx('a', `services.families.${id}.title`, `href="${PAGES[id]}"`)}</li>`).join('\n            ')}
          </ul>
        </div>
        <div class="footer__col">
          ${tx('p', 'footer.studio', 'class="footer__head"')}
          <ul>
            ${['prices', 'work', 'imagine', 'process', 'about', 'reviews', 'questions'].map((id) => `<li>${tx('a', `nav.${id}`, `href="${PAGES[id]}"`)}</li>`).join('\n            ')}
          </ul>
        </div>
        <div class="footer__col">
          ${tx('p', 'footer.contact', 'class="footer__head"')}
          <ul data-footer-links><li>${tx('a', 'footer.form', `href="${PAGES.contact}"`)}</li></ul>
        </div>
      </nav>
      <div class="footer__legal">
        ${tx('span', 'footer.rights')}
        ${tx('a', 'footer.privacy', `href="${PAGES.privacy}"`)}
        ${tx('a', 'footer.terms', `href="${PAGES.terms}"`)}
        ${tx('button', 'footer.lang', 'type="button" class="footer__lang" data-lang-toggle')}
        ${tx('a', 'footer.top', 'href="#top" data-scroll-to="#top"')}
      </div>
      ${word ? part('afc.svg') : ''}
    </footer>

    <!-- Lista del visitante: aparece al añadir un servicio y le acompaña de página en página -->
    <aside class="mylist" data-mylist inert ${at({ 'aria-label': 'list.label' })}>
      <div class="mylist__items" id="mylist-items" data-mylist-items hidden></div>
      <div class="mylist__bar">
        <button type="button" class="mylist__toggle" data-mylist-toggle aria-expanded="false" aria-controls="mylist-items">
          ${icon('i-up')}
          <span class="mylist__sum" role="status"><span data-mylist-count></span> <strong data-mylist-total></strong></span>
        </button>
        <a class="btn btn--accent btn--small mylist__send" href="${PAGES.contact}" data-mylist-send>
          ${icon('i-chat')}
          ${tx('span', 'list.send', 'class="mylist__long"')}
          ${tx('span', 'list.sendShort', 'class="mylist__short"')}
        </a>
      </div>
    </aside>`;

/* ------------------------------------------------------------------
   El documento
   ------------------------------------------------------------------ */
const START = `(function () {
        var d = document.documentElement, home = d.getAttribute('data-page') === 'home';
        d.classList.remove('no-js');
        d.classList.add('js');
        var l = 'en';
        try {
          var q = new URLSearchParams(location.search).get('lang');
          var s = localStorage.getItem('afc-lang');
          if (q === 'es' || q === 'en') localStorage.setItem('afc-lang', (l = q));
          else if (s === 'es' || s === 'en') l = s;
        } catch (e) {
          if (/[?&]lang=es/.test(location.search)) l = 'es';
        }
        d.lang = l;
        d.setAttribute('data-lang', l);
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('reduce-motion');
        // Teléfonos y tabletas: mismo diseño, con menos trabajo para el aparato (css/movil.css).
        if (window.matchMedia && matchMedia('(pointer: coarse)').matches) d.classList.add('lite');
        if (home) {
          // El saludo se ve una vez por visita: al volver al inicio se entra directo.
          var seen = false;
          try { seen = sessionStorage.getItem('afc-hello') === '1'; } catch (e) {}
          d.classList.add('is-loading');
          if (seen) d.classList.add('no-hello');
          if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        } else if (l !== 'en') d.classList.add('is-waiting');
        // Red de seguridad: si la app no arranca, nunca dejar la página oculta.
        setTimeout(function () {
          if (!window.__afcReady) {
            d.classList.remove('is-loading', 'is-waiting');
            d.classList.add('app-failed');
          }
        }, 7000);
      })();`;

const LOADER = `
    <!-- Saludo en varios idiomas + paneles que suben en escalera -->
    <div class="loader" aria-hidden="true">
      <div class="loader__panels">${'<span class="loader__panel"></span>'.repeat(5)}</div>
      <div class="loader__words"><span class="loader__word"></span><span class="loader__word"></span></div>
    </div>`;

const STYLES = ['fonts', 'base', 'layout', 'sections', 'services', 'mock', 'paginas', 'movil'];
const STAGE = ['vendor/three.min', 'app/3d/velvet', 'app/3d/symbol', 'app/3d/particles', 'app/3d/stage'];
const scriptTags = (page) => {
  const list = [
    'vendor/gsap.min',
    'vendor/ScrollTrigger.min',
    'vendor/lenis.min',
    ...CONTENT.map((c) => `contenido/${c}`),
    'app/i18n',
    'app/mock',
    'app/visuals',
    'app/services',
    ...(page === 'home' ? ['app/loader', 'app/hero'] : []),
    'app/sections',
    'app/builder',
    'app/pages',
    'app/chrome',
    // En el inicio el 3D es la propia historia; en las demás páginas llega después (main.js).
    ...(page === 'home' ? STAGE : []),
    'app/main',
  ];
  return list.map((s) => `<script defer src="js/${s}.js"></script>`).join('\n    ');
};

/** Datos para buscadores. Los precios los añade la propia página (app/pages.js), siempre al día. */
const schema = (page) => {
  const url = config.SITE_URL;
  const org = { '@type': 'ProfessionalService', '@id': `${url}#afc`, name: 'AFC Tech Solutions', url, logo: `${url}brand/favicon-512.png`, image: `${url}brand/og-banner.png`, ...(config.CONTACT.whatsapp && { telephone: config.CONTACT.whatsapp }), slogan: t('hero.slogan.0') + ' ' + t('hero.slogan.1'), description: t('pages.home.meta.description'), knowsLanguage: ['en', 'es'], areaServed: 'Turks and Caicos Islands' };
  if (page === 'home') return { '@context': 'https://schema.org', '@graph': [org, { '@type': 'WebSite', name: 'AFC Tech Solutions', url, publisher: { '@id': `${url}#afc` } }] };
  if (SERVICES.includes(page))
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t('nav.services'), item: url + PAGES.services },
        { '@type': 'ListItem', position: 2, name: t(`services.families.${page}.title`), item: url + PAGES[page] },
      ],
    };
  return null;
};

const doc = (page, main, { closing = true, word = false } = {}) => {
  const url = config.SITE_URL + (page === 'home' ? '' : PAGES[page]);
  const title = esc(t(`pages.${page}.meta.title`));
  const description = esc(t(`pages.${page}.meta.description`));
  const data = schema(page);
  return `<!doctype html>
<html lang="en" class="no-js" data-page="${page}">
  <head>
    <meta charset="utf-8" />
    <!-- Página generada por tools/build.mjs: los cambios hechos aquí a mano se pierden. -->
    ${page === 'notfound' ? `<script>document.write('<base href="' + (/\\.github\\.io$/.test(location.hostname) ? '/' + location.pathname.split('/')[1] + '/' : location.protocol === 'file:' ? './' : '/') + '">');</script>\n    ` : ''}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    ${page === 'notfound' ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`}
    <meta name="theme-color" content="#09070F" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" href="brand/favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="brand/favicon-32.png" sizes="32x32" type="image/png" />
    <link rel="apple-touch-icon" href="brand/favicon-180.png" />
    <link rel="manifest" href="site.webmanifest" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="AFC Tech Solutions" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${config.SITE_URL}brand/og-banner.png" />
    <meta name="twitter:card" content="summary_large_image" />
    ${STYLES.map((s) => `<link rel="stylesheet" href="css/${s}.css" />`).join('\n    ')}
    <script>
      ${START}
    </script>${data ? `\n    <script type="application/ld+json">${JSON.stringify(data)}</script>` : ''}
  </head>
  <body id="top">
    ${part('iconos.svg')}

    ${tx('a', 'skip', 'class="skip" href="#main"')}
${page === 'home' ? `${LOADER}\n` : ''}
    <canvas class="stage" aria-hidden="true"></canvas>
${nav(page)}

    <main id="main" tabindex="-1">${main}
    </main>
${footer({ closing, word })}

    ${scriptTags(page)}
  </body>
</html>
`;
};

/* ------------------------------------------------------------------
   Escribir
   ------------------------------------------------------------------ */
const OUT = {
  home: [home(), { word: true }],
  services: [services()],
  ...Object.fromEntries(SERVICES.map((id, n) => [id, [service(id, n)]])),
  prices: [pricesPage()],
  work: [work()],
  imagine: [imagine()],
  process: [process()],
  about: [about(), { word: true }],
  reviews: [reviews(), { closing: false }],
  questions: [questions()],
  contact: [contact(), { closing: false }],
  privacy: [legal('privacy'), { closing: false }],
  terms: [legal('terms'), { closing: false }],
  notfound: [notfound(), { closing: false }],
};

const tidy = (html) => html.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
for (const [page, [main, opts]] of Object.entries(OUT)) writeFileSync(join(DOCS, PAGES[page]), tidy(doc(page, main, opts)));

const listed = Object.keys(PAGES).filter((p) => p !== 'notfound');
writeFileSync(
  join(DOCS, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((p) => `  <url><loc>${config.SITE_URL}${p === 'home' ? '' : PAGES[p]}</loc></url>`).join('\n')}\n</urlset>\n`,
);
writeFileSync(join(DOCS, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${config.SITE_URL}sitemap.xml\n`);
writeFileSync(
  join(DOCS, 'site.webmanifest'),
  `${JSON.stringify(
    {
      name: 'AFC Tech Solutions',
      short_name: 'AFC',
      start_url: './',
      display: 'browser',
      background_color: '#09070F',
      theme_color: '#09070F',
      icons: [
        { src: 'brand/favicon-180.png', sizes: '180x180', type: 'image/png' },
        { src: 'brand/favicon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  )}\n`,
);
console.log(`${Object.keys(OUT).length} páginas, mapa del sitio y robots listos en docs/`);
