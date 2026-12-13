(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const ScrollTrigger = window.ScrollTrigger;
const { t, getLang, onLangChange } = AFC.i18n;
const { INTRO_THUMBS, PROJECTS } = AFC.data;
const { renderMock, esc, ideaHref } = AFC.mock;

/* ------------------------------------------------------------------
   Intro statement: text with small live pictures between the words
   ------------------------------------------------------------------ */
function initIntro({ lite = false } = {}) {
  const el = document.querySelector('[data-intro]');
  if (!el) return;
  const render = () => {
    const parts = [...t('intro')];
    if (lite) {
      // On a phone the pictures would be too small to understand: words alone.
      el.textContent = parts
        .filter((p) => typeof p === 'string')
        .join(' ')
        .replace(/\s+([,.;:!?])/g, '$1');
      return;
    }
    const alts = t('introAlt');
    let out = '';
    parts.forEach((p, i) => {
      if (typeof p !== 'number') return;
      // A picture keeps the punctuation that follows it on the same line.
      const next = typeof parts[i + 1] === 'string' ? parts[i + 1].trim() : '';
      const punct = (next.match(/^[,.;:!?]+/) || [''])[0];
      parts[i + 1] = next.slice(punct.length);
      parts[i] = `<span class="thumb-group"><span class="thumb" role="img" aria-label="${esc(
        alts[p] || '',
      )}"><span class="mock-host" data-thumb="${p}"></span></span>${esc(punct)}</span>`;
    });
    parts.forEach((p) => {
      if (!p) return;
      const isPic = p.startsWith('<span class="thumb-group">');
      out += (out === '' ? '' : ' ') + (isPic ? p : esc(p.trim()));
    });
    el.innerHTML = out;
    el.querySelectorAll('[data-thumb]').forEach((host) => {
      renderMock(host, INTRO_THUMBS[Number(host.getAttribute('data-thumb'))]);
    });
  };
  render();
  onLangChange(render);
}

/* ------------------------------------------------------------------
   Process: one verb at a time, particles morph behind
   ------------------------------------------------------------------ */
function initProcess(state) {
  const list = document.querySelector('[data-process]');
  if (!list) return;
  const steps = t('process.steps');
  list.innerHTML = steps
    .map(
      (s, i) => `
      <li class="process__step">
        <div class="process__hold">
          <h3 class="process__verb" data-i18n="process.steps.${i}.verb">${esc(s.verb)}</h3>
          <p class="process__text" data-i18n="process.steps.${i}.text" data-reveal>${esc(s.text)}</p>
        </div>
      </li>`,
    )
    .join('');

  const section = document.querySelector('.process');
  const clamp01 = (x) => Math.min(Math.max(x, 0), 1);

  // Which shape: one per verb, held while the verb is on screen.
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      const raw = self.progress * (steps.length - 1);
      const i = Math.floor(raw);
      const f = raw - i;
      const eased = f < 0.12 ? 0 : f > 0.88 ? 1 : (f - 0.12) / 0.76;
      state.morphTarget = Math.min(steps.length - 1, i + eased);
    },
    onLeaveBack: () => {
      state.morphTarget = 0;
    },
    onLeave: () => {
      state.morphTarget = steps.length - 1;
    },
  });

  // How visible: fades in as the section arrives, out as it leaves.
  // One trigger owns the value, so nothing else can leave it switched on.
  const visibility = () => {
    const r = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const fadeIn = clamp01((vh * 0.92 - r.top) / (vh * 0.8));
    const fadeOut = clamp01((r.bottom - vh * 0.18) / (vh * 0.7));
    state.particles = Math.min(fadeIn, fadeOut);
  };
  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: visibility,
    onToggle: visibility,
    onLeave: () => {
      state.particles = 0;
    },
    onLeaveBack: () => {
      state.particles = 0;
    },
  });
}

/* ------------------------------------------------------------------
   Work: all names in one paragraph, each with a small picture
   ------------------------------------------------------------------ */
function initWork({ lite = false } = {}) {
  const para = document.querySelector('[data-work]');
  const note = document.querySelector('[data-work-note]');
  if (!para) return;
  // The work of clients goes first, and the note says which ones they are.
  const clients = PROJECTS.filter((p) => p.type === 'client');
  const list = [...clients, ...PROJECTS.filter((p) => p.type !== 'client')];
  const hasClient = clients.length > 0;
  const noteWork = () =>
    clients.length < list.length
      ? t('work.noteMixed', { names: clients.map((p) => p.name).join(', ') })
      : t('work.noteWork', { count: list.length, years: String(new Date().getFullYear()) });

  // Phones: each one big enough to be seen, passed sideways with a finger.
  const renderSamples = () => {
    const item = (p, i) => {
      if (p.phone === false) return '';
      const shot = p.image
        ? `<img src="${esc(p.image)}" alt="" width="600" height="750" loading="lazy" decoding="async">`
        : `<span class="mock-host" data-work-mock="${i}"></span>`;
      const inner = `<span class="sample__shot" aria-hidden="true">${shot}</span><span class="sample__name">${esc(p.name)}</span><span class="sample__kind">${esc(p.kind?.[getLang()] || '')}</span>`;
      return p.url
        ? `<li><a class="sample" href="${esc(p.url)}" target="_blank" rel="noopener">${inner}</a></li>`
        : `<li><a class="sample" href="${esc(ideaHref(p.preset))}" aria-label="${esc(t('work.openConcept', { name: p.name }))}">${inner}</a></li>`;
    };
    para.classList.add('work__para--samples');
    para.innerHTML = `
      <h2 class="samples__title" id="work-title">${esc(hasClient ? t('work.headWork') : t('work.headSamples'))}</h2>
      <ul class="samples">${list.map(item).join('')}</ul>`;
    if (note) note.textContent = hasClient ? noteWork() : t('work.noteSamples');
  };

  const renderSentence = () => {
    const head = hasClient ? t('work.headWork') : t('work.headConcepts');
    const items = list.map((p, i) => {
      const thumb = p.image
        ? `<img src="${esc(p.image)}" alt="" width="120" height="80" loading="lazy" decoding="async">`
        : `<span class="mock-host" data-work-mock="${i}"></span>`;
      // The last word, its picture and the punctuation never part at a line break.
      const words = p.name.split(' ');
      const last = words.pop();
      const mark = i === list.length - 1 ? '.' : ',';
      const inner = `${words.length ? `${esc(words.join(' '))} ` : ''}<span class="work__tail">${esc(
        last,
      )}<span class="work__thumb" aria-hidden="true">${thumb}</span><span class="work__sep" aria-hidden="true">${mark}</span></span>`;
      if (p.url) {
        return `<a class="work__item" href="${esc(p.url)}" target="_blank" rel="noopener">${inner}</a>`;
      }
      return `<a class="work__item" href="${esc(ideaHref(p.preset))}" aria-label="${esc(t('work.openConcept', { name: p.name }))}">${inner}</a>`;
    });
    para.innerHTML = `<h2 class="work__head" id="work-title">${esc(head)}</h2> ${items.join(' ')}`;
    if (note) note.textContent = hasClient ? noteWork() : t('work.noteConcepts');
  };

  const render = () => {
    (lite ? renderSamples : renderSentence)();
    para.querySelectorAll('[data-work-mock]').forEach((host) => {
      const p = list[Number(host.getAttribute('data-work-mock'))];
      if (p.preset) renderMock(host, p.preset);
    });
  };
  render();
  onLangChange(render);
}

AFC.sections = { initIntro, initProcess, initWork };
})();
