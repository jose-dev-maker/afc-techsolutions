(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const { t, onLangChange } = AFC.i18n;
const { BUILDER, MOCK_COLORS, PAGES, PROJECTS } = AFC.data;
const { CONTACT, whatsappHref, mailHref } = AFC.config;
const { renderMock, slugify, esc, ideaHref } = AFC.mock;

/*
 * "Imagine it right here": the visitor picks a business, a mood, a colour
 * and a name, sees a sketch of their website, and sends it to AFC with the
 * message already written. The home page has a window that shows a few ideas
 * by itself (initTeaser) and leads to the page where they are made.
 */

/** The window leans toward the pointer and settles with the scroll. */
function float(section, { reduce, lite }) {
  const browser = section.querySelector('[data-browser]');
  gsap.set(browser, lite ? { rotationZ: -1.5 } : { rotationX: 5, rotationY: -6, rotationZ: -2.5 });
  if (reduce || lite) return;
  // Only a window further down the page drifts; one on the first screen stays put.
  if (section.offsetTop > 300) {
    gsap.fromTo(
      section.querySelector('[data-builder-object]'),
      { y: 90 },
      { y: -40, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  }
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const rx = gsap.quickTo(browser, 'rotationX', { duration: 0.9, ease: 'power3' });
  const ry = gsap.quickTo(browser, 'rotationY', { duration: 0.9, ease: 'power3' });
  section.addEventListener('pointermove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    ry(-6 + x * 12);
    rx(5 - y * 8);
  });
  section.addEventListener('pointerleave', () => {
    rx(5);
    ry(-6);
  });
}

/** The idea written in the address (…/imagine.html?b=shop&m=calm&c=gold&n=Nube), if any. */
function ideaFromAddress() {
  const q = new URLSearchParams(window.location.search);
  const idea = {};
  for (const [key, param, options] of [
    ['business', 'b', BUILDER.business],
    ['mood', 'm', BUILDER.mood],
    ['color', 'c', BUILDER.color],
  ]) {
    if (options.includes(q.get(param))) idea[key] = q.get(param);
  }
  if (q.get('n')) idea.name = q.get('n').slice(0, 28);
  return idea;
}
function initBuilder({ reduce = false, lite = false } = {}) {
  const section = document.querySelector('.builder');
  const form = document.querySelector('[data-builder-form]');
  if (!section || !form) return;
  const host = section.querySelector('[data-builder-mock]');
  const urlEl = section.querySelector('[data-builder-url]');
  const nameInput = form.querySelector('[data-builder-name]');
  const waBtn = form.querySelector('[data-builder-wa]');
  const mailBtn = form.querySelector('[data-builder-mail]');
  const browser = section.querySelector('[data-browser]');
  const st = { ...BUILDER.defaults, ...ideaFromAddress() };
  nameInput.value = st.name;

  const chip = (group, id, label) =>
    `<label class="chip"><input type="radio" name="${group}" value="${id}"${st[group] === id ? ' checked' : ''}><span>${esc(label)}</span></label>`;
  const swatch = (id, label) =>
    `<label class="swatch" title="${esc(label)}"><input type="radio" name="color" value="${id}" aria-label="${esc(label)}"${
      st.color === id ? ' checked' : ''
    }><span style="--c:${MOCK_COLORS[id]}"></span></label>`;

  function renderOptions() {
    form.querySelector('[data-options="business"]').innerHTML = BUILDER.business
      .map((id) => chip('business', id, t(`builder.businesses.${id}`)))
      .join('');
    form.querySelector('[data-options="mood"]').innerHTML = BUILDER.mood.map((id) => chip('mood', id, t(`builder.moods.${id}`))).join('');
    form.querySelector('[data-options="color"]').innerHTML = BUILDER.color.map((id) => swatch(id, t(`builder.colors.${id}`))).join('');
  }

  function updateLinks() {
    const name = st.name.trim() || t('builder.defaultName');
    const vars = {
      mood: t(`builder.moods.${st.mood}`).toLowerCase(),
      business: t(`builder.businessesInline.${st.business}`),
      name,
      color: t(`builder.colors.${st.color}`).toLowerCase(),
    };
    const msg = t('builder.message', vars);
    waBtn.href = whatsappHref(msg);
    mailBtn.href = mailHref(t('builder.mailSubject', vars), msg);
    // With no number yet, the contact form opens with the idea written in it
    // (without its greeting: the form writes its own).
    const idea = `${PAGES.contact}?${new URLSearchParams({ idea: msg.replace(/^[^!]*!\s*/, '') })}`;
    if (!CONTACT.email) mailBtn.hidden = true;
    if (CONTACT.whatsapp) {
      waBtn.target = '_blank';
      waBtn.rel = 'noopener';
    } else {
      waBtn.href = idea;
    }
  }

  function update(animate) {
    renderMock(host, st, { animate });
    urlEl.textContent = `${slugify(st.name || t('builder.defaultName'))}.com`;
    updateLinks();
    if (animate && !reduce) {
      browser.classList.remove('is-pulse');
      void browser.offsetWidth;
      browser.classList.add('is-pulse');
    }
  }

  form.addEventListener('change', (e) => {
    const el = e.target;
    if (el.type === 'radio' && el.name in st) {
      st[el.name] = el.value;
      update(true);
    }
  });
  let typing;
  nameInput.addEventListener('input', () => {
    st.name = nameInput.value;
    window.clearTimeout(typing);
    typing = window.setTimeout(() => update(false), 60);
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  onLangChange(() => {
    renderOptions();
    update(false);
  });
  renderOptions();
  update(false);

  float(section, { reduce, lite });
}

/** The home page: the same window, going through a few ideas while it is on screen. */
function initTeaser({ reduce = false, lite = false } = {}) {
  const link = document.querySelector('[data-teaser]');
  if (!link) return;
  const section = link.closest('.builder');
  const host = link.querySelector('[data-builder-mock]');
  const urlEl = link.querySelector('[data-builder-url]');
  const ideas = PROJECTS.filter((p) => p.preset && p.phone !== false).map((p) => p.preset);
  let at = 0;
  let timer = 0;
  const show = (animate) => {
    const idea = ideas[at];
    renderMock(host, idea, { animate });
    urlEl.textContent = `${slugify(idea.name)}.com`;
    link.href = ideaHref(idea);
  };
  show(false);
  onLangChange(() => show(false));
  float(section, { reduce, lite });
  if (reduce) return;
  new IntersectionObserver(
    ([entry]) => {
      window.clearInterval(timer);
      if (!entry.isIntersecting) return;
      timer = window.setInterval(() => {
        at = (at + 1) % ideas.length;
        show(true);
      }, 2600);
    },
    { threshold: 0.35 },
  ).observe(link);
}

AFC.builder = { initBuilder, initTeaser };
})();
