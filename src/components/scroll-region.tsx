'use client'

import { useEffect, useState, type ReactNode } from 'react'

/**
 * A box that scrolls sideways when its content is too wide for it: a code
 * block, or a diagram on a narrow screen.
 *
 * While it scrolls it is a tab stop with a name, so someone using only a
 * keyboard can move it with the arrow keys. That is not only phones: a laptop
 * zoomed to 400% is just as narrow. While everything fits it is not a tab
 * stop, so it adds no empty stops on the way down the page.
 *
 * Pass the `overflow-x-auto` class yourself, along with the rest of the styling.
 */
export function ScrollRegion({
    label,
    as: Tag = 'div',
    className,
    children,
}: {
    /** Read out when the box takes focus, e.g. "Code sample". */
    label: string
    as?: 'div' | 'pre'
    className?: string
    children: ReactNode
}) {
    const [element, setElement] = useState<HTMLElement | null>(null)
    const [scrolls, setScrolls] = useState(false)

    useEffect(() => {
        if (!element) return
        let live = true
        const check = () => {
            if (live) setScrolls(element.scrollWidth > element.clientWidth + 1)
        }
        check()
        // A web font that arrives late can change how wide the text is.
        document.fonts?.ready.then(check)
        if (!('ResizeObserver' in window)) {
            return () => {
                live = false
            }
        }
        const observer = new ResizeObserver(check)
        observer.observe(element)
        return () => {
            live = false
            observer.disconnect()
        }
    }, [element])

    return (
        <Tag
            ref={setElement}
            className={className}
            {...(scrolls
                ? { tabIndex: 0, role: 'group', 'aria-label': label }
                : null)}
        >
            {children}
        </Tag>
    )
}
