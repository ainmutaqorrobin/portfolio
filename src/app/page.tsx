import { NavLink } from '@/components/site/nav-link'
import { PageTransition } from '@/components/site/page-transition'
import {
    buttonGhost,
    buttonPrimary,
    Cursor,
    PlusList,
    reveal,
    SectionHeading,
    SplitSection,
} from '@/components/ui'
import { LiveProjects } from '@/components/work/live-projects'
import { track, trackEvent } from '@/lib/analytics'
import { siteDescription, siteProfile, siteUrl } from '@/lib/content'

const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'Person',
            '@id': `${siteUrl}/#person`,
            name: siteProfile.name,
            url: siteUrl,
            jobTitle: siteProfile.role,
            description: siteDescription,
            address: {
                '@type': 'PostalAddress',
                addressLocality: 'Kuala Lumpur',
                addressCountry: 'Malaysia',
            },
            email: `mailto:${siteProfile.contact.email}`,
            sameAs: [siteProfile.contact.github, siteProfile.contact.linkedin],
        },
        {
            '@type': 'WebSite',
            '@id': `${siteUrl}/#website`,
            name: 'Ain Mutaqorrobin Portfolio',
            url: siteUrl,
            description: siteDescription,
            publisher: {
                '@id': `${siteUrl}/#person`,
            },
        },
    ],
}

export default function HomePage() {
    const { name, role, city, headline, tagline, status, dayJob, contact } =
        siteProfile

    return (
        <PageTransition>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(structuredData),
                }}
            />

            {/*
              The offer is the biggest thing on the page. The name sits in the
              label above it, and again in the header.
            */}
            <section className="flex flex-col gap-7 pt-[clamp(48px,9vw,104px)] pb-16">
                <p
                    className="reveal flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[13px] text-dim"
                    style={reveal(0)}
                >
                    <span>{name}</span>
                    <span aria-hidden className="text-faint">
                        ·
                    </span>
                    <span>{role}</span>
                    {/* The city is dropped on phones, where the line would wrap. */}
                    <span aria-hidden className="text-faint max-sm:hidden">
                        ·
                    </span>
                    <span className="max-sm:hidden">{city}</span>
                    <span className="text-accent sm:ml-3">
                        <span aria-hidden>● </span>
                        {status}
                    </span>
                </p>
                <h1
                    className="reveal max-w-[15ch] font-mono text-[clamp(38px,10.2vw,76px)] leading-[1.02] font-extrabold tracking-[-0.05em] text-balance"
                    style={reveal(1)}
                >
                    {headline}
                    <Cursor />
                </h1>
                <p
                    className="reveal max-w-2xl text-[clamp(18px,2.2vw,23px)] leading-snug text-body"
                    style={reveal(2)}
                >
                    {tagline}
                </p>
                <div className="reveal flex flex-wrap gap-3" style={reveal(3)}>
                    <NavLink
                        href="/contact"
                        className={buttonPrimary}
                        {...track(trackEvent.startProject, { place: 'hero' })}
                    >
                        Start a project
                    </NavLink>
                    <NavLink href="/work" className={buttonGhost}>
                        See the work
                    </NavLink>
                </div>
            </section>

            <section
                className="reveal flex flex-col gap-7 border-t border-line py-14"
                style={reveal(4)}
            >
                <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
                    <SectionHeading label="Live work">
                        Two apps you can try right now.
                    </SectionHeading>
                    <NavLink
                        href="/work"
                        className="flex min-h-11 items-center font-mono text-[13px] hover:text-accent"
                    >
                        All work →
                    </NavLink>
                </div>
                <LiveProjects place="home" />
            </section>

            <SplitSection order={5} label="At my day job">
                <div className="flex flex-col gap-5">
                    <p className="max-w-2xl text-lg leading-relaxed text-body">
                        {dayJob.note}
                    </p>
                    <PlusList items={dayJob.lines} />
                    <NavLink
                        href="/experience"
                        className="flex min-h-11 items-center self-start font-mono text-[13px] text-accent"
                    >
                        Full experience →
                    </NavLink>
                </div>
            </SplitSection>

            <section
                className="reveal flex flex-col items-start gap-6 border-t border-line py-16"
                style={reveal(6)}
            >
                <h2 className="font-mono text-[clamp(30px,5.4vw,52px)] leading-[1.05] font-extrabold tracking-[-0.045em] text-balance">
                    Have an app in mind?
                </h2>
                <p className="max-w-xl text-lg leading-relaxed text-body">
                    Answer three quick questions and I will reply within one
                    working day.
                </p>
                <div className="flex flex-wrap gap-3">
                    <NavLink
                        href="/contact"
                        className={buttonPrimary}
                        {...track(trackEvent.startProject, {
                            place: 'home-end',
                        })}
                    >
                        Start a project
                    </NavLink>
                    <a
                        href={contact.whatsapp}
                        target="_blank"
                        rel="noreferrer"
                        className={buttonGhost}
                        {...track(trackEvent.whatsapp, { place: 'home-end' })}
                    >
                        Message me on WhatsApp ↗
                    </a>
                </div>
            </section>
        </PageTransition>
    )
}
