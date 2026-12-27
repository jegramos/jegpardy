'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { targetsFor } from '@/lib/game/engine'
import { powerUpFor } from '@/lib/game/power-ups'
import type { Game, Team } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { celebrate } from './celebration'
import { gsap, reducedMotion, useGSAP } from './motion'
import { teamColor } from './team-color'

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

function Die({ side }: { side: number }) {
  return (
    <div
      aria-hidden
      className="grid size-[clamp(6rem,20vh,12rem)] grid-cols-3 grid-rows-3 place-items-center rounded-[18%] bg-white p-[8%]"
    >
      {Array.from({ length: 9 }, (_, spot) => (
        <span
          key={spot}
          className={PIPS[side].includes(spot) ? 'size-3/5 rounded-full bg-[#141c4d]' : 'size-3/5'}
        />
      ))}
    </div>
  )
}

function resultText(roll: number, amount: number, winner: Team, target?: Team) {
  switch (roll) {
    case 1:
      return `${winner.name}’s next correct answer is worth 2x.`
    case 2:
      return `${winner.name} gets ${amount}.`
    case 3:
      return `${winner.name} can write two answers on the next question.`
    case 4:
      return `${winner.name} and ${target?.name} get ${amount} each.`
    case 5:
      return `${winner.name} takes ${amount} from ${target?.name}.`
    default:
      return `${target?.name} loses ${amount}.`
  }
}

export function PowerUpView({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  const { state } = game
  const power = state.powerUp!
  const { roll } = power
  const winner = state.teams.find((team) => team.id === power.winnerId)!
  const target = state.teams.find((team) => team.id === power.targetId)
  const contenders = state.teams.filter((team) => state.marked.includes(team.id))

  const root = useRef<HTMLElement>(null)
  const [shownName, setShownName] = useState(winner)
  // After a refresh there is nothing left to wait for.
  const [picked, setPicked] = useState(roll !== null)
  const [landed, setLanded] = useState(roll !== null)
  const [side, setSide] = useState(roll ?? 6)

  // Flick through the teams that were right, slowing down on the winner.
  useGSAP(
    () => {
      if (picked) return
      playSound('power')
      const finish = () => {
        setShownName(winner)
        setPicked(true)
      }
      if (contenders.length < 2 || reducedMotion()) return finish()
      const wheel = { turn: 0 }
      gsap.to(wheel, {
        turn: 18,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate: () => setShownName(contenders[Math.floor(wheel.turn) % contenders.length]),
        onComplete: finish,
      })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      // Undo can take the roll back.
      if (roll === null) return setLanded(false)
      if (landed) return
      const finish = () => {
        setSide(roll)
        setLanded(true)
        if (!powerUpFor(roll).target) {
          playSound('score')
          celebrate('small')
        }
      }
      if (reducedMotion()) return finish()
      playSound('roll')
      const tumble = { turn: 0 }
      gsap
        .timeline({ onComplete: finish })
        .to(tumble, {
          turn: 11,
          duration: 1,
          ease: 'power1.out',
          onUpdate: () => setSide((Math.floor(tumble.turn) % 6) + 1),
        })
        .fromTo(
          '[data-die]',
          { rotation: -540, y: -90 },
          { rotation: 0, y: 0, duration: 1, ease: 'bounce.out' },
          0,
        )
    },
    { scope: root, dependencies: [roll] },
  )

  const powerUp = roll !== null && landed ? powerUpFor(roll) : null
  const targets = powerUp?.target ? targetsFor(state, powerUp.target) : []

  return (
    <section
      ref={root}
      aria-label="Power-up"
      style={teamColor(picked ? winner.color : shownName.color)}
      className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-[2.5vh] overflow-y-auto rounded-2xl bg-(--team) polka-dots p-6 text-center text-(--team-ink)"
    >
      <p className="text-[clamp(1.1rem,2.2vw,2.25rem)] font-bold">This card hid a power-up for</p>
      <h2 className="font-sign text-[clamp(2rem,6vw,6rem)] leading-none wrap-anywhere">
        {picked ? winner.name : shownName.name}
      </h2>
      <div data-die>
        <Die side={side} />
      </div>

      <div aria-live="polite" className="flex flex-col items-center gap-[2vh]">
        {powerUp && (
          <>
            <p className="font-sign text-[clamp(1.75rem,4.5vw,4.5rem)] leading-none">
              {powerUp.name}
            </p>
            <p className="max-w-[40ch] text-[clamp(1.1rem,2vw,2rem)] font-semibold text-balance">
              {power.done ? resultText(power.roll!, power.amount, winner, target) : powerUp.rule}
            </p>
          </>
        )}
      </div>

      {picked && roll === null && (
        <Button
          size="lg"
          autoFocus
          variant="panel"
          className="h-12 px-8 text-lg"
          onClick={() => act({ type: 'roll' })}
        >
          Roll the die
        </Button>
      )}
      {powerUp && !power.done && (
        <div role="group" aria-label="Pick a team" className="flex flex-wrap justify-center gap-2">
          {targets.map((team) => (
            <button
              key={team.id}
              type="button"
              style={teamColor(team.color)}
              onClick={() => {
                playSound(powerUp.target === 'friend' ? 'score' : 'attack')
                if (powerUp.target === 'friend') celebrate('small')
                act({ type: 'target', teamId: team.id })
              }}
              className="flex min-h-14 items-center gap-3 rounded-xl border-4 border-white bg-(--team) px-4 text-lg font-bold text-(--team-ink) outline-none hover:brightness-110 focus-visible:ring-4 focus-visible:ring-[#141c4d]"
            >
              {team.name} <span className="font-sign">{team.score}</span>
            </button>
          ))}
        </div>
      )}
      {powerUp && power.done && (
        <Button
          size="lg"
          autoFocus
          variant="panel"
          className="h-12 px-8 text-lg"
          onClick={() => act({ type: 'continue' })}
        >
          Continue
        </Button>
      )}
    </section>
  )
}
