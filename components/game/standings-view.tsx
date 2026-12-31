'use client'

import { Crown } from 'lucide-react'
import { useRef, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import { cardsLeft } from '@/lib/game/engine'
import { ordinal, rankedByHistory } from '@/lib/game/ranks'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { gsap, reducedMotion, useGSAP } from './motion'
import { teamColor } from './team-color'

export function StandingsView({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  const root = useRef<HTMLElement>(null)
  const { teams, before } = game.state
  // Everything up to the last look at the board, which is before this card changed any score.
  const history = game.past
    .slice(0, game.past.findLastIndex((state) => state.phase === 'board') + 1)
    .map((state) => Object.fromEntries(state.teams.map((team) => [team.id, team.score])))
  const was = rankedByHistory(
    teams.map((team) => ({ ...team, score: before[team.id] ?? team.score })),
    [...history, before],
  )
  const now = rankedByHistory(teams, [
    ...history,
    before,
    Object.fromEntries(teams.map((team) => [team.id, team.score])),
  ])
  const top = Math.max(1, ...now.map((team) => team.score), ...was.map((team) => team.score))
  // How far a team is towards the leader, which sets the length of its block.
  const share = (score: number) => score / top

  const [first, second] = now
  const newLeader =
    !!second &&
    first.score > second.score &&
    !(was[0].id === first.id && was[0].score > was[1].score)
  const moved = now.some((team, index) => was[index].id !== team.id)

  // Points count up first, then teams race to their new places.
  useGSAP(
    () => {
      if (reducedMotion()) return
      const rows = gsap.utils.toArray<HTMLElement>('[data-row]')
      const places = rows.map((row) => row.offsetTop)
      const timeline = gsap.timeline({ delay: 0.15 })
      rows.forEach((row, index) => {
        const team = now[index]
        const old = was.findIndex((item) => item.id === team.id)
        const score = row.querySelector<HTMLElement>('[data-score]')!
        const counter = { value: was[old].score }
        gsap.set(row, { y: places[old] - places[index] })
        score.textContent = String(counter.value)
        timeline
          .fromTo(
            row.querySelector('[data-bar]'),
            { '--share': share(was[old].score) },
            { '--share': share(team.score), duration: 0.8, ease: 'power2.out' },
            0,
          )
          .to(
            counter,
            {
              value: team.score,
              duration: 0.8,
              ease: 'power2.out',
              onUpdate: () => {
                score.textContent = String(Math.round(counter.value))
              },
            },
            0,
          )
          .to(row, { y: 0, duration: 0.6, ease: 'back.inOut(1.2)' }, 0.85)
      })
      timeline.from('[data-change]', { opacity: 0, scale: 0.5, duration: 0.3 }, 0)
      if (moved) timeline.call(() => playSound('swap'), undefined, 0.85)
      // A new team in front gets crowned once it arrives.
      if (newLeader) {
        timeline
          .call(() => playSound('leader'), undefined, 1.5)
          .from(
            '[data-crown]',
            { y: -60, scale: 2.5, rotation: -35, opacity: 0, duration: 0.5, ease: 'back.out(2)' },
            1.45,
          )
      }
    },
    { scope: root },
  )

  const last = cardsLeft(game) === 0

  return (
    <section ref={root} aria-label="Standings" className="flex min-h-0 flex-1 flex-col gap-[2vh]">
      <h2 className="font-sign text-[clamp(1.5rem,3.5vw,3.5rem)] leading-none">Standings</h2>
      <ol
        className="mx-auto grid max-h-[calc(var(--places)*clamp(4.5rem,13vh,9rem))] min-h-0 w-full max-w-6xl flex-1 gap-[min(0.5rem,1vh)] short:gap-0.5"
        style={
          {
            '--places': now.length,
            gridTemplateRows: `repeat(${now.length}, minmax(0, 1fr))`,
          } as CSSProperties
        }
      >
        {now.map((team) => {
          const change = team.score - (before[team.id] ?? team.score)
          return (
            <li
              key={team.id}
              data-row
              style={teamColor(team.color)}
              className="grid grid-cols-[2.5em_minmax(0,1fr)] items-center gap-2 text-[clamp(1.05rem,min(5vw,2.6vh),2.25rem)] short:text-sm"
            >
              <span className="font-sign">{ordinal(team.rank)}</span>
              {/* Never shorter than what it holds, so a low score still reads as a block. */}
              <div
                data-bar
                className="flex h-full w-[calc(var(--floor)+(100%-var(--floor))*var(--share))] min-w-0 items-center justify-between gap-3 rounded-2xl bg-(--team) polka-dots px-[0.8em] text-(--team-ink) [--floor:62%] sm:[--floor:34%] short:rounded-lg"
                style={{ '--share': share(team.score) } as CSSProperties}
              >
                <span className="flex min-w-0 items-center gap-[0.4em]">
                  {newLeader && team.id === first.id && (
                    <Crown data-crown aria-hidden className="size-[1.3em] shrink-0 fill-current" />
                  )}
                  <span className="truncate font-bold">{team.name}</span>
                </span>
                <span className="flex flex-row-reverse items-baseline gap-[0.3em] font-sign text-[1.75em] leading-none tabular-nums short:text-[1.35em]">
                  <span data-score>{team.score}</span>
                  {change !== 0 && (
                    <span data-change className="text-[0.5em]">
                      {change > 0 ? `+${change}` : `−${-change}`}
                    </span>
                  )}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
      <Button
        size="lg"
        autoFocus
        className="h-11 self-center px-8 text-base"
        onClick={() => act({ type: 'continue' })}
      >
        {last ? 'Go to the finish' : 'Back to the board'}
      </Button>
    </section>
  )
}
