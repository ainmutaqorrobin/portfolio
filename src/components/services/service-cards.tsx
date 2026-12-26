import { NavLink } from '@/components/site/nav-link'
import { siteServices } from '@/lib/content'

/**
 * The four services as a grid for the home page: what each one is, in two
 * lines. The whole card is one link to that service on the Services page,
 * where the proof is.
 */
export function ServiceCards() {
    return (
        <ol className="grid gap-px border border-line bg-line sm:grid-cols-2">
            {siteServices.services.map((service, index) => (
                <li
                    key={service.id}
                    className="group relative flex flex-col gap-3 bg-ink p-6 transition-colors hover:bg-ink-2 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent"
                >
                    <div className="flex items-center justify-between font-mono text-xs">
                        <span aria-hidden className="text-accent">
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        <span
                            aria-hidden
                            className="text-faint transition-colors group-hover:text-accent"
                        >
                            →
                        </span>
                    </div>
                    <h3 className="text-[22px] leading-tight font-semibold tracking-[-0.01em]">
                        {/* The link's ::after covers the card, so all of it is clickable. */}
                        <NavLink
                            href={`/services#${service.id}`}
                            className="transition-colors group-hover:text-accent after:absolute after:inset-0 focus-visible:outline-none"
                        >
                            {service.title}
                        </NavLink>
                    </h3>
                    <p className="text-base leading-relaxed text-body">
                        {service.promise}
                    </p>
                </li>
            ))}
        </ol>
    )
}
