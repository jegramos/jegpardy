'use client'

import { Crown } from 'lucide-react'
import Link from 'next/link'
import { useRef, type CSSProperties } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { ordinal, ranked } from '@/lib/game/ranks'
import type { Game, Team } from '@/lib/game/schema'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { celebrate } from './celebration'
import { gsap, reducedMotion, useGSAP } from './motion'
import { teamColor } from './team-color'

type Ranked = Team & { rank: number }

const names = (teams: Team[]) => teams.map((team) => team.name).join(' and ')

/** Teams with the highest value, or none when nobody stands out. */
function best(teams: Ranked[], value: (team: Ranked) => number) {
  const top = Math.max(...teams.map(value))
  const winners = teams.filter((team) => value(team) === top)
  return top > 0 && winners.length <= 2 ? { winners, top } : null
}

export function funFacts(teams: Ranked[]): string[] {
  const correct = best(teams, (team) => team.correct)
  const comeback = best(teams, (team) => team.worstRank - team.rank)
  const attacked = best(teams, (team) => team.attacked)
  return [
    correct && `Most correct answers: ${names(correct.winners)}, with ${correct.top}`,
    comeback &&
      `Biggest comeback: ${comeback.winners.map((team) => `${team.name}, from ${ordinal(team.worstRank)} to ${ordinal(team.rank)}`).join(' and ')}`,
    attacked && `Most picked on: ${names(attacked.winners)}`,
  ].filter((fact) => fact !== null)
}

/** Long names and big ties get smaller type, so everyone fits above the step. */
function nameSize(tied: Team[], first: boolean): CSSProperties {
  const longest = Math.max(...tied.map((team) => team.name.length))
  const scale = (first ? 1 : 0.7) * Math.min(1, 18 / longest) * Math.min(1, 3 / tied.length)
  return { fontSize: `max(0.8rem, min(${3.8 * scale}vw, ${7 * scale}vh))` }
}

const HEIGHTS = ['h-full', 'h-[72%]', 'h-[52%]']

export function PodiumView({ game }: { game: Game }) {
  const root = useRef<HTMLElement>(null)
  const teams = ranked(game.state.teams)
  // Up to three steps; tied teams stand together.
  const steps = [...new Set(teams.map((team) => team.rank))]
    .filter((rank) => rank <= 3)
    .map((rank) => teams.filter((team) => team.rank === rank))
  const others = teams.filter((team) => team.rank > 3)
  // Second place on the left, first in the middle, third on the right.
  const order = steps.length > 1 ? [1, 0, 2].filter((index) => steps[index]) : [0]

  useGSAP(
    () => {
      if (reducedMotion()) return
      const timeline = gsap.timeline({ delay: 0.3 })
      for (let index = steps.length - 1; index >= 0; index--) {
        const block = `[data-step="${index}"]`
        timeline
          .from(`${block} [data-block]`, {
            scaleY: 0,
            transformOrigin: 'bottom',
            duration: 0.6,
            ease: 'power3.out',
            onStart: () => playSound(index === 0 ? 'win' : 'step'),
          })
          .from(`${block} [data-name]`, {
            opacity: 0,
            scale: 0.4,
            duration: 0.5,
            ease: 'back.out(2)',
            onStart: () => {
              if (index === 0) celebrate('big')
            },
          })
          .to({}, { duration: index === 0 ? 0 : 0.6 })
      }
      timeline.from('[data-after]', { opacity: 0, y: 12, duration: 0.4, stagger: 0.1 })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      aria-label="Winners"
      className="flex min-h-0 flex-1 flex-col items-center gap-[2vh] overflow-y-auto"
    >
      <h2 className="sr-only">
        {names(steps[0])} {steps[0].length > 1 ? 'win' : 'wins'}
      </h2>
      <ol className="flex min-h-[40vh] w-full max-w-5xl flex-1 items-end justify-center gap-3">
        {order.map((index) => (
          <li
            key={index}
            data-step={index}
            className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2"
          >
            <div data-name className="flex flex-col items-center gap-1 text-center">
              {index === 0 && (
                <Crown className="size-[clamp(2rem,5vw,4.5rem)] fill-(--route-2) text-(--route-2) motion-safe:animate-[crown-wobble_1.1s_ease-in-out_infinite_alternate]" />
              )}
              {steps[index].map((team) => (
                <p
                  key={team.id}
                  className="line-clamp-2 rounded-xl bg-background px-3 leading-tight font-extrabold wrap-anywhere"
                  style={nameSize(steps[index], index === 0)}
                >
                  {team.name}
                </p>
              ))}
            </div>
            <div className="flex h-[55%] shrink-0 items-end">
              <div
                data-block
                style={teamColor(steps[index][0].color)}
                className={cn(
                  'flex w-full flex-col items-center justify-center rounded-t-2xl bg-(--team) polka-dots p-2 font-sign text-(--team-ink)',
                  HEIGHTS[index],
                )}
              >
                <span className="text-[clamp(1.25rem,3vw,3rem)] leading-none">
                  {ordinal(steps[index][0].rank)}
                </span>
                <span className="text-[clamp(1.25rem,3.4vw,3.5rem)] leading-tight tabular-nums">
                  {steps[index][0].score}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {others.length > 0 && (
        <ol
          data-after
          className="flex flex-wrap justify-center gap-x-6 gap-y-1 rounded-xl bg-background px-2 text-sm sm:px-3 sm:text-lg"
        >
          {others.map((team) => (
            <li key={team.id}>
              <strong>{ordinal(team.rank)}</strong> {team.name}, {team.score}
            </li>
          ))}
        </ol>
      )}
      <ul
        data-after
        className="flex flex-col items-center gap-1 rounded-xl bg-background px-2 text-center text-sm text-muted-foreground sm:px-3 sm:text-lg"
      >
        {funFacts(teams).map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <div data-after className="flex flex-wrap justify-center gap-3 pb-1">
        <Link href="/" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
          Back to your boards
        </Link>
        <Link href={`/boards/${game.board.id}/play`} className={buttonVariants({ size: 'lg' })}>
          Play this board again
        </Link>
      </div>
    </section>
  )
}
