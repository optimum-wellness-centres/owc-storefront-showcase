class ProductDetailsDisclosure extends HTMLElement {
  constructor() {
    super();

    this.disclosure = this.querySelector('details');
    this.content = this.querySelector('[data-product-details-content]');
    this.collapseButton = this.querySelector('[data-product-details-collapse]');

    if (!this.disclosure || !this.content) return;

    this.content.addEventListener('click', this.handleContentClick.bind(this));
    this.collapseButton?.addEventListener('click', this.closeDisclosure.bind(this));
  }

  handleContentClick(event) {
    if (!this.disclosure.open) return;
    if (event.target.closest('a, button, input, select, textarea, label')) return;

    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;

    this.closeDisclosure();
  }

  closeDisclosure() {
    this.disclosure.open = false;
  }
}

if (!customElements.get('product-details-disclosure')) {
  customElements.define('product-details-disclosure', ProductDetailsDisclosure);
}
