import type { Metadata } from 'next'

import { PageTransition } from '@/components/site/page-transition'
import { Eyebrow, PageTitle, reveal, SectionHeading } from '@/components/ui'
import { LiveProjects } from '@/components/work/live-projects'
import { WorkList } from '@/components/work/work-list'
import { engineeringProjects } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata({
    title: 'Work',
    description:
        'Three live projects you can open and try, and the tools and infrastructure Ain Mutaqorrobin builds for other engineers.',
    path: '/work',
})

export default function WorkPage() {
    return (
        <PageTransition>
            <section className="flex flex-col gap-5 pt-18 pb-12">
                <Eyebrow className="reveal" style={reveal(0)}>
                    Projects
                </Eyebrow>
                <div className="reveal" style={reveal(1)}>
                    <PageTitle>Work</PageTitle>
                </div>
                <p
                    className="reveal max-w-2xl text-[19px] leading-relaxed text-body"
                    style={reveal(2)}
                >
                    Three live projects you can open and try. Below them, the
                    tools and infrastructure I build for other engineers.
                </p>
            </section>

            <section
                className="reveal flex flex-col gap-7 border-t border-line py-14"
                style={reveal(3)}
            >
                <SectionHeading label="Live projects">
                    Open them and try them.
                </SectionHeading>
                <LiveProjects place="work" />
            </section>

            <section
                className="reveal flex flex-col gap-7 border-t border-line py-14"
                style={reveal(4)}
            >
                <SectionHeading label="Engineering">
                    Tools and infrastructure, written up for engineers.
                </SectionHeading>
                <WorkList projects={engineeringProjects} />
            </section>
        </PageTransition>
    )
}
