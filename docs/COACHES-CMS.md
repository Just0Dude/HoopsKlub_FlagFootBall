# Connecting a CMS to the HoopsKlub Coaches section

The Coaches section is separated from its CMS provider. The UI receives a normalized `Coach` model from `src/lib/cms/coaches.ts`; the Astro component and carousel do not need to know which CMS supplies the profiles.

## Current WordPress.com setup

The default provider remains `wordpress`, preserving the existing HoopsKlub WordPress.com connection.

Configure these values in the project's `.env` file or the deployment platform:

```dotenv
COACHES_CMS_PROVIDER=wordpress
COACHES_CMS_ENDPOINT=https://public-api.wordpress.com/wp/v2/sites/259596257
COACHES_CMS_CATEGORY=34134
```

The endpoint is the base WordPress REST API URL, not the `/posts` route. The category value is the existing WordPress category ID used by the Coaches section.

The WordPress adapter retrieves published posts in that category and maps:
- Post title → coach name
- Post excerpt → short coach description
- Featured image → coach photo
- ACF `role` or `coach_role` metadata → role label (defaults to HOOPSKLUB COACH)
- Featured image alt text → image alternative text (with a generated fallback)

The current WordPress content workflow remains unchanged: create or edit a post, assign it to the existing Coaches category, add a featured image, and publish it.

## Connecting a different CMS with a REST API

If the client's CMS can expose a JSON endpoint, use the built-in generic `rest` provider:

```dotenv
COACHES_CMS_PROVIDER=rest
COACHES_CMS_ENDPOINT=https://cms.example.com/api/coaches
```

The endpoint must return either a JSON array or an object containing an `items` or `coaches` array. Each record should follow this shape:

```json
{
  "items": [
    {
      "id": "coach-001",
      "name": "Jordan Smith",
      "role": "HEAD COACH",
      "description": "A short introduction to the coach and their experience.",
      "image": "https://cms.example.com/images/jordan-smith.jpg",
      "imageAlt": "Jordan Smith, head coach"
    }
  ]
}
```

Required field: `name`. Optional fields: `id`, `role`, `description`, `image`, and `imageAlt`. The role defaults to HOOPSKLUB COACH, and an image placeholder is displayed when no image is supplied.

If the client's CMS uses different field names, its endpoint can transform the data into this shape, or a small custom adapter can be added without changing the Coaches component or carousel.

## Connecting a CMS with a different API

For GraphQL, authenticated/private APIs, or vendor-specific response formats:

1. Add the provider's response types in `src/lib/cms/coaches.ts`.
2. Write an async adapter that retrieves the coach records.
3. Map each record to the shared `Coach` interface: `id`, `name`, `role`, `description`, optional `image`, and `imageAlt`.
4. Add the provider to the `switch` inside `getCoaches()`.
5. Set `COACHES_CMS_PROVIDER` and any required endpoint or credentials in the deployment environment.

Keep the shared `Coach` interface and `Coaches.astro` presentation unchanged. Provider-specific logic belongs in the adapter.

## Credentials, updates, and handover

- Never commit API tokens, passwords, or private keys to GitHub.
- Store private credentials as server-side environment variables in the hosting provider.
- This Astro site fetches coach profiles during its build. New or edited profiles appear after the site is rebuilt/redeployed. Instant updates require a runtime API/server or client-side fetching architecture.
- Before switching providers, ask the client for the CMS name, API documentation, endpoint, a sample coach response, image URL behavior, field mappings, and authentication requirements.
- Test the new provider with at least one coach record and one record without an image before launch.
