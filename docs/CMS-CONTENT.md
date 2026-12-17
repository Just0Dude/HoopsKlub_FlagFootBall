# CMS content management

The homepage sections use normalized content models from `src/lib/cms/content.ts`. The Astro components do not contain provider-specific requests. WordPress.com is the initial adapter; another CMS can provide the same JSON contract through the `rest` adapter.

## Shared configuration

Copy `.env.example` to `.env` for local development, or configure the same variables in the deployment platform:

```dotenv
CMS_PROVIDER=wordpress
CMS_ENDPOINT=https://public-api.wordpress.com/wp/v2/sites/259596257
CMS_PROGRAMS_CATEGORY=programs
CMS_LOCATIONS_CATEGORY=locations
CMS_COACHES_CATEGORY=34134
CMS_TESTIMONIALS_CATEGORY=testimonials
```

The WordPress endpoint is the base REST API URL. Category values can be category IDs or slugs. The existing Coaches category ID (`34134`) and Testimonials category slug (`testimonials`) are retained. The original Coaches connection can be kept independent of the shared provider with `COACHES_CMS_PROVIDER`, `COACHES_CMS_ENDPOINT`, and `COACHES_CMS_CATEGORY` overrides. This is useful when the other homepage sections use a different CMS. Legacy Testimonials provider/endpoint settings remain supported when shared settings are absent.

## Hero image

Create or edit a WordPress page with the slug `home-hero` and set its **Featured image**. The page's featured image becomes the homepage hero background. Set meaningful alt text on the media item. If the page or featured image is unavailable, the site keeps the current local hero image.

The image position can optionally be supplied as an ACF field named `image_position`; otherwise it remains `center`.

## Programs

Create a WordPress category with the slug configured by `CMS_PROGRAMS_CATEGORY` (default: `programs`). Each published post in that category represents one program card. Add a WordPress **Code** block to the post content and put one JSON object in it. The object is the complete editable card and popup content.

Example:

```json
{
  "id": "fort-greene",
  "location": "Fort Greene",
  "title": "FLAG FOOTBALL",
  "day": "Thursdays",
  "price": "$550",
  "classes": "11 classes",
  "grades": "Grades 3–5",
  "registerUrl": "https://minosrec.com/hoops-klub/camp/76",
  "cardImage": "",
  "cardImageAlt": "",
  "perClassNote": "$50 per class",
  "schedule": "School dismissal – 4:45 PM",
  "scheduleNote": "All kids picked up by 5:00 PM.",
  "schools": "PS 11, PS 20, Community Roots",
  "pickupNote": "We provide school pick-up! Children attending other schools can be dropped off at the Klub by 3:00 PM.",
  "eligibility": "Grades 3–5 · Boys & Girls",
  "dates": "Jan 7 – Mar 25",
  "exclusions": "Feb 18 – Midwinter Recess",
  "address": "28 Cumberland St., Brooklyn, NY",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=28+Cumberland+Street+Brooklyn+NY",
  "paymentTitle": "3 payments",
  "paymentDetails": "At signup, February 1, and March 1.",
  "jerseyIncluded": true
}
```

All program popup values are part of this record: price, per-class note, jersey inclusion, day, schedule, schedule note, school pickup, schools, eligibility, dates, exclusions, address, map link, payment plan, and registration link. `cardImage` is optional; leave it empty for the existing card background treatment.

To add a program, publish another post in the Programs category. To edit one, edit its JSON block. To remove one, move its post to Draft or remove it from the category. The order follows the posts' publication dates from oldest to newest; adjust the dates to reorder cards. Use unique `id` values.

## Locations

Create a WordPress category with the slug configured by `CMS_LOCATIONS_CATEGORY` (default: `locations`). Each published post in that category represents one location card. Add one JSON object in a Code block:

```json
{
  "id": "fort-greene",
  "name": "Fort Greene",
  "label": "FLAGSHIP LOCATION",
  "address": "28 Cumberland Street",
  "city": "Brooklyn, NY 11205",
  "phone": "(347) 947-5115",
  "phoneLink": "+13479475115",
  "image": "/images/HoopsKlub_Downtown_Fort_Greene_Location.webp",
  "imageAlt": "Hoops Klub's Fort Greene location",
  "mapUrl": "https://www.google.com/maps/search/?api=1&query=28+Cumberland+Street+Brooklyn+NY"
}
```

To add, edit, remove, or reorder locations, use the same post workflow described for Programs. Location cards use a responsive auto-fit grid: additional cards form new rows, and the number of columns adjusts to the available width.

## Coaches

The current Coaches category remains unchanged (`CMS_COACHES_CATEGORY=34134`, or the legacy `COACHES_CMS_CATEGORY=34134`). Coaches also supports its original section-specific provider and endpoint settings (`COACHES_CMS_PROVIDER=wordpress` and `COACHES_CMS_ENDPOINT=https://public-api.wordpress.com/wp/v2/sites/259596257`), which take precedence over the shared provider settings. Continue creating/editing regular WordPress posts in that category:
- Post title → coach name
- Post excerpt → coach description
- Featured image → coach photo
- ACF `role` or post meta `coach_role` → role label (defaults to HOOPSKLUB COACH)
- Featured image alt text → image alt text

The existing coach carousel and its interactions remain in the presentation component.

## Testimonials

The Testimonials category remains unchanged (`CMS_TESTIMONIALS_CATEGORY=testimonials`). Continue creating/editing regular WordPress posts in that category:
- Post title → reviewer name
- Post content → testimonial quote
- Post excerpt → role / relationship
- ACF `rating` or post meta `testimonial_rating` → optional star rating
- ACF `source` or post meta `testimonial_source` → source label (defaults to HOOPSKLUB)

A star rating is shown only when one is explicitly supplied; the adapter does not invent a five-star rating.

## Connecting another CMS

Set `CMS_PROVIDER=rest` and `CMS_ENDPOINT` to the base URL for a public JSON API. The website requests these routes:

- `GET /hero` → a JSON array (or `{ "items": [...] }`) containing `image`, `imageAlt`, and optional `imagePosition`.
- `GET /programs` → an array of Program objects using the fields in the example above.
- `GET /locations` → an array of Location objects using the fields in the example above.
- `GET /coaches` → an array of Coach objects: `id`, `name`, `role`, `description`, optional `image`, and `imageAlt`.
- `GET /testimonials` → an array of Testimonial objects: `id`, `name`, `quote`, optional `rating`, optional `role`, and `source`.

Each route may return a raw JSON array or an object with an `items` array. The CMS adapter normalizes these records before the UI uses them. For GraphQL, authenticated APIs, or a different response shape, add a provider adapter in `src/lib/cms/content.ts`; do not put provider-specific logic in Astro components.

## Publishing, fallback, and security

- Astro currently retrieves this content during the site build. After editing CMS content, trigger a new build/redeployment to publish the changes.
- The existing Fort Greene and Greenpoint program/location records remain the local fallback if the CMS connection fails or the relevant WordPress category has not been created yet.
- Once a category exists, its published posts are authoritative. An existing category with no published posts intentionally produces an empty section, allowing the client to remove all cards.
- A WordPress collection post with invalid JSON is skipped. Validate the JSON carefully before publishing.
- Never put API tokens, passwords, or private keys in public CMS content or client-side JavaScript. Keep private credentials in server-side deployment environment variables.
- Only publish coach profiles and testimonials with permission, and avoid exposing private customer information.
