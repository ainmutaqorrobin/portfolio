import type { Metadata } from 'next'

import { HowItWorks } from '@/components/services/how-it-works'
import { NavLink } from '@/components/site/nav-link'
import { PageTransition } from '@/components/site/page-transition'
import { StartProjectCta } from '@/components/site/start-project-cta'
import { Eyebrow, PageTitle, reveal, SectionLabel } from '@/components/ui'
import { siteServices } from '@/lib/content'
import { pageMetadata, shareImages } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata({
    title: 'Services',
    description:
        'Mobile apps, web apps, additions to an existing system and AI features, built and launched by one engineer in Kuala Lumpur. A fixed price in writing and a demo every week.',
    path: '/services',
    image: shareImages.services,
})

export default function ServicesPage() {
    const { intro, services, included } = siteServices

    return (
        <PageTransition>
            <section className="flex flex-col gap-5 pt-18 pb-10">
                <Eyebrow className="reveal" style={reveal(0)}>
                    Services
                </Eyebrow>
                <div className="reveal" style={reveal(1)}>
                    <PageTitle>What I build</PageTitle>
                </div>
                <p
                    className="reveal max-w-2xl text-[19px] leading-relaxed text-body"
                    style={reveal(2)}
                >
                    {intro}
                </p>
            </section>

            {/*
              One row per service: what it is on the left, where it has
              already been done on the right. Each row has an id so the home
              page cards can link straight to it, and a scroll margin so it
              lands clear of the sticky header while the page is still
              sliding in.
            */}
            <ol
                className="reveal flex flex-col border-t border-line"
                style={reveal(3)}
            >
                {services.map((service, index) => (
                    <li
                        key={service.id}
                        id={service.id}
                        className="grid scroll-mt-6 gap-x-12 gap-y-6 border-b border-line py-11 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"
                    >
                        <div className="flex flex-col gap-3">
                            <span
                                aria-hidden
                                className="font-mono text-xs text-accent"
                            >
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <h2 className="text-[clamp(26px,3.6vw,38px)] leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
                                {service.title}
                            </h2>
                            <p className="max-w-xl text-lg leading-relaxed text-body">
                                {service.promise}
                            </p>
                        </div>
                        <div className="flex flex-col gap-3 self-start border-l-2 border-accent bg-ink-2 px-5 py-4.5">
                            <h3 className="font-mono text-xs font-normal text-faint">
                                Where I have done it
                            </h3>
                            <p className="text-base leading-relaxed text-body">
                                {service.proof}
                            </p>
                            <ul className="flex flex-wrap gap-x-6 font-mono text-[13px]">
                                {service.links.map((link) => (
                                    <li key={link.href}>
                                        <NavLink
                                            href={link.href}
                                            className="flex min-h-11 items-center text-accent"
                                        >
                                            {link.label} →
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </li>
                ))}
            </ol>

            <section
                className="reveal flex flex-col gap-6 py-14"
                style={reveal(4)}
            >
                <SectionLabel>Included in every project</SectionLabel>
                <ul className="grid gap-px border border-line bg-line sm:grid-cols-3">
                    {included.map((item) => (
                        <li
                            key={item.title}
                            className="flex flex-col gap-2 bg-ink p-5"
                        >
                            <h3 className="text-[17px] font-semibold">
                                {item.title}
                            </h3>
                            <p className="text-[15px] leading-relaxed text-body">
                                {item.text}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>

            <HowItWorks order={5} />

            <StartProjectCta place="services-end" order={6} />
        </PageTransition>
    )
}
