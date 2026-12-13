(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const Lenis = window.Lenis;
const { initI18n, getLang, setLang, onLangChange } = AFC.i18n;
const { initIntro, initProcess, initWork } = AFC.sections;
const { initServices } = AFC.services;
const { initBuilder, initTeaser } = AFC.builder;
const { initPages } = AFC.pages;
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
// Touch screens (set in the page's head): same page, lighter machinery. See movil.css.
const lite = html.classList.contains('lite');
const page = html.getAttribute('data-page');
const home = page === 'home';

// A link to a section, like prices.html#apps, opens right there.
const linked = /^#[\w-]+$/.test(window.location.hash) && window.location.hash !== '#top' ? window.location.hash : '';
const goingBack = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';

/* Shared state: scroll timelines write it, the WebGL stage reads it. The eyes, the
   slogan's window and the symbol belong to the story of the home page. */
const state = {
  glActive: true,
  eye: 1,
  intensity: home ? 1 : 0,
  chapter: 0,
  phos: 0,
  zoom: 1,
  sideA: 0.5,
  sideB: 0.8,
  sideAmt: 0,
  winAmt: home && reduce ? 1 : 0,
  winOpen: reduce ? 1 : 0,
  winScale: reduce ? 1 : 1.12,
  winEl: null,
  winBox: null,
  past: false,
  symForm: home && reduce ? 1 : 0,
  dock: home && !reduce ? 0 : 1,
  particles: 0,
  morph: 0,
  morphTarget: 0,
  mx: 0,
  my: 0,
  tmx: 0,
  tmy: 0,
};

if (home) window.scrollTo(0, 0);

/* ---------- Smooth scroll ---------- */
let lenis = null;
// Phones already scroll smoothly by themselves; there the page leaves it alone.
if (!reduce && !lite) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  if (home) lenis.stop(); // until the hello is over
}

/* ---------- Content ---------- */
initI18n();
html.classList.remove('is-waiting');
// The hero pin must be created first: every ScrollTrigger below it on the page
// needs the pin's extra scroll length when it measures its own start and end.
const canvas = document.querySelector('.stage');
if (home && lite && !reduce) document.querySelector('.hero').prepend(canvas);
const hero = home ? AFC.hero.initHero({ state, reduce, lite }) : null;
initIntro({ lite });
initServices({ lite, reduce });
initBuilder({ reduce, lite });
initTeaser({ reduce, lite });
initProcess(state);
initWork({ lite });
initPages({ page, lite, reduce });
initContact();
initNav({ lenis, reduce, lite });
const reveal = initReveal();
onLangChange(() => {
  reveal.scan();
  ScrollTrigger.refresh();
});
// A page brought back by the back button may have missed a change of language.
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  try {
    setLang(localStorage.getItem('afc-lang'), { animate: false });
  } catch (err) {
    /* private mode */
  }
});

/* ---------- WebGL stage ---------- */
// The home page brings it along: it is the story itself. On the other pages it
// arrives when everything else is ready, and phones only load it where it carries
// the page (How we work); elsewhere they get a picture of the velvet (paginas.css).
const STAGE = ['vendor/three.min', 'app/3d/velvet', 'app/3d/symbol', 'app/3d/particles', 'app/3d/stage'];
const wantsStage = !lite || home || Boolean(document.querySelector('.process'));

const loadStage = () =>
  Promise.all(
    STAGE.map(
      (name) =>
        new Promise((resolve, reject) => {
          const el = document.createElement('script');
          el.src = `js/${name}.js`;
          el.async = false; // each one needs the one before it
          el.onload = resolve;
          el.onerror = () => reject(new Error(`could not load ${el.src}`));
          document.head.append(el);
        }),
    ),
  );

const MOMENTS = [39, 102, 252, 303, 516]; // seconds of the velvet's own clock

let stage = null;
async function startStage() {
  try {
    if (!AFC.stage) await loadStage();
    const { createStage } = AFC.stage;
    stage = createStage(canvas, state, { reduce, lite });
    stage.warm();
    if (home && lite && reduce) paintStills();
    // The velvet never repeats, and some of its moments show more than others: every
    // inner page opens on a good one, and not all of them on the same.
    const opens = home ? 0 : MOMENTS[page.length % MOMENTS.length] - gsap.ticker.time;
    gsap.ticker.add((time) => stage.frame(time + opens));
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
        if (home && lite && reduce) paintStills();
      }, 120);
    });
  } catch (err) {
    console.warn('[AFC] WebGL unavailable, continuing without the 3D stage.', err);
    html.classList.add('no-webgl');
  }
}

// Phones with Reduce Motion: the first screen and the symbol are pictures of the
// page itself, so they scroll with it.
function paintStills() {
  const picture = (host, name) => {
    let el = host.querySelector(`:scope > .${name}`);
    if (!el) {
      el = document.createElement('canvas');
      el.className = `still ${name}`;
      host.prepend(el);
    }
    return el;
  };
  stage.still(picture(document.querySelector('.hero__open'), 'still--velvet'), 'velvet');
  stage.still(picture(document.querySelector('[data-slogan-win]'), 'still--window'), 'window');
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
// Written on each section by tools/build.mjs: data-velvet="amount from to", where
// from and to are the part of the width (0 to 1) in which it appears. On phones it
// covers the whole width, as faint as data-velvet-m says.
function chapters() {
  const set = (vars) => gsap.to(state, { ...vars, duration: reduce && !lite ? 0 : 1.4, ease: 'power2.inOut', overwrite: 'auto' });
  // The hero owns its own velvet (state.intensity); chapters stay at zero there,
  // also when the visitor jumps back to the top from far below.
  if (home) {
    ScrollTrigger.create({
      start: -1, // at 0 a trigger that starts at 0 doesn't count as active
      endTrigger: '.intro',
      end: 'top 62%',
      onToggle: (self) => {
        if (self.isActive) set({ chapter: 0, sideAmt: 0 });
      },
    });
  }
  document.querySelectorAll('main > *:not(.hero)').forEach((el) => {
    const [amount = 0, sideA = 0.5, sideB = 0.8] = (el.getAttribute('data-velvet') || '').split(' ').filter(Boolean).map(Number);
    const faint = Number(el.getAttribute('data-velvet-m')) || 0;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 62%',
      end: 'bottom 38%',
      onToggle: (self) => {
        if (!self.isActive) return;
        if (isMobile()) set({ chapter: faint, sideAmt: 0 });
        // With nothing to show, the side stays where it was while the velvet leaves.
        else set(amount ? { chapter: amount, sideAmt: 1, sideA, sideB } : { chapter: 0 });
      },
    });
  });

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
if (home && lite && !reduce) {
  const heroEl = document.querySelector('.hero');
  const place = () => {
    state.past = window.scrollY > heroEl.offsetTop + heroEl.offsetHeight;
    heroEl.classList.toggle('is-past', state.past);
  };
  window.addEventListener('scroll', place, { passive: true });
  place();
}

/* ---------- The place where the home page was left ---------- */
// Its story changes the length of the page, so the browser can't bring the visitor
// back by itself: the section and the distance into it are kept for the back button.
const PLACE = 'afc-home-place';
const sections = home ? [...document.querySelectorAll('main > section, .footer')] : [];
if (home) {
  window.addEventListener('pagehide', () => {
    const at = sections.findLastIndex((el) => !el.hidden && el.getBoundingClientRect().top <= window.innerHeight * 0.4);
    try {
      if (at < 1) sessionStorage.removeItem(PLACE);
      else sessionStorage.setItem(PLACE, JSON.stringify([at, Math.round(-sections[at].getBoundingClientRect().top)]));
    } catch (e) {
      /* private mode */
    }
  });
}
function placeLeft() {
  if (!goingBack) return null;
  try {
    const [at, into] = JSON.parse(sessionStorage.getItem(PLACE)) || [];
    return sections[at] ? { el: sections[at], into } : null;
  } catch (e) {
    return null;
  }
}

/* ---------- Boot ---------- */
async function bootHome() {
  chapters();
  const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : null;
  await Promise.all([fontsReady, startStage()]);
  if (stage) stage.frame(0);

  const left = placeLeft();
  const target = left?.el || (linked && document.querySelector(linked));
  await AFC.loader.runLoader({
    lang: getLang(),
    reduce,
    lite,
    skip: Boolean(target) || html.classList.contains('no-hello'),
    onReveal: () => {
      html.classList.remove('is-loading');
      ScrollTrigger.refresh();
      lenis?.start();
      if (!target) {
        hero.entrance();
        return;
      }
      hero.finish();
      const y = target.getBoundingClientRect().top + window.scrollY + (left?.into || 0);
      if (lenis) {
        lenis.resize(); // it still knows the page as short as it was before the story was set up
        lenis.scrollTo(y, { immediate: true, force: true });
      } else window.scrollTo({ top: y, behavior: 'instant' });
      ScrollTrigger.update();
    },
  });
}

async function bootPage() {
  if (document.fonts) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]);
  // The sections written by script are on the page now: a link to one of them can be followed.
  if (linked && !goingBack) document.querySelector(linked)?.scrollIntoView({ behavior: 'instant' });
  ScrollTrigger.refresh();
  if (!wantsStage) return;
  if (document.readyState !== 'complete') await new Promise((r) => window.addEventListener('load', r, { once: true }));
  const symbol = document.querySelector('[data-symbol]');
  if (symbol) state.winEl = symbol;
  await startStage();
  if (!stage) return;
  chapters(); // only now, so the velvet comes in gently instead of appearing at once
  if (symbol) gsap.to(state, { symForm: 1, duration: reduce ? 0 : 2.4, ease: 'none' });
}

if (home) bootHome();
else bootPage();
})();
