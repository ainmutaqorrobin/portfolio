# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal portfolio for Ain Mutaqorrobin: a multi-page Next.js 16 (App Router) site, dark-only, styled with Tailwind CSS v4, deployed as a standalone Docker image to a VPS.

The site sells project work. Its first reader is a business owner who is not technical, so the home page leads with the offer and the services. Recruiters are the second reader: the Experience page and the résumé stay one click away.

## Commands

```bash
npm run dev          # next dev --webpack (the --webpack flag is deliberate; keep it)
npm run build        # next build --webpack, also regenerates typed routes (PageProps<'/work/[slug]'>)
npm start            # serve the production build
npm test             # node:test on tests/projects.test.mjs (validates the content JSON)
npx tsc --noEmit     # type-check
npm run fmt          # prettier --write .   (fmt:check to verify)
npm run og           # redraw the share images from the content (needs a build first, and Chrome)
npm run lighthouse   # the pull request's Lighthouse check, run locally (needs a build first)
```

Run a single test by name:

```bash
node --test --test-name-pattern="resume download" tests/projects.test.mjs
```

`npx tsc --noEmit` can report stale route-type errors for `/work/[slug]` until `npm run build` has regenerated `.next/types`.

A pre-commit hook (`.githooks/pre-commit`, installed by `npm install` via the `prepare` script) is meant to run Prettier on staged files. It is committed without the executable bit, so on macOS and Linux git skips it: run `npm run fmt:check` before committing. Prettier: 4-space indent, no semicolons, single quotes, ES5 trailing commas.

`next-env.d.ts` and `tsconfig.tsbuildinfo` are tracked and get rewritten by builds; that diff is noise.

## Architecture

### Content is data, pages are views

All copy lives in three JSON files in `src/data/`:

- `profile.json`: bio, the home page's `headline`, `tagline` and `status`, the four `layers` of the hero drawing, the `dayJob` lines, work history, education, certifications, skills, contact, and the portrait and résumé paths.
- `projects.json`: projects and their case studies. A project with a `plain` block is client-facing: it is listed first, described in plain language, with a "Try it" button. The others are listed under "Engineering". There are three client-facing projects: Home and Work say "three" in their copy and `LiveProjects` is laid out for three, so change those and the test together. An empty `githubRepo` hides the source link and an empty `deploy` hides "Run it yourself", for a project whose repository is private.
- `services.json`: the four services with their proof, what every project includes, and the steps of how a project runs.

`src/lib/content.ts` imports them and **casts** them to TypeScript types without runtime validation, so `tests/projects.test.mjs` is the real schema guard: it reads the JSON directly (plain `.mjs`, it cannot import the TS) and checks things the type system can't, such as case-study diagram integrity, that image, portrait and résumé files exist in `public/`, that every service links somewhere real, and certification URLs. When you change the data shape, update the type in `content.ts`, the page that renders it, and the test together.

Routes: `/`, `/services`, `/work`, `/work/[slug]`, `/experience`, `/about`, `/contact`, plus `not-found.tsx`. `/work/[slug]` is statically generated from every project with a `caseStudy` (`dynamicParams = false`), and the test suite requires every project to have one.

The nav (`navItems` in `src/lib/navigation.ts`) is Home, Services, Work, About, Contact. Experience is deliberately not in it. It is listed in `otherPages`, which puts it in the sitemap, and it is linked from About, the home page, the footer and the phone menu.

### Page metadata and share images

Every page builds its metadata with `pageMetadata()` from `src/lib/metadata.ts`. Next merges metadata shallowly: a page that sets `openGraph` replaces the layout's whole object, and a page that sets nothing is shared with the home page's title and address. Calling `pageMetadata()` gives a new page its own title, description, canonical URL and share image.

### Page transitions

Route changes animate with React's `<ViewTransition>`, which the App Router supports without configuration since Next.js 16.3. The types come from `react/canary` via `src/types/react-canary.d.ts`. The chain:

1. Internal links must use `NavLink` (`src/components/site/nav-link.tsx`), not `next/link` directly. It tags each navigation as `nav-forward` or `nav-back` using `navDirection()` in `src/lib/navigation.ts`, based on nav order and URL depth.
2. Every page wraps its content in `PageTransition`, which maps those types to `page-forward` / `page-back` / `page-fade` view-transition classes.
3. The keyframes live in `src/app/globals.css`. Project screenshots also morph between the work list and the detail page through a shared `ViewTransition` name in `project-shot.tsx`.

Elements inside a page cascade in with the `.reveal` class plus a `--i` index (see `reveal()` in `src/components/ui.tsx`).

`globals.css` has a `prefers-reduced-motion` block at the bottom; **any new animated class must be added there**. Rules scoped under `[data-diagram]` win on specificity, which is why that block uses `!important` for the diagram classes.

Nothing blinks or moves by itself for more than five seconds (WCAG 2.2.2). The headline cursor blinks four times and then holds, and the amber dashes in a diagram flow four times and then rest. Keep new motion inside that limit, or give it a pause control.

### Home page hero: the layer stack

`LayerStack` (`src/components/home/layer-stack.tsx`, a server component) draws the four layers from `profile.json → layers` as slabs. `StackStage` (`stack-stage.tsx`, a client component) holds which layer is chosen and runs the motion. The styles are the "Layer stack" section of `globals.css`.

- It is CSS 3D transforms on ordinary HTML with no perspective, so the view is isometric: a slab that sits `z` higher is drawn `z × sin(pitch)` further up the screen and nothing else about it changes. That is what lets the labels, which are plain buttons outside the 3D scene, follow their slabs with `calc()`.
- The script writes five custom properties on `.stack` (`--explode`, `--pitch`, `--spin`, `--sin`, `--dys`) and a `data-moving` flag while the slabs are in motion. Everything else is CSS. Under reduced motion it writes nothing at all.
- The resting angles exist in two places: `--pitch`, `--spin`, `--sin` and the `0.53` and `0.848` factors in `globals.css`, and `BASE_PITCH` and `BASE_SPIN` in `stack-stage.tsx`. Change them together.
- Do not put `opacity`, `filter` or `overflow` on anything inside `.stack-planes`: each of them flattens the 3D scene. The fade-in sits on `.stack`, which is outside it.
- The stack pulls apart as the hero scrolls away, and while it is pointed at or holds keyboard focus. Hovering, focusing or tapping a layer chooses it and shows its line.
- Everything the drawing says is also text in the HTML. Reduced motion and no JavaScript (`@media (scripting: none)`) both show the stack pulled apart and still, and without JavaScript every line is listed.

### Header and mobile menu

`SiteHeader` is a client component. The inline nav shows from the `lg` breakpoint; below it a `MenuButton` opens `MobileMenu`. Two non-obvious constraints:

- The menu's open state stores the pathname it was opened on (`menuOpenOn === pathname`), so any navigation, including the browser back button, closes it without an effect.
- `MobileMenu` is rendered as a **sibling** of `<header>`, not inside it: the header's `backdrop-filter` would otherwise become the containing block for the menu's `position: fixed` panel.

The home link is named by its content: "Ain Mutaqorrobin, home", with the second part visually hidden and the breadcrumb hidden from screen readers. Do not give it an `aria-label`, because a link's name has to contain the text shown on it.

`.type-path` (the typed breadcrumb) is plain CSS in `globals.css`, and unlayered CSS beats Tailwind utilities, so responsive overrides for it must also be written in that CSS (e.g. the `width < 40rem` rule that hides it on phones), not as Tailwind classes on the element.

### Focus and keyboard

- The focus ring is the unlayered `:focus-visible` rule near the top of `globals.css`, so a Tailwind outline utility on the focused element itself loses to it. A card that is one big link puts the `card-link` class on the link and `has-focus-visible:` outline classes on the card, which draws one ring around the whole card.
- Anything that scrolls sideways (`overflow-x-auto`) is rendered with `ScrollRegion` (`src/components/scroll-region.tsx`). It becomes a named tab stop only while its content overflows, so it can be scrolled from the keyboard without adding empty stops when everything fits.

### Analytics

`src/lib/analytics.ts` holds the Umami settings and the five actions the site counts. To count a link, spread `track(trackEvent.whatsapp, { place: 'footer' })` onto it. `TrackClicks` only reports the click and never cancels it, which is why Umami's own `data-umami-event` attribute is not used: on a link it would replace the page transition with a full reload. Analytics stays off until `src` and `websiteId` are filled in. The README has the server setup.

### Architecture diagrams (`src/components/work/architecture-diagram.tsx`)

Each case study's `diagram` in `projects.json` is laid out on a `cols × rows` grid. Node `col` may be fractional (`1.5` centres a box between columns). The component renders SVG with boxes as `foreignObject` HTML:

- `kind: "external"` draws a dashed box, `kind: "store"` draws a database cylinder, and `highlight` draws an amber border.
- Edges are routed automatically: vertical curves between rows, a straight line between same-row boxes when the gap is wide enough (`STRAIGHT_MIN_GAP`), otherwise an over/under loop. `async: true` edges are amber dashes that flow for a few seconds when the diagram appears, and `both: true` adds a second arrowhead.
- `zones` draw labelled dashed boundaries (a host, a cluster, a subnet), and `inset` nests one zone inside another.

`diagram.trace` is the request that plays through the drawing: a title and steps, each with a caption (`note`) and `paths` of node ids. A dot travels each path, and several paths in one step move together. `planTrace()` finds the arrow for every hop. A hop against a one-way arrow is a reply and turns green. Write a trace from what the project's code does, not from the drawing.

`DiagramTrace` (`diagram-trace.tsx`, a client component) plays it once when the diagram is on screen. That takes longer than five seconds, so its Pause button is required. The SVG is server-rendered and never renders again, so the script changes it directly: it moves the `data-dot` elements and sets `data-live` on what is in use, and `globals.css` does the rest. It scrolls the drawing sideways to keep up with the dot, but it scrolls the page only after the visitor presses a control. Under reduced motion nothing starts by itself and each step lights up without travel. Without JavaScript the captions are listed.

Labels have no collision detection; positions in the data are tuned by hand so labels don't overlap. Check a diagram visually after editing it. The test enforces that no two nodes share a grid cell and that every edge references an existing node id, and that every hop of a trace has an arrow. `DiagramReveal` holds the diagram hidden until it scrolls into view (IntersectionObserver) and renders it fully drawn when JS is unavailable.

### Icons

- `contact-icon.tsx` inlines a handful of SVG paths (copied from Simple Icons, CC0, plus a hand-drawn envelope and document).
- `stack-icon.tsx` maps **exact skill labels from `profile.json`** to `simple-icons` exports. Renaming a skill silently turns its icon into the neutral fallback dot until the map is updated. Some brands (AWS, OpenAI, Microsoft) were removed from Simple Icons at their owners' request; they intentionally use the fallback rather than hand-copied logos.

### Theme

Colour tokens (`ink`, `fg`, `body`, `dim`, `faint`, `line`, `accent`, `ok`, `err`, …) and fonts (Martian Mono, Geist via `next/font`) are defined in the `@theme` block of `globals.css`. There is no `tailwind.config`. The site is dark-only, with no theme toggle.

Boxes divided by hairlines are dark cells on a `bg-line` box with a 1px gap, so a row that is not full shows the box as a grey block. When the number of cells comes from the data, use `cellGrid` from `ui.tsx`: its cells grow to fill the last row.

## Content conventions

- Visible copy uses plain language. The look is terminal-inspired, but business owners and recruiters read it, so don't put shell jargon (`cd`, `cat`, `$ whoami`, version numbers for jobs) in labels or headings. Real commands shown as commands (e.g. `bun create bunship` in a code block) are fine.
- Say what a thing does for the reader before how it is built. Technical wording belongs on the Experience page and under "How it is built" on a project page.
- Work done for an employer is described by the contribution and the technology. Never name the employer's clients, products or industries.
- Prose avoids em dashes and semicolons; prefer full stops, commas or "and". The test enforces this for the three JSON files.

## Assets

- `public/og-image.png` and `public/og-services.png` (1200×630) are the share images for Home and Services, referenced in `src/lib/metadata.ts`. `scripts/render-og.mjs` draws them from `profile.json` and `services.json` with the site's own fonts, so after the name, role, headline, tagline or a service title changes, run `npm run build` and then `npm run og`. It needs Chrome on the machine (`CHROME_PATH` overrides the default macOS path).
- `public/portrait.jpg` (1080×1350) and `public/portrait-square.jpg` (960×960) are the photo on About and Contact (`profile.json → portrait`). To change the photo, replace the files under the same names.
- `public/resume/Ain-Mutaqorrobin-Resume.pdf` is the downloadable résumé (`profile.json → resume.pdf`). The editable `.docx` source is kept at the repo root and gitignored (`/*.docx`) because it contains personal contact details.
- `public/work/*.png` are real screenshots of the live apps, referenced by a project's `image`.

## Deployment

`next.config.ts` sets `output: 'standalone'`; the multi-stage `Dockerfile` copies `.next/standalone`, `.next/static` and `public`. On every push to `main`, `.github/workflows/ci-cd.yml` runs `npm test`, `npm run build`, pushes the image to Docker Hub, then SSHes to the VPS and runs `docker compose pull && up -d` with `compose.yml` (image name and port come from the server's `.env`; see `.env.example`). The README has the full VPS and secrets setup.

Pull requests to `main` run `.github/workflows/pr-checks.yml`, which never deploys: tests, a build, then Lighthouse on the home page with phone settings. `lighthouserc.cjs` fails the check when the Largest Contentful Paint is over 2.5 s, the layout shift is over 0.1, or the page ships more than 30 kB of JavaScript above what `main` shipped when the limit was set.
