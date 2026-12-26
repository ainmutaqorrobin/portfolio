// Lighthouse CI: the limits a pull request has to stay inside.
// Run it locally with `npm run build && npm run lighthouse`.

// The home page shipped 167 kB of JavaScript (transfer size) on main when
// these limits were set, measured with this same config. The budget is that
// figure plus 30 kB.
const SCRIPT_BUDGET_BYTES = 167_434 + 30_000

module.exports = {
    ci: {
        collect: {
            startServerCommand: 'npm start -- --port 4173',
            startServerReadyPattern: 'Ready in',
            url: ['http://localhost:4173/'],
            // Lighthouse's default settings already emulate a mid-range phone
            // on a slow 4G connection, so none are overridden here.
            numberOfRuns: 3,
        },
        assert: {
            assertions: {
                'largest-contentful-paint': [
                    'error',
                    { maxNumericValue: 2500, aggregationMethod: 'median' },
                ],
                'cumulative-layout-shift': [
                    'error',
                    { maxNumericValue: 0.1, aggregationMethod: 'median' },
                ],
                'resource-summary:script:size': [
                    'error',
                    { maxNumericValue: SCRIPT_BUDGET_BYTES },
                ],
                // INP needs real taps, so a lab run cannot measure it.
                // Blocking time is the nearest lab signal. It only warns.
                'total-blocking-time': [
                    'warn',
                    { maxNumericValue: 200, aggregationMethod: 'median' },
                ],
            },
        },
        upload: {
            // Reports stay on disk. Nothing goes to public storage.
            target: 'filesystem',
            outputDir: '.lighthouseci/reports',
        },
    },
}
