(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const Lenis = window.Lenis;
const { initI18n, getLang, onLangChange } = AFC.i18n;
const { runLoader } = AFC.loader;
const { initHero } = AFC.hero;
const { initIntro, initProcess, initWork } = AFC.sections;
const { initServices } = AFC.services;
const { initBuilder } = AFC.builder;
const { initContact, initNav, initReveal } = AFC.chrome;

gsap.registerPlugin(ScrollTrigger);
window.__afcReady = true;
// ?slowmo=0.2 en la URL ralentiza todas las animaciones (útil para revisarlas).
{
  const slow = parseFloat(new URLSearchParams(window.location.search).get('slowmo'));
  if (slow > 0) gsap.globalTimeline.timeScale(slow);
}

const html = document.documentElement;
const reduce = html.classList.contains('reduce-motion');
const isMobile = () => window.innerWidth < 760;
// Touch screens (set in index.html): same page, lighter machinery. See movil.css.
const lite = html.classList.contains('lite');

// A link to a section, like …/#apps, opens right there.
const linked = /^#[\w-]+$/.test(window.location.hash) && window.location.hash !== '#top' ? window.location.hash : '';

/* Shared state: scroll timelines write it, the WebGL stage reads it. */
const state = {
  glActive: true,
  eye: 1,
  intensity: 1,
  chapter: 0,
  phos: 0,
  zoom: 1,
  sideA: 0.5,
  sideB: 0.8,
  sideAmt: 0,
  winAmt: reduce ? 1 : 0,
  winOpen: reduce ? 1 : 0,
  winScale: reduce ? 1 : 1.12,
  winEl: null,
  symForm: reduce ? 1 : 0,
  dock: reduce ? 1 : 0,
  particles: 0,
  morph: 0,
  morphTarget: 0,
  mx: 0,
  my: 0,
  tmx: 0,
  tmy: 0,
};

window.scrollTo(0, 0);

/* ---------- Smooth scroll ---------- */
let lenis = null;
// Phones already scroll smoothly by themselves; there the page leaves it alone.
if (!reduce && !lite) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

/* ---------- Content ---------- */
initI18n();
// The hero pin must be created first: every ScrollTrigger below it on the page
// needs the pin's extra scroll length when it measures its own start and end.
const canvas = document.querySelector('.stage');
if (lite && !reduce) document.querySelector('.hero').prepend(canvas);
const hero = initHero({ state, reduce, lite });
initIntro();
initServices({ lite, reduce });
const builder = initBuilder({ reduce, lite });
initProcess(state);
initWork({
  onPreset: (preset) => {
    builder.applyPreset(preset);
    const target = document.querySelector('#imagine');
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  },
});
initContact();
initNav({ lenis, reduce, lite });
const reveal = initReveal();
onLangChange(() => {
  reveal.scan();
  ScrollTrigger.refresh();
});

/* ---------- WebGL stage (loaded on demand so the page never waits on it) ---------- */
let stage = null;
async function startStage() {
  try {
    const { createStage } = AFC.stage;
    stage = createStage(canvas, state, { reduce, lite });
    stage.warm();
    gsap.ticker.add((time) => stage.frame(time));
    let resizeTimer;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        // Ignore the small height changes of mobile browser bars.
        if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return;
        lastW = window.innerWidth;
        lastH = window.innerHeight;
        stage.resize();
      }, 120);
    });
  } catch (err) {
    console.warn('[AFC] WebGL unavailable, continuing without the 3D stage.', err);
    html.classList.add('no-webgl');
  }
}

/* ---------- Pointer (for parallax in the stage) ---------- */
if (!reduce && window.matchMedia('(pointer: fine)').matches) {
  window.addEventListener(
    'pointermove',
    (e) => {
      state.tmx = (e.clientX / window.innerWidth) * 2 - 1;
      state.tmy = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );
}

/* ---------- Chapters: how much velvet each section shows ---------- */
function chapters() {
  const set = (vars) => gsap.to(state, { ...vars, duration: reduce ? 0 : 1.4, ease: 'power2.inOut', overwrite: 'auto' });
  const define = (selector, desktop, mobile = desktop) => {
    const el = document.querySelector(selector);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 62%',
      end: 'bottom 38%',
      onToggle: (self) => {
        if (self.isActive) set(isMobile() ? mobile : desktop);
      },
    });
  };
  // The hero owns its own velvet (state.intensity); chapters stay at zero there,
  // also when the visitor jumps back to the top from far below.
  ScrollTrigger.create({
    start: 0,
    endTrigger: '.intro',
    end: 'top 62%',
    onToggle: (self) => {
      if (self.isActive) set({ chapter: 0, sideAmt: 0 });
    },
  });
  define('.intro', { chapter: 0, sideAmt: 0 });
  define('.services', { chapter: 0.9, sideAmt: 1, sideA: 0.56, sideB: 0.8 }, { chapter: 0.3, sideAmt: 0 });
  define('.builder', { chapter: 0.75, sideAmt: 1, sideA: 0.3, sideB: 0.68 }, { chapter: 0.36, sideAmt: 0 });
  define('.process', { chapter: 0, sideAmt: 0 });
  define('.work', { chapter: 0, sideAmt: 0 });

  // When the orchid footer covers the screen, the canvas has nothing to show.
  ScrollTrigger.create({
    trigger: '.footer',
    start: 'top top',
    onToggle: (self) => {
      state.glActive = !self.isActive;
    },
  });
}

/* ---------- Phones: the canvas leaves with the hero ---------- */
// During the hero the canvas is part of it, so it scrolls away with the slogan
// without a script chasing it. Once the hero is gone it goes back to being the
// fixed background of the page.
if (lite && !reduce) {
  const heroEl = document.querySelector('.hero');
  const place = () => {
    const free = window.scrollY > heroEl.offsetTop + heroEl.offsetHeight;
    heroEl.classList.toggle('is-past', free);
  };
  window.addEventListener('scroll', place, { passive: true });
  place();
}

/* ---------- Boot ---------- */
chapters();

async function boot() {
  const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : null;
  await Promise.all([fontsReady, startStage()]);
  if (stage) stage.frame(0);

  await runLoader({
    lang: getLang(),
    reduce,
    lite,
    skip: Boolean(linked && document.querySelector(linked)),
    onReveal: () => {
      html.classList.remove('is-loading');
      ScrollTrigger.refresh();
      lenis?.start();
      const target = linked && document.querySelector(linked);
      if (!target) {
        hero.entrance();
        return;
      }
      hero.finish();
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
      else target.scrollIntoView({ behavior: 'instant' });
      ScrollTrigger.update();
    },
  });
}

boot();
})();
