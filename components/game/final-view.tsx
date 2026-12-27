'use client'

import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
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
            className="flex items-center gap-3 rounded-xl bg-(--team) px-4 py-2 text-[clamp(1rem,1.6vw,1.6rem)] font-bold text-(--team-ink)"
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

  const tooHigh = teams.filter((team) => Number(bets[team.id] ?? 0) > team.score)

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
      className="flex min-h-0 flex-col items-center gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!tooHigh.length) finish()
      }}
    >
      <ul
        className={cn(
          'grid max-h-[38vh] w-full grid-cols-1 gap-2 overflow-y-auto p-1',
          teams.length > 4 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2',
        )}
      >
        {teams.map((team, index) => {
          const isRight = right.includes(team.id)
          return (
            <li
              key={team.id}
              style={teamColor(team.color)}
              className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border-4 border-(--team) bg-white px-3 py-1.5 text-[#141c4d]"
            >
              <span className="min-w-0 flex-1 truncate font-bold max-sm:basis-full">
                {team.name}
              </span>
              <label className="flex items-center gap-1.5 text-sm">
                Bet
                <input
                  autoFocus={index === 0}
                  inputMode="numeric"
                  value={bets[team.id] ?? ''}
                  placeholder="0"
                  aria-label={`${team.name}’s bet, up to ${team.score}`}
                  aria-invalid={tooHigh.includes(team)}
                  onFocus={(event) => event.target.select()}
                  onChange={(event) =>
                    setBets({
                      ...bets,
                      [team.id]: event.target.value.replace(/\D/g, '').slice(0, 7),
                    })
                  }
                  className="h-9 w-20 rounded-md border-2 border-[#a9b8de] px-2 text-base font-bold outline-none focus-visible:border-[#1f4fe0] aria-invalid:border-[#c4210f]"
                />
                <span className="min-w-14 text-xs whitespace-nowrap">of {team.score}</span>
              </label>
              <button
                type="button"
                aria-pressed={isRight}
                aria-label={`${team.name} was right`}
                onClick={() =>
                  setRight(isRight ? right.filter((id) => id !== team.id) : [...right, team.id])
                }
                className={cn(
                  'flex h-9 w-24 items-center justify-center gap-1 rounded-md border-2 text-sm font-bold outline-none focus-visible:ring-3 focus-visible:ring-[#1f4fe0]',
                  isRight
                    ? 'border-[#08794a] bg-[#08794a] text-white'
                    : 'border-[#66729f] bg-[#dfe7f7]',
                )}
              >
                {isRight ? <Check className="size-4" /> : <X className="size-4" />}
                {isRight ? 'Right' : 'Wrong'}
              </button>
            </li>
          )
        })}
      </ul>
      <p role="status" className="min-h-6 font-bold">
        {tooHigh.length > 0 &&
          `${tooHigh.map((team) => team.name).join(' and ')} can’t bet more than their score.`}
      </p>
      <Button
        size="lg"
        type="submit"
        disabled={tooHigh.length > 0}
        variant="panel"
        className="h-11 px-8 text-base"
      >
        Show the winners
      </Button>
    </form>
  )
}
