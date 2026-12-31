'use client'

import { Lightbulb } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Button } from '@/components/ui/button'
import { imageUrlSchema, type FinalQuestion } from '@/lib/boards/schema'
import type { Team } from '@/lib/game/schema'
import { cn } from '@/lib/utils'
import { QuestionClock } from './clock'
import { reducedMotion } from './motion'

let origin: { rect: DOMRect; at: number } | null = null

/** Remembers which card was clicked, so the question can grow out of it. */
export function zoomFrom(rect: DOMRect) {
  origin = { rect, at: Date.now() }
}

/** Long questions get smaller type, so they fit without scrolling. */
export function fitText(text: string, scale = 1): CSSProperties {
  // The smallest size in rem is what a phone gets, where a share of the screen is too little.
  const steps: [length: number, vw: number, vh: number, rem: number][] = [
    [40, 6.2, 12, 2],
    [90, 4.8, 9, 1.65],
    [160, 3.8, 7, 1.35],
    [280, 3, 5.4, 1.15],
    [500, 2.3, 4, 1.05],
    [Infinity, 1.7, 2.9, 1],
  ]
  const [, vw, vh, rem] = steps.find(([length]) => text.length <= length)!
  const smallest = Math.max(1.05, (rem * (1 + scale)) / 2)
  return { fontSize: `max(${smallest}rem, min(${vw * scale}vw, ${vh * scale}vh))` }
}

type Props = {
  title: string
  points?: number
  card: FinalQuestion
  color: CSSProperties
  /** With the answer showing, the question shrinks and `children` takes the space below. */
  answered: boolean
  /** Leaves more room for the teams under the answer. */
  crowded?: boolean
  /** A reminder for the teams while they write. */
  note?: string
  teams: Team[]
  onReveal: () => void
  onPutBack?: () => void
  children?: ReactNode
}

export function QuestionView(props: Props) {
  const { title, points, card, color, answered, crowded, note, teams, children } = props
  const { onReveal, onPutBack } = props
  const root = useRef<HTMLElement>(null)
  const [showHint, setShowHint] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  // The final question has no points. Its bets below need more room than a row of teams.
  const isFinal = points === undefined
  const image = imageUrlSchema.safeParse(card.image)
  const writers = teams.filter((team) => team.twoGuesses).map((team) => team.name)

  // A very long question would leave the answer below the fold.
  useEffect(() => {
    const answer = body.current?.querySelector<HTMLElement>('p[data-answer]')
    if (answered && answer) body.current!.scrollTop = answer.offsetTop - 8
  }, [answered])

  useLayoutEffect(() => {
    // Only right after the click, not when coming back with undo or a refresh.
    const from = origin && Date.now() - origin.at < 1000 ? origin.rect : null
    const card = root.current
    const box = card?.getBoundingClientRect()
    if (!from || !card || !box || reducedMotion()) return
    const x = from.x + from.width / 2 - (box.x + box.width / 2)
    const y = from.y + from.height / 2 - (box.y + box.height / 2)
    const zoom = card.animate(
      [
        {
          transform: `translate(${x}px, ${y}px) scale(${from.width / box.width}, ${from.height / box.height})`,
        },
        { transform: 'none' },
      ],
      { duration: 500, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
    )
    const inside = [...card.querySelectorAll('[data-inside]')].map((part, index) =>
      part.animate([{ opacity: 0, transform: 'translateY(16px)' }, {}], {
        duration: 300,
        delay: 400 + index * 60,
        easing: 'ease-out',
        fill: 'backwards',
      }),
    )
    return () => [zoom, ...inside].forEach((animation) => animation.cancel())
  }, [])

  return (
    <section
      ref={root}
      style={color}
      aria-label={title}
      className="flex min-h-0 flex-1 flex-col gap-[2vh] overflow-hidden rounded-2xl bg-(--route) polka-dots p-[clamp(1rem,2.4vw,2.5rem)] text-(--route-ink) short:gap-1 short:p-3"
    >
      <header data-inside className="flex items-baseline justify-between gap-6">
        <h2 className="text-[clamp(1rem,1.8vw,2rem)] font-extrabold">{title}</h2>
        {points !== undefined && (
          <p className="font-sign text-[clamp(1.5rem,3vw,3.5rem)] leading-none">{points}</p>
        )}
      </header>

      <div
        ref={body}
        data-inside
        className="relative flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-[2vh] overflow-x-hidden overflow-y-auto text-center"
      >
        <p
          className={cn(
            'leading-tight font-bold text-balance wrap-anywhere whitespace-pre-line',
            // The host has read it out by now, and the answer needs the room.
            answered && 'short:hidden',
          )}
          style={{
            ...fitText(card.question, answered ? (crowded ? 0.4 : 0.5) : image.success ? 0.7 : 1),
            maxWidth: card.question.length > 160 || answered ? '60ch' : '34ch',
          }}
        >
          {card.question}
        </p>
        {image.success && (
          // The image can be on any site, which next/image doesn't allow.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.data}
            alt="Picture for this question"
            referrerPolicy="no-referrer"
            className={cn(
              'max-w-full rounded-xl object-contain',
              answered ? 'h-[14vh]' : 'h-[36vh]',
            )}
          />
        )}
        {answered && (
          <p
            data-answer
            className={cn(
              'rounded-2xl border-4 border-white bg-(--stage) polka-dots px-[0.6em] py-[0.25em] leading-tight font-extrabold text-balance wrap-anywhere whitespace-pre-line text-(--route-2) motion-safe:animate-[flip-in_0.6s_cubic-bezier(0.34,1.56,0.64,1)_backwards]',
              isFinal ? 'max-w-[44ch]' : 'max-w-[28ch]',
            )}
            style={fitText(
              card.answer,
              crowded ? 0.5 : isFinal || card.question.length > 160 ? 0.6 : 0.85,
            )}
          >
            {card.answer}
          </p>
        )}
        {answered && card.fact && (
          <p
            data-answer
            className="max-w-[60ch] text-[clamp(0.95rem,min(1.9vw,3.2vh),2rem)] font-semibold text-balance wrap-anywhere whitespace-pre-line motion-safe:animate-[flip-in_0.6s_cubic-bezier(0.34,1.56,0.64,1)_0.2s_backwards]"
          >
            Fun fact: {card.fact}
          </p>
        )}
        {showHint && !answered && card.hint && (
          <p className="text-[clamp(1.25rem,2.4vw,2.5rem)]">Hint: {card.hint}</p>
        )}
      </div>

      {answered ? (
        children
      ) : (
        <footer data-inside className="flex flex-col items-center gap-3">
          {note && (
            <p className="text-[clamp(1.1rem,min(2.2vw,4vh),2.25rem)] leading-tight font-bold text-balance">
              {note}
            </p>
          )}
          {writers.length > 0 && (
            <p className="text-lg font-bold">
              Two Guesses: {writers.join(' and ')} can write two answers.
            </p>
          )}
          <div className="flex w-full flex-wrap items-center justify-center gap-3">
            <QuestionClock />
            {card.hint && !showHint && (
              <Button size="lg" variant="panel-secondary" onClick={() => setShowHint(true)}>
                <Lightbulb /> Show hint
              </Button>
            )}
            {onPutBack && (
              <Button size="lg" variant="panel-secondary" onClick={onPutBack}>
                Put card back
              </Button>
            )}
            <Button size="lg" variant="panel" autoFocus onClick={onReveal}>
              Show answer
            </Button>
          </div>
        </footer>
      )}
    </section>
  )
}
