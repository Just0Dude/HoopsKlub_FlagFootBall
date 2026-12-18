# HoopsKlub Flag Football website

The HoopsKlub Flag Football website is built with [Astro](https://astro.build). It is a static site: content is loaded from the configured CMS during the build, and the generated website is published from the `dist/` directory.

## Requirements

- Node.js `>=22.23.4` (see the `engines` field in `package.json`).
- npm.

## Local development

1. Install dependencies:
   ```sh
   npm install
   ```
2. Copy `.env.example` to a new file named `.env` in the project root.
3. Leave `CMS_ENDPOINT` blank to preview the built-in fallback content, or set the CMS provider and endpoint for the intended WordPress/API installation.
4. Start the development server:
   ```sh
   npm run dev
   ```
5. Open the local URL printed by Astro (normally `http://localhost:4321`).

Do not commit `.env`. It may contain deployment-specific configuration. The safe template is `.env.example`.

## Common commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the local development server |
| `npm run build` | Generate the production site in `dist/` |
| `npm run preview` | Preview the generated production site locally |

## Project organization

- `src/pages/`: Astro page routes.
- `src/layouts/`: shared page shell, metadata, navigation, contact section, and footer.
- `src/components/`: section markup and the related section-specific CSS/JavaScript files.
- `src/lib/cms/content.ts`: CMS adapters, normalized content types, validation, caching, and built-in fallback data.
- `src/scripts/`: shared browser behavior such as scroll reveals and the Who We Are animation.
- `src/styles/`: shared design tokens, global styles, and homepage section styles.
- `public/`: images, icons, and other files served as static assets.
- `docs/CMS-CONTENT.md`: WordPress configuration, content formats, generic REST API contract, and publishing guidance.

## CMS and publishing

The CMS provider is selected with `CMS_PROVIDER` and `CMS_ENDPOINT`. The current adapters support WordPress and a generic public REST API that returns the expected JSON shape. The site fetches CMS content during the Astro build, so publishing or editing CMS content alone does not update the live static site: run a fresh build and deploy the updated `dist/` output.

See [CMS content management](docs/CMS-CONTENT.md) for the complete configuration and content requirements.

## Contact form status

The contact section displays optional public contact details from `PUBLIC_CONTACT_EMAIL` and `PUBLIC_CONTACT_PHONE`. The inquiry form currently performs browser-side validation only and explicitly tells visitors that their message has not been sent. It must be connected to an approved email/form service or a server-side endpoint before being treated as a working inquiry channel. Never place private credentials in `PUBLIC_*` variables or browser JavaScript.

## Before client launch

Run `npm run build`, preview the generated output with `npm run preview`, verify the production CMS endpoint and environment variables in the hosting platform, and test all links, program dialogs, location filters, and responsive layouts. Confirm that the contact form has a real delivery destination before advertising it as a contact method.
