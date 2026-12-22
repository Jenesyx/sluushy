# Slushy

**An open-source, interactive 3D storefront for a fictional chewing gum brand.**

Created by [Arta Bidkhori](https://artabidkhori.com).

<img src="public/art/watermelon.webp" alt="Slushy watermelon chewing gum tin" width="240" />

Slushy brings five fruit and mint flavors to life through custom product artwork, real-time 3D rendering, and scroll-driven animations, combining interactive product storytelling with a shopping experience.

## Features

- Five flavor themes with their own packaging, artwork, and colors.
- Interactive 3D tins that rotate, open, and release gum pieces as you scroll. The animation reverses when scrolling back.
- Animated flavor transitions, floating fruit, and liquid splash effects.
- Responsive layouts with mobile swipe controls, keyboard navigation, reduced-motion support, and a CSS fallback for devices without WebGL2.
- A shopping bag with persistent quantities, product details, and simulated checkout.

Slushy is a fictional brand and portfolio project with simulated checkout, illustrative prices, and sample nutrition information.

## Tech stack

| Technology | Purpose |
| --- | --- |
| React, TypeScript, and Vite | Application and build tooling |
| Three.js | Real-time 3D product rendering |
| GSAP and ScrollTrigger | Scroll-driven animation choreography |
| Framer Motion | Interface animations and transitions |
| CSS | Responsive styling and visual effects |
| Playwright | Browser and interaction tests |

The packaging, gum, fruit, and splash artwork was generated with Higgsfield and optimized as local WebP assets. The 3D geometry and animation sequences are implemented in code. The site runs without API keys or an external backend.

## Run locally

Prerequisites are Node.js 22.12+ and npm.

```bash
git clone https://github.com/Jenesyx/sluushy.git
cd sluushy
npm ci
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173`.

## Build and preview

```bash
npm run build
npm run preview
```

The production build is written to `dist/` and can be served by a static hosting provider at the site root.

## Project structure

| Path | Description |
| --- | --- |
| [`src/main.tsx`](src/main.tsx) | Storefront, flavor picker, and layout |
| [`src/flavors.ts`](src/flavors.ts) | Flavor names, colors, descriptions, and artwork |
| [`src/tinRenderer.ts`](src/tinRenderer.ts) | 3D tin geometry, materials, lighting, and opening animation |
| [`src/Tin.tsx`](src/Tin.tsx) | Scroll orchestration, rotation, and WebGL fallback |
| [`src/gum.ts`](src/gum.ts) | Desktop and mobile gum flight paths |
| [`src/Story.tsx`](src/Story.tsx) | Brand story, flavor selection, FAQ, and footer |
| [`src/Bag.tsx`](src/Bag.tsx) | Local shopping bag and demo checkout |
| [`public/art/`](public/art/) | Optimized product and visual assets |
| [`tests/`](tests/) | Playwright browser tests |

To customize the concept, start with `src/flavors.ts` and the images in `public/art/`. Scroll through the hero or visit `#open-tin` to see the animated product reveal. Adjust its geometry and timing in `src/tinRenderer.ts` and customize the flying gum in `src/gum.ts`.

## Testing

Install Chromium once, build the project, and run the test suite.

```bash
npx playwright install chromium
npm run build
npm test
```

The tests start their own production preview on port 4189. To run them with an installed Chrome browser, set the `BROWSER_CHANNEL` environment variable to `chrome`.

## Contributing

Forks, improvements, and creative experiments are welcome. Open an issue to discuss a change or submit a pull request with a description and screenshots for visual changes. Run the build and relevant tests before submitting.

## License

Slushy is released under the [MIT License](LICENSE). You may use, modify, and redistribute the project, including commercial uses, while retaining its copyright and license notices.

Third-party packages and fonts retain their respective licenses, including the [GSAP standard license](https://gsap.com/standard-license/).

Copyright (c) 2026 Arta Bidkhori.
