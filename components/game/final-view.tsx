'use client'

import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { teamColor } from './team-color'

export function FinalIntro({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  return (
    <section
      aria-label="Final question"
      className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-[3vh] overflow-y-auto rounded-2xl bg-(--route-2) polka-dots p-6 text-center text-(--route-2-ink)"
    >
      <h2 className="font-sign text-[clamp(2rem,7vw,7rem)] leading-none">Final question</h2>
      <p className="max-w-[44ch] text-[clamp(1.1rem,2.2vw,2.25rem)] font-semibold text-balance">
        Secretly write how many points you’ll bet, up to your score. Get it right to win that many.
        Get it wrong and you lose them.
      </p>
      <ul className="flex flex-wrap justify-center gap-2">
        {game.state.teams.map((team) => (
          <li
            key={team.id}
            style={teamColor(team.color)}
            className="flex items-center gap-3 rounded-xl border-3 border-white bg-(--team) px-4 py-2 text-[clamp(1rem,1.6vw,1.6rem)] font-bold text-(--team-ink)"
          >
            {team.name} <span className="font-sign">{team.score}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          size="lg"
          variant="panel-secondary"
          className="h-12 px-6 text-base"
          onClick={() => act({ type: 'finish' })}
        >
          Skip to the winners
        </Button>
        <Button
          size="lg"
          autoFocus
          variant="panel"
          className="h-12 px-8 text-lg"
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
                  <span className={cn(compact && 'sm:sr-only')}>Bet</span>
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
                      'h-10 w-full min-w-0 rounded-lg border-2 border-[#141c4d] bg-white px-2 text-center font-sign text-xl text-[#141c4d] outline-none placeholder:text-[#66729f] focus-visible:ring-4 focus-visible:ring-(--team-ink) aria-invalid:bg-[#ffd3cd]',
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
                    playSound('mark')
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
                    playSound('mark')
                    setRight(isRight ? right.filter((id) => id !== team.id) : [...right, team.id])
                  }}
                  className={cn(
                    'h-10 w-26 text-base font-extrabold',
                    compact && 'sm:h-9 sm:w-11',
                    isRight &&
                      'border-white bg-[#08794a] text-white [--lip:#ffffff] hover:bg-[#0a6b43] motion-safe:animate-[pop_0.35s_ease-out]',
                  )}
                >
                  {isRight ? <Check strokeWidth={4} /> : <X strokeWidth={4} />}
                  <span className={cn(compact && 'sm:sr-only')}>{isRight ? 'Right' : 'Wrong'}</span>
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <p role="status" className="min-h-6 font-bold short:min-h-0 short:text-sm">
        {tooHigh.length > 0 &&
          `${tooHigh.map((team) => team.name).join(' and ')} can’t bet more than their score.`}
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
