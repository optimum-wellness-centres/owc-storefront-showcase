class CategoryCarousel extends HTMLElement {
  constructor() {
    super();
    this.activeIndex = -1;
  }

  connectedCallback() {
    this.track = this.querySelector('[data-cat-carousel-track]');
    this.realItems = Array.from(this.querySelectorAll('[data-cat-carousel-item]'));
    this.dots = Array.from(this.querySelectorAll('[data-cat-carousel-dot]'));

    if (!this.track || this.realItems.length < 2) return;

    this._buildClones();
    this._bindClicks();
    this._setupObserver();

    // land on the first real item before anything paints/observes
    this._jumpTo(this.realItems[0], false);
    this._setActive(0);
  }

  disconnectedCallback() {
    if (this.observer) this.observer.disconnect();
  }

  // Clone the full set on either side of the real items so there's always a
  // neighbor to scroll into; crossing into a clone silently re-centers on the
  // matching real item (see _onIntersect), giving the illusion of an
  // infinite loop without ever animating backwards.
  _buildClones() {
    const cloneBefore = this.realItems.map((item) => this._cloneItem(item));
    const cloneAfter = this.realItems.map((item) => this._cloneItem(item));

    const firstReal = this.realItems[0];
    cloneBefore.forEach((clone) => this.track.insertBefore(clone, firstReal));
    cloneAfter.forEach((clone) => this.track.appendChild(clone));

    this.allItems = [...cloneBefore, ...this.realItems, ...cloneAfter];
    this.cloneBefore = cloneBefore;
    this.cloneAfter = cloneAfter;
  }

  _cloneItem(item) {
    const clone = item.cloneNode(true);
    clone.setAttribute('data-clone', 'true');
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a').forEach((a) => {
      a.setAttribute('tabindex', '-1');
      a.removeAttribute('href');
    });
    return clone;
  }

  _setupObserver() {
    this.observer = new IntersectionObserver(this._onIntersect.bind(this), {
      root: this.track,
      rootMargin: '0px -40% 0px -40%',
      threshold: 0,
    });
    this.allItems.forEach((item) => this.observer.observe(item));
  }

  _bindClicks() {
    this.realItems.forEach((item, index) => {
      const card = item.querySelector('[data-cat-carousel-card]');
      if (!card) return;
      card.addEventListener('click', (event) => {
        if (!item.classList.contains('is-active')) {
          event.preventDefault();
          this._scrollToIndex(index);
        }
      });
    });

    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => this._scrollToIndex(index));
    });
  }

  _onIntersect(entries) {
    // Multiple cards can briefly overlap the thin center band at once —
    // always resolve to whichever is actually closest to true center rather
    // than trusting entry order, or the "active" card ends up one off.
    const trackRect = this.track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let closest = null;
    let closestDistance = Infinity;

    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const targetRect = entry.target.getBoundingClientRect();
      const targetCenter = targetRect.left + targetRect.width / 2;
      const distance = Math.abs(targetCenter - trackCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = entry.target;
      }
    });

    if (!closest) return;

    if (closest.hasAttribute('data-clone')) {
      const beforeIndex = this.cloneBefore.indexOf(closest);
      const target =
        beforeIndex !== -1
          ? this.realItems[beforeIndex]
          : this.realItems[this.cloneAfter.indexOf(closest)];
      this._jumpTo(target, false);
      this._setActive(this.realItems.indexOf(target));
    } else {
      this._setActive(this.realItems.indexOf(closest));
    }
  }

  _setActive(index) {
    if (index === this.activeIndex) return;
    this.activeIndex = index;

    this.realItems.forEach((item, i) => {
      item.classList.toggle('is-active', i === index);
    });

    this.dots.forEach((dot, i) => {
      const isActive = i === index;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  _scrollToIndex(index) {
    this._jumpTo(this.realItems[index], true);
  }

  _jumpTo(item, smooth) {
    if (!item) return;
    const trackRect = this.track.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const delta = itemRect.left + itemRect.width / 2 - (trackRect.left + trackRect.width / 2);

    // The track has CSS scroll-behavior: smooth for click-to-center, but that
    // also hijacks plain `scrollLeft` assignment — without explicitly forcing
    // "instant" here, the loop-wrap jump animates across the whole track
    // instead of happening invisibly in one frame.
    this.track.scrollTo({
      left: this.track.scrollLeft + delta,
      behavior: smooth ? 'smooth' : 'instant',
    });
  }
}

if (!customElements.get('category-carousel')) {
  customElements.define('category-carousel', CategoryCarousel);
}
