/* Header nav panel behavior:
   1. Keeps desktop dropdowns flush with the visible viewport bottom.
   2. Adds hover opening for fine-pointer devices. Click/tap behavior remains
      owned by AnimatedDetails in global.js. */
(() => {
  const header = document.getElementById('site-header');
  const getOpenPanel = () =>
    header?.querySelector('.site-header__inline-menu-item animated-details.is-open .dropdown-panel');

  const measurePanel = () => {
    if (!header) return;

    const viewport = window.visualViewport;
    const viewportHeight = viewport ? viewport.height : document.documentElement.clientHeight;
    const viewportBottom = viewport ? viewport.offsetTop + viewport.height : viewportHeight;
    const headerBottom = header.getBoundingClientRect().bottom;
    const height = Math.max(0, Math.min(viewportHeight, viewportBottom - headerBottom));

    document.documentElement.style.setProperty('--nav-panel-height', `${height}px`);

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

  let measureFrame;
  const scheduleMeasurement = () => {
    window.cancelAnimationFrame(measureFrame);
    measureFrame = window.requestAnimationFrame(measurePanel);
  };

  const scheduleMeasurementWhenClosed = () => {
    if (!getOpenPanel()) scheduleMeasurement();
  };

  measurePanel();
  window.addEventListener('load', scheduleMeasurement);
  window.addEventListener('resize', scheduleMeasurement);
  window.addEventListener('scroll', scheduleMeasurementWhenClosed, { passive: true });
  window.visualViewport?.addEventListener('resize', scheduleMeasurement);
  window.visualViewport?.addEventListener('scroll', scheduleMeasurementWhenClosed);

  if (header && window.ResizeObserver) {
    new ResizeObserver(scheduleMeasurement).observe(header);
  }

  header?.addEventListener(
    'wheel',
    (event) => {
      const openPanel = getOpenPanel();
      if (!openPanel || event.ctrlKey || event.deltaY === 0) return;

      const scrollContainer = openPanel.querySelector('[data-dropdown-scroll]') || openPanel;
      scrollContainer.scrollTop += event.deltaY;
      event.preventDefault();
    },
    { passive: false }
  );

  document.addEventListener('focusin', (event) => {
    if (event.target.closest('#site-header')) scheduleMeasurement();
  });

  document.addEventListener('pointerdown', (event) => {
    if (event.target.closest('#site-header')) scheduleMeasurement();
  });

  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  customElements.whenDefined('animated-details').then(() => {
    document
      .querySelectorAll('.site-header__inline-menu-item')
      .forEach((item) => {
        const details = item.querySelector('animated-details');
        if (!details) return;

        let closeTimer;

        item.addEventListener('mouseenter', () => {
          clearTimeout(closeTimer);
          measurePanel();
          details.open();
          scheduleMeasurement();
        });

        item.addEventListener('mouseleave', () => {
          closeTimer = setTimeout(() => details.close(), 180);
        });
      });
  });
})();
