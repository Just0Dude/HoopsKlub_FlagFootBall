# Coaches CMS content

Coach records now use the shared CMS adapter in `src/lib/cms/content.ts`. The existing WordPress content workflow is preserved:

- Use the Coaches category on the WordPress site selected by the shared `CMS_ENDPOINT` (slug `coaches` by default; configurable with `CMS_COACHES_CATEGORY`).
- Post title → coach name.
- Post excerpt → short coach description.
- Featured image → coach photo and image alt text.
- ACF `role` or post meta `coach_role` → role label (defaults to HOOPSKLUB COACH).

The coach carousel remains CMS-independent. For the shared provider settings, REST response contract, publishing behavior, and adapter extension instructions, see [CMS-CONTENT.md](./CMS-CONTENT.md).
