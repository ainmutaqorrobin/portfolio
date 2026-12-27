import type { CSSProperties, ReactNode } from 'react'

import { ScrollRegion } from '@/components/scroll-region'
import { cn } from '@/lib/utils'

/**
 * Style for a `.reveal` block: `order` sets its place in the entrance
 * cascade when a page mounts.
 */
export function reveal(order: number) {
    return { '--i': order } as CSSProperties
}

/** The small label above a page title or section. */
export function Eyebrow({
    children,
    className,
    style,
}: {
    children: ReactNode
    className?: string
    style?: CSSProperties
}) {
    return (
        <p
            className={cn('font-mono text-[15px] text-faint', className)}
            style={style}
        >
            {children}
        </p>
    )
}

export function Cursor() {
    return (
        <span
            aria-hidden
            className="cursor-block ml-[0.08em] inline-block h-[0.82em] w-[0.5em] bg-accent align-[-0.04em]"
        />
    )
}

export function PageTitle({ children }: { children: ReactNode }) {
    return (
        <h1 className="font-mono text-[clamp(40px,7vw,88px)] leading-[0.95] font-extrabold tracking-[-0.05em]">
            {children}
        </h1>
    )
}

/** The small amber heading that opens a section. */
export function SectionLabel({
    children,
    className,
    as: Heading = 'h2',
}: {
    children: ReactNode
    className?: string
    /** Use `h3` when the section sits under another section heading. */
    as?: 'h2' | 'h3'
}) {
    return (
        <Heading
            className={cn(
                'font-mono text-sm font-normal text-accent',
                className
            )}
        >
            {children}
        </Heading>
    )
}

/**
 * A section opener for readers who skim: the small amber label, then one
 * plain sentence in large type that says what the section is.
 */
export function SectionHeading({
    label,
    children,
    className,
}: {
    label: string
    children: ReactNode
    className?: string
}) {
    return (
        <div className={cn('flex flex-col gap-3', className)}>
            <p className="font-mono text-sm text-accent">{label}</p>
            <h2 className="max-w-2xl text-[clamp(26px,3.6vw,38px)] leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
                {children}
            </h2>
        </div>
    )
}

/** Section with a label column on the left and content on the right. */
export function SplitSection({
    label,
    order,
    as,
    children,
}: {
    label: ReactNode
    order: number
    as?: 'h2' | 'h3'
    children: ReactNode
}) {
    return (
        <section
            className="reveal flex flex-wrap gap-x-8 gap-y-6 border-t border-line py-14"
            style={reveal(order)}
        >
            <SectionLabel as={as} className="flex-[1_1_220px]">
                {label}
            </SectionLabel>
            <div className="min-w-0 flex-[3_1_480px]">{children}</div>
        </section>
    )
}

export function PlusList({ items }: { items: string[] }) {
    return (
        <ul className="flex flex-col gap-2 text-base leading-relaxed text-body">
            {items.map((item) => (
                <li key={item} className="flex gap-3">
                    <span aria-hidden className="font-mono text-accent">
                        +
                    </span>
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    )
}

export function Shell({ children }: { children: ReactNode }) {
    return (
        <ScrollRegion
            as="pre"
            label="Code sample"
            className="overflow-x-auto bg-ink-2 px-4 py-4 font-mono text-[13px] leading-relaxed text-body"
        >
            {children}
        </ScrollRegion>
    )
}

/**
 * Dark cells on a line-coloured box, so the gaps between them draw the lines.
 * An empty cell would let the box show through as a grey block, so the cells
 * grow to fill a last row that is not full. Give each cell a width to start
 * from, such as `flex-[1_1_260px]`. The cells may shrink below their longest
 * word, otherwise one long tag widens its cell and breaks the row early.
 */
export const cellGrid =
    'flex flex-wrap gap-px border border-line bg-line *:min-w-0'

export const buttonPrimary =
    'inline-flex min-h-11 items-center bg-accent px-5 font-mono text-[13px] font-semibold text-ink transition-opacity hover:opacity-85'
export const buttonGhost =
    'inline-flex min-h-11 items-center border border-line-strong px-5 font-mono text-[13px] transition-colors hover:border-accent hover:text-accent'
/** Amber outline: draws the eye without competing with the one filled button. */
export const buttonAccent =
    'inline-flex min-h-11 items-center border border-accent px-5 font-mono text-[13px] text-accent transition-colors hover:bg-accent hover:text-ink'
