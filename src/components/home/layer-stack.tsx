import type { CSSProperties, ReactNode } from 'react'

import { StackStage } from '@/components/home/stack-stage'
import { siteProfile } from '@/lib/content'

/**
 * What is drawn on each slab, top slab first, on a 100 × 100 grid.
 *
 * Only the top slab is seen whole. On the others the slab above hides
 * everything but a band along the left and bottom edges, so their drawings
 * keep to that band.
 */
const art: ReactNode[] = [
    // Screens: a phone and a browser window.
    <>
        <rect x="11" y="13" width="31" height="58" rx="4" />
        <path d="M19 24h15M19 32h9" />
        <rect className="solid" x="19" y="55" width="15" height="7" rx="2" />
        <rect x="51" y="29" width="38" height="42" rx="3" />
        <path d="M51 39h38M57 48h13M57 55h26M57 62h19" />
    </>,
    // Logic: steps joined by a path, with one decision.
    <>
        <path d="M20 21v15M20 49v18M31 80h13M60 80h12" />
        <rect x="12" y="9" width="16" height="12" rx="2" />
        <rect x="12" y="37" width="16" height="12" rx="2" />
        <path d="M20 68l11 12-11 12L9 80z" />
        <rect x="44" y="74" width="16" height="12" rx="2" />
        <rect className="solid" x="72" y="74" width="16" height="12" rx="2" />
    </>,
    // Data: rows and columns of records.
    <>
        <path d="M8 8h26v84H8zM8 29h26M8 50h26M8 71h26" />
        <path d="M34 71h58v21H34M54 71v21M73 71v21" />
        <path d="M14 18h12M14 39h9M14 60h13M14 81h10M40 81h8M60 81h7M79 81h8" />
    </>,
    // Launch: servers, each with a green light.
    <>
        <rect x="8" y="9" width="24" height="17" rx="2" />
        <rect x="8" y="40" width="24" height="17" rx="2" />
        <rect x="8" y="73" width="24" height="17" rx="2" />
        <rect x="40" y="73" width="24" height="17" rx="2" />
        <rect x="72" y="73" width="20" height="17" rx="2" />
        <circle className="ok" cx="14" cy="17.5" r="2.2" />
        <circle className="ok" cx="14" cy="48.5" r="2.2" />
        <circle className="ok" cx="14" cy="81.5" r="2.2" />
        <circle className="ok" cx="46" cy="81.5" r="2.2" />
        <circle className="ok" cx="78" cy="81.5" r="2.2" />
    </>,
]

/**
 * The hero drawing: an app pulled apart into its four layers. It is the
 * headline said again as a picture, and every word in it is also plain text.
 *
 * This component draws the slabs. `StackStage` adds the labels, the line for
 * the chosen layer, and the motion.
 */
export function LayerStack() {
    const { layers } = siteProfile

    return (
        <StackStage layers={layers}>
            {/* Decoration only: the labels and lines carry the meaning. */}
            <div className="stack-planes" aria-hidden>
                {layers.map((layer, index) => (
                    <div
                        key={layer.name}
                        className="stack-layer"
                        data-layer={index}
                        style={
                            {
                                '--n': layers.length - 1 - index,
                            } as CSSProperties
                        }
                    >
                        {index < layers.length - 1 && (
                            <>
                                <span className="stack-leg stack-leg-l" />
                                <span className="stack-leg stack-leg-f" />
                                <span className="stack-leg stack-leg-r" />
                            </>
                        )}
                        <div className="stack-slab">
                            <div className="stack-top">
                                <svg
                                    className="stack-art"
                                    viewBox="0 0 100 100"
                                >
                                    {art[index]}
                                </svg>
                            </div>
                            <div className="stack-side-l" />
                            <div className="stack-side-b" />
                        </div>
                    </div>
                ))}
            </div>
        </StackStage>
    )
}
