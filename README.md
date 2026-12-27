# Ain Mutaqorrobin — Portfolio

A multi-page portfolio that sells project work to business owners first and keeps the engineering detail one click away. It has a monospace, terminal-inspired look and plain-language copy (no `cat`/`cd`/`ls`-style labels: the design keeps the aesthetic, not the jargon):

- pages: `/` (home), `/services`, `/work`, `/work/[slug]` (one detail page per project), `/experience`, `/about`, `/contact`
- the home page leads with the offer, beside a drawing of an app as four layers (screens, logic, data, launch) built with CSS 3D transforms and plain HTML, with no 3D library. It pulls apart on scroll, each layer explains itself on hover, focus or tap, and it holds still for visitors who ask for reduced motion
- a Services page with four services, each with proof, what every project includes, and how a project runs
- a Contact page where three quick questions compose a ready-to-send WhatsApp message or email. Nothing is stored
- animated route changes using React's `<ViewTransition>`: pages slide in the direction of travel, the header's breadcrumb types itself out, and a project screenshot morphs from the work list into its detail page
- each project's architecture is drawn as a real SVG diagram (`src/components/work/architecture-diagram.tsx`), not a generic stack list
- a downloadable résumé (`public/resume/`), linked from the experience page, the contact page, and the footer
- all content in `src/data/profile.json`, `src/data/projects.json` and `src/data/services.json`
- share images drawn from that content with `npm run og`
- Docker packaging for production deployment
- GitHub Actions CI/CD that tests, builds, pushes an image to Docker Hub, then deploys to your VPS over SSH

## Files You Will Edit Most

- `src/data/profile.json`: name, the home page headline and pitch, the four layers of the hero drawing, about text, principles, work history, education, certifications (each with a verification `url`), skills, contact info, and the `resume` and `portrait` file paths
- `src/data/projects.json`: projects. Give a project a `caseStudy` object (problem, `diagram`, decisions, deploy steps) to flesh out its `/work/<slug>` page, and a `plain` block to list it first in plain language with a "Try it" button. Leave `githubRepo` empty for a private repository, so no dead source link is shown
- `src/data/services.json`: the services, what every project includes, and the steps of how a project runs
- `public/work/`: real screenshots referenced by a project's `image`
- `public/resume/`: the downloadable résumé PDF
- `public/portrait.jpg` and `public/portrait-square.jpg`: the photo on About and Contact. Replace them under the same names
- `public/og-image.png` and `public/og-services.png`: the share images. Do not edit them by hand: run `npm run build` and then `npm run og` after the name, role, headline, tagline or a service title changes
- `src/app/globals.css`: colour tokens, page transitions, and entrance animations

## Page Transitions

Internal links go through `src/components/site/nav-link.tsx`, which tags each navigation as `nav-forward` or `nav-back` (see `src/lib/navigation.ts`). Every page is wrapped in `PageTransition`, which maps those types to the `page-forward` / `page-back` animations in `globals.css`. Everything is disabled under `prefers-reduced-motion`. Browsers without the View Transitions API swap pages instantly but still play the entrance cascade.

## Local Development

Prerequisites:

- Node.js 20+
- npm
- Git

Steps:

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open `http://localhost:3000`

## Git Hooks And Formatting

This repo uses a shared Git hook stored in `.githooks/pre-commit`.

What it does:

- runs before every commit
- calls `npm run format:staged`
- formats only staged files with Prettier
- re-stages those formatted files automatically

How it is enabled:

- `npm install` runs the `prepare` script from `package.json`
- that script runs `scripts/setup-git-hooks.mjs`
- the setup script sets `git config core.hooksPath .githooks`

If hooks stop working on your machine, run:

```bash
npm run prepare
```

You can also run the staged-file formatter manually:

```bash
npm run format:staged
```

## Content

Update your portfolio content inside:

- `src/data/profile.json`
- `src/data/projects.json`
- `src/data/services.json`

Recommended project status values:

- `development`
- `live`
- `deprecated`

## Docker

Build locally:

```bash
docker build -t portfolio .
```

Run locally:

```bash
docker run -p 3000:3000 portfolio
```

## CI/CD Goal

The workflow in `.github/workflows/ci-cd.yml` does this on every push to `main`:

1. install dependencies
2. run tests
3. build the Next.js app
4. build and push a Docker image to Docker Hub
5. SSH into your VPS
6. pull the latest image
7. restart the container with Docker Compose

## Pull Request Checks

`.github/workflows/pr-checks.yml` runs on every pull request to `main`. It never deploys.

1. run tests
2. build the Next.js app
3. run Lighthouse three times on the home page with phone settings

The limits live in `lighthouserc.cjs`. A pull request fails when the home page has:

- a Largest Contentful Paint over 2.5 seconds
- a layout shift (CLS) over 0.1
- more than 30 kB of JavaScript above what `main` shipped when the limit was set

Run the same check on your machine:

```bash
npm run build
npm run lighthouse
```

Reports are written to `.lighthouseci/`, which is ignored by git. In CI they are attached to the workflow run as the `lighthouse-reports` artifact.

## Prerequisites For VPS Deployment

Prepare these before enabling deployment:

1. A VPS with SSH access
2. Docker Engine installed on the VPS
3. Docker Compose installed on the VPS
4. A GitHub repository for this project
5. A Docker Hub account and repository access
6. An Azure VM or other VPS with Docker installed
7. A public IP or domain pointing to your VPS

## One-Time VPS Setup

1. SSH into the server.
2. Create an app directory, for example `/opt/portfolio`.
3. Copy `compose.yml` and `.env` to that directory.
4. Create `.env` from `.env.example` and set the real image name and Docker Hub credentials.
5. Run:

```bash
docker login
docker compose pull
docker compose up -d
```

## GitHub Secrets You Need

Create these repository secrets:

- `DOCKER_USERNAME`
- `DOCKERHUB_TOKEN`
- `VPS_HOST`
- `VPS_USER`
- `VPS_SSH_PRIVATE_KEY`
- `VPS_PORT`
- `VPS_APP_DIR`

Notes:

- `DOCKERHUB_TOKEN` should be a Docker Hub access token with read and write access for CI push and VPS pull.
- `VPS_SSH_PRIVATE_KEY` should contain the private key that matches the public key already added to `~/.ssh/authorized_keys` on the VPS.
- `VPS_APP_DIR` should be the directory containing `compose.yml` on the server.

## Analytics (Umami)

The site can report visits and five actions to a self-hosted [Umami](https://umami.is). Umami sets no cookies, so there is no consent banner. Until it is configured the site ships without analytics.

One-time setup on the VPS:

1. Copy `infra/umami/` to the server, for example to `/opt/umami`.
2. Create `.env` from `.env.example` and fill in both secrets. The file says how to generate them.
3. Start it:

```bash
docker compose up -d
```

4. Umami now listens on `127.0.0.1:3001`. Point a subdomain at that port with whatever fronts the VPS, for example an nginx server block that proxies to `http://127.0.0.1:3001`, or a Cloudflare Tunnel hostname.
5. Open the subdomain and sign in with `admin` and `umami`. Change the password straight away.
6. Under Settings, Websites, add this site with its domain and copy the website ID.
7. Put the tracker URL (`https://<subdomain>/script.js`) and the website ID into `src/lib/analytics.ts`, then commit and merge.

What is counted, besides page views:

| Action           | When                                                             |
| ---------------- | ---------------------------------------------------------------- |
| Start a project  | a click on any "Start a project" button                          |
| WhatsApp message | a click that opens WhatsApp, with the written message or without |
| Email click      | a click on an email link                                         |
| Resume download  | a click on a résumé link                                         |
| Demo link click  | a click through to a project's live site                         |

Each action also records where on the site it happened. A click that opens WhatsApp or an email app is counted. Whether the visitor then sends the message cannot be seen.

To count a new element, spread `track()` from `src/lib/analytics.ts` onto it. Only the hostnames in `analytics.domains` report, so local and CI builds stay out of the numbers.

If the VPS is short on memory, Umami Cloud works the same way. Use its tracker URL and website ID in the same file.

## Recommended Next Steps

1. Update your portfolio content.
2. Run `npm install`.
3. Run `npm test` and `npm run build`.
4. Push to GitHub.
5. Set repository secrets.
6. Prepare the Azure VM and copy `compose.yml` plus `.env` to it.
7. Enable deploys from the `main` branch.

## Optional Improvements

- Add a contact form backed by an API route or external service
