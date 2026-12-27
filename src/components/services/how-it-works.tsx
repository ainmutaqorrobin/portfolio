import { reveal, SectionHeading } from '@/components/ui'
import { siteServices } from '@/lib/content'

/**
 * How a project runs, as numbered steps. Shown on the home page and on the
 * Services page, so a visitor sees the price and the handover terms before
 * they write in.
 */
export function HowItWorks({ order }: { order: number }) {
    return (
        <section
            className="reveal flex flex-col gap-8 border-t border-line py-14"
            style={reveal(order)}
        >
            <SectionHeading label="How it works">
                From your first message to launch.
            </SectionHeading>
            {/*
              Five steps: one row on wide screens, where each column still
              has room for a readable line. Narrower than that, two columns
              with the last step spanning both, so no empty cell is left over.
            */}
            <ol className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-5">
                {siteServices.steps.map((step, index) => (
                    <li
                        key={step.title}
                        className="flex flex-col gap-3 bg-ink p-5 sm:last:col-span-2 xl:last:col-span-1"
                    >
                        <span
                            aria-hidden
                            className="font-mono text-xs text-accent"
                        >
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-[17px] leading-snug font-semibold">
                            {step.title}
                        </h3>
                        <p className="text-[15px] leading-relaxed text-body">
                            {step.text}
                        </p>
                    </li>
                ))}
            </ol>
        </section>
    )
}
