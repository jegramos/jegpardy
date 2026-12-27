import { Crown, Pointer } from 'lucide-react'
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
        const leading = started && rank === 1
        const picking = team.id === pickerId
        return (
          <li
            key={team.id}
            style={teamColor(team.color)}
            className={cn(
              '@container min-w-0 rounded-xl bg-(--team) text-(--team-ink)',
              picking &&
                'relative z-10 ring-4 ring-foreground motion-safe:animate-[picker-bounce_0.7s_ease-in-out_infinite_alternate]',
            )}
          >
            <div className="flex h-full items-center gap-1 px-2 py-1.5 @min-[9rem]:gap-2 @min-[9rem]:px-3">
              {picking && (
                <Pointer
                  aria-hidden
                  className="hidden size-[clamp(1.5rem,2.8vw,3rem)] shrink-0 motion-safe:animate-[pointer-tap_0.7s_ease-in-out_infinite_alternate] @min-[11rem]:block"
                />
              )}
              {leading && (
                <Crown
                  aria-label="Leading"
                  className={cn(
                    'size-[clamp(1.25rem,3vw,3.25rem)] shrink-0 fill-current motion-safe:animate-[crown-wobble_1.1s_ease-in-out_infinite_alternate]',
                    // Only one big icon fits in a narrow tile.
                    picking ? 'hidden @min-[19rem]:block' : 'hidden @min-[14rem]:block',
                  )}
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[clamp(0.8rem,1.3vw,1.35rem)] font-bold">{team.name}</p>
                <p className="flex min-w-0 items-center gap-1.5 text-xs font-semibold">
                  {picking && (
                    <span className="rounded-full bg-(--team-ink) px-2 py-0.5 text-[clamp(0.7rem,0.95vw,1rem)] font-extrabold text-(--team)">
                      Picking
                    </span>
                  )}
                  {leading && (
                    <Crown
                      aria-hidden
                      className={cn(
                        'size-4 shrink-0 fill-current',
                        picking ? '@min-[19rem]:hidden' : '@min-[14rem]:hidden',
                      )}
                    />
                  )}
                  <span className="truncate">
                    {[
                      started && ordinal(rank),
                      team.double && '2x next',
                      team.twoGuesses && 'Two guesses',
                    ]
                      .filter(Boolean)
                      .join(', ') || (picking ? '' : 'Ready')}
                  </span>
                </p>
              </div>
              <span className="font-sign text-[clamp(1rem,2.2vw,2.5rem)] leading-none tabular-nums">
                {team.score}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
