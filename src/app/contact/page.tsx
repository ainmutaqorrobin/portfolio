import type { Metadata } from 'next'
import Image from 'next/image'

import { ProjectBrief } from '@/components/contact/project-brief'
import { ContactIcon, type ContactKind } from '@/components/contact-icon'
import { PageTransition } from '@/components/site/page-transition'
import {
    Eyebrow,
    Cursor,
    PageTitle,
    reveal,
    SectionLabel,
} from '@/components/ui'
import { RESUME_FILENAME } from '@/components/resume-link'
import { track, trackEvent } from '@/lib/analytics'
import { siteProfile } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata({
    title: 'Contact',
    description:
        'Start a project with Ain Mutaqorrobin. Answer three quick questions, send them on WhatsApp or by email, and get a reply within one working day.',
    path: '/contact',
})

export default function ContactPage() {
    const {
        name,
        role,
        city,
        contact,
        availability,
        location,
        timezone,
        resume,
        status,
        portrait,
    } = siteProfile

    const channels: {
        kind: ContactKind
        command: string
        value: string
        href: string
        note: string
        download?: string
        tracking?: Record<string, string>
    }[] = [
        {
            kind: 'whatsapp',
            command: 'WhatsApp',
            value: 'Quick chat',
            href: contact.whatsapp,
            note: 'Fastest for a first hello',
            tracking: track(trackEvent.whatsapp, { place: 'contact' }),
        },
        {
            kind: 'email',
            command: 'Email',
            value: contact.email,
            href: `mailto:${contact.email}`,
            note: 'Best for anything detailed',
            tracking: track(trackEvent.email, { place: 'contact' }),
        },
        {
            kind: 'github',
            command: 'GitHub',
            value: contact.github.replace('https://', ''),
            href: contact.github,
            note: 'Code for every project on this site',
        },
        {
            kind: 'linkedin',
            command: 'LinkedIn',
            value: contact.linkedin.replace('https://www.linkedin.com/', ''),
            href: contact.linkedin,
            note: 'Professional networking',
        },
        {
            kind: 'resume',
            command: 'Resume',
            value: 'Download PDF',
            href: resume.pdf,
            note: `${resume.pages} pages · experience, projects, education`,
            download: `${RESUME_FILENAME}.pdf`,
            tracking: track(trackEvent.resume, { place: 'contact' }),
        },
    ]

    return (
        <PageTransition>
            <section className="flex flex-col gap-7 pt-[clamp(56px,9vw,104px)] pb-12">
                <Eyebrow className="reveal" style={reveal(0)}>
                    Contact
                </Eyebrow>
                <div className="reveal" style={reveal(1)}>
                    <PageTitle>
                        Start a project
                        <Cursor />
                    </PageTitle>
                </div>
                <p
                    className="reveal max-w-2xl text-[19px] leading-relaxed text-body"
                    style={reveal(2)}
                >
                    Answer three quick questions and send them on WhatsApp. I
                    reply within one working day.
                </p>
            </section>

            {/*
              The photo comes first in the markup, so on phones it sits above
              the questions. From lg up it moves to a column on the right.
            */}
            <section className="grid gap-x-14 gap-y-10 border-t border-line py-14 lg:grid-cols-[minmax(0,1fr)_280px]">
                <aside
                    className="reveal flex items-center gap-5 lg:order-2 lg:flex-col lg:items-stretch"
                    style={reveal(3)}
                >
                    <div className="relative size-24 flex-none overflow-hidden border border-line bg-ink-2 lg:aspect-square lg:size-auto">
                        <Image
                            src={portrait.square}
                            alt={`Portrait of ${name}`}
                            fill
                            sizes="(min-width: 1024px) 280px, 96px"
                            className="object-cover contrast-110 grayscale"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5 font-mono text-[13px] leading-relaxed">
                        <span className="font-semibold text-fg">{name}</span>
                        <span className="text-dim">{role}</span>
                        <span className="text-dim">{city}</span>
                        <span className="font-sans text-[15px] text-body">
                            You will be talking to me, not a sales team.
                        </span>
                    </div>
                </aside>
                <div className="reveal lg:order-1" style={reveal(4)}>
                    <ProjectBrief
                        whatsapp={contact.whatsapp}
                        email={contact.email}
                    />
                </div>
            </section>

            <section className="border-t border-line pt-14">
                <SectionLabel className="reveal pb-6" as="h2">
                    Or reach me directly
                </SectionLabel>
                <p
                    className="reveal max-w-2xl pb-8 leading-relaxed text-body"
                    style={reveal(5)}
                >
                    {availability}
                </p>
                <div className="border-t border-line">
                    {channels.map((channel) => (
                        <a
                            key={channel.command}
                            href={channel.href}
                            target={
                                channel.href.startsWith('http')
                                    ? '_blank'
                                    : undefined
                            }
                            download={channel.download}
                            rel="noreferrer"
                            className="reveal group flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-6 font-mono"
                            style={reveal(6)}
                            {...channel.tracking}
                        >
                            <span className="flex flex-[0_0_200px] items-center gap-4">
                                <span className="flex size-11 flex-none items-center justify-center border border-line-strong text-fg transition-colors group-hover:border-accent group-hover:text-accent">
                                    <ContactIcon
                                        kind={channel.kind}
                                        className="size-5"
                                    />
                                </span>
                                <span className="text-[13px] text-faint">
                                    {channel.command}
                                </span>
                            </span>
                            <span className="min-w-0 flex-[1_1_300px] text-lg font-semibold [overflow-wrap:anywhere] group-hover:text-accent sm:text-xl">
                                {channel.value}
                            </span>
                            <span className="flex-[0_1_280px] font-sans text-[15px] text-dim">
                                {channel.note}
                            </span>
                            <span aria-hidden className="text-accent">
                                {channel.download ? '↓' : '↗'}
                            </span>
                        </a>
                    ))}
                </div>
            </section>

            <section
                className="reveal grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6 py-14 font-mono text-[13px]"
                style={reveal(6)}
            >
                <div className="flex flex-col gap-2">
                    <span className="text-faint">location</span>
                    <span>{location}</span>
                </div>
                <div className="flex flex-col gap-2">
                    <span className="text-faint">timezone</span>
                    <span>{timezone} (MYT)</span>
                </div>
                <div className="flex flex-col gap-2">
                    <span className="text-faint">status</span>
                    <span className="text-ok">
                        <span aria-hidden>● </span>
                        {status}
                    </span>
                </div>
            </section>
        </PageTransition>
    )
}
