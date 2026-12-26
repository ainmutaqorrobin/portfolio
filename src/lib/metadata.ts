import type { Metadata } from 'next'

export const siteName = 'Ain Mutaqorrobin Portfolio'

/** The 1200 × 630 cards in public/, drawn by `npm run og`. */
export const shareImages = {
    home: {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'One engineer for your whole app. Ain Mutaqorrobin, Software Engineer.',
    },
    services: {
        url: '/og-services.png',
        width: 1200,
        height: 630,
        alt: 'What I can build for you: a mobile app, a web app, additions to what you already have, and AI in your product.',
    },
}

type ShareImage = (typeof shareImages)[keyof typeof shareImages]

/**
 * Metadata for a page below the home page.
 *
 * A page that sets `openGraph` replaces the layout's whole `openGraph` object,
 * and a page that leaves it out inherits the home page's title and address.
 * Building it here gives every page its own title, description and address in
 * a shared link, with the same card unless the page has one of its own.
 */
export function pageMetadata({
    title,
    description,
    path,
    image = shareImages.home,
}: {
    title: string
    description: string
    path: string
    image?: ShareImage
}): Metadata {
    const shareTitle = `${title} · Ain Mutaqorrobin`

    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            type: 'website',
            url: path,
            title: shareTitle,
            description,
            siteName,
            locale: 'en_MY',
            images: [image],
        },
        twitter: {
            card: 'summary_large_image',
            title: shareTitle,
            description,
            images: [image.url],
        },
    }
}
