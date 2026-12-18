# CMS content management

The homepage sections use normalized content models from `src/lib/cms/content.ts`. The Astro components do not contain provider-specific requests. WordPress.com is the initial adapter; another CMS can provide the same JSON contract through the `rest` adapter.

## Shared configuration

All six CMS-managed homepage sections use the same provider and base endpoint. Set these variables in a local `.env` file for development, or in the hosting platform's build environment for production:

```dotenv
CMS_PROVIDER=wordpress
CMS_ENDPOINT=https://your-domain.com/wp-json/wp/v2
CMS_PROGRAMS_CATEGORY=programs
CMS_LOCATIONS_CATEGORY=locations
CMS_COACHES_CATEGORY=coaches
CMS_TESTIMONIALS_CATEGORY=testimonials
CMS_WHO_WE_ARE_CATEGORY=who-we-are

# Optional public contact details (displayed in the Contact section).
PUBLIC_CONTACT_EMAIL=
PUBLIC_CONTACT_PHONE=
```

For a self-hosted WordPress site (including a typical GoDaddy-hosted WordPress installation), use the site's REST API base URL, usually `https://your-domain.com/wp-json/wp/v2`. For WordPress.com, use `https://public-api.wordpress.com/wp/v2/sites/YOUR_SITE_ID`. The endpoint is the API base, not an individual `/posts` or `/pages` URL.

Category values may be WordPress category slugs or numeric category IDs. Prefer slugs because numeric IDs can differ between WordPress installations. The categories must exist on the selected WordPress site.

There are no hardcoded CMS account IDs, personal-account endpoints, or section-specific provider/endpoint overrides in the application. If `CMS_PROVIDER` or `CMS_ENDPOINT` is missing or invalid, the build does not silently connect to another account: the page uses its built-in fallback content (Programs, Locations, and Hero) and the existing empty states for Coaches and Testimonials.

These environment variables are read by Astro during the build. Changing the CMS endpoint means rebuilding/redeploying the site. The client does not need to edit code or environment variables to update ordinary CMS content; they publish posts/pages in their WordPress dashboard. Because this site currently uses static generation, new CMS content appears after the next successful site build/deployment.

The optional `PUBLIC_CONTACT_EMAIL` and `PUBLIC_CONTACT_PHONE` values are displayed as email and telephone links in the Contact section. They are public website information, not secrets. The inquiry form itself is not connected to a delivery service yet: it validates the form fields and tells the visitor that no message was sent. Connect an approved form/email service or server-side endpoint before using the form for real inquiries.

## Hero image

Create or edit a WordPress page with the slug `home-hero` and set its **Featured image**. The page's featured image becomes the homepage hero background. Set meaningful alt text on the media item. If the page or featured image is unavailable, the site keeps the current local hero image.

The image position can optionally be supplied as an ACF field named `image_position`; otherwise it remains `center`.

## Who We Are

Create a WordPress category with the slug configured by `CMS_WHO_WE_ARE_CATEGORY` (default: `who-we-are`). Publish one post in that category and add a WordPress **Code** block containing one JSON object. The existing text and statistics remain the built-in defaults whenever the CMS is not configured, the category has no published record, the connection fails, or the record is invalid.

Example:

```json
{
  "eyebrow": "BY HOOPERS, FOR THE HOOPERS!",
  "description": "At HoopsKlub, we believe sports are about more than just competition. They're an opportunity to grow, build confidence, develop new skills, and create lasting connections. Through our Flag Football program, we're bringing players together to experience the game, challenge themselves, and develop both on and off the field.",
  "stats": [
    { "value": "2", "label": "Locations in NYC" },
    { "value": "2", "label": "Programs" },
    { "value": "7", "label": "Days a week" },
    { "value": "8", "label": "years old and up" }
  ]
}
```

- `eyebrow` controls the small heading above the paragraph.
- `description` controls the introductory paragraph.
- Each item in `stats` controls one statistic's number/value and label.
- Keep exactly four statistic items to match the existing layout. Individual missing values retain their current built-in defaults.
- The football illustration and its scroll animation remain part of the website design and are not CMS content.

The CMS record changes only the displayed copy and statistics; it does not change the section's styling, layout, or animation.

## Programs

Create a WordPress category with the slug configured by `CMS_PROGRAMS_CATEGORY` (default: `programs`). Each published post in that category represents one program card. Add a WordPress **Code** block to the post content and put one JSON object in it. The object is the complete editable card and popup content. The `location` value should match a location name from the Locations collection so the homepage location finder and each location card's **See Programs** link can filter the correct program cards. Matching ignores capitalization and extra whitespace, but the names should otherwise be kept consistent.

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

All program popup values are part of this record: price, per-class note, jersey inclusion, day, schedule, schedule note, school pickup, schools, eligibility, dates, exclusions, address, map link, payment plan, and registration link. `cardImage` is optional; leave it empty for the existing card background treatment. When provided, use a valid HTTPS image URL or a root-relative path such as `/images/program-photo.webp`; it appears as a subtle image behind the card text. `cardImageAlt` supplies its alternative text.

To add a program, publish another post in the Programs category. To update one of the built-in programs, use its existing `id`; partial records can update that fallback record. New program IDs must include the complete model. Additional programs are separate cards even when they share a location. The order follows the posts' publication dates from oldest to newest; adjust the dates to reorder CMS records. Use unique `id` values. Drafting a CMS post removes that CMS record, but built-in fallback programs are retained while the category contains other records.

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

To add a location, publish another post in the Locations category. Use an existing `id` or matching name to partially update a built-in location; new locations need a unique ID and the required fields. Location cards use a responsive auto-fit grid: additional cards form new rows, and the number of columns adjusts to the available width. Drafting a CMS post removes that CMS record, but built-in fallback locations are retained while the category contains other records.

## Coaches

Coaches uses the shared `CMS_PROVIDER` and `CMS_ENDPOINT` settings like every other section. Set `CMS_COACHES_CATEGORY` to the category slug or ID on the selected WordPress site (default: `coaches`). Continue creating/editing regular WordPress posts in that category:
- Post title → coach name
- Post excerpt → coach description
- Featured image → coach photo
- ACF `role` or post meta `coach_role` → role label (defaults to HOOPSKLUB COACH)
- Featured image alt text → image alt text

The existing coach carousel and its interactions remain in the presentation component.

## Testimonials

Testimonials uses the shared `CMS_PROVIDER` and `CMS_ENDPOINT` settings. Set `CMS_TESTIMONIALS_CATEGORY` to the category slug or ID on the selected WordPress site (default: `testimonials`). Continue creating/editing regular WordPress posts in that category:
- Post title → reviewer name
- Post content → testimonial quote
- Post excerpt → role / relationship
- ACF `rating` or post meta `testimonial_rating` → optional star rating
- ACF `source` or post meta `testimonial_source` → source label (defaults to HOOPSKLUB)

A star rating is shown only when one is explicitly supplied; the adapter does not invent a five-star rating.

## Connecting another CMS

Set `CMS_PROVIDER=rest` and `CMS_ENDPOINT` to the base URL for a public JSON API. The website requests these routes:

- `GET /who-we-are` → a JSON array (or `{ "items": [...] }`) containing optional `eyebrow`, `description`, and a `stats` array of four objects with `value` and `label` strings. Missing fields retain built-in defaults.
- `GET /hero` → a JSON array (or `{ "items": [...] }`) containing `image`, `imageAlt`, and optional `imagePosition`.
- `GET /programs` → an array of Program objects using the fields in the example above.
- `GET /locations` → an array of Location objects using the fields in the example above.
- `GET /coaches` → an array of Coach objects: `id`, `name`, `role`, `description`, optional `image`, and `imageAlt`.
- `GET /testimonials` → an array of Testimonial objects: `id`, `name`, `quote`, optional `rating`, optional `role`, and `source`.

Each route may return a raw JSON array or an object with an `items` array. The CMS adapter normalizes these records before the UI uses them. For GraphQL, authenticated APIs, or a different response shape, add a provider adapter in `src/lib/cms/content.ts`; do not put provider-specific logic in Astro components.

## Publishing, fallback, and security

- Astro currently retrieves this content during the site build. After editing CMS content, trigger a new build/redeployment to publish the changes.
- The existing Fort Greene and Greenpoint program/location records remain the local fallback if the CMS is not configured, the connection fails, or the relevant WordPress category has not been created yet. The built-in hero image is used under the same conditions. Coaches and Testimonials retain their existing empty-state presentation when no records can be loaded.
- If a category exists but contains no published posts, the corresponding Programs or Locations collection is empty. When posts are returned, records update matching built-in entries by ID/name and new unique records are added; built-in entries not represented in the CMS remain as fallbacks.
- A WordPress collection post with invalid JSON is skipped. Validate the JSON carefully before publishing.
- Never put API tokens, passwords, or private keys in public CMS content or client-side JavaScript. Keep private credentials in server-side deployment environment variables.
- Only publish coach profiles and testimonials with permission, and avoid exposing private customer information.
