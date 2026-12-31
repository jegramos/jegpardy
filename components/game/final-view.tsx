'use client'

import { Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { finalRules, FinalExample } from './final-rules'
import { gsap, reducedMotion, useGSAP } from './motion'
import { teamColor } from './team-color'

export function FinalIntro({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  const { teams } = game.state
  // Boards made before topics existed, and hosts who skip it, go straight to the rules.
  const topic = game.board.final?.topic?.trim()
  const root = useRef<HTMLElement>(null)

  useEffect(() => playSound('final'), [])

  // The title lands on the third drum beat, then the topic is stamped and the rules are dealt.
  useGSAP(
    () => {
      if (reducedMotion()) return
      const timeline = gsap
        .timeline()
        .from('[data-title]', { scale: 1.7, opacity: 0, duration: 0.4, ease: 'power4.in' }, 0.22)
      if (topic) {
        timeline.from(
          '[data-topic]',
          { scale: 1.8, rotation: -8, opacity: 0, duration: 0.35, ease: 'back.out(1.8)' },
          0.75,
        )
      }
      timeline
        .from(
          '[data-rule]',
          {
            y: 50,
            rotationX: -70,
            transformPerspective: 800,
            opacity: 0,
            duration: 0.45,
            ease: 'back.out(1.5)',
            stagger: 0.18,
          },
          0.95,
        )
        .from(
          '[data-chip]',
          { scale: 0.4, opacity: 0, duration: 0.3, ease: 'back.out(2)', stagger: 0.05 },
          1.45,
        )
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      aria-label="Final question"
      className="flex min-h-0 flex-1 flex-col gap-3 rounded-2xl bg-(--route-2) polka-dots p-[clamp(0.75rem,1.6vw,1.5rem)] text-center text-(--route-2-ink) short:gap-2 short:p-2"
    >
      {/* A topic takes room, so everything else moves closer to still fit a laptop. */}
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col items-center justify-center-safe overflow-x-hidden overflow-y-auto',
          topic ? 'gap-[1.3vh]' : 'gap-[2.4vh]',
        )}
      >
        <h2
          data-title
          className={cn(
            'font-sign leading-none',
            topic
              ? 'text-[clamp(1.75rem,min(5vw,7vh),5rem)]'
              : 'text-[clamp(1.75rem,min(6vw,10vh),6rem)]',
          )}
        >
          Final question
        </h2>
        {topic && (
          <p
            data-topic
            className="flex max-w-full flex-wrap items-center justify-center gap-x-4 rounded-2xl border-4 border-white bg-(--route-1) polka-dots px-[clamp(1rem,2.4vw,2.5rem)] py-[clamp(0.4rem,1.2vh,1rem)] text-(--route-1-ink)"
          >
            <span className="text-[clamp(1rem,min(1.6vw,2.8vh),1.75rem)] leading-tight font-bold">
              Topic
            </span>
            <span className="max-w-full font-sign text-[clamp(1.35rem,min(3.6vw,6vh),4rem)] leading-tight text-balance wrap-anywhere">
              {topic}
            </span>
          </p>
        )}
        <ol className="grid w-full max-w-7xl gap-[clamp(0.5rem,1.2vw,1.25rem)] sm:grid-cols-3">
          {finalRules(!!topic).map(({ title, text }, index) => (
            <li
              key={title}
              data-rule
              className="flex flex-col gap-1 rounded-2xl border-4 border-white bg-(--stage) polka-dots px-[clamp(0.75rem,1.4vw,1.5rem)] py-[clamp(0.4rem,1.1vh,1.25rem)] text-white max-sm:py-1"
            >
              <h3 className="font-sign text-[clamp(1.1rem,min(2.3vw,4vh),2.5rem)] leading-tight text-(--route-2)">
                {index + 1}. {title}
              </h3>
              <p className="text-[clamp(1rem,min(1.8vw,2.8vh),2rem)] leading-snug font-semibold text-balance max-sm:text-sm">
                {text}
              </p>
            </li>
          ))}
        </ol>
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[clamp(1rem,min(1.8vw,2.8vh),2rem)] font-bold">
          <FinalExample />
        </p>
        <div className="flex flex-col items-center gap-2">
          <p className="text-[clamp(1rem,min(1.8vw,2.8vh),2rem)] font-bold text-balance">
            You can bet from 0 up to your score.
            {teams.some((team) => team.score === 0) && ' With 0 points, bet 0 and still answer.'}
          </p>
          <ul className="flex flex-wrap justify-center gap-2">
            {teams.map((team) => (
              <li
                key={team.id}
                data-chip
                style={teamColor(team.color)}
                className="flex items-center gap-3 rounded-xl border-3 border-white bg-(--team) px-4 py-[clamp(0.2rem,0.6vh,0.5rem)] text-[clamp(1rem,min(1.6vw,2.4vh),1.6rem)] font-bold text-(--team-ink) max-sm:px-3"
              >
                {team.name} <span className="font-sign">{team.score}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          size="lg"
          variant="panel-secondary"
          className="h-12 px-6 text-base max-sm:px-3 max-sm:text-sm"
          onClick={() => act({ type: 'finish' })}
        >
          Skip to the winners
        </Button>
        <Button
          size="lg"
          autoFocus
          variant="panel"
          className="h-12 px-8 text-lg max-sm:px-4 max-sm:text-base"
          onClick={() => act({ type: 'continue' })}
        >
          Show the question
        </Button>
      </div>
    </section>
  )
}

export function FinalMarks({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  const { teams } = game.state
  const [bets, setBets] = useState<Record<string, string>>({})
  const [right, setRight] = useState<string[]>([])

  // One line per team, so many teams still leave room for the answer.
  const compact = teams.length > 6
  // Three across on a sideways phone, where icons stand in for words to leave room for the bet.
  const narrow = teams.length > 2 && !compact

  const tooHigh = teams.filter((team) => Number(bets[team.id] ?? 0) > team.score)

  function bet(teamId: string, points: string) {
    setBets({ ...bets, [teamId]: points.replace(/\D/g, '').slice(0, 7) })
  }

  function finish() {
    act({
      type: 'scoreFinal',
      results: teams.map((team) => ({
        teamId: team.id,
        wager: Number(bets[team.id] || 0),
        right: right.includes(team.id),
      })),
    })
  }

  return (
    <form
      className="flex min-h-0 flex-col items-center gap-3 short:gap-1"
      onSubmit={(event) => {
        event.preventDefault()
        if (!tooHigh.length) finish()
      }}
    >
      <ul
        className={cn(
          'grid max-h-[38vh] w-full grid-cols-1 gap-2 overflow-y-auto p-1 short:max-h-[27vh] short:gap-1',
          teams.length > 4 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2',
          narrow && 'short:grid-cols-3',
        )}
      >
        {teams.map((team, index) => {
          const isRight = right.includes(team.id)
          return (
            <li
              key={team.id}
              style={teamColor(team.color)}
              className={cn(
                'flex flex-col gap-1.5 rounded-2xl border-3 border-white bg-(--team) polka-dots px-3 py-2 text-(--team-ink)',
                compact && 'sm:flex-row sm:items-center sm:gap-2 sm:rounded-xl sm:py-1',
              )}
            >
              <p
                className={cn(
                  'flex min-w-0 items-baseline gap-2 text-[clamp(1rem,1.5vw,1.5rem)] leading-tight font-extrabold',
                  compact && 'sm:flex-1 sm:flex-col sm:gap-0 sm:text-base',
                )}
              >
                <span className="max-w-full min-w-0 flex-1 truncate">{team.name}</span>
                <span className="text-sm font-bold whitespace-nowrap">
                  Score{' '}
                  <span className={cn('font-sign text-[1.4em]', compact && 'sm:text-sm')}>
                    {team.score}
                  </span>
                </span>
              </p>
              <div className="flex items-center gap-2">
                <label className="flex min-w-0 flex-1 items-center gap-2 font-bold">
                  <span className={cn(compact && 'sm:sr-only', narrow && 'short:sr-only')}>
                    Bet
                  </span>
                  <input
                    autoFocus={index === 0}
                    inputMode="numeric"
                    value={bets[team.id] ?? ''}
                    placeholder="0"
                    aria-label={`${team.name}’s bet, up to ${team.score}`}
                    aria-invalid={tooHigh.includes(team)}
                    onFocus={(event) => event.target.select()}
                    onChange={(event) => bet(team.id, event.target.value)}
                    className={cn(
                      'h-10 w-full min-w-0 whiteboard px-2 text-center font-sign text-xl font-normal [--frame:#141c4d] [--ring:var(--team-ink)] focus:placeholder:opacity-0',
                      compact && 'sm:h-9 sm:w-22 sm:text-base',
                    )}
                  />
                </label>
                <Button
                  variant="panel-secondary"
                  className={cn('h-10 font-bold', compact && 'sm:h-9 sm:px-2')}
                  disabled={team.score === 0}
                  aria-label={`${team.name} bets everything`}
                  onClick={() => {
                    playSound('allIn')
                    bet(team.id, String(team.score))
                  }}
                >
                  All in
                </Button>
                <Button
                  aria-pressed={isRight}
                  aria-label={`${team.name} was right`}
                  variant="panel-secondary"
                  onClick={() => {
                    playSound(isRight ? 'unmark' : 'mark')
                    setRight(isRight ? right.filter((id) => id !== team.id) : [...right, team.id])
                  }}
                  className={cn(
                    'h-10 w-26 text-base font-extrabold',
                    compact && 'sm:h-9 sm:w-11',
                    narrow && 'short:w-11',
                    isRight &&
                      'border-white bg-[#08794a] text-white [--lip:#ffffff] hover:bg-[#0a6b43] motion-safe:animate-[pop_0.35s_ease-out]',
                  )}
                >
                  {isRight ? <Check strokeWidth={4} /> : <X strokeWidth={4} />}
                  <span className={cn(compact && 'sm:sr-only', narrow && 'short:sr-only')}>
                    {isRight ? 'Right' : 'Wrong'}
                  </span>
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <p role="status" className="min-h-6 text-center font-bold short:min-h-0 short:text-sm">
        {tooHigh.length > 0 ? (
          `${tooHigh.map((team) => team.name).join(' and ')} can’t bet more than their score.`
        ) : (
          <span className="text-balance short:hidden">
            Every team starts as <X aria-hidden className="inline size-5" strokeWidth={4} /> Wrong.
            Press it for each team that was right. An empty bet is 0.
          </span>
        )}
      </p>
      <Button
        size="lg"
        type="submit"
        disabled={tooHigh.length > 0}
        variant="panel"
        className="h-11 px-8 text-base short:h-9"
      >
        Show the winners
      </Button>
    </form>
  )
}
