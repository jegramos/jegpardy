'use client'

import { Check } from 'lucide-react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { teamColor } from './team-color'

export function markLabel(count: number, points: number) {
  if (count === 0) return 'No one got it'
  return `Give ${points} to ${count} ${count === 1 ? 'team' : 'teams'}`
}

type Props = { game: Game; points: number; onScore: () => void }

export function MarkTeams({ game, points, onScore }: Props) {
  const act = useGameStore((state) => state.act)
  const { teams, marked } = game.state
  // This button appears where “Show answer” was, so a double tap would throw the card away.
  const shownAt = useRef(0)
  useEffect(() => {
    shownAt.current = performance.now()
  }, [])

  return (
    <footer className="flex flex-col items-center gap-3 short:gap-1.5">
      <div
        role="group"
        aria-label="Teams that got it right"
        className="grid w-full grid-cols-2 gap-2 sm:grid-cols-(--columns)"
        style={
          {
            '--columns': `repeat(${teams.length > 6 ? Math.ceil(teams.length / 2) : teams.length}, minmax(0, 1fr))`,
          } as CSSProperties
        }
      >
        {teams.map((team, index) => {
          const right = marked.includes(team.id)
          return (
            <button
              key={team.id}
              type="button"
              data-mark
              aria-pressed={right}
              style={teamColor(team.color)}
              onClick={() => {
                playSound(right ? 'unmark' : 'mark')
                act({ type: 'mark', teamId: team.id })
              }}
              className={cn(
                'flex min-h-14 items-center gap-2 rounded-xl border-4 px-3 text-left text-[clamp(0.9rem,1.5vw,1.5rem)] font-bold outline-none focus-visible:ring-4 focus-visible:ring-[#141c4d] short:min-h-10',
                right
                  ? 'border-white bg-(--team) text-(--team-ink) motion-safe:animate-[pop_0.35s_ease-out]'
                  : 'border-(--team) bg-(--stage) text-white',
              )}
            >
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full bg-(--team) text-sm text-(--team-ink)"
              >
                {index < 10 && (index + 1) % 10}
              </span>
              <span className="min-w-0 flex-1 truncate">
                {team.name}
                {team.double && ' (2x)'}
              </span>
              {right && <Check className="size-6 shrink-0" strokeWidth={4} />}
            </button>
          )
        })}
      </div>
      <Button
        size="lg"
        data-score
        variant="panel"
        className="h-11 px-6 text-base short:h-9"
        onClick={(event) => {
          // A key press has no click count, and was not aimed at a spot on the screen.
          if (event.detail > 0 && performance.now() - shownAt.current < 600) return
          onScore()
        }}
      >
        {markLabel(marked.length, points)}
      </Button>
    </footer>
  )
}
