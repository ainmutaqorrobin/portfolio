import { siteUrl } from '@/lib/content'

const { hostname } = new URL(siteUrl)

/**
 * Self-hosted Umami. It sets no cookies, so the site needs no consent banner.
 * Both values end up in the page source, so they are safe to keep in code.
 * While either is empty the site ships without analytics.
 */
export const analytics = {
    /** URL of the Umami tracker script, e.g. https://stats.example.com/script.js */
    src: '',
    /** The website ID Umami shows under Settings, Websites. */
    websiteId: '',
    /** Only these hostnames report, so local and CI builds stay out of the numbers. */
    domains: `${hostname},www.${hostname}`,
}

export const analyticsEnabled = Boolean(analytics.src && analytics.websiteId)

/**
 * The five actions the site counts. Put one on any element as
 * `data-track`, with optional `data-track-*` details beside it.
 */
export const trackEvent = {
    startProject: 'Start a project',
    whatsapp: 'WhatsApp message',
    email: 'Email click',
    resume: 'Resume download',
    demo: 'Demo link click',
} as const

export type TrackEvent = (typeof trackEvent)[keyof typeof trackEvent]

/** Props that mark an element as a tracked action. */
export function track(event: TrackEvent, details: Record<string, string> = {}) {
    const props: Record<string, string> = { 'data-track': event }
    for (const [key, value] of Object.entries(details)) {
        props[`data-track-${key}`] = value
    }
    return props
}
