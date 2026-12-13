(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const { t, onLangChange } = AFC.i18n;
const { CONTACT, whatsappHref, mailHref } = AFC.config;
const { PAGES } = AFC.data;
const { esc } = AFC.mock;

/* ------------------------------------------------------------------
   Contact links: every [data-wa] opens WhatsApp with a written message.
   Without a number in config.js they lead to the contact page.
   ------------------------------------------------------------------ */
/** WhatsApp, email and networks that already have their data in config.js. */
function channels() {
  const items = [];
  const message = AFC.services.message() || t('wa.contact');
  if (CONTACT.whatsapp) items.push({ label: `${t('footer.whatsapp')} ${CONTACT.whatsapp.replace(/ /g, '\u00a0')}`, href: whatsappHref(message), icon: 'i-chat', external: true });
  if (CONTACT.email) items.push({ label: CONTACT.email, href: mailHref(), icon: 'i-mail' });
  CONTACT.socials.forEach((s) => {
    if (s.url) items.push({ label: s.label, href: s.url, external: true });
  });
  return items;
}

const channelMarkup = (it) =>
  `<li><a href="${esc(it.href)}"${it.external ? ' target="_blank" rel="noopener"' : ''}>${
    it.icon ? `<svg class="icon" aria-hidden="true"><use href="#${it.icon}"></use></svg>` : ''
  }<span>${esc(it.label)}</span></a></li>`;

function initContact() {
  const footer = document.querySelector('[data-footer-links]');
  const direct = document.querySelector('[data-direct]');
  const apply = () => {
    if (CONTACT.whatsapp) {
      document.querySelectorAll('[data-wa]').forEach((a) => {
        a.href = whatsappHref(AFC.services.message() || t(`wa.${a.getAttribute('data-wa-msg') || 'contact'}`));
        a.target = '_blank';
        a.rel = 'noopener';
      });
    }
    const items = channels().map(channelMarkup).join('');
    if (footer) footer.innerHTML = `${items}<li><a href="${PAGES.contact}"><span>${esc(t('footer.form'))}</span></a></li>`;
    if (direct) {
      direct.hidden = !items;
      direct.querySelector('[data-direct-list]').innerHTML = items;
    }
  };
  apply();
  onLangChange(apply);
  AFC.services.onListChange(apply);
}

/* ------------------------------------------------------------------
   Navigation: the services panel, the phone menu, smooth anchors, and a bar
   that turns solid, hides on the way down and returns on the way up.
   ------------------------------------------------------------------ */
/** The services panel: opens with the pointer, with its button or with the keyboard. */
function initDrop() {
  const item = document.querySelector('[data-drop]');
  if (!item) return { close: () => {} };
  const btn = item.querySelector('[data-drop-btn]');
  let timer = 0;
  const set = (open) => {
    window.clearTimeout(timer);
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  const close = () => set(false);
  btn.addEventListener('click', () => set(!item.classList.contains('is-open')));
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    item.addEventListener('pointerenter', () => set(true));
    // A short wait, so a diagonal path to the panel doesn't close it.
    item.addEventListener('pointerleave', () => {
      timer = window.setTimeout(close, 180);
    });
  }
  item.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !item.contains(e.relatedTarget)) close();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!item.contains(e.target)) close();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !item.classList.contains('is-open')) return;
    const inside = item.contains(document.activeElement);
    close();
    if (inside) btn.focus();
  });
  return { close };
}

function initNav({ lenis = null, reduce = false, lite = false } = {}) {
  const nav = document.querySelector('[data-nav]');
  const menu = document.querySelector('[data-menu]');
  const btn = document.querySelector('[data-menu-btn]');
  const btnLabel = btn?.querySelector('[data-i18n]');
  const drop = initDrop();

  const scrollToTarget = (selector) => {
    if (selector === '#top') {
      lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    const target = document.querySelector(selector);
    if (!target) return;
    const space = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: -space });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    // The keyboard continues from where the eyes are.
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-scroll-to]');
    if (!a) return;
    const sel = a.getAttribute('data-scroll-to');
    if (!sel) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(sel);
  });

  // Phone menu
  let open = false;
  const behind = document.querySelectorAll('main, .footer');
  function openMenu() {
    if (!menu || open) return;
    open = true;
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    btn.setAttribute('aria-expanded', 'true');
    btnLabel?.setAttribute('data-i18n', 'nav.close');
    if (btnLabel) btnLabel.textContent = t('nav.close');
    lenis ? lenis.stop() : document.documentElement.classList.add('is-locked');
    behind.forEach((el) => {
      el.inert = true;
    });
    menu.querySelector('a')?.focus({ preventScroll: true });
  }
  function closeMenu() {
    if (!menu || !open) return;
    open = false;
    menu.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    btnLabel?.setAttribute('data-i18n', 'nav.menu');
    if (btnLabel) btnLabel.textContent = t('nav.menu');
    lenis ? lenis.start() : document.documentElement.classList.remove('is-locked');
    behind.forEach((el) => {
      el.inert = false;
    });
    window.setTimeout(() => {
      if (!open) menu.hidden = true;
    }, 280);
  }
  btn?.addEventListener('click', () => (open ? closeMenu() : openMenu()));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      closeMenu();
      btn.focus();
    }
  });
  // Coming back with the back button must not find the menu still open.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    closeMenu();
    drop.close();
  });

  // Solid / hidden states
  const hero = document.querySelector('.hero');
  let lastY = window.scrollY;
  const onScroll = (y) => {
    // On phones the bar turns solid as soon as the slogan starts to leave, so the
    // sentence never slides under see-through links.
    // Still pages have no pinned hero: there the text moves from the first swipe.
    const still = !hero || (lite && reduce);
    const heroEnd = still ? 0 : hero.offsetTop + hero.offsetHeight - window.innerHeight * (lite ? 1 : 0.5);
    const pastHero = y > heroEnd + (lite || !hero ? 12 : 0);
    nav.classList.toggle('is-solid', pastHero);
    const goingDown = y > lastY + 2;
    const goingUp = y < lastY - 2;
    if (pastHero && goingDown && !open) {
      nav.classList.add('is-hidden');
      drop.close();
    } else if (goingUp || !pastHero) nav.classList.remove('is-hidden');
    lastY = y;
  };
  if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
  else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  onScroll(window.scrollY); // a page reopened halfway starts with the solid bar
}

/* ------------------------------------------------------------------
   Entrances: parts of each section rise in once, staggered by --d
   ------------------------------------------------------------------ */
function initReveal() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.01 },
  );
  const scan = () => document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
  scan();
  return { scan };
}

AFC.chrome = { initContact, initNav, initReveal };
})();
