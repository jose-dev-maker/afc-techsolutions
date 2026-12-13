(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const gsap = window.gsap;
const { t, onLangChange } = AFC.i18n;
const { BUILDER, MOCK_COLORS } = AFC.data;
const { CONTACT, whatsappHref, mailHref } = AFC.config;
const { renderMock, slugify, esc } = AFC.mock;

/*
 * "Imagine it right here": the visitor picks a business, a mood, a colour
 * and a name, sees a sketch of their website, and sends it to AFC with the
 * message already written.
 */
function initBuilder({ reduce, lite = false }) {
  const section = document.querySelector('.builder');
  const form = document.querySelector('[data-builder-form]');
  if (!section || !form) return { applyPreset: () => {} };
  const host = section.querySelector('[data-builder-mock]');
  const urlEl = section.querySelector('[data-builder-url]');
  const nameInput = form.querySelector('[data-builder-name]');
  const waBtn = form.querySelector('[data-builder-wa]');
  const mailBtn = form.querySelector('[data-builder-mail]');
  const browser = section.querySelector('[data-browser]');
  const object = section.querySelector('[data-builder-object]');
  const st = { ...BUILDER.defaults };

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
    for (const [el, ok] of [
      [waBtn, CONTACT.whatsapp],
      [mailBtn, CONTACT.email],
    ]) {
      if (ok) {
        el.target = '_blank';
        el.rel = 'noopener';
        el.removeAttribute('data-scroll-to');
      } else {
        el.removeAttribute('target');
        el.setAttribute('data-scroll-to', '#contact');
      }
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

  // The object leans toward the pointer and settles with the scroll.
  gsap.set(browser, lite ? { rotationZ: -1.5 } : { rotationX: 5, rotationY: -6, rotationZ: -2.5 });
  if (!reduce && !lite) {
    gsap.fromTo(
      object,
      { y: 90 },
      { y: -40, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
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
  }

  function applyPreset(preset) {
    Object.assign(st, preset);
    nameInput.value = st.name || '';
    form.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.checked = st[input.name] === input.value;
    });
    update(true);
  }

  return { applyPreset };
}

AFC.builder = { initBuilder };
})();
