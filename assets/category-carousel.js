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

      // Segmented progress indicator — one segment per slide, active one
      // highlighted. Swiper's own built-in pagination lives inside its
      // shadow DOM, which made it unreliable to restyle from outside.
      const segments = Array.from(
        swiperEl.parentElement.querySelectorAll('[data-cat-carousel-progress-segment]')
      );
      const swiper = swiperEl.swiper;

      if (segments.length && swiper) {
        const updateProgress = () => {
          segments.forEach((segment, i) => {
            segment.classList.toggle('is-active', i === swiper.realIndex);
          });
        };
        swiper.on('slideChange', updateProgress);
        updateProgress();
      }
    });
}

document.addEventListener('DOMContentLoaded', initCategoryCarousels);
document.addEventListener('shopify:section:load', initCategoryCarousels);
