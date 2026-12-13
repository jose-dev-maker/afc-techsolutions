(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const { GREETINGS, HELLO } = AFC.data;
const { INTRO } = AFC.config;

/*
 * The intro: "hello" in many languages, each word rising in as the last one
 * leaves upward, settling on the visitor's language; then five panels lift
 * one after another from the right, like a staircase, uncovering the site.
 * Click, any key or a scroll skips straight to the lift.
 */

const put = (el, w) => {
  el.textContent = w.t;
  el.lang = w.lang;
  el.dir = w.dir || 'ltr';
  el.classList.toggle('is-joined', Boolean(w.joined));
};

function runLoader({ lang = 'en', reduce = false, lite = false, skip: direct = false, onReveal } = {}) {
  const root = document.querySelector('.loader');
  // A link straight to a section (…/#apps) opens there, without the hello.
  if (!root || direct) {
    root?.remove();
    onReveal?.();
    return Promise.resolve();
  }
  const panels = root.querySelectorAll('.loader__panel');
  const slots = [...root.querySelectorAll('.loader__word')];
  const final = HELLO[lang] || HELLO.en;
  const other = lang === 'es' ? HELLO.en : HELLO.es;
  // Phones get a shorter hello, and only the last word when coming back.
  let seen = false;
  try {
    seen = lite && sessionStorage.getItem('afc-hello') === '1';
    sessionStorage.setItem('afc-hello', '1');
  } catch (e) {
    /* private mode */
  }
  const words = seen ? [final] : [other, ...(lite ? GREETINGS.slice(0, (INTRO || {}).movil ?? 4) : GREETINGS), final];
  // Blurring words is expensive on phones; there they only rise and fade.
  const blur = (px) => (lite ? {} : { filter: `blur(${px}px)` });

  return new Promise((resolve) => {
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      onReveal?.();
    };
    const listeners = [];
    const on = (type, fn, opts) => {
      window.addEventListener(type, fn, opts);
      listeners.push([type, fn, opts]);
    };
    const finish = () => {
      listeners.forEach(([type, fn, opts]) => window.removeEventListener(type, fn, opts));
      root.remove();
      resolve();
    };

    if (reduce) {
      put(slots[0], final);
      gsap
        .timeline({ onComplete: finish })
        .to(slots[0], { autoAlpha: 1, duration: 0.3 })
        .call(reveal, null, 0.9)
        .to(root, { autoAlpha: 0, duration: 0.45 }, 0.9);
      return;
    }

    // How long each word holds (seconds, from js/contenido/config.js → INTRO):
    // a first word to settle in, an even run, the two before the last a touch
    // slower, and the visitor's own word held longest before the panels lift.
    const speed = Object.assign({ primera: 0.75, palabra: 0.42, ultima: 0.95, cambio: 0.5 }, INTRO || {});
    const last = words.length - 1;
    const hold = (i) => {
      if (i === 0) return speed.primera;
      if (i === last) return speed.ultima;
      return i >= last - 2 ? speed.palabra * 1.15 : speed.palabra;
    };
    const tl = gsap.timeline({ onComplete: finish });

    put(slots[0], words[0]);
    tl.fromTo(
      slots[0],
      { yPercent: 70, autoAlpha: 0, ...blur(4) },
      { yPercent: 0, autoAlpha: 1, ...blur(0), duration: 0.7, ease: 'expo.out' },
      0.2,
    );

    let at = 0.2 + hold(0);
    let cur = 0;
    for (let i = 1; i < words.length; i++) {
      const out = slots[cur];
      const inn = slots[1 - cur];
      const w = words[i];
      tl.call(() => put(inn, w), null, at);
      tl.to(
        out,
        { yPercent: -70, autoAlpha: 0, ...blur(4), duration: speed.cambio * 0.85, ease: 'power2.inOut' },
        at,
      );
      tl.fromTo(
        inn,
        { yPercent: 70, autoAlpha: 0, ...blur(4) },
        { yPercent: 0, autoAlpha: 1, ...blur(0), duration: speed.cambio, ease: 'expo.out', immediateRender: false },
        at + speed.cambio * 0.15,
      );
      cur = 1 - cur;
      at += hold(i);
    }

    tl.addLabel('lift', at);
    tl.to(slots, { yPercent: -70, autoAlpha: 0, ...blur(4), duration: 0.4, ease: 'power2.inOut' }, 'lift');
    tl.call(reveal, null, 'lift+=0.12');
    tl.to(
      panels,
      { yPercent: -100, duration: 0.9, ease: 'expo.inOut', stagger: { each: 0.07, from: 'end' } },
      'lift+=0.04',
    );

    const skip = () => {
      if (tl.time() < tl.labels.lift - 0.05) tl.seek('lift', false);
    };
    on('pointerdown', skip);
    on('keydown', skip);
    on('wheel', skip, { passive: true });
    on('touchmove', skip, { passive: true });
  });
}

AFC.loader = { runLoader };
})();
