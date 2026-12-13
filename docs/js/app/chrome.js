(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const { t, onLangChange } = AFC.i18n;
const { CONTACT, whatsappHref, mailHref } = AFC.config;
const { esc } = AFC.mock;

/* ------------------------------------------------------------------
   Contact links: every [data-wa] opens WhatsApp with a written message
   ------------------------------------------------------------------ */
function initContact() {
  const apply = () => {
    document.querySelectorAll('[data-wa]').forEach((a) => {
      const key = a.getAttribute('data-wa-msg') || 'contact';
      a.href = whatsappHref(AFC.services.message() || t(`wa.${key}`));
      if (CONTACT.whatsapp) {
        a.target = '_blank';
        a.rel = 'noopener';
        a.removeAttribute('data-scroll-to');
      } else {
        a.setAttribute('data-scroll-to', '#contact');
      }
    });

    const list = document.querySelector('[data-footer-links]');
    if (!list) return;
    const items = [];
    items.push({ label: t('footer.whatsapp'), href: whatsappHref(AFC.services.message() || t('wa.contact')), icon: 'i-chat', external: Boolean(CONTACT.whatsapp) });
    items.push({
      label: CONTACT.email || t('footer.email'),
      href: mailHref(),
      icon: 'i-mail',
      external: false,
    });
    CONTACT.socials.forEach((s) => {
      if (s.url || CONTACT.showPendingSocials) items.push({ label: s.label, href: s.url || '#contact', external: Boolean(s.url) });
    });
    list.innerHTML = items
      .map(
        (it) => `<li><a href="${esc(it.href)}"${it.external ? ' target="_blank" rel="noopener"' : ''}>${
          it.icon ? `<svg class="icon" aria-hidden="true"><use href="#${it.icon}"></use></svg>` : ''
        }<span>${esc(it.label)}</span></a></li>`,
      )
      .join('');
  };
  apply();
  onLangChange(apply);
  AFC.services.onListChange(apply);
}

/* ------------------------------------------------------------------
   Navigation: smooth anchors, solid bar after the hero, hide on the way
   down, show on the way up; the phone menu.
   ------------------------------------------------------------------ */
function initNav({ lenis, reduce, lite = false }) {
  const nav = document.querySelector('[data-nav]');
  const menu = document.querySelector('[data-menu]');
  const btn = document.querySelector('[data-menu-btn]');
  const btnLabel = btn?.querySelector('[data-i18n]');

  const scrollToTarget = (selector) => {
    if (selector === '#top') {
      lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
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
  function openMenu() {
    if (!menu || open) return;
    open = true;
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    btn.setAttribute('aria-expanded', 'true');
    btnLabel?.setAttribute('data-i18n', 'nav.close');
    if (btnLabel) btnLabel.textContent = t('nav.close');
    lenis ? lenis.stop() : document.documentElement.classList.add('is-locked');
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

  // Solid / hidden states
  const hero = document.querySelector('.hero');
  let lastY = window.scrollY;
  const onScroll = (y) => {
    // On phones the bar turns solid as soon as the slogan starts to leave, so the
    // sentence never slides under see-through links.
    // Still pages have no pinned hero: there the text moves from the first swipe.
    const heroEnd = lite && reduce ? 0 : hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight * (lite ? 1 : 0.5) : 600;
    const pastHero = y > heroEnd + (lite ? 12 : 0);
    nav.classList.toggle('is-solid', pastHero);
    const goingDown = y > lastY + 2;
    const goingUp = y < lastY - 2;
    if (pastHero && goingDown && !open) nav.classList.add('is-hidden');
    else if (goingUp || !pastHero) nav.classList.remove('is-hidden');
    lastY = y;
  };
  if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
  else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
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
