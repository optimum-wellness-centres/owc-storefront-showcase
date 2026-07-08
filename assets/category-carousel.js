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

      if (segments.length) {
        let attemptsLeft = 120; // ~2s at 60fps, then give up rather than loop forever

        const bindProgress = () => {
          const swiper = swiperEl.swiper;
          // swiper-container upgrades/initializes asynchronously — if it's
          // not ready yet, try again on the next frame instead of silently
          // never binding (this is why clicks worked but progress didn't:
          // clicks read swiperEl.swiper lazily at click-time, this didn't).
          if (!swiper) {
            attemptsLeft -= 1;
            if (attemptsLeft > 0) requestAnimationFrame(bindProgress);
            return;
          }

          const updateProgress = () => {
            segments.forEach((segment, i) => {
              segment.classList.toggle('is-active', i === swiper.realIndex);
            });
          };

          // realIndex can change from free-mode/mousewheel momentum settling
          // rather than a discrete slideTo, so listen broadly rather than
          // relying on just one event name.
          swiper.on('slideChange', updateProgress);
          swiper.on('realIndexChange', updateProgress);
          swiper.on('transitionEnd', updateProgress);
          updateProgress();
        };
        bindProgress();
      }
    });
}

document.addEventListener('DOMContentLoaded', initCategoryCarousels);
document.addEventListener('shopify:section:load', initCategoryCarousels);
