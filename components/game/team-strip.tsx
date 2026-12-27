import { Crown } from 'lucide-react'
import type { CSSProperties } from 'react'
import { ordinal, ranked } from '@/lib/game/ranks'
import type { Game } from '@/lib/game/schema'
import { cn } from '@/lib/utils'
import { teamColor } from './team-color'

export function TeamStrip({ game }: { game: Game }) {
  const { teams, pickerId } = game.state
  const ranks = new Map(ranked(teams).map((team) => [team.id, team.rank]))
  const started = teams.some((team) => team.score > 0)
  const perRow = teams.length > 7 ? Math.ceil(teams.length / 2) : teams.length

  return (
    <ul
      aria-label="Scores"
      className="grid grid-cols-3 gap-2 sm:grid-cols-(--columns)"
      style={{ '--columns': `repeat(${perRow}, minmax(0, 1fr))` } as CSSProperties}
    >
      {teams.map((team) => {
        const rank = ranks.get(team.id)!
        return (
          <li
            key={team.id}
            style={teamColor(team.color)}
            className={cn(
              'flex min-w-0 items-center gap-2 overflow-hidden rounded-xl bg-(--team) px-3 py-1.5 text-(--team-ink)',
              team.id === pickerId && 'ring-4 ring-foreground',
            )}
          >
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-[clamp(0.8rem,1.3vw,1.35rem)] font-bold">
                {started && rank === 1 && (
                  <Crown aria-label="Leading" className="size-[1.1em] shrink-0 fill-current" />
                )}
                <span className="truncate">{team.name}</span>
              </p>
              <p className="truncate text-xs font-semibold">
                {[
                  started && ordinal(rank),
                  team.double && '2x next',
                  team.twoGuesses && 'Two guesses',
                ]
                  .filter(Boolean)
                  .join(', ') || 'Ready'}
              </p>
            </div>
            <span className="font-sign text-[clamp(1.1rem,2.2vw,2.5rem)] leading-none tabular-nums">
              {team.score}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
