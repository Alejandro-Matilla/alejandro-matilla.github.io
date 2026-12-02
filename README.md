# Alejandro Matilla Calvo — Engineering Portfolio

A personal portfolio for a robotics and mechanical engineering student at Worcester Polytechnic Institute, graduating in May 2028. The interface uses black, white, and gray; the real project photographs and CAD views provide the color.

## Pages

- `#/`: introduction, portrait, about and education, selected projects, and one résumé section.
- `#/projects`: research, personal projects, and coursework, in that order.
- `#/projects/<id>`: overview and personal contributions beside the main image, a project gallery, then the longer engineering explanation.
- `#/publications`: a publication list when entries exist, with a short first-person update until then.

The featured carousel slides every three seconds. It has controls inside the image, touch swipes, pause/play, and a seamless loop. It pauses for hover and keyboard interaction and starts paused for reduced-motion preferences. The navigation dialog supports Escape, contained keyboard focus, and focus restoration.

## Content

Edit `src/data.js` for the introduction, education, projects, and publications. Keep the personal contribution bullets separate from team context. Technical results and performance figures should come from Alejandro's descriptions or a supplied source. Distinguish current hardware and testing from planned work.

The GR0X page links team background from Juan Pablo Espinosa Chessal's project site. Alejandro's role comes from his résumé and own descriptions. Valve and CNC explanations incorporate his account of the design iterations, brackets, and belt tensioner. The résumé's autonomous mobile robot entry is the existing RBE 3002 project.

Project media live in `public/images/`. Each primary photo has `image`, `imageAlt`, `imageCaption`, `imageWidth`, and `imageHeight`. Gallery entries have `src`, `alt`, `caption`, `width`, and `height`. Use the original file's native dimensions to reserve the right space before lazy loading. Captions identify actual photographs, CAD views, and analysis figures.

The current résumé is `public/documents/Alejandro-Matilla-Resume.pdf`. Its public URL is stable; the downloaded filename includes both surnames. Update the displayed size in `src/App.jsx` when replacing the PDF.

## Development

Use the matching checkout at `/workspace/alejandro-matilla.github.io`. Cloud tasks already have isolated workspaces; no extra Git worktree is needed. Vite 7 requires Node 20.19+ or 22.12+; the Pages workflow uses Node 24.

```bash
npm ci
npm run dev -- --port 5173 --strictPort
npm run build
npm run preview -- --port 4173 --strictPort
```

`src/redesign.css` is the active stylesheet. `src/App.jsx` contains the route views and carousel. Manrope is served locally. No API credentials or application backend are required.

## Validation

With the production preview running:

```bash
npm run test:smoke -- --url http://127.0.0.1:4173
python3 scripts/check-seo.py --url http://127.0.0.1:4173
```

The browser checks use Python Playwright and `/usr/bin/chromium`. They cover project routes and history, accessible navigation, carousel playback and looping, galleries, native image proportions, updated résumé download integrity, mobile layout, and browser errors. SEO checks verify the prerendered homepage and indexing configuration.

The downloadable version is generated with `npm run export:preview`. The HTML includes the pictures, fonts, and résumé and works without a local server. Generating this export requires Python 3; viewing it needs only a browser.

## Publishing and search

The live site is https://alejandro-matilla.github.io/. The existing GitHub Pages workflow builds and deploys `main`.

`npm run build` renders the real homepage into `dist/index.html` after building the browser app, so the name, education, selected work, and résumé are readable before JavaScript loads. The client then handles the existing hash navigation. Temporary server bundles stay outside `dist` and are removed after rendering.

Keep the canonical URL, social metadata, and Person/WebSite structured data in `index.html` consistent with the public address. `public/robots.txt` advertises `public/sitemap.xml`. The sitemap lists the homepage because hash-based project views are not separate sitemap URLs.

Preserve `public/googlecf2408ac01d20084.html` through future deployments; it is the Google Search Console ownership verification file. Use a URL-prefix property for `https://alejandro-matilla.github.io/`, without `#/`. After verification, submit `sitemap.xml` and use URL Inspection to request homepage indexing. Google controls indexing and ranking.
