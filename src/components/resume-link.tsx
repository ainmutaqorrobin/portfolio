import type { ReactNode } from 'react'

import { ContactIcon } from '@/components/contact-icon'
import { track, trackEvent } from '@/lib/analytics'
import { siteProfile } from '@/lib/content'
import { cn } from '@/lib/utils'

/** Saves the résumé under a readable name instead of the URL slug. */
export const RESUME_FILENAME = 'Ain Mutaqorrobin - Resume'

export function ResumeLink({
    className,
    place,
    children,
}: {
    className?: string
    /** Where on the site this link sits, reported with the download. */
    place: string
    children: ReactNode
}) {
    return (
        <a
            href={siteProfile.resume.pdf}
            download={`${RESUME_FILENAME}.pdf`}
            className={cn('inline-flex items-center gap-2', className)}
            {...track(trackEvent.resume, { place })}
        >
            <ContactIcon kind="resume" />
            {children}
        </a>
    )
}
