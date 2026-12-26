// Renders the share images in public/ (the cards shown when a link to the site
// is pasted into WhatsApp, LinkedIn and so on) from the site's own copy and
// fonts, using a locally installed Chrome.
//
//   npm run build && npm run og
//
// The build has to come first: the fonts are read from its output, so the
// cards use exactly the files the site serves and nothing is downloaded.

import { execFileSync } from 'node:child_process'
import {
    existsSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const WIDTH = 1200
const HEIGHT = 630
const SITE_HOST = 'mutaqorrobin.online'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const chrome =
    process.env.CHROME_PATH ??
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

function fail(message) {
    console.error(message)
    process.exit(1)
}

function readJson(path) {
    return JSON.parse(readFileSync(join(root, path), 'utf8'))
}

function esc(text) {
    return String(text)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
}

function cssFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name)
        if (entry.isDirectory()) return cssFiles(path)
        return entry.name.endsWith('.css') ? [path] : []
    })
}

/**
 * The @font-face rules from the build, with each font file inlined so the
 * card needs no server.
 */
function fontFaces() {
    const staticDir = join(root, '.next/static')
    if (!existsSync(staticDir)) {
        fail('No build output found. Run `npm run build` first.')
    }

    const css = cssFiles(staticDir)
        .map((file) => readFileSync(file, 'utf8'))
        .join('\n')
    const faces = (css.match(/@font-face\{[^}]*\}/g) ?? []).filter((face) =>
        face.includes('/_next/static/media/')
    )
    if (faces.length === 0) {
        fail('No fonts found in the build output. Run `npm run build` again.')
    }

    return faces
        .map((face) =>
            face
                .replace(
                    /url\(\/_next\/static\/media\/([^)]+)\)/g,
                    (_, file) => {
                        const data = readFileSync(
                            join(staticDir, 'media', file)
                        ).toString('base64')
                        return `url(data:font/woff2;base64,${data})`
                    }
                )
                .replace('font-display:swap', 'font-display:block')
        )
        .join('\n')
}

/** Colours and type copied from the @theme block in src/app/globals.css. */
const baseCss = `
* { margin: 0; box-sizing: border-box; }
html, body {
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    overflow: hidden;
    background: #0f0f0e;
    color: #edeae2;
}
body {
    display: flex;
    flex-direction: column;
    border-top: 6px solid #ffb224;
    padding: 56px 72px 0;
    font-family: Geist, sans-serif;
    -webkit-font-smoothing: antialiased;
}
.mono { font-family: 'Martian Mono', monospace; }
.top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 20px;
    color: #b9b5aa;
}
.top b { font-weight: 400; color: #edeae2; }
.sep { margin: 0 14px; color: #8e8a80; }
.accent { color: #ffb224; }
h1 {
    margin-top: 46px;
    font-family: 'Martian Mono', monospace;
    font-size: 98px;
    font-weight: 800;
    line-height: 1.03;
    letter-spacing: -0.05em;
    text-wrap: balance;
}
.cursor {
    display: inline-block;
    width: 0.5em;
    height: 0.82em;
    margin-left: 0.08em;
    vertical-align: -0.04em;
    background: #ffb224;
}
.lead {
    max-width: 960px;
    margin-top: 34px;
    font-size: 30px;
    line-height: 1.36;
    color: #cfcbc1;
}
.foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 90px;
    margin-top: auto;
    border-top: 1px solid #2a2925;
    font-size: 20px;
}
.foot .dim { color: #b9b5aa; }
`

function page(body, extraCss = '') {
    return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<style>${fontFaces()}${baseCss}${extraCss}</style>
<body>${body}</body>
</html>`
}

function topRow(profile) {
    return `<div class="top mono">
    <span><b>${esc(profile.name)}</b><span class="sep">·</span>${esc(profile.role)}</span>
    <span class="accent">● ${esc(profile.status)}</span>
</div>`
}

function footRow(profile) {
    return `<div class="foot mono">
    <span>${SITE_HOST}</span>
    <span class="dim">${esc(profile.city)}</span>
</div>`
}

function homeCard(profile) {
    return page(`${topRow(profile)}
<h1>${esc(profile.headline)}<span class="cursor"></span></h1>
<p class="lead">${esc(profile.tagline)}</p>
${footRow(profile)}`)
}

/** The four service titles, numbered, two to a row. */
const servicesCss = `
.label { margin-top: 44px; font-size: 20px; color: #ffb224; }
h1 { margin-top: 14px; font-size: 62px; }
.grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1px;
    margin-top: 40px;
    border: 1px solid #2a2925;
    background: #2a2925;
}
.cell {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 22px 24px;
    background: #0f0f0e;
    font-size: 27px;
    font-weight: 600;
    letter-spacing: -0.01em;
}
.cell .mono { font-size: 15px; font-weight: 400; color: #ffb224; }
`

function servicesCard(profile, services) {
    const cells = services.services
        .map(
            (service, index) => `<div class="cell">
    <span class="mono">${String(index + 1).padStart(2, '0')}</span>
    <span>${esc(service.title)}</span>
</div>`
        )
        .join('\n')

    return page(
        `${topRow(profile)}
<p class="label mono">Services</p>
<h1>What I can build for you.</h1>
<div class="grid">${cells}</div>
${footRow(profile)}`,
        servicesCss
    )
}

function render(name, html) {
    const workDir = mkdtempSync(join(tmpdir(), 'og-'))
    const source = join(workDir, `${name}.html`)
    const output = join(root, 'public', `${name}.png`)
    writeFileSync(source, html)

    try {
        execFileSync(
            chrome,
            [
                '--headless=new',
                // A profile of its own, so a Chrome that is already open is
                // left alone.
                `--user-data-dir=${join(workDir, 'profile')}`,
                '--no-first-run',
                '--no-default-browser-check',
                '--hide-scrollbars',
                '--force-device-scale-factor=1',
                `--window-size=${WIDTH},${HEIGHT}`,
                // Lets the inlined fonts finish loading before the capture.
                '--virtual-time-budget=2000',
                `--screenshot=${output}`,
                pathToFileURL(source).href,
            ],
            { stdio: 'ignore' }
        )
    } finally {
        rmSync(workDir, { recursive: true, force: true })
    }

    console.log(`Wrote public/${name}.png`)
}

if (!existsSync(chrome)) {
    fail(
        `Chrome was not found at ${chrome}. Set CHROME_PATH to a Chrome or Chromium binary.`
    )
}

const profile = readJson('src/data/profile.json')
const services = readJson('src/data/services.json')

render('og-image', homeCard(profile))
render('og-services', servicesCard(profile, services))
