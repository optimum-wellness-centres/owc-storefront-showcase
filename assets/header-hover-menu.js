/* Header nav panel behavior (desktop pointer devices only):
   1. Opens dropdowns on hover — click/tap toggling from AnimatedDetails
      (global.js) still works; the close is delayed slightly so the pointer
      can travel from the nav item into the panel without it collapsing.
   2. Sizes the panel to end exactly at the hero banner's bottom edge. The
      hero's height is minmax(400px, 90vh) — content/viewport dependent —
      so no CSS constant can match it; measuring is the only exact way.
      Re-measured on resize (which browser zoom also triggers). */
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const measurePanel = () => {
    const header = document.getElementById('site-header');
    if (!header) return;

    const banner = document.querySelector('#MainContent .shopify-section:first-child .banner');
    if (banner) {
      const height = banner.getBoundingClientRect().bottom - header.getBoundingClientRect().bottom;
      if (height > 200) {
        document.documentElement.style.setProperty('--nav-panel-height', `${height}px`);
      }
    }

    // Align the panel's link column with the nav's first item, wherever
    // flex layout puts it (logo width, viewport size, and zoom all move it).
    const firstNavItem = header.querySelector('.site-header__inline-menu-item .site-header__link');
    if (firstNavItem) {
      const padLeft = firstNavItem.getBoundingClientRect().left;
      if (padLeft > 0) {
        document.documentElement.style.setProperty('--nav-panel-pad-left', `${padLeft}px`);
      }
    }
  };

  measurePanel();
  window.addEventListener('load', measurePanel);
  window.addEventListener('resize', measurePanel);

  customElements.whenDefined('animated-details').then(() => {
    document
      .querySelectorAll('.site-header__inline-menu-item')
      .forEach((item) => {
        const details = item.querySelector('animated-details');
        if (!details) return;

        let closeTimer;

        item.addEventListener('mouseenter', () => {
          clearTimeout(closeTimer);
          details.open();
        });

        item.addEventListener('mouseleave', () => {
          closeTimer = setTimeout(() => details.close(), 180);
        });
      });
  });
})();
