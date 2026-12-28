'use client'

import {
  ChevronsUp,
  Coins,
  Hand,
  HandCoins,
  Lightbulb,
  Play,
  Scissors,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import { targetsFor } from '@/lib/game/engine'
import { POWER_UPS, powerUpFor } from '@/lib/game/power-ups'
import type { Game, Team } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { celebrate } from './celebration'
import { gsap, reducedMotion, useGSAP } from './motion'
import { teamColor } from './team-color'

export const POWER_ICONS: Record<number, LucideIcon> = {
  1: ChevronsUp,
  2: Coins,
  3: Lightbulb,
  4: Hand,
  5: HandCoins,
  6: Scissors,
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

/** A team’s name on a tag in its own colour. */
function TeamName({ team }: { team: Team }) {
  return (
    <span
      style={teamColor(team.color)}
      className="inline-block rounded-xl bg-(--team) px-[0.4em] py-[0.1em] text-(--team-ink) ring-2 ring-white/70"
    >
      {team.name}
    </span>
  )
}

/** The title slams in, a team is drawn, a light runs over the power-ups, and one is shown. */
type Stage = 'title' | 'team' | 'spin' | 'shown'

/** The last reveal that finished, so undoing back to it doesn't play it again. */
let finishedFor: Game['state']['used'] | null = null

export function PowerUpView({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  const { state } = game
  const power = state.powerUp!
  const { roll } = power
  const winner = state.teams.find((team) => team.id === power.winnerId)!
  const target = state.teams.find((team) => team.id === power.targetId)
  const contenders = state.teams.filter((team) => state.marked.includes(team.id))

  const root = useRef<HTMLElement>(null)
  const reel = useRef<HTMLUListElement>(null)
  const show = useRef<gsap.core.Timeline>(null)
  const [stage, setStage] = useState<Stage>(
    // A picked team means everyone has seen it already.
    finishedFor === state.used || power.targetId ? 'shown' : 'title',
  )
  const [lit, setLit] = useState(0)
  const [decided, setDecided] = useState(false)

  // At least sixteen cards go by. One more follows the winner, so the reel never ends on a gap.
  const stopAt =
    contenders.length * Math.ceil(16 / Math.max(contenders.length, 1)) +
    contenders.findIndex((team) => team.id === winner.id)
  const cards = Array.from(
    { length: stopAt + 2 },
    (_, index) => contenders[index % contenders.length],
  )

  // Games saved by an older version can still be waiting for a die roll.
  useEffect(() => {
    if (roll === null) act({ type: 'roll' })
  }, [roll, act])

  function finish() {
    if (roll === null) return
    finishedFor = state.used
    setStage('shown')
    playSound('power')
    if (powerUpFor(roll).target !== 'rival') celebrate('small')
  }

  useGSAP(
    () => {
      if (stage === 'shown' || roll === null) return
      if (reducedMotion()) return finish()
      playSound('charge')
      const light = { turn: 0 }
      let last = 0
      const timeline = gsap.timeline({ onComplete: finish })
      show.current = timeline
      timeline.to({}, { duration: 1.4 }).call(() => setStage('team'))
      if (contenders.length > 1) {
        // Roll the reel of team cards, slowing down until the winner sits in the middle.
        const wheel = { at: 1 }
        let passed = 1
        timeline.to(wheel, {
          at: stopAt,
          duration: 3,
          ease: 'power3.out',
          onUpdate: () => {
            if (reel.current) {
              reel.current.style.transform = `translateY(calc(var(--card) * ${1 - wheel.at}))`
            }
            if (Math.round(wheel.at) === passed) return
            passed = Math.round(wheel.at)
            playSound('tick')
          },
        })
        // Long enough to read the card it stopped on.
        timeline.to({}, { duration: 0.8 })
      }
      timeline
        .call(() => {
          setDecided(true)
          playSound('step')
        })
        .fromTo(
          root.current,
          { scale: 1.03 },
          { scale: 1, duration: 0.35, ease: 'power2.out', immediateRender: false },
        )
        .to({}, { duration: 0.7 })
        .call(() => setStage('spin'))
        .to(light, {
          // One lap, then on to the one it lands on.
          turn: 6 + roll - 1 + 0.01,
          duration: 2.2,
          ease: 'power2.out',
          onUpdate: () => {
            const now = Math.floor(light.turn)
            if (now === last) return
            last = now
            setLit(now % 6)
            playSound('tick')
          },
        })
        .to({}, { duration: 0.6 })
    },
    { scope: root, dependencies: [roll] },
  )

  // Each stage pops in.
  useGSAP(
    () => {
      if (reducedMotion()) return
      gsap.from('[data-slam]', {
        scale: stage === 'title' ? 3.5 : 0.3,
        opacity: 0,
        rotation: stage === 'title' ? -12 : 0,
        duration: 0.55,
        ease: stage === 'title' ? 'power4.in' : 'back.out(1.8)',
        stagger: 0.09,
      })
    },
    { scope: root, dependencies: [stage, decided] },
  )

  const drawing = stage === 'team' && contenders.length > 1 && !decided
  // The background takes the team’s colour to announce it. The power-ups themselves are on
  // dark blue, so the highlight stands out whichever colour the team is.
  const team = stage === 'team' && !drawing ? winner : null
  const powerUp = roll !== null && stage === 'shown' ? powerUpFor(roll) : null
  const targets = powerUp?.target ? targetsFor(state, powerUp.target) : []
  const Icon = POWER_ICONS[powerUp?.roll ?? 1]

  return (
    <section
      ref={root}
      aria-label="Power-up"
      style={
        {
          ...(team
            ? teamColor(team.color)
            : ({ '--team': 'var(--stage)', '--team-ink': '#ffffff' } as CSSProperties)),
          '--hero-ray': 'rgb(255 255 255 / 0.12)',
        } as CSSProperties
      }
      className="relative isolate flex min-h-0 flex-1 overflow-hidden rounded-2xl bg-(--team) text-(--team-ink) transition-colors duration-700"
    >
      <div aria-hidden className="sunburst absolute inset-0 -z-10" />
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-[2.5vh] overflow-x-hidden overflow-y-auto p-6 text-center">
        {stage === 'title' && (
          <>
            <Zap
              data-slam
              aria-hidden
              className="size-[clamp(5rem,24vh,16rem)] fill-(--route-2) text-(--route-2)"
            />
            <h2
              data-slam
              className="font-sign text-[clamp(2.5rem,11vw,12rem)] leading-none text-(--route-2)"
            >
              Power-up!
            </h2>
          </>
        )}

        {drawing && (
          <>
            <p data-slam className="text-[clamp(1.25rem,2.6vw,2.75rem)] font-bold">
              Who gets it?
            </p>
            <div
              data-slam
              aria-hidden
              className="relative w-[calc(100%-3.5rem)] max-w-2xl shrink-0 [--card:clamp(4.5rem,15vh,9rem)] sm:w-[calc(100%-7rem)]"
            >
              <div className="h-[calc(var(--card)*3)] overflow-hidden rounded-2xl bg-(--stage-card)">
                <ul ref={reel}>
                  {cards.map((option, index) => (
                    <li key={index} className="h-(--card) p-1.5">
                      <div
                        style={teamColor(option.color)}
                        className="grid h-full place-items-center rounded-xl bg-(--team) px-6 text-(--team-ink)"
                      >
                        <span className="line-clamp-2 max-w-full font-sign text-[clamp(1.25rem,5vw,4rem)] leading-tight wrap-anywhere short:line-clamp-1 short:text-2xl">
                          {option.name}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              {/* The window that the reel stops in. */}
              <span className="absolute inset-x-0 top-(--card) h-(--card) rounded-[calc(var(--radius-xl)+6px)] border-[6px] border-(--stage) shadow-[0_0_0_4px_#ffffff]" />
              <Play className="absolute top-1/2 -left-7 size-9 -translate-y-1/2 fill-(--route-2) text-[#141c4d] sm:-left-12 sm:size-14" />
              <Play className="absolute top-1/2 -right-7 size-9 -translate-y-1/2 rotate-180 fill-(--route-2) text-[#141c4d] sm:-right-12 sm:size-14" />
            </div>
          </>
        )}

        {stage === 'team' && team && (
          <>
            <p data-slam className="text-[clamp(1.25rem,2.6vw,2.75rem)] font-bold">
              It goes to
            </p>
            <h2
              data-slam
              className="font-sign text-[clamp(2.5rem,9vw,10rem)] leading-none text-balance wrap-anywhere"
            >
              {team.name}
            </h2>
          </>
        )}

        {stage === 'spin' && (
          <>
            <h2 className="font-sign text-[clamp(1.5rem,4vw,4rem)] leading-none wrap-anywhere">
              <TeamName team={winner} /> gets…
            </h2>
            <ul
              aria-hidden
              className="grid w-full max-w-5xl grid-cols-2 gap-[clamp(0.5rem,1.4vw,1.25rem)] sm:grid-cols-3"
            >
              {POWER_UPS.map(({ roll: side, name }, index) => {
                const TileIcon = POWER_ICONS[side]
                return (
                  <li key={side} data-slam>
                    <div
                      className={cn(
                        'flex h-[clamp(5rem,20vh,12rem)] flex-col items-center justify-center gap-2 rounded-2xl border-4 font-sign text-[clamp(0.9rem,2vw,2rem)] leading-none',
                        lit === index
                          ? 'scale-108 border-(--route-2) bg-(--route-2) text-[#141c4d]'
                          : 'border-(--stage-edge) bg-(--stage-card) text-white',
                      )}
                    >
                      <TileIcon className="size-[clamp(1.75rem,6vh,4rem)]" strokeWidth={2.5} />
                      {name}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {powerUp && (
          <>
            <p data-slam className="text-[clamp(1.1rem,2.2vw,2.25rem)] font-bold wrap-anywhere">
              <TeamName team={winner} /> gets
            </p>
            <div
              data-slam
              className="flex flex-col items-center gap-3 rounded-3xl border-4 border-[#141c4d] bg-(--route-2) px-[clamp(1.25rem,5vw,5rem)] py-[clamp(0.75rem,3vh,2.5rem)] text-[#141c4d]"
            >
              <Icon
                aria-hidden
                className="size-[clamp(3rem,14vh,9rem)] max-sm:size-14"
                strokeWidth={2.5}
              />
              <h2 className="font-sign text-[clamp(2rem,7vw,7.5rem)] leading-none">
                {powerUp.name}
              </h2>
            </div>
            <div aria-live="polite">
              <p
                key={String(power.done)}
                data-slam
                className={cn(
                  'max-w-[40ch] text-[clamp(1.1rem,2.2vw,2.25rem)] font-bold text-balance wrap-anywhere',
                  power.targetId && 'motion-safe:animate-[pop_0.5s_ease-out]',
                )}
              >
                {power.done ? resultText(powerUp.roll, power.amount, winner, target) : powerUp.rule}
              </p>
            </div>
          </>
        )}

        {powerUp && !power.done && (
          <div
            role="group"
            aria-label="Pick a team"
            className="flex flex-wrap justify-center gap-2"
          >
            {targets.map((option) => (
              <button
                key={option.id}
                type="button"
                style={teamColor(option.color)}
                onClick={() => {
                  playSound(powerUp.target === 'friend' ? 'score' : 'attack')
                  if (powerUp.target === 'friend') celebrate('small')
                  act({ type: 'target', teamId: option.id })
                }}
                className="flex min-h-14 items-center gap-3 rounded-xl border-4 border-white bg-(--team) px-4 text-lg font-bold text-(--team-ink) outline-none hover:brightness-110 focus-visible:ring-4 focus-visible:ring-[#141c4d] max-sm:min-h-11 max-sm:gap-1.5 max-sm:px-2.5 max-sm:text-sm"
              >
                {option.name} <span className="font-sign">{option.score}</span>
              </button>
            ))}
          </div>
        )}
        {powerUp && power.done && (
          <Button
            size="lg"
            autoFocus
            data-continue
            variant="panel"
            className="h-12 border-(--route-2) bg-(--route-2) px-8 text-lg text-[#141c4d] hover:bg-(--route-2) hover:brightness-110"
            onClick={() => act({ type: 'continue' })}
          >
            Continue
          </Button>
        )}
      </div>

      {stage !== 'shown' && (
        <Button
          variant="panel-secondary"
          className="absolute right-4 bottom-4 border-(--stage-edge) bg-(--stage-card) text-white hover:bg-(--stage-card) hover:text-white hover:brightness-125"
          onClick={() => {
            show.current?.kill()
            finish()
          }}
        >
          Skip
        </Button>
      )}
    </section>
  )
}
