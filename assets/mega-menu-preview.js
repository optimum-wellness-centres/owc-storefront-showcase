/* Mega-menu merchandising rail: swaps the right-hand product pair to match
   a hovered/focused category link's own collection, using data-preview-*
   attributes populated server-side in snippets/header-mega-menu-link.liquid
   (no fetch, no eager image loading - only the hovered pair's image is ever
   requested). Enhancement only: every panel already renders a full static
   default pair server-side, so nothing breaks if this script doesn't run. */
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const HOVER_DELAY = 150;
  const LEAVE_DELAY = 150;

  function captureDefaults(rail) {
    const eyebrowEl = rail.querySelector('[data-rail-eyebrow]');
    const slots = Array.from(rail.querySelectorAll('.dropdown-panel__rail-product[data-rail-slot]')).map((el) => {
      const image = el.querySelector('img');
      return {
        el,
        image,
        href: el.getAttribute('href'),
        imageSrc: image ? image.getAttribute('src') : '',
        imageSrcset: image ? image.getAttribute('srcset') : '',
        title: el.querySelector('[data-rail-title]')?.textContent || '',
        price: el.querySelector('[data-rail-price]')?.textContent || '',
        brand: el.querySelector('[data-rail-brand]')?.textContent || '',
      };
    });
    return { eyebrow: eyebrowEl ? eyebrowEl.textContent : '', slots };
  }

  function setSlotText(slot, selector, text) {
    const el = slot.el.querySelector(selector);
    if (el) el.textContent = text || '';
  }

  function showPreview(rail, slots, link) {
    const eyebrowEl = rail.querySelector('[data-rail-eyebrow]');
    const eyebrowText = link.getAttribute('data-preview-eyebrow');
    if (eyebrowEl && eyebrowText) eyebrowEl.textContent = eyebrowText;

    slots.forEach((slot, index) => {
      const n = index + 1;
      const image = link.getAttribute(`data-preview-${n}-image`);
      const href = link.getAttribute(`data-preview-${n}-url`);
      if (!image || !href) return;

      slot.el.setAttribute('href', href);
      if (slot.image) {
        slot.image.removeAttribute('srcset');
        slot.image.setAttribute('src', image);
      }
      setSlotText(slot, '[data-rail-title]', link.getAttribute(`data-preview-${n}-title`));
      setSlotText(slot, '[data-rail-price]', link.getAttribute(`data-preview-${n}-price`));
      setSlotText(slot, '[data-rail-brand]', link.getAttribute(`data-preview-${n}-brand`));
    });
  }

  function restoreDefaults(rail, defaults) {
    const eyebrowEl = rail.querySelector('[data-rail-eyebrow]');
    if (eyebrowEl) eyebrowEl.textContent = defaults.eyebrow;

    defaults.slots.forEach((slot) => {
      slot.el.setAttribute('href', slot.href);
      if (slot.image) {
        slot.image.setAttribute('src', slot.imageSrc);
        if (slot.imageSrcset) slot.image.setAttribute('srcset', slot.imageSrcset);
      }
      setSlotText(slot, '[data-rail-title]', slot.title);
      setSlotText(slot, '[data-rail-price]', slot.price);
      setSlotText(slot, '[data-rail-brand]', slot.brand);
    });
  }

  function initPanel(panel) {
    const rail = panel.querySelector('[data-mega-menu-rail]');
    if (!rail) return;

    const defaults = captureDefaults(rail);
    const slots = Array.from(rail.querySelectorAll('.dropdown-panel__rail-product[data-rail-slot]')).map((el) => ({
      el,
      image: el.querySelector('img'),
    }));
    if (!slots.length) return;

    let hoverTimer;
    let leaveTimer;
    let activeLink = null;

    function activate(link) {
      if (link === activeLink) return;
      activeLink = link;
      showPreview(rail, slots, link);
    }

    function scheduleRestore() {
      clearTimeout(hoverTimer);
      leaveTimer = setTimeout(() => {
        activeLink = null;
        restoreDefaults(rail, defaults);
      }, LEAVE_DELAY);
    }

    panel.addEventListener('mouseover', (event) => {
      const link = event.target.closest('[data-mega-menu-preview-link]');
      if (!link || !panel.contains(link)) return;

      clearTimeout(leaveTimer);
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => activate(link), HOVER_DELAY);
    });

    panel.addEventListener('focusin', (event) => {
      const link = event.target.closest('[data-mega-menu-preview-link]');
      if (!link) return;
      clearTimeout(leaveTimer);
      clearTimeout(hoverTimer);
      activate(link);
    });

    panel.addEventListener('mouseleave', scheduleRestore);

    panel.addEventListener('focusout', (event) => {
      if (panel.contains(event.relatedTarget)) return;
      scheduleRestore();
    });
  }

  function init() {
    document.querySelectorAll('.dropdown-panel[data-animated-details-target]').forEach(initPanel);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
