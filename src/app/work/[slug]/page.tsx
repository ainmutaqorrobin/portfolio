import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ScrollRegion } from '@/components/scroll-region'
import { NavLink } from '@/components/site/nav-link'
import { PageTransition } from '@/components/site/page-transition'
import {
    buttonGhost,
    buttonPrimary,
    cellGrid,
    reveal,
    SectionLabel,
    Shell,
    SplitSection,
} from '@/components/ui'
import { ArchitectureDiagram } from '@/components/work/architecture-diagram'
import { FlowStrip } from '@/components/work/flow-strip'
import { ProjectShot } from '@/components/work/project-shot'
import { track, trackEvent } from '@/lib/analytics'
import {
    caseStudyProjects,
    getProject,
    siteProjects,
    statusLabel,
    statusTone,
    type Project,
} from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'
import { cn } from '@/lib/utils'

export const dynamicParams = false

export function generateStaticParams() {
    return caseStudyProjects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
    params,
}: PageProps<'/work/[slug]'>): Promise<Metadata> {
    const { slug } = await params
    const project = getProject(slug)
    if (!project) return {}
    return pageMetadata({
        title: project.name,
        description: project.plain?.summary ?? project.tagline,
        path: `/work/${project.slug}`,
    })
}

function liveLabel(url: string) {
    if (url.includes('npmjs.com')) return 'View on npm ↗'
    if (url.includes('github.io')) return 'Read the docs ↗'
    return 'Visit live site ↗'
}

export default async function ProjectPage({
    params,
}: PageProps<'/work/[slug]'>) {
    const { slug } = await params
    const project = getProject(slug)
    const study = project?.caseStudy
    if (!project || !study) notFound()

    const index = siteProjects.indexOf(project)
    const prev = siteProjects[index - 1]
    const next = siteProjects[index + 1]

    // A client-facing project opens in plain language. Its engineering
    // sections then sit one level down, under "How it is built".
    const { plain } = project
    const sectionAs = plain ? 'h3' : 'h2'
    const ItemHeading = plain ? 'h4' : 'h3'
    const demo = track(trackEvent.demo, {
        project: project.slug,
        place: 'project',
    })

    return (
        <PageTransition>
            <section className="flex flex-col gap-6 pt-14 pb-12">
                <NavLink
                    href="/work"
                    className="reveal flex min-h-11 items-center self-start font-mono text-[13px] text-faint hover:text-accent"
                    style={reveal(0)}
                >
                    ← All work
                </NavLink>
                <div
                    className="reveal flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-faint"
                    style={reveal(1)}
                >
                    <span>{project.date}</span>
                    <span className={statusTone[project.status]}>
                        {statusLabel[project.status]}
                    </span>
                    {plain ? null : (
                        <span>{project.stack.slice(0, 4).join(' · ')}</span>
                    )}
                </div>
                <h1
                    className="reveal font-mono text-[clamp(36px,6.4vw,80px)] leading-[0.98] font-extrabold tracking-[-0.05em]"
                    style={reveal(2)}
                >
                    {project.name}
                </h1>
                <p
                    className="reveal max-w-3xl text-[clamp(20px,2.4vw,28px)] leading-snug"
                    style={reveal(3)}
                >
                    {plain ? plain.summary : study.headline}
                </p>
                {plain ? (
                    <div
                        className="reveal flex flex-wrap items-center gap-x-5 gap-y-3"
                        style={reveal(4)}
                    >
                        <a
                            href={project.hostedLink}
                            target="_blank"
                            rel="noreferrer"
                            className={buttonPrimary}
                            {...demo}
                        >
                            Try it ↗
                        </a>
                        {plain.tryNote ? (
                            <span className="font-mono text-xs text-faint">
                                {plain.tryNote}
                            </span>
                        ) : null}
                    </div>
                ) : (
                    <div
                        className="reveal flex flex-wrap gap-3"
                        style={reveal(4)}
                    >
                        {project.hostedLink ? (
                            <a
                                href={project.hostedLink}
                                target="_blank"
                                rel="noreferrer"
                                className={buttonPrimary}
                                {...demo}
                            >
                                {liveLabel(project.hostedLink)}
                            </a>
                        ) : null}
                        <SourceLink project={project} />
                    </div>
                )}
                {project.note ? (
                    <p
                        className="reveal font-mono text-xs text-accent"
                        style={reveal(4)}
                    >
                        {project.note}
                    </p>
                ) : null}
                {project.image ? (
                    <figure className="mt-4 flex flex-col gap-2">
                        <ProjectShot
                            project={project}
                            priority
                            sizes="(min-width: 1120px) 1024px, 100vw"
                            className="aspect-16/10 w-full"
                        />
                        {project.hostedLink ? (
                            <figcaption className="font-mono text-xs text-faint">
                                {project.hostedLink.replace(/^https?:\/\//, '')}
                            </figcaption>
                        ) : null}
                    </figure>
                ) : project.command ? (
                    <figure className="mt-4 flex flex-col gap-2">
                        <figcaption className="font-mono text-xs text-faint">
                            How it&apos;s used: one command in a terminal
                        </figcaption>
                        <ScrollRegion
                            as="pre"
                            label="Command"
                            className="overflow-x-auto border border-line bg-ink-2 px-6 py-10 font-mono text-[clamp(18px,3vw,32px)] font-semibold"
                        >
                            <span className="text-faint">$ </span>
                            {project.command}
                            <span
                                aria-hidden
                                className="cursor-block ml-2 inline-block h-[0.9em] w-[0.5em] bg-accent align-[-0.1em]"
                            />
                        </ScrollRegion>
                    </figure>
                ) : null}
            </section>

            {plain ? (
                <>
                    <section
                        className="reveal grid gap-px border border-line bg-line md:grid-cols-3"
                        style={reveal(5)}
                    >
                        {[
                            { label: 'What it does', text: plain.what },
                            { label: 'Who it is for', text: plain.who },
                            { label: 'What I did', text: plain.did },
                        ].map(({ label, text }) => (
                            <div
                                key={label}
                                className="flex flex-col gap-3 bg-ink p-6 sm:p-7"
                            >
                                <SectionLabel>{label}</SectionLabel>
                                <p className="leading-relaxed text-body">
                                    {text}
                                </p>
                            </div>
                        ))}
                    </section>

                    {/* Everything from here down is written for engineers. */}
                    <section
                        className="reveal flex flex-col items-start gap-5 pt-20 pb-12"
                        style={reveal(6)}
                    >
                        <p className="font-mono text-sm text-accent">
                            For engineers
                        </p>
                        <h2 className="font-mono text-[clamp(30px,5vw,56px)] leading-none font-extrabold tracking-[-0.045em]">
                            How it is built
                        </h2>
                        <p className="max-w-3xl text-[clamp(19px,2.2vw,24px)] leading-snug">
                            {study.headline}
                        </p>
                        <SourceLink project={project} />
                    </section>
                </>
            ) : null}

            <SplitSection order={5} as={sectionAs} label="Overview">
                <div className="flex flex-col gap-4 text-lg leading-relaxed text-body">
                    {project.summary.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                    ))}
                </div>
            </SplitSection>

            <section
                className="reveal grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6 border-t border-line py-12 font-mono text-[13px]"
                style={reveal(6)}
            >
                {study.stackGroups.map((group) => (
                    <div key={group.label} className="flex flex-col gap-2">
                        <span className="text-faint">{group.label}</span>
                        <span className="leading-relaxed">{group.items}</span>
                    </div>
                ))}
            </section>

            <SplitSection order={7} as={sectionAs} label="The problem">
                <div className="flex flex-col gap-4 text-lg leading-relaxed text-body">
                    {study.problem.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                    ))}
                </div>
            </SplitSection>

            <section className="flex flex-col gap-7 border-t border-line py-14">
                <SectionLabel as={sectionAs}>
                    {study.diagram.title}
                </SectionLabel>
                <ArchitectureDiagram
                    diagram={study.diagram}
                    id={`diagram-${project.slug}`}
                />
            </section>

            <section className="flex flex-col gap-7 border-t border-line py-14">
                <SectionLabel as={sectionAs}>{study.flow.title}</SectionLabel>
                <FlowStrip
                    states={study.flow.states}
                    failState={study.flow.failState}
                />
                <ol className="flex flex-col gap-3 text-base leading-relaxed text-body">
                    {study.flow.steps.map((step, i) => (
                        <li key={step} className="flex gap-4">
                            <span className="w-7 flex-none font-mono text-accent">
                                {String(i + 1).padStart(2, '0')}
                            </span>
                            <span>{step}</span>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="flex flex-col gap-6 border-t border-line py-14">
                <SectionLabel as={sectionAs}>Key decisions</SectionLabel>
                <div className={cellGrid}>
                    {study.decisions.map((decision, i) => (
                        <div
                            key={decision.title}
                            className={cn(
                                'flex flex-col gap-2.5 bg-ink p-6',
                                // Threes sit in one row. Four would leave one
                                // alone under them, so they sit in pairs.
                                study.decisions.length % 3 === 0
                                    ? 'flex-[1_1_260px]'
                                    : 'flex-[1_1_360px]'
                            )}
                        >
                            <span className="font-mono text-xs text-faint">
                                {String(i + 1).padStart(2, '0')} /{' '}
                                {decision.tag}
                            </span>
                            <ItemHeading className="text-[19px] font-semibold">
                                {decision.title}
                            </ItemHeading>
                            <p className="text-[15px] leading-relaxed text-dim">
                                {decision.body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {study.deploy.length > 0 ? (
                <section className="flex flex-wrap gap-x-8 gap-y-6 border-t border-line py-14">
                    <SectionLabel as={sectionAs} className="flex-[1_1_220px]">
                        Run it yourself
                    </SectionLabel>
                    <div className="flex min-w-0 flex-[3_1_480px] flex-col gap-3">
                        {study.deploy.map((step) => (
                            <Shell key={step.command}>
                                <span className="text-faint">
                                    # {step.comment}
                                </span>
                                {'\n'}
                                <span className="text-faint">$</span>{' '}
                                {step.command}
                            </Shell>
                        ))}
                    </div>
                </section>
            ) : null}

            {study.lessons.length > 0 ? (
                <section className="flex flex-wrap gap-x-8 gap-y-6 border-t border-line py-14">
                    <SectionLabel as={sectionAs} className="flex-[1_1_220px]">
                        What I&apos;d do differently
                    </SectionLabel>
                    <ul className="flex min-w-0 flex-[3_1_480px] flex-col gap-4 text-base leading-relaxed text-body">
                        {study.lessons.map((lesson) => (
                            <li key={lesson} className="flex gap-3">
                                <span
                                    aria-hidden
                                    className="font-mono text-accent"
                                >
                                    !
                                </span>
                                <span>{lesson}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            {/*
              Two columns from sm up. The first and last project have only one
              neighbour, and an empty cell would let the grid's line colour
              show through as a grey block, so the single link spans the row.
            */}
            <nav
                aria-label="More projects"
                className="mt-8 grid gap-px border-t border-line bg-line font-mono sm:grid-cols-2"
            >
                {prev ? (
                    <SiblingLink
                        project={prev}
                        label="← Previous project"
                        className={next ? undefined : 'sm:col-span-2'}
                    />
                ) : null}
                {next ? (
                    <SiblingLink
                        project={next}
                        label="Next project →"
                        alignEnd
                        className={prev ? undefined : 'sm:col-span-2'}
                    />
                ) : null}
            </nav>
        </PageTransition>
    )
}

function SourceLink({ project }: { project: Project }) {
    if (!project.githubRepo) return null

    return (
        <a
            href={project.githubRepo}
            target="_blank"
            rel="noreferrer"
            className={buttonGhost}
        >
            View source code ↗
        </a>
    )
}

function SiblingLink({
    project,
    label,
    alignEnd,
    className,
}: {
    project: Project
    label: string
    alignEnd?: boolean
    className?: string
}) {
    return (
        <NavLink
            href={`/work/${project.slug}`}
            className={cn(
                'flex flex-col gap-1.5 bg-ink py-7 hover:text-accent',
                // "Next" sits on the right from sm up; stacked on phones,
                // both read left to right.
                alignEnd && 'sm:items-end sm:text-right',
                className
            )}
        >
            <span className="text-xs text-faint">{label}</span>
            <span className="text-lg">{project.name}</span>
        </NavLink>
    )
}
