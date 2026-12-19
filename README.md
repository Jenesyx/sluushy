# Slushy

A one-page React and TypeScript concept store for five fictional chewing gum flavors. Uses Vite, Three.js, GSAP ScrollTrigger and Framer Motion. Type, packaging, fruit and gum artwork are served locally. No credentials or external services are needed.

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

## Production and tests

```sh
npm run build
npm run preview
```

Serve the contents of `dist/` at the site root. The preview server is for local review.

Run `npx playwright install chromium` once, then `npm test` after building. To use an installed Chrome instead, set `BROWSER_CHANNEL=chrome`. The tests start their own production preview on port 4189.

## Editing the concept

- Edit flavor names, colors and descriptions in `src/flavors.ts`. Optimized imagery lives in `public/art/`.
- The 3D tin uses separate turned profiles for its base and lid. Scroll through the hero or follow `#open-tin` to see the pour. Edit the timing in `src/tinRenderer.ts` and the desktop and mobile flight paths in `src/gum.ts`. `src/Tin.tsx` controls rotation and falls back to CSS if WebGL2 is unavailable.
- The demo bag stores quantities in local storage. Prices and nutrition copy are illustrative. No payments, contact details or orders are sent anywhere.
