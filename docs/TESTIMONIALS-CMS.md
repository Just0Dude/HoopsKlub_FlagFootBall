# Testimonials CMS content

Testimonials now use the shared CMS adapter in `src/lib/cms/content.ts`. The existing WordPress content workflow is preserved:

- Keep using the existing Testimonials category slug `testimonials` by default (configurable with `CMS_TESTIMONIALS_CATEGORY`).
- Post title → reviewer name.
- Post content → testimonial quote.
- Post excerpt → role / relationship.
- ACF `rating` or post meta `testimonial_rating` → optional star rating.
- ACF `source` or post meta `testimonial_source` → source label (defaults to HOOPSKLUB).

A star rating is displayed only when the CMS explicitly provides one. For shared provider settings, REST response contract, publishing behavior, and adapter extension instructions, see [CMS-CONTENT.md](./CMS-CONTENT.md).
