'use client'

import { useId, useState } from 'react'

import { buttonGhost, buttonPrimary } from '@/components/ui'
import { track, trackEvent } from '@/lib/analytics'

const timings = ['As soon as possible', 'In 1 to 3 months', 'No fixed date']

function composeMessage(need: string, when: string, budget: string) {
    const lines = [
        need.trim() && `What I need: ${need.trim()}`,
        when && `When: ${when}`,
        budget.trim() && `Rough budget: ${budget.trim()}`,
    ].filter(Boolean)

    if (lines.length === 0) return "Hi Ain, I'd like to talk about a project."
    return ["Hi Ain, I'd like to start a project.", '', ...lines].join('\n')
}

const fieldLabel = 'flex items-baseline gap-3 text-lg font-semibold'
const fieldNumber = 'font-mono text-xs font-normal text-accent'
const fieldHint = 'text-[15px] text-dim'
const fieldInput =
    'w-full border border-line-strong bg-ink-2 px-4 py-3 text-base text-fg placeholder:text-faint focus:border-accent'

/**
 * Three quick questions that write a message for the visitor. Nothing is sent
 * or stored here: the two buttons are plain links that open WhatsApp or the
 * visitor's email app with the message filled in. Without JavaScript they
 * still open both, just with a short greeting.
 */
export function ProjectBrief({
    whatsapp,
    email,
}: {
    whatsapp: string
    email: string
}) {
    const id = useId()
    const [need, setNeed] = useState('')
    const [when, setWhen] = useState('')
    const [budget, setBudget] = useState('')

    const message = composeMessage(need, when, budget)
    const whatsappHref = `${whatsapp}?text=${encodeURIComponent(message)}`
    const emailHref = `mailto:${email}?subject=${encodeURIComponent(
        'New project'
    )}&body=${encodeURIComponent(message)}`

    return (
        <form
            className="flex flex-col gap-9"
            onSubmit={(event) => event.preventDefault()}
        >
            <div className="flex flex-col gap-3">
                <label htmlFor={`${id}-need`} className={fieldLabel}>
                    <span aria-hidden className={fieldNumber}>
                        01
                    </span>
                    What do you need?
                </label>
                <textarea
                    id={`${id}-need`}
                    rows={3}
                    value={need}
                    onChange={(event) => setNeed(event.target.value)}
                    aria-describedby={`${id}-need-hint`}
                    placeholder="A booking app for my clinic"
                    className={fieldInput}
                />
                <p id={`${id}-need-hint`} className={fieldHint}>
                    A sentence or two is enough.
                </p>
            </div>

            <fieldset className="flex flex-col gap-3">
                <legend className={fieldLabel}>
                    <span aria-hidden className={fieldNumber}>
                        02
                    </span>
                    When do you need it?
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                    {timings.map((option) => (
                        <label
                            key={option}
                            className="flex min-h-11 cursor-pointer items-center border border-line-strong px-4 font-mono text-[13px] transition-colors hover:border-accent has-checked:border-accent has-checked:bg-accent has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent"
                        >
                            <input
                                type="radio"
                                name={`${id}-when`}
                                value={option}
                                checked={when === option}
                                onChange={() => setWhen(option)}
                                className="sr-only"
                            />
                            {option}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div className="flex flex-col gap-3">
                <label htmlFor={`${id}-budget`} className={fieldLabel}>
                    <span aria-hidden className={fieldNumber}>
                        03
                    </span>
                    Rough budget
                    <span className="font-mono text-xs font-normal text-faint">
                        optional
                    </span>
                </label>
                <input
                    id={`${id}-budget`}
                    type="text"
                    value={budget}
                    onChange={(event) => setBudget(event.target.value)}
                    aria-describedby={`${id}-budget-hint`}
                    autoComplete="off"
                    className={fieldInput}
                />
                <p id={`${id}-budget-hint`} className={fieldHint}>
                    A range is fine. Leave it empty if you are not sure yet.
                </p>
            </div>

            <figure className="flex flex-col gap-2.5">
                <figcaption className="font-mono text-xs text-faint">
                    Your message
                </figcaption>
                <p className="border-l-2 border-accent bg-ink-2 px-4 py-3.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-body [overflow-wrap:anywhere]">
                    {message}
                </p>
            </figure>

            <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-3">
                    <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        className={buttonPrimary}
                        {...track(trackEvent.whatsapp, { place: 'brief' })}
                    >
                        Send on WhatsApp ↗
                    </a>
                    <a
                        href={emailHref}
                        className={buttonGhost}
                        {...track(trackEvent.email, { place: 'brief' })}
                    >
                        Send by email
                    </a>
                </div>
                <p className={fieldHint}>
                    Nothing is saved on this site. The buttons open WhatsApp or
                    your email app with this message ready to send.
                </p>
            </div>
        </form>
    )
}
