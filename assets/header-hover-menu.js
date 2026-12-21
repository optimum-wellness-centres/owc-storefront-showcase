/* AnimatedDetails owns click/tap, keyboard and dismissal. Watch its open
   state so the same sizing applies regardless of which input opened it. */
(() => {
  const PANEL_MAX_VIEWPORT_RATIO = 0.88;

  function updateScrollHints(column) {
    const { scrollTop, clientHeight, scrollHeight } = column;
    column.toggleAttribute('data-fade-top', scrollTop > 2);
    column.toggleAttribute('data-fade-bottom', scrollTop + clientHeight < scrollHeight - 2);
  }

  function watchPanel(header, panel) {
    // Freeze the cap as the announcement bar scrolls away. Only a real
    // resize or a new opening needs fresh measurements, never page scroll.
    const measure = () => {
      const viewportHeight = window.visualViewport?.height ?? document.documentElement.clientHeight;
      const bottom = viewportHeight * PANEL_MAX_VIEWPORT_RATIO;
      const rect = header.getBoundingClientRect();
      const height = Math.max(0, bottom - rect.bottom) + 'px';
      // Match the visible surface even if the user stopped mid-scroll.
      // Keep the open menu stable under the pointer until a resize.
      if (header.parentElement.classList.contains('header--float')) {
        const surface = getComputedStyle(header.parentElement, '::after');
        const scale = new DOMMatrixReadOnly(surface.transform);
        const panelWidth = rect.width - 2 * parseFloat(surface.left);
        const inset = Math.max(0, (rect.width - panelWidth * scale.a) / 2);
        panel.style.setProperty('--panel-inset', Math.round(inset) + 'px');
        panel.style.setProperty('--panel-lift', Math.min(2, inset) + 'px');
      }
      if (panel.style.getPropertyValue('--nav-panel-height') !== height) {
        panel.style.setProperty('--nav-panel-height', height);
      }
    };

    // ResizeObserver delivers initial sizes before paint, then just the
    // changed boxes. Only the open panel's columns need edge fades.
    const observer = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        if (target !== header) updateScrollHints(target);
      }
      if (entries.some(entry => entry.target === header)) measure();
    });
    observer.observe(header);
    const columns = panel.querySelectorAll('.dropdown-panel__navigation, .dropdown-panel__rail');
    const onScroll = event => updateScrollHints(event.currentTarget);
    columns.forEach(column => {
      observer.observe(column);
      column.addEventListener('scroll', onScroll, { passive: true });
    });
    const viewport = window.visualViewport || window;
    viewport.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      columns.forEach(column => column.removeEventListener('scroll', onScroll));
      viewport.removeEventListener('resize', measure);
    };
  }

  function enableHover(details) {
    const item = details.parentElement;
    let closeTimer;
    const open = () => {
      if (!details.classList.contains('is-open')) details.open();
    };

    // Moving links can cross a stationary pointer while the header floats.
    // Wait for actual pointer motion before treating that as a hover.
    item.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(closeTimer);
      item.addEventListener('pointermove', open, { once: true });
    });
    item.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      item.removeEventListener('pointermove', open);
      if (details.classList.contains('is-open')) {
        closeTimer = setTimeout(() => details.close(), 180);
      }
    });
  }

  function init(header) {
    if (!header) return;
    const menus = [...header.querySelectorAll('.site-header__inline-menu-item > animated-details')];
    if (!menus.length) return;

    let current;
    let stopWatching;
    const observer = new MutationObserver(() => {
      const next = menus.find(menu => menu.classList.contains('is-open'));
      if (next === current) return;
      stopWatching?.();
      current = next;
      stopWatching = next && watchPanel(header, next.querySelector('.dropdown-panel'));
    });

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    menus.forEach(menu => {
      observer.observe(menu, { attributeFilter: ['class'] });
      if (canHover) enableHover(menu);
    });

    if (window.Shopify?.designMode) {
      header.closest('.section--site-header')?.addEventListener('shopify:section:unload', () => {
        observer.disconnect();
        stopWatching?.();
      }, { once: true });
    }
  }

  init(document.getElementById('site-header'));
  if (window.Shopify?.designMode) {
    document.addEventListener('shopify:section:load', event => init(event.target.querySelector('#site-header')));
  }
})();
