import { NavLink } from '@/components/site/nav-link'
import { buttonAccent, buttonGhost } from '@/components/ui'
import { ProjectShot } from '@/components/work/project-shot'
import { track, trackEvent } from '@/lib/analytics'
import { clientProjects } from '@/lib/content'

/**
 * The live apps a client can open, in plain language: a screenshot, one line
 * about what it does, and a "Try it" button. The engineering write-up is one
 * click further, on the project's own page.
 */
export function LiveProjects({ place }: { place: string }) {
    return (
        <ul className="grid gap-px border border-line bg-line md:grid-cols-2">
            {clientProjects.map((project) => {
                const href = `/work/${project.slug}`
                return (
                    <li
                        key={project.slug}
                        className="flex flex-col gap-5 bg-ink p-6 sm:p-7"
                    >
                        {/* Same destination as the title, so keep it out of the tab order. */}
                        <NavLink
                            href={href}
                            tabIndex={-1}
                            aria-hidden
                            className="transition-opacity hover:opacity-85"
                        >
                            <ProjectShot
                                project={project}
                                sizes="(min-width: 768px) 520px, 92vw"
                                className="aspect-16/10"
                            />
                        </NavLink>
                        <div className="flex flex-col gap-2.5">
                            <h3 className="font-mono text-xl font-semibold">
                                <NavLink
                                    href={href}
                                    className="decoration-accent decoration-2 underline-offset-[6px] hover:text-accent hover:underline"
                                >
                                    {project.name}
                                </NavLink>
                            </h3>
                            <p className="leading-relaxed text-body">
                                {project.plain.summary}
                            </p>
                            {project.plain.tryNote ? (
                                <p className="font-mono text-xs text-faint">
                                    {project.plain.tryNote}
                                </p>
                            ) : null}
                        </div>
                        {/* Pinned to the bottom, so the buttons line up across cards. */}
                        <div className="mt-auto flex flex-wrap gap-3">
                            <a
                                href={project.hostedLink}
                                target="_blank"
                                rel="noreferrer"
                                className={buttonAccent}
                                {...track(trackEvent.demo, {
                                    project: project.slug,
                                    place,
                                })}
                            >
                                Try it ↗
                                <span className="sr-only">
                                    : {project.name}, opens in a new tab
                                </span>
                            </a>
                            <NavLink href={href} className={buttonGhost}>
                                How it is built
                                <span className="sr-only">
                                    : {project.name}
                                </span>
                            </NavLink>
                        </div>
                    </li>
                )
            })}
        </ul>
    )
}
