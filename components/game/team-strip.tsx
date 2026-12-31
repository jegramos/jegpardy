import { ChevronsUp, Lightbulb, Pointer } from 'lucide-react'
import type { CSSProperties } from 'react'
import { ordinal, ranked } from '@/lib/game/ranks'
import type { Game } from '@/lib/game/schema'
import { cn } from '@/lib/utils'
import { Crown } from './art'
import { teamColor } from './team-color'

/** Gold, silver and bronze. Everyone else gets a plain badge. */
const MEDALS = ['bg-[#ffc91f]', 'bg-[#dfe6f5]', 'bg-[#eda768]']

export function TeamStrip({ game }: { game: Game }) {
  const { teams, pickerId } = game.state
  const ranks = new Map(ranked(teams).map((team) => [team.id, team.rank]))
  const started = teams.some((team) => team.score > 0)
  const perRow = teams.length > 7 ? Math.ceil(teams.length / 2) : teams.length

  return (
    <ul
      aria-label="Scores"
      className="grid grid-cols-3 gap-2 sm:grid-cols-(--columns) short:grid-cols-(--one-row) short:gap-1"
      style={
        {
          '--columns': `repeat(${perRow}, minmax(0, 1fr))`,
          '--one-row': `repeat(${teams.length}, minmax(0, 1fr))`,
        } as CSSProperties
      }
    >
      {teams.map((team) => {
        const rank = ranks.get(team.id)!
        const leading = started && rank === 1
        const picking = team.id === pickerId
        const both = team.double && team.twoGuesses
        return (
          <li
            key={team.id}
            style={teamColor(team.color)}
            className={cn(
              '@container flex min-w-0 flex-col rounded-xl bg-(--team) text-(--team-ink)',
              picking &&
                'relative z-10 ring-4 ring-foreground motion-safe:animate-[picker-bounce_0.7s_ease-in-out_infinite_alternate]',
            )}
          >
            {/* Sizes follow the tile's width (cqw), which depends on how many teams there are. */}
            <div className="flex flex-1 flex-col justify-center gap-1 px-2 py-1.5 @min-[9rem]:px-3 short:gap-0 short:px-1 short:py-1">
              <p className="flex items-center justify-between gap-2 @max-[11rem]:flex-col @max-[11rem]:gap-0.5">
                <span className="line-clamp-2 max-w-full text-[clamp(1.125rem,7.5cqw,1.75rem)] leading-tight font-bold wrap-anywhere @max-[11rem]:text-center short:line-clamp-1 short:text-xs">
                  {team.name}
                </span>
                <span className="font-sign text-[clamp(1.25rem,10cqw,2.5rem)] leading-none tabular-nums short:text-base">
                  {team.score}
                </span>
              </p>
              <p className="flex flex-wrap items-center gap-x-[2.5cqw] gap-y-1 text-[clamp(0.7rem,6cqw,1.4rem)] leading-tight font-extrabold @max-[11rem]:justify-center short:hidden">
                {leading && (
                  <Crown
                    label="Leading"
                    className="size-[clamp(1.25rem,13cqw,3.25rem)] motion-safe:animate-[crown-wobble_1.1s_ease-in-out_infinite_alternate]"
                  />
                )}
                {started && (
                  <span
                    className={cn(
                      'rounded-full border-2 border-[#141c4d] px-[0.5em] py-[0.15em] font-sign text-[1.15em] leading-none text-[#141c4d]',
                      MEDALS[rank - 1] ?? 'bg-[#b9ccff]',
                    )}
                  >
                    {ordinal(rank)}
                  </span>
                )}
                {picking && (
                  <>
                    <Pointer
                      aria-hidden
                      className="hidden size-[clamp(1rem,11cqw,2.75rem)] motion-safe:animate-[pointer-tap_0.7s_ease-in-out_infinite_alternate] @min-[14rem]:block"
                    />
                    <span className="rounded-full bg-(--team-ink) px-[0.6em] py-[0.15em] text-(--team)">
                      Picking
                    </span>
                  </>
                )}
                {!started && !picking && 'Ready'}
              </p>
            </div>
            {(team.double || team.twoGuesses) && (
              <p className="flex items-center justify-center gap-x-2 overflow-hidden rounded-b-xl border-t-3 border-[#141c4d] bg-(--route-2) px-1 py-1 text-[clamp(0.75rem,6.5cqw,1.4rem)] leading-tight font-extrabold whitespace-nowrap text-[#141c4d] @min-[9rem]:gap-x-3 short:py-0 short:text-[0.65rem]">
                {team.double && (
                  <span className="flex items-center gap-1">
                    <ChevronsUp
                      aria-hidden
                      className={cn('size-[1.3em]', both && '@max-[9rem]:hidden')}
                      strokeWidth={3.5}
                    />
                    {both ? '2x' : '2x next'}
                  </span>
                )}
                {team.twoGuesses && (
                  <span className="flex items-center gap-1">
                    <Lightbulb
                      aria-hidden
                      className={cn('size-[1.2em]', both && '@max-[9rem]:hidden')}
                      strokeWidth={3}
                    />
                    Two guesses
                  </span>
                )}
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}
