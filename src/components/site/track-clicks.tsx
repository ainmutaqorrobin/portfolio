'use client'

import { useEffect } from 'react'

declare global {
    interface Window {
        umami?: {
            track: (event: string, data?: Record<string, string>) => void
        }
    }
}

const DETAIL_PREFIX = 'data-track-'

/**
 * Reports a click on anything marked `data-track` to Umami.
 *
 * Umami's own `data-umami-event` attribute is avoided on purpose: on a link it
 * cancels the click and navigates by itself once the event is sent, which
 * would turn a page transition into a full reload and break `download` links.
 * This listener only reports and never touches the click.
 */
export function TrackClicks() {
    useEffect(() => {
        const onClick = (event: MouseEvent) => {
            if (!(event.target instanceof Element)) return
            const marked = event.target.closest('[data-track]')
            const name = marked?.getAttribute('data-track')
            if (!marked || !name) return

            const details: Record<string, string> = {}
            for (const attribute of marked.attributes) {
                if (attribute.name.startsWith(DETAIL_PREFIX)) {
                    details[attribute.name.slice(DETAIL_PREFIX.length)] =
                        attribute.value
                }
            }
            window.umami?.track(name, details)
        }

        document.addEventListener('click', onClick, { capture: true })
        return () =>
            document.removeEventListener('click', onClick, { capture: true })
    }, [])

    return null
}
