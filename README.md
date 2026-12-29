# Optimum Mind & Movement · Storefront

Selected custom Shopify components for [Optimum Mind & Movement](https://optimummindmovement.com/) and an offline product gallery.

[Watch the 13-second walkthrough](walkthrough.mp4)

![Shopify storefront preview](preview.png)

Open `index.html` in a browser. Switch between the product, packaging and back label and expand the information panels. This standalone example uses Optimum Relief photography and a fixed set of fields. It has no checkout or analytics.

## Shopify components

- [Collection directory](sections/collection-directory.liquid) lets a merchant choose a collection, heading, image and description for each card. The [card snippet](snippets/collection-directory-card.liquid) falls back to collection data and omits the link when a collection is empty.
- [Supplement information](snippets/product-supplement-information.liquid) reads typed product metafields and renders only the fields that are populated. It omits the entire disclosure when every field is blank.
- The corresponding styles in `assets/` reference the parent storefront’s spacing, colour and type variables. A different host theme needs its own typography, layout utilities and translations.

The Liquid files are selected custom components. The commercial Shopify theme, store settings and app connections stay separate. The photography and marks belong to their respective owners.
