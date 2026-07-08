function initCategoryCarousels() {
  document
    .querySelectorAll('.cat-carousel__swiper:not([data-cc-bound])')
    .forEach((swiperEl) => {
      swiperEl.setAttribute('data-cc-bound', 'true');

      swiperEl.querySelectorAll('[data-cat-carousel-card]').forEach((card) => {
        card.addEventListener('click', (event) => {
          const slide = card.closest('swiper-slide');
          const swiper = swiperEl.swiper;
          if (!slide || !swiper) return;

          // First click on a non-centered card just centers it; only a click
          // on the already-active card should navigate.
          if (!slide.classList.contains('swiper-slide-active')) {
            event.preventDefault();
            swiper.slideToLoop(Number(slide.dataset.realIndex));
          }
        });
      });

      // Segmented progress indicator + shared active-category caption.
      // Swiper's own built-in pagination lives inside its shadow DOM, which
      // made it unreliable to restyle from outside.
      const segments = Array.from(
        swiperEl.parentElement.querySelectorAll('[data-cat-carousel-progress-segment]')
      );
      const captionEl = swiperEl.parentElement.querySelector(
        '[data-cat-carousel-active-caption]'
      );

      if (segments.length || captionEl) {
        const updateActive = () => {
          const activeSlide = swiperEl.querySelector('.cat-carousel__item.swiper-slide-active');
          if (!activeSlide) return;
          const index = Number(activeSlide.dataset.realIndex);
          segments.forEach((segment, i) => {
            segment.classList.toggle('is-active', i === index);
          });
          if (captionEl) captionEl.textContent = activeSlide.dataset.caption || '';
        };

        // Swiper's realIndex/slideChange event never reliably fired for this
        // loop + free-mode + mousewheel combination, but the swiper-slide-active
        // class it applies IS always correct (that's what drives the scale
        // effect, which works). Watching that class directly instead of
        // trusting Swiper's JS event API sidesteps the whole problem.
        const observer = new MutationObserver(updateActive);
        observer.observe(swiperEl, {
          attributes: true,
          attributeFilter: ['class'],
          subtree: true,
        });
        updateActive();
      }
    });
}

document.addEventListener('DOMContentLoaded', initCategoryCarousels);
document.addEventListener('shopify:section:load', initCategoryCarousels);
