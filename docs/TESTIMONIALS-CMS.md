# Connecting a CMS to the HoopsKlub Testimonials section

The Testimonials component is deliberately separated from the CMS vendor. The UI reads a normalized `Testimonial` model from `src/lib/cms/testimonials.ts`; it does not know whether the records came from WordPress, another CMS, or a custom API.

## Current setup

The default provider is `wordpress`, preserving the existing WordPress.com connection.

Create a `.env` file in the project root (or configure the same variables in the deployment platform):

```dotenv
TESTIMONIALS_CMS_PROVIDER=wordpress
TESTIMONIALS_CMS_ENDPOINT=https://public-api.wordpress.com/wp/v2/sites/259596257
TESTIMONIALS_CMS_CATEGORY=testimonials
```

For WordPress, the endpoint is the base REST API URL ending in the site identifier, not the `/posts` route. The adapter finds the category by slug and retrieves published posts assigned to it. It maps:
- Post title → testimonial name
- Post content → quote
- Post excerpt → role / relationship
- ACF `rating` or `testimonial_rating` metadata → star rating (defaults to 5)
- ACF `source` or `testimonial_source` metadata → source label (defaults to HOOPSKLUB)

No WordPress-specific data mapping is needed in the Astro component.

## Connecting a different CMS with a REST API

If the new CMS can expose a public JSON endpoint, it can use the built-in generic `rest` provider. Set:

```dotenv
TESTIMONIALS_CMS_PROVIDER=rest
TESTIMONIALS_CMS_ENDPOINT=https://cms.example.com/api/testimonials
```

The endpoint must return either a JSON array or an object containing an `items` or `testimonials` array. Each item must use this normalized shape:

```json
{
  "items": [
    {
      "id": "testimonial-001",
      "name": "Jordan M.",
      "quote": "The coaches are supportive and genuinely care about helping every player improve.",
      "rating": 5,
      "role": "Parent of a player",
      "source": "HOOPSKLUB"
    }
  ]
}
```

Required fields: `name` and `quote`. Optional fields: `id`, `rating`, `role`, and `source`. The adapter defaults the ID to the item's position, rating to 5, and source to HOOPSKLUB. Ratings are rounded and constrained to 1–5.

If the CMS uses different field names, create a small transformation in the REST endpoint (or a middleware/serverless function) that returns this normalized shape. The website does not need to be rewritten.

## Connecting a CMS without a compatible REST endpoint

Not every CMS exposes the same API. For a GraphQL API, a private API, or a vendor-specific API, add a provider adapter in `src/lib/cms/testimonials.ts`:

1. Add the provider's response types.
2. Write an async function that calls its API.
3. Map the response to the shared `Testimonial` interface: `id`, `name`, `quote`, `rating`, optional `role`, and `source`.
4. Add a provider case to the `switch` inside `getTestimonials()`.
5. Set `TESTIMONIALS_CMS_PROVIDER` to that provider's name and configure its endpoint/environment variables.

Keep the public interface and the Astro component unchanged. That is the point of the adapter: CMS-specific code stays in the data layer.

## Credentials and privacy

- Never commit API tokens, passwords, or private keys to GitHub.
- Add private credentials as environment variables in the hosting provider's build settings. Use server-only variable names (do not prefix secrets with `PUBLIC_`).
- The current page is built with Astro. Fetching occurs during the build, so a new CMS entry appears after the site is rebuilt/redeployed. If the client needs updates to appear instantly without a redeploy, the site needs a runtime server/API or client-side fetching architecture; that is a separate deployment decision.
- Only publish testimonials with permission, and avoid exposing private customer information.

## Handover checklist for the site owner

Ask the owner which CMS they intend to use, who will manage it, and whether it can provide a public or server-accessible API. Then request:
- API endpoint and API documentation
- A sample response containing one testimonial
- Field mapping for name, quote, rating, role, and source
- Authentication requirements (if any)
- Whether updates must appear instantly or can wait for a redeploy

Once those details are available, choose the built-in `rest` provider if the CMS can return the normalized shape, or add a dedicated adapter if it cannot.
