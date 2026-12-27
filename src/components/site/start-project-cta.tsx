import { NavLink } from '@/components/site/nav-link'
import { buttonGhost, buttonPrimary, reveal } from '@/components/ui'
import { track, trackEvent } from '@/lib/analytics'
import { siteProfile } from '@/lib/content'

/**
 * The last thing on a page that sells: one question, one filled button, and
 * WhatsApp for someone who would rather just write.
 */
export function StartProjectCta({
    place,
    order,
}: {
    /** Which page this sits on, for the click counts. */
    place: string
    order: number
}) {
    return (
        <section
            className="reveal flex flex-col items-start gap-6 border-t border-line py-16"
            style={reveal(order)}
        >
            <h2 className="font-mono text-[clamp(30px,5.4vw,52px)] leading-[1.05] font-extrabold tracking-[-0.045em] text-balance">
                Have an app in mind?
            </h2>
            <p className="max-w-xl text-lg leading-relaxed text-body">
                Answer three quick questions and I will reply within one working
                day.
            </p>
            <div className="flex flex-wrap gap-3">
                <NavLink
                    href="/contact"
                    className={buttonPrimary}
                    {...track(trackEvent.startProject, { place })}
                >
                    Start a project
                </NavLink>
                <a
                    href={siteProfile.contact.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonGhost}
                    {...track(trackEvent.whatsapp, { place })}
                >
                    Message me on WhatsApp ↗
                </a>
            </div>
        </section>
    )
}
