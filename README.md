# Sandeep Karmata | Portfolio

A single-page React portfolio built with Vite. The site serves its fonts, images and scripts locally.

## Development

Use Node.js 22.12 or newer and run `npm ci`, then `npm run dev`.

## Verification

- `npm test` builds the site and checks the production preview at five viewport sizes. It requires Microsoft Edge, or set `BROWSER_CHANNEL=chrome` to use an installed Chrome browser.
- `npm audit` checks the locked dependency tree for known advisories.
- `npm run build` produces the static site in `dist/`. Serve the entire directory over HTTPS. Relative asset URLs support hosting under a project subdirectory.

## Content

Edit profile details, links and career history in `profile.js`. Gallery captions and poster dimensions live in `media.js`. Keep original files outside the public directory. Only the optimized copies in `public/gallery/` are needed to build the site.

All published assets can be retrieved from the server. Photo controls are limited to inline display. The five designs also support zoom and download.

## Search and sharing

`npm run build` renders the profile as HTML and generates structured data and crawler rules. Vercel provides `VERCEL_PROJECT_PRODUCTION_URL`. Set `SITE_URL` to the preferred public HTTPS address when using a custom domain or a different host. Include the base path for subdirectory deployments. Without a production address the build omits the canonical link and sitemap.

Serve `robots.txt` at the domain root. The image sitemap lists five photographs and five designs. The NCC portrait is excluded from the sitemap, prerendered markup and structured data. Vercel also sends an image-specific noindex header. Crawler rules do not make an image private.
