'use client'

import {
    useEffect,
    useId,
    useRef,
    useState,
    type CSSProperties,
    type ReactNode,
} from 'react'

import type { AppLayer } from '@/lib/content'

// Must match --pitch and --spin on .stack in globals.css.
const BASE_PITCH = 58
const BASE_SPIN = -45
/** Most the pointer can turn the stack, in degrees. */
const MAX_PITCH = 4
const MAX_SPIN = 7
/** The stack is fully apart once the page has scrolled this share of a screen. */
const EXPLODE_OVER = 0.45

const radians = (degrees: number) => (degrees * Math.PI) / 180
const clamp = (value: number, low: number, high: number) =>
    Math.min(high, Math.max(low, value))

/**
 * Drives the stack from the scroll position and the pointer by writing CSS
 * variables on its root, and nothing else. All drawing is done by the rules
 * in globals.css, so without this the stack is still there, just at rest.
 */
function animate(root: HTMLElement) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Where each value is now, and where it is heading.
    let explode = 0
    let explodeTo = 0
    let tiltX = 0
    let tiltXTo = 0
    let tiltY = 0
    let tiltYTo = 0
    let frame = 0
    let onScreen = true
    // Scrolling opens the stack. So does pointing at it or tabbing into it,
    // which is the only way to see it open before the hero scrolls away.
    let scrolled = 0
    let pointed = false
    let focused = false
    // While the stack is opening or closing, hovering a slab chooses nothing:
    // see the pointer handler in StackStage.
    let moving = false

    const noteMoving = () => {
        const now = Math.abs(explodeTo - explode) > 0.02
        if (now === moving) return
        moving = now
        root.dataset.moving = String(now)
    }

    const paint = () => {
        // The stack turns to face the pointer.
        const pitch = BASE_PITCH + tiltY * MAX_PITCH
        const spin = BASE_SPIN - tiltX * MAX_SPIN
        const style = root.style
        style.setProperty('--explode', explode.toFixed(4))
        style.setProperty('--pitch', `${pitch.toFixed(3)}deg`)
        style.setProperty('--spin', `${spin.toFixed(3)}deg`)
        style.setProperty('--sin', Math.sin(radians(pitch)).toFixed(4))
        style.setProperty(
            '--dys',
            (
                Math.sin(radians(spin - BASE_SPIN)) * Math.cos(radians(pitch))
            ).toFixed(4)
        )
    }

    const step = () => {
        frame = 0
        explode += (explodeTo - explode) * 0.2
        tiltX += (tiltXTo - tiltX) * 0.1
        tiltY += (tiltYTo - tiltY) * 0.1
        const settled =
            Math.abs(explodeTo - explode) < 0.001 &&
            Math.abs(tiltXTo - tiltX) < 0.001 &&
            Math.abs(tiltYTo - tiltY) < 0.001
        if (settled) {
            explode = explodeTo
            tiltX = tiltXTo
            tiltY = tiltYTo
        }
        noteMoving()
        paint()
        if (!settled) frame = requestAnimationFrame(step)
    }

    const wake = () => {
        if (!frame && onScreen && !still.matches) {
            frame = requestAnimationFrame(step)
        }
    }

    const aim = () => {
        explodeTo = pointed || focused ? 1 : scrolled
        noteMoving()
    }

    const readScroll = () => {
        scrolled = clamp(
            window.scrollY / (window.innerHeight * EXPLODE_OVER),
            0,
            1
        )
        aim()
    }

    const onScroll = () => {
        readScroll()
        wake()
    }

    const onEnter = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        pointed = true
        aim()
        wake()
    }

    const onLeave = () => {
        pointed = false
        aim()
        wake()
    }

    const onFocusIn = () => {
        focused = true
        aim()
        wake()
    }

    const onFocusOut = () => {
        focused = false
        aim()
        wake()
    }

    const onPointerMove = (event: PointerEvent) => {
        // A finger scrolls the page: only a mouse turns the stack.
        if (event.pointerType !== 'mouse') return
        tiltXTo = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1)
        tiltYTo = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1)
        wake()
    }

    const onPointerLeave = () => {
        tiltXTo = 0
        tiltYTo = 0
        wake()
    }

    // Reduced motion: hand the stack back to the stylesheet, which shows it
    // still and already apart.
    const onStillChange = () => {
        if (still.matches) {
            cancelAnimationFrame(frame)
            frame = 0
            for (const name of [
                '--explode',
                '--pitch',
                '--spin',
                '--sin',
                '--dys',
            ]) {
                root.style.removeProperty(name)
            }
            moving = false
            delete root.dataset.moving
        } else {
            onScroll()
        }
    }

    const watcher = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting
        if (onScreen) onScroll()
    })
    watcher.observe(root)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    root.addEventListener('pointerenter', onEnter)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('focusin', onFocusIn)
    root.addEventListener('focusout', onFocusOut)
    still.addEventListener('change', onStillChange)

    // Start where the page already is, without easing in from closed.
    if (!still.matches) {
        readScroll()
        explode = explodeTo
        paint()
    }

    return () => {
        cancelAnimationFrame(frame)
        watcher.disconnect()
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onScroll)
        window.removeEventListener('pointermove', onPointerMove)
        document.documentElement.removeEventListener(
            'pointerleave',
            onPointerLeave
        )
        root.removeEventListener('pointerenter', onEnter)
        root.removeEventListener('pointerleave', onLeave)
        root.removeEventListener('focusin', onFocusIn)
        root.removeEventListener('focusout', onFocusOut)
        still.removeEventListener('change', onStillChange)
    }
}

/**
 * The interactive shell around the layer drawing: it remembers which layer is
 * chosen, renders the labels and their lines, and runs the motion.
 *
 * The drawing itself arrives as `children` from the server, so its markup is
 * not shipped a second time as JavaScript.
 */
export function StackStage({
    layers,
    children,
}: {
    layers: AppLayer[]
    children: ReactNode
}) {
    const root = useRef<HTMLDivElement>(null)
    const id = useId()
    const [active, setActive] = useState(0)
    // Where the pointer was when it last chose a layer.
    const chosenAt = useRef({ x: -1, y: -1 })

    useEffect(() => {
        if (root.current) return animate(root.current)
    }, [])

    return (
        <div
            ref={root}
            className="stack"
            data-active={active}
            // Hovering a slab or a label chooses that layer.
            onPointerOver={(event) => {
                const layer = (event.target as Element).closest<HTMLElement>(
                    '[data-layer]'
                )
                if (!layer) return
                // Slabs move when the stack opens and when one is chosen, and
                // that can slide a different slab under a pointer that has
                // not moved. Only a pointer that moved gets to choose, and
                // only once the stack has finished opening.
                const { x, y } = chosenAt.current
                const samePlace = event.clientX === x && event.clientY === y
                const onSlab = !layer.matches('button')
                if (
                    onSlab &&
                    (samePlace || root.current?.dataset.moving === 'true')
                ) {
                    return
                }
                chosenAt.current = { x: event.clientX, y: event.clientY }
                setActive(Number(layer.dataset.layer))
            }}
        >
            <div className="stack-stage">{children}</div>
            {/* Under the drawing, or beside it where a tablet has the room. */}
            <div className="stack-text">
                <ol className="stack-legend">
                    {layers.map((layer, index) => (
                        <li key={layer.name}>
                            <button
                                type="button"
                                className="stack-label"
                                style={
                                    {
                                        '--n': layers.length - 1 - index,
                                    } as CSSProperties
                                }
                                data-layer={index}
                                aria-expanded={active === index}
                                aria-controls={`${id}-${index}`}
                                onClick={() => setActive(index)}
                                onFocus={() => setActive(index)}
                            >
                                <span className="stack-label-in">
                                    {layer.name}
                                </span>
                            </button>
                            <p
                                id={`${id}-${index}`}
                                className="stack-line text-[15px] leading-relaxed text-body"
                            >
                                {/* The button above already says the name. */}
                                <span
                                    aria-hidden
                                    className="font-semibold text-accent"
                                >
                                    {layer.name}.{' '}
                                </span>
                                {layer.line}
                                <span className="mt-1.5 block font-mono text-[11px] text-faint">
                                    Built with {layer.tag}
                                </span>
                            </p>
                        </li>
                    ))}
                </ol>
                {/* A mouse finds the layers by passing over them. A finger needs telling. */}
                <p className="stack-hint mt-3 font-mono text-[11px] text-faint">
                    Tap a layer to see what it does.
                </p>
            </div>
        </div>
    )
}
