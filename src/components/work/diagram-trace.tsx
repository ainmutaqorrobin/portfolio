'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { buttonGhost } from '@/components/ui'
import { cn } from '@/lib/utils'

/** One arrow travelled by a dot. The numbers index the diagram's edges. */
export type TraceLeg = {
    edge: number
    from: string
    to: string
    /** Travels from the arrowhead back to its tail. */
    back: boolean
    /** An answer going back the way the request came, drawn in green. */
    reply: boolean
}

/** One caption, and the arrows its dots travel. Several paths move together. */
export type TraceStep = { note: string; paths: TraceLeg[][] }

// Milliseconds: the sending box lights up, a dot crosses one arrow, and a box
// it passes through holds it for a moment. START and HOLD have to outlast the
// dot's fade in globals.css (180ms).
const START = 250
const LEG = 900
const HOLD = 280
/** Lets the boxes and arrows finish drawing before the first dot leaves. */
const AUTOPLAY_DELAY = 1700

const travelTime = (step: TraceStep) =>
    Math.max(
        ...step.paths.map(
            (legs) => START + legs.length * LEG + (legs.length - 1) * HOLD
        )
    )

/** Long enough for the dots to arrive and for the caption to be read. */
const stepTime = (step: TraceStep) =>
    Math.max(travelTime(step) + 700, 600 + step.note.length * 45)

const ease = (t: number) =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

/**
 * Puts one moment of a step on the drawing: moves the dots and lights the
 * boxes and arrows in use. The drawing is server-rendered and never renders
 * again, so its elements are changed directly. Returns the middle of the dots
 * in drawing units, for keeping them in view on a narrow screen.
 */
function drawStep(svg: SVGSVGElement, step: TraceStep, time: number) {
    const lit = new Map<string, 'request' | 'reply'>()
    const dots = svg.querySelectorAll<SVGGElement>('[data-dot]')
    const xs: number[] = []

    dots.forEach((dot, i) => {
        const legs = step.paths[i]
        if (!legs) {
            dot.style.opacity = '0'
            return
        }
        const since = time - START
        const k = Math.min(
            legs.length - 1,
            Math.max(0, Math.floor(since / (LEG + HOLD)))
        )
        const leg = legs[k]
        const progress = (since - k * (LEG + HOLD)) / LEG
        const tone = leg.reply ? 'reply' : 'request'
        const path = svg.querySelector<SVGPathElement>(
            `[data-edge="${leg.edge}"]`
        )
        if (!path) return

        const along = ease(Math.min(1, Math.max(0, progress)))
        const length = path.getTotalLength()
        const point = path.getPointAtLength(
            length * (leg.back ? 1 - along : along)
        )
        // Before it leaves, the dot may still be fading out where the last step
        // ended, so it is not moved until it shows again.
        if (progress > 0) {
            dot.setAttribute('transform', `translate(${point.x} ${point.y})`)
            dot.dataset.dot = tone
        }
        // Between two arrows the dot is inside the box, which is lit instead.
        dot.style.opacity = progress > 0 && progress < 1 ? '1' : '0'
        xs.push(point.x)

        lit.set(`node:${progress < 0.85 ? leg.from : leg.to}`, tone)
        if (progress > 0) lit.set(`edge:${leg.edge}`, tone)
    })

    light(svg, lit)
    return xs.reduce((sum, x) => sum + x, 0) / Math.max(1, xs.length)
}

/** The same step with nothing moving: every arrow it uses, lit at once. */
function drawStill(svg: SVGSVGElement, step: TraceStep) {
    const lit = new Map<string, 'request' | 'reply'>()
    for (const leg of step.paths.flat()) {
        const tone = leg.reply ? 'reply' : 'request'
        lit.set(`edge:${leg.edge}`, tone)
        lit.set(`node:${leg.from}`, tone)
        lit.set(`node:${leg.to}`, tone)
    }
    const x = drawStep(svg, step, travelTime(step))
    light(svg, lit)
    // Resting on the arrowhead (or the tail, for a reply) shows the direction.
    svg.querySelectorAll<SVGGElement>('[data-dot]').forEach((dot, i) => {
        dot.style.opacity = step.paths[i] ? '1' : '0'
    })
    return x
}

function light(svg: SVGSVGElement, lit: Map<string, string>) {
    svg.querySelectorAll<SVGElement>('[data-edge], [data-node]').forEach(
        (el) => {
            const key = el.dataset.node
                ? `node:${el.dataset.node}`
                : `edge:${el.dataset.edge}`
            const tone = lit.get(key)
            if (tone) el.dataset.live = tone
            else delete el.dataset.live
        }
    )
}

/**
 * Scrolls the page just enough to show the boxes a step uses, between the
 * site header and the caption bar. Does nothing when they already show.
 */
function showStep(
    svg: SVGSVGElement,
    bar: Element,
    step: TraceStep,
    behavior: ScrollBehavior
) {
    const rects = step.paths
        .flat()
        .flatMap((leg) => [leg.from, leg.to])
        .map((id) => svg.querySelector(`[data-node="${id}"]`))
        .filter((node) => node !== null)
        .map((node) => node.getBoundingClientRect())
    const header = document.querySelector('header')?.getBoundingClientRect()
    const above =
        Math.min(...rects.map((rect) => rect.top)) - (header?.bottom ?? 0) - 16
    const below =
        Math.max(...rects.map((rect) => rect.bottom)) -
        bar.getBoundingClientRect().top +
        16
    // A step too tall to fit shows its top.
    const by = above < 0 ? above : Math.min(above, Math.max(0, below))
    if (Math.abs(by) > 1) window.scrollBy({ top: by, behavior })
}

/**
 * Plays a request through an architecture diagram: a dot travels the arrows
 * one step at a time while a caption says what is happening.
 *
 * It plays once by itself when the diagram is on screen, which takes longer
 * than five seconds, so the Pause button is required (WCAG 2.2.2). With
 * reduced motion it never starts by itself and no dot travels: each step just
 * lights up. Without JavaScript every caption is listed.
 */
export function DiagramTrace({
    title,
    steps,
    children,
}: {
    title: string
    steps: TraceStep[]
    children: ReactNode
}) {
    const root = useRef<HTMLDivElement>(null)
    const bar = useRef<HTMLDivElement>(null)
    const [index, setIndex] = useState(0)
    // 'all' plays to the end, 'one' plays the chosen step and stops.
    const [run, setRun] = useState<'all' | 'one' | null>(null)
    const [ended, setEnded] = useState(false)
    const [visible, setVisible] = useState(false)
    const [touched, setTouched] = useState(false)
    /** How far into the current step the dots are. Survives a pause. */
    const elapsed = useRef(0)
    /**
     * Whether the drawing (x) and the page (y) may be scrolled to keep up with
     * the dot. Each goes off once the visitor scrolls that way themselves, and
     * comes back when they press a control.
     */
    const follow = useRef({ x: true, y: true })

    const last = steps.length - 1

    useEffect(() => {
        const element = root.current
        if (!element || !('IntersectionObserver' in window)) {
            setVisible(true)
            return
        }
        const still = window.matchMedia('(prefers-reduced-motion: reduce)')
        let timer: ReturnType<typeof setTimeout> | undefined
        let started = false
        const observer = new IntersectionObserver(
            ([entry]) => {
                setVisible(entry.intersectionRatio >= 0.1)
                if (started || entry.intersectionRatio < 0.35) return
                started = true
                if (still.matches) return
                timer = setTimeout(
                    () => setRun((now) => now ?? 'all'),
                    AUTOPLAY_DELAY
                )
            },
            { threshold: [0, 0.1, 0.35] }
        )
        observer.observe(element)

        const letGo = (dx: number, dy: number) => {
            follow.current[Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'] = false
        }
        let touch = { x: 0, y: 0 }
        const onWheel = (e: WheelEvent) => letGo(e.deltaX, e.deltaY)
        const onTouchStart = ({ touches: [t] }: TouchEvent) => {
            touch = { x: t.clientX, y: t.clientY }
        }
        const onTouchMove = ({ touches: [t] }: TouchEvent) =>
            letGo(t.clientX - touch.x, t.clientY - touch.y)
        const onKey = ({ key }: KeyboardEvent) => {
            if (/^Arrow(Left|Right)$/.test(key)) letGo(1, 0)
            else if (/^(Arrow|Page|Home|End)/.test(key)) letGo(0, 1)
        }
        const passive = { passive: true }
        window.addEventListener('wheel', onWheel, passive)
        window.addEventListener('touchstart', onTouchStart, passive)
        window.addEventListener('touchmove', onTouchMove, passive)
        window.addEventListener('keydown', onKey)
        // Any press on the controls before the first dot leaves wins over it.
        const cancel = () => clearTimeout(timer)
        element.addEventListener('click', cancel)
        return () => {
            cancel()
            observer.disconnect()
            window.removeEventListener('wheel', onWheel)
            window.removeEventListener('touchstart', onTouchStart)
            window.removeEventListener('touchmove', onTouchMove)
            window.removeEventListener('keydown', onKey)
            element.removeEventListener('click', cancel)
        }
    }, [])

    useEffect(() => {
        const svg = root.current?.querySelector('svg')
        if (!svg || !run || !visible) return
        const step = steps[index]
        const still = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
        const scroller = svg.parentElement
        const scale = svg.getBoundingClientRect().width / 1000
        const overflows =
            scroller && scroller.scrollWidth > scroller.clientWidth + 1
        let left = scroller?.scrollLeft ?? 0
        const keepInView = (x: number, share: number) => {
            if (!scroller || !overflows || !follow.current.x) return
            const target = Math.min(
                scroller.scrollWidth - scroller.clientWidth,
                Math.max(0, x * scale - scroller.clientWidth / 2)
            )
            left += (target - left) * share
            scroller.scrollLeft = left
        }

        // The page itself only moves for someone who pressed a control.
        if (touched && follow.current.y && bar.current) {
            showStep(svg, bar.current, step, still ? 'instant' : 'smooth')
        }

        const until = run === 'all' ? stepTime(step) : travelTime(step)
        let frame = 0
        let before = performance.now()
        const tick = (now: number) => {
            // A tab left in the background must not skip steps on return.
            elapsed.current += Math.min(64, now - before)
            before = now
            if (still) keepInView(drawStill(svg, step), 1)
            else keepInView(drawStep(svg, step, elapsed.current), 0.08)

            if (elapsed.current < until) {
                frame = requestAnimationFrame(tick)
                return
            }
            if (run === 'all' && index < last) {
                elapsed.current = 0
                setIndex(index + 1)
                return
            }
            setRun(null)
            setEnded(index === last)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [run, visible, index, steps, last, touched])

    const playing = run === 'all'

    const toggle = () => {
        setTouched(true)
        if (playing) {
            setRun(null)
            return
        }
        follow.current = { x: true, y: true }
        // From the end, start over. After a single step, go on to the next.
        if (ended) {
            elapsed.current = 0
            setIndex(0)
        }
        setEnded(false)
        setRun('all')
    }

    const goTo = (next: number) => {
        if (next < 0 || next > last) return
        setTouched(true)
        follow.current = { x: true, y: true }
        elapsed.current = 0
        setEnded(false)
        setIndex(next)
        setRun('one')
    }

    const square = cn(
        buttonGhost,
        'w-11 justify-center px-0 aria-disabled:cursor-default aria-disabled:border-line aria-disabled:text-faint'
    )

    return (
        <div ref={root}>
            {children}
            {/*
              Sticks to the bottom of the screen while the diagram is taller
              than it, so the caption is always beside the moving dot.
            */}
            <div
                ref={bar}
                role="group"
                aria-label={title}
                className="trace-bar sticky bottom-0 z-10 mt-4 flex flex-col gap-3 border border-line-strong bg-ink-2 px-4 py-3.5 md:flex-row md:items-center md:gap-6"
            >
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <p className="flex justify-between gap-4 font-mono text-xs text-accent md:justify-start">
                        {title}
                        <span className="trace-controls text-faint">
                            {index + 1} of {steps.length}
                        </span>
                    </p>
                    {/* One shared cell, so the longest caption reserves the room. */}
                    <ol className="trace-notes text-[15px] leading-snug text-fg">
                        {steps.map((step, i) => (
                            <li
                                key={step.note}
                                data-current={i === index || undefined}
                            >
                                {step.note}
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="trace-controls flex flex-none gap-2">
                    <button
                        type="button"
                        onClick={toggle}
                        className={cn(
                            buttonGhost,
                            'min-w-[7.5rem] flex-1 justify-center md:flex-none'
                        )}
                    >
                        {playing ? 'Pause' : ended ? 'Play again' : 'Play'}
                    </button>
                    <button
                        type="button"
                        aria-label="Previous step"
                        aria-disabled={index === 0}
                        onClick={() => goTo(index - 1)}
                        className={square}
                    >
                        ←
                    </button>
                    <button
                        type="button"
                        aria-label="Next step"
                        aria-disabled={index === last}
                        onClick={() => goTo(index + 1)}
                        className={square}
                    >
                        →
                    </button>
                </div>
                {/* Read out only when the visitor moves through the steps. */}
                <p aria-live="polite" className="sr-only">
                    {touched && !playing
                        ? `Step ${index + 1} of ${steps.length}. ${steps[index].note}`
                        : ''}
                </p>
            </div>
        </div>
    )
}
