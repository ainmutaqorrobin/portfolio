import { TrackClicks } from '@/components/site/track-clicks'
import { analytics, analyticsEnabled } from '@/lib/analytics'

/**
 * Loads the Umami tracker, which counts page views by itself, and starts
 * reporting clicks on anything marked `data-track`. Renders nothing until
 * analytics is configured in `src/lib/analytics.ts`.
 *
 * A plain deferred script tag is enough here, and it keeps `next/script`
 * (about 2 kB) out of every page.
 */
export function Analytics() {
    if (!analyticsEnabled) return null

    return (
        <>
            <script
                defer
                src={analytics.src}
                data-website-id={analytics.websiteId}
                data-domains={analytics.domains}
            />
            <TrackClicks />
        </>
    )
}
