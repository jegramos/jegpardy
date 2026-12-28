'use client'

import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { cardsLeft } from '@/lib/game/engine'
import { ordinal, rankedByHistory } from '@/lib/game/ranks'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { cn } from '@/lib/utils'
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
  const width = (score: number) => `${(score / top) * 100}%`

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
            { width: width(was[old].score) },
            { width: width(team.score), duration: 0.8, ease: 'power2.out' },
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
    },
    { scope: root },
  )

  const last = cardsLeft(game) === 0

  return (
    <section ref={root} aria-label="Standings" className="flex min-h-0 flex-1 flex-col gap-[2vh]">
      <h2 className="font-sign text-[clamp(1.5rem,3.5vw,3.5rem)] leading-none">Standings</h2>
      <ol
        className="grid min-h-0 flex-1 gap-[0.8vh]"
        style={{ gridTemplateRows: `repeat(${Math.max(now.length, 5)}, minmax(0, 1fr))` }}
      >
        {now.map((team) => {
          const change = team.score - (before[team.id] ?? team.score)
          return (
            <li
              key={team.id}
              data-row
              style={teamColor(team.color)}
              className="grid grid-cols-[3em_minmax(0,14em)_minmax(0,1fr)_4em] items-center gap-3 text-[clamp(0.85rem,min(2.2vw,3.4vh),2.25rem)] max-sm:grid-cols-[3em_minmax(0,1fr)_4em]"
            >
              <span className="font-sign">{ordinal(team.rank)}</span>
              <span className="flex h-full min-w-0 items-center rounded-xl bg-(--team) px-[0.6em] font-bold text-(--team-ink)">
                <span className="truncate">{team.name}</span>
              </span>
              {/* No minimum width: a sliver of colour would read as a stripe down the edge. */}
              <div className="h-full rounded-xl bg-card p-1 max-sm:hidden">
                <div
                  data-bar
                  className={cn('h-full rounded-lg bg-(--team)', team.score > 0 && 'min-w-8')}
                  style={{ width: width(team.score) }}
                />
              </div>
              <span className="text-right font-sign leading-none tabular-nums">
                <span data-score>{team.score}</span>
                {change !== 0 && (
                  <span
                    data-change
                    className={cn(
                      'block text-[0.55em]',
                      change > 0 ? 'text-(--gain)' : 'text-destructive',
                    )}
                  >
                    {change > 0 ? `+${change}` : `−${-change}`}
                  </span>
                )}
              </span>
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
