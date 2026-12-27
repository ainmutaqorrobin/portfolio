import { ContactIcon, type ContactKind } from '@/components/contact-icon'
import { ResumeLink } from '@/components/resume-link'
import { NavLink } from '@/components/site/nav-link'
import { track, trackEvent } from '@/lib/analytics'
import { siteProfile } from '@/lib/content'

export function SiteFooter() {
    const { contact } = siteProfile

    return (
        <footer className="shell mt-24">
            {/*
              Email, links, copyright. Stacked on phones; from md the email and
              links sit side by side with the copyright on its own line below.
              The links are their own grid (2 x 2, or one row when there's
              room) sized to their content, so they line up instead of
              wrapping unevenly or overlapping.
            */}
            <div className="grid gap-8 border-t border-line py-10 font-mono text-xs text-faint md:grid-cols-[1fr_auto] md:items-end md:gap-x-10">
                <div className="flex flex-col gap-2">
                    <span>Email me</span>
                    {/*
                      The address is one unbreakable word. Its size eases down
                      on the narrowest screens (320px: an old phone, or a
                      laptop zoomed to 400%) so it never pushes the page wider.
                    */}
                    <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center gap-2.5 text-[clamp(13px,4.4vw,16px)] leading-6 text-fg transition-colors hover:text-accent"
                        {...track(trackEvent.email, { place: 'footer' })}
                    >
                        <ContactIcon kind="email" />
                        {contact.email}
                    </a>
                </div>
                <div className="grid grid-cols-2 gap-x-6 sm:grid-cols-[repeat(4,max-content)] md:grid-cols-[repeat(2,max-content)] lg:grid-cols-[repeat(4,max-content)]">
                    <ExternalLink kind="github" href={contact.github}>
                        GitHub
                    </ExternalLink>
                    <ExternalLink kind="linkedin" href={contact.linkedin}>
                        LinkedIn
                    </ExternalLink>
                    <ExternalLink
                        kind="whatsapp"
                        href={contact.whatsapp}
                        tracking={track(trackEvent.whatsapp, {
                            place: 'footer',
                        })}
                    >
                        WhatsApp
                    </ExternalLink>
                    <ResumeLink
                        place="footer"
                        className="min-h-11 transition-colors hover:text-accent [&>svg]:size-3.5"
                    >
                        Resume
                    </ResumeLink>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 md:col-span-2">
                    <span>
                        © {new Date().getFullYear()} Ain Mutaqorrobin · Kuala
                        Lumpur
                    </span>
                    <NavLink
                        href="/experience"
                        className="flex min-h-11 items-center transition-colors hover:text-accent"
                    >
                        Experience and education →
                    </NavLink>
                </div>
            </div>
        </footer>
    )
}

function ExternalLink({
    kind,
    href,
    tracking,
    children,
}: {
    kind: ContactKind
    href: string
    tracking?: Record<string, string>
    children: React.ReactNode
}) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center gap-2 transition-colors hover:text-accent"
            {...tracking}
        >
            <ContactIcon kind={kind} className="size-3.5" />
            {children}
        </a>
    )
}
