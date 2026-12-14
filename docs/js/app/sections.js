(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const ScrollTrigger = window.ScrollTrigger;
const { t, getLang, onLangChange } = AFC.i18n;
const { PROJECTS } = AFC.data;
const { renderMock, esc, ideaHref } = AFC.mock;

/* ------------------------------------------------------------------
   Intro statement: words alone, on every screen
   ------------------------------------------------------------------ */
function initIntro() {
  const el = document.querySelector('[data-intro]');
  if (!el) return;
  const render = () => {
    el.textContent = t('intro');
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
   Work: samples big enough to be read. A row to pass with the finger
   on phones; the first three side by side on computers.
   ------------------------------------------------------------------ */
const ON_COMPUTER = 3;

function initWork({ lite = false } = {}) {
  const para = document.querySelector('[data-work]');
  const note = document.querySelector('[data-work-note]');
  if (!para) return;
  // The work of clients goes first, and the note says which ones they are.
  const clients = PROJECTS.filter((p) => p.type === 'client');
  const all = [...clients, ...PROJECTS.filter((p) => p.type !== 'client')];
  const list = lite ? all.filter((p) => p.phone !== false) : all.slice(0, ON_COMPUTER);
  const shownClients = list.filter((p) => p.type === 'client');
  const hasClient = shownClients.length > 0;
  const noteWork = () =>
    shownClients.length < list.length
      ? t('work.noteMixed', { names: shownClients.map((p) => p.name).join(', ') })
      : t('work.noteWork', { count: clients.length, years: String(new Date().getFullYear()) });

  const item = (p, i) => {
    const shot = p.image
      ? `<img src="${esc(p.image)}" alt="" width="1200" height="750" loading="lazy" decoding="async">`
      : `<span class="mock-host" data-work-mock="${i}"></span>`;
    const inner = `<span class="sample__shot" aria-hidden="true">${shot}</span><span class="sample__name">${esc(p.name)}</span><span class="sample__kind">${esc(p.kind?.[getLang()] || '')}</span>`;
    return p.url
      ? `<li><a class="sample" href="${esc(p.url)}" target="_blank" rel="noopener">${inner}</a></li>`
      : `<li><a class="sample" href="${esc(ideaHref(p.preset))}" aria-label="${esc(t('work.openConcept', { name: p.name }))}">${inner}</a></li>`;
  };

  const render = () => {
    para.innerHTML = `
      <h2 class="samples__title" id="work-title">${esc(t(hasClient ? 'work.headWork' : 'work.headSamples')).replace('. ', '.<br>')}</h2>
      <ul class="samples">${list.map(item).join('')}</ul>`;
    if (note) note.textContent = hasClient ? noteWork() : t('work.noteSamples');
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
