(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const { t, onLangChange } = AFC.i18n;
const { SERVICE_VISUALS, INTRO_THUMBS, PROJECTS } = AFC.data;
const { renderMock, esc } = AFC.mock;

const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ------------------------------------------------------------------
   Intro statement: text with small live pictures between the words
   ------------------------------------------------------------------ */
function initIntro() {
  const el = document.querySelector('[data-intro]');
  if (!el) return;
  const render = () => {
    const parts = [...t('intro')];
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
   Services: rows from one axis, a glass picture in the margin
   ------------------------------------------------------------------ */
function visualMarkup(v) {
  if (v.kind === 'redesign') {
    return `
      <div class="compare" data-compare data-ui>
        <div class="compare__layer is-on" data-layer="before">
          <div class="oldsite">
            <div class="oldsite__in">
              <div class="oldsite__bar">${esc(v.mock.name)}</div>
              <p class="oldsite__h" data-i18n="services.old.title">${esc(t('services.old.title'))}</p>
              <p class="oldsite__p" data-i18n="services.old.text">${esc(t('services.old.text'))}</p>
              <p class="oldsite__link" data-i18n="services.old.link">${esc(t('services.old.link'))}</p>
            </div>
          </div>
        </div>
        <div class="compare__layer" data-layer="after"><div class="mock-host" data-service-mock></div></div>
        <span class="compare__tag" data-compare-tag data-i18n="services.before">${esc(t('services.before'))}</span>
      </div>`;
  }
  if (v.kind === 'soon') {
    return `
      <div class="soon">
        <svg viewBox="0 0 90 58" aria-hidden="true">
          <use href="#afc-mark" x="0" y="0" width="57" height="53"></use>
          <line class="soon__ghost" x1="57.5" y1="43.5" x2="71" y2="43.5" stroke="currentColor" stroke-width="3" stroke-linecap="round"></line>
          <circle class="soon__ghost" cx="79.5" cy="43.5" r="7" fill="none" stroke="currentColor" stroke-width="3.5"></circle>
        </svg>
        <span class="soon__label" data-i18n="services.soon">${esc(t('services.soon'))}</span>
      </div>`;
  }
  return `<div class="mock-host" data-service-mock></div>`;
}

function initServices() {
  const list = document.querySelector('[data-services]');
  if (!list) return;
  const items = t('services.items');
  list.innerHTML = items
    .map((it, i) => {
      const v = SERVICE_VISUALS[i] || SERVICE_VISUALS[SERVICE_VISUALS.length - 1];
      return `
        <li class="service">
          <div class="service__text">
            <h3 class="service__title" data-i18n="services.items.${i}.title" data-reveal>${esc(it.title)}</h3>
            <p class="service__body" data-i18n="services.items.${i}.text" data-reveal style="--d:90ms">${esc(it.text)}</p>
          </div>
          <figure class="service__visual" style="--w:${v.w}px;--ratio:${v.ratio};--d:160ms" data-reveal aria-hidden="true">
            <div class="glass tilt" data-tilt>
              <div class="glass__screen">${visualMarkup(v)}</div>
            </div>
          </figure>
        </li>`;
    })
    .join('');

  const renderMocks = () => {
    list.querySelectorAll('.service').forEach((row, i) => {
      const v = SERVICE_VISUALS[i];
      const host = row.querySelector('[data-service-mock]');
      if (host && v?.mock) renderMock(host, v.mock);
    });
  };
  renderMocks();
  onLangChange(renderMocks);

  // Glass panes drift against the scroll and lean toward the pointer.
  list.querySelectorAll('[data-tilt]').forEach((pane, i) => {
    gsap.fromTo(
      pane,
      { y: 46 + (i % 3) * 14 },
      {
        y: -46 - (i % 3) * 14,
        ease: 'none',
        scrollTrigger: { trigger: pane.closest('.service'), start: 'top bottom', end: 'bottom top', scrub: true },
      },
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

  // Redesign: the old site blurs and rebuilds itself into the new one, on a loop
  // while it is on screen. Hover holds the result. Only one layer is ever visible.
  const still = document.documentElement.classList.contains('reduce-motion');
  list.querySelectorAll('[data-compare]').forEach((cmp) => {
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
      const key = toAfter ? 'services.after' : 'services.before';
      tag.setAttribute('data-i18n', key);
      tag.textContent = t(key);
    };
    const loop = () => {
      window.clearTimeout(timer);
      if (hovering) return;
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
  });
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
        <h3 class="process__verb" data-i18n="process.steps.${i}.verb">${esc(s.verb)}</h3>
        <p class="process__text" data-i18n="process.steps.${i}.text" data-reveal>${esc(s.text)}</p>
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
function initWork({ onPreset }) {
  const para = document.querySelector('[data-work]');
  const note = document.querySelector('[data-work-note]');
  if (!para) return;
  const hasClient = PROJECTS.some((p) => p.type === 'client');

  const render = () => {
    const head = hasClient ? t('work.headWork') : t('work.headConcepts');
    const items = PROJECTS.map((p, i) => {
      const thumb = p.image
        ? `<img src="${esc(p.image)}" alt="" width="120" height="80" loading="lazy" decoding="async">`
        : `<span class="mock-host" data-work-mock="${i}"></span>`;
      // The last word, its picture and the punctuation never part at a line break.
      const words = p.name.split(' ');
      const last = words.pop();
      const mark = i === PROJECTS.length - 1 ? '.' : ',';
      const inner = `${words.length ? `${esc(words.join(' '))} ` : ''}<span class="work__tail">${esc(
        last,
      )}<span class="work__thumb" aria-hidden="true">${thumb}</span><span class="work__sep" aria-hidden="true">${mark}</span></span>`;
      if (p.url) {
        return `<a class="work__item" href="${esc(p.url)}" target="_blank" rel="noopener">${inner}</a>`;
      }
      return `<button type="button" class="work__item" data-preset="${i}" aria-label="${esc(
        t('work.openConcept', { name: p.name }),
      )}">${inner}</button>`;
    });
    para.innerHTML = `<h2 class="work__head" id="work-title">${esc(head)}</h2> ${items.join(' ')}`;
    para.querySelectorAll('[data-work-mock]').forEach((host) => {
      const p = PROJECTS[Number(host.getAttribute('data-work-mock'))];
      if (p.preset) renderMock(host, p.preset);
    });
    if (note) note.textContent = hasClient ? t('work.noteWork', { count: PROJECTS.length, years: '2026' }) : t('work.noteConcepts');
  };
  render();
  onLangChange(render);

  para.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    const p = PROJECTS[Number(btn.getAttribute('data-preset'))];
    if (p?.preset) onPreset(p.preset);
  });
}

AFC.sections = { initIntro, initServices, initProcess, initWork };
})();
