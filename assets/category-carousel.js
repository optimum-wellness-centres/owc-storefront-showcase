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

      // Custom progress bar — Swiper's own built-in pagination lives inside
      // its shadow DOM, which made it unreliable to restyle from outside.
      // Driving a plain element we own instead gives full control over it.
      const progressFill = swiperEl.parentElement.querySelector(
        '[data-cat-carousel-progress-fill]'
      );
      const slideCount = Number(swiperEl.dataset.slideCount) || 1;
      const swiper = swiperEl.swiper;

      if (progressFill && swiper && slideCount > 1) {
        const updateProgress = () => {
          const fraction = swiper.realIndex / (slideCount - 1);
          progressFill.style.transform = `scaleX(${fraction})`;
        };
        swiper.on('slideChange', updateProgress);
        updateProgress();
      }
    });
}

document.addEventListener('DOMContentLoaded', initCategoryCarousels);
document.addEventListener('shopify:section:load', initCategoryCarousels);
