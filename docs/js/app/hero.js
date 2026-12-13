(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

/*
 * Close your eyes → imagine → the spark → open your eyes on the slogan.
 * One pinned, scrubbed timeline (0 → 1). The WebGL stage reads `state`;
 * the DOM layers get the same eyelid shape as a CSS mask.
 *
 * On phones (`lite`) the same timeline plays by itself instead of being tied
 * to the finger: the first swipe starts it. Touch scrolling runs apart from
 * the page's scripts, so a tied animation always arrives late and shakes. The
 * masks and blurs, which a phone repaints in full every frame, become fades.
 */

/** Seconds the story takes on phones, from the first swipe to the slogan. */
const STORY = 5.9;
/** Where each idea appears on a narrow screen (% of width, % of height from the
 *  centre): one after another land far apart, so two never share a line. */
const PHONE_SPOTS = [[-10, -22], [8, 12], [-4, -11], [9, 27], [-8, -31], [0, 4]];

const unit = (value, size) => (parseFloat(value) || 0) * size * 0.01;

function setEyeMask(el, eye) {
  if (eye >= 0.999) {
    el.style.maskImage = '';
    el.style.webkitMaskImage = '';
    return;
  }
  const ry = Math.max(eye * 75, 0.01).toFixed(3);
  const feather = 0.2 + (0.03 - 0.2) * eye; // matches the shader
  const solid = ((1 - feather) * 100).toFixed(2);
  const v = `radial-gradient(ellipse 75% ${ry}% at 50% 50%, #000 ${solid}%, transparent 100%)`; // taste-skill-ignore: the eyelid mask (an alpha mask, not a fill)
  el.style.maskImage = v;
  el.style.webkitMaskImage = v;
}

function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  return [...el.querySelectorAll('.w')];
}

function initHero({ state, reduce, lite = false }) {
  const hero = document.querySelector('.hero');
  const pin = hero.querySelector('.hero__pin');
  const open = hero.querySelector('.hero__open');
  const poster = hero.querySelector('.hero__poster');
  const foot = hero.querySelector('.hero__foot');
  const lead = hero.querySelector('.mind__lead');
  const ideas = [...hero.querySelectorAll('.mind__idea')];
  const sloganWrap = hero.querySelector('.hero__slogan');
  const lines = [...sloganWrap.querySelectorAll('.slogan__line')];
  const actions = sloganWrap.querySelector('.slogan__actions');
  const nav = document.querySelector('[data-nav]');
  state.winEl = hero.querySelector('[data-slogan-win]');

  if (reduce && lite) {
    // Still pages on a phone: the pictures belong to the page (see paintStills in main.js).
    Object.assign(state, { eye: 1, intensity: 0, symForm: 0, dock: 0, winAmt: 0, winEl: null });
    return { entrance: () => {}, finish: () => {} };
  }
  if (reduce) {
    // Still pages: the velvet fills the first screen, then only the slogan's window.
    Object.assign(state, { eye: 1, intensity: 1, symForm: 1, dock: 1, winAmt: 1, winOpen: 1, winScale: 1 });
    const apply = () => {
      const end = open.offsetTop + open.offsetHeight * 0.7;
      state.intensity = window.scrollY < end ? 1 : 0;
    };
    window.addEventListener('scroll', apply, { passive: true });
    window.addEventListener('resize', apply);
    apply();
    return { entrance: () => {}, finish: () => {} };
  }

  const blur = (px) => (lite ? {} : { filter: `blur(${px}px)` });
  // Keeps a floating idea inside a narrow screen, whole.
  const within = (el, x) => {
    const room = Math.max(0, (window.innerWidth - el.offsetWidth) / 2 - 14);
    return lite ? Math.max(-room, Math.min(room, x)) : x;
  };

  gsap.set(lead, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
  const depth = lite ? -520 : -2600;
  const spotOf = (el, i) => {
    const [x, y] = lite
      ? PHONE_SPOTS[i % PHONE_SPOTS.length]
      : [el.style.getPropertyValue('--x'), el.style.getPropertyValue('--y')];
    return { x: within(el, unit(x, window.innerWidth)), y: unit(y, window.innerHeight) };
  };
  const placeIdeas = () => ideas.forEach((el, i) => gsap.set(el, spotOf(el, i)));
  ideas.forEach((el, i) => {
    gsap.set(el, { xPercent: -50, yPercent: -50, ...spotOf(el, i), z: depth, autoAlpha: 0 });
  });

  const tl = gsap.timeline({
    paused: lite,
    defaults: { ease: 'none' },
    onUpdate: lite
      ? undefined
      : () => {
          setEyeMask(open, state.eye);
          setEyeMask(sloganWrap, state.eye);
        },
  });

  // 1: The eyes close
  tl.fromTo(foot, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 26, duration: 0.07, ease: 'power1.in' }, 0.02);
  tl.fromTo(
    poster,
    { ...blur(0), opacity: 1, scale: 1 },
    { ...blur(14), opacity: lite ? 0 : 0.3, scale: 0.965, duration: lite ? 0.14 : 0.18, ease: 'power1.in' },
    0.04,
  );
  tl.fromTo(state, { eye: 1 }, { eye: 0, duration: 0.18, ease: 'power2.inOut' }, 0.04);
  tl.fromTo(nav, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.07 }, 0.1);
  tl.fromTo(state, { phos: 0 }, { phos: 1, duration: 0.09 }, 0.15);
  tl.set(open, lite ? { autoAlpha: 0, display: 'none' } : { autoAlpha: 0 }, 0.23);
  tl.set(state, { intensity: 0 }, 0.27);

  // 2: Imagine: words drift out of the dark, and are gone before the spark
  tl.fromTo(
    lead,
    { autoAlpha: 0, y: 18, ...blur(8) },
    { autoAlpha: 1, y: 0, ...blur(0), duration: 0.06, ease: 'power2.out', immediateRender: false },
    0.22,
  );
  tl.to(lead, { autoAlpha: 0, y: -16, ...blur(8), duration: 0.05, ease: 'power1.in' }, 0.31);
  ideas.forEach((el, i) => {
    tl.to(
      el,
      {
        keyframes: {
          '0%': { z: depth, autoAlpha: 0, ...blur(6) },
          [lite ? '22%' : '28%']: { autoAlpha: 1, ...blur(0) },
          // On a narrow screen each idea fades before it grows past the edges.
          [lite ? '66%' : '76%']: { autoAlpha: 1, ...blur(0) },
          '100%': { z: lite ? 0 : 700, autoAlpha: 0, ...blur(6) },
        },
        duration: lite ? 0.135 : 0.19,
        ease: 'none',
      },
      lite ? 0.25 + i * 0.044 : 0.26 + i * 0.034,
    );
  });

  // 3: The spark: the orange node, then the symbol assembles
  tl.fromTo(state, { symForm: 0 }, { symForm: 1, duration: 0.2 }, 0.58);
  tl.to(state, { phos: 0.3, duration: 0.1 }, 0.58);

  // 4: The symbol heads for its place in the sentence as the eyes open on it
  tl.set(state, { winAmt: 1 }, 0.72);
  tl.set(sloganWrap, { autoAlpha: 1 }, 0.735);
  tl.fromTo(state, { dock: 0 }, { dock: 1, duration: 0.14, ease: 'power2.inOut' }, 0.74);
  tl.fromTo(state, { eye: 0 }, { eye: 1, duration: 0.14, ease: 'power2.inOut', immediateRender: false }, 0.76);
  tl.fromTo(
    state,
    { winOpen: 0, winScale: 1.14 },
    { winOpen: 1, winScale: 1, duration: 0.13, ease: 'power3.out' },
    0.82,
  );
  lines.forEach((line, i) => {
    tl.fromTo(
      line,
      { yPercent: 45, autoAlpha: 0, ...blur(10) },
      { yPercent: 0, autoAlpha: 1, ...blur(0), duration: 0.1, ease: 'power3.out' },
      0.8 + i * 0.035,
    );
  });
  tl.fromTo(actions, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.07, ease: 'power2.out' }, 0.9);
  tl.to(nav, { autoAlpha: 1, duration: 0.06 }, 0.86);
  tl.to({}, { duration: 0.05 }, 0.95);

  let begin = () => {};
  let finish = () => {};
  if (lite) {
    tl.timeScale(1 / STORY);
    begin = () => {
      if (tl.progress() > 0) return;
      // Measured again here: the typeface, the language or the turn of the phone may have changed their widths.
      placeIdeas();
      tl.play();
    };
    // Leaving early, or arriving further down the page, settles on the slogan.
    finish = () => {
      if (tl.progress() < 1) tl.progress(1).pause();
    };
    const onFirstScroll = () => {
      if (window.scrollY < 12) return;
      window.removeEventListener('scroll', onFirstScroll);
      begin();
    };
    window.addEventListener('scroll', onFirstScroll, { passive: true });
    // With the story told, the next swipe moves the page: no empty stretch to cross.
    const settle = () => {
      const seen = window.scrollY + window.innerHeight;
      if (seen >= hero.offsetHeight) return;
      hero.style.height = `${seen}px`;
      ScrollTrigger.refresh(true);
    };
    tl.eventCallback('onComplete', () => {
      if (!ScrollTrigger.isScrolling()) {
        settle();
        return;
      }
      const rest = () => {
        ScrollTrigger.removeEventListener('scrollEnd', rest);
        settle();
      };
      ScrollTrigger.addEventListener('scrollEnd', rest);
    });
    let width = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      if (hero.style.height) hero.style.height = '100svh';
    });
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && window.scrollY > 0) finish();
    }).observe(pin);
  } else {
    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 3.2)}`,
      pin,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      animation: tl,
    });
  }

  // First appearance, as the loader's panels lift
  function entrance() {
    const words = splitWords(poster);
    gsap.fromTo(
      words,
      { yPercent: 55, autoAlpha: 0, ...blur(10) },
      { yPercent: 0, autoAlpha: 1, ...blur(0), duration: 1.4, ease: 'expo.out', stagger: 0.1, delay: 0.15 },
    );
    gsap.fromTo(
      foot.children,
      { y: 24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', stagger: 0.09, delay: 0.5 },
    );
    gsap.fromTo(state, { zoom: 1.35 }, { zoom: 1, duration: 2.8, ease: 'expo.out' });
    // Nobody should miss the story for waiting: it also starts on its own.
    if (lite) gsap.delayedCall(4.5, begin);
  }

  return { entrance, finish };
}

AFC.hero = { initHero };
})();
