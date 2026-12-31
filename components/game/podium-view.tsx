'use client'

import { Crown as CrownIcon, Medal, Play } from 'lucide-react'
import Link from '@/components/link'
import { useRef, useState, type CSSProperties } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { awardsFor } from '@/lib/game/awards'
import { ordinal, ranked } from '@/lib/game/ranks'
import type { Game, Team } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { Crown } from './art'
import { AwardsView } from './awards-view'
import { celebrate } from './celebration'
import { ChristmasTree } from './decor'
import { enter, gsap, reducedMotion, useGSAP } from './motion'
import { teamColor } from './team-color'

const names = (teams: Team[]) => teams.map((team) => team.name).join(' and ')

/**
 * Long names and big ties get smaller type. All steps go by the longest name, so a short one in
 * 3rd never outgrows the winner. A step on its own has the whole width.
 */
function nameSize(tied: Team[], first: boolean, longest: number, alone: boolean): CSSProperties {
  const scale =
    (first ? 1 : 0.86) * Math.min(1, 18 / longest) * Math.min(1, (alone ? 6 : 3) / tied.length)
  // The rem term keeps names readable on a phone, where vw alone is tiny.
  return { fontSize: `max(1rem, ${1.7 * scale}rem, min(${3.8 * scale}vw, ${7 * scale}vh))` }
}

const HEIGHTS = ['h-full', 'h-[72%]', 'h-[52%]']

export function PodiumView({ game }: { game: Game }) {
  const root = useRef<HTMLElement>(null)
  const [showAwards, setShowAwards] = useState(false)
  const theme = useGameStore((state) => state.theme)
  const teams = ranked(game.state.teams)
  const longest = Math.max(...teams.slice(0, 3).map((team) => team.name.length))
  const awards = awardsFor(game.state.teams)
  // Up to three steps; tied teams stand together.
  const steps = [...new Set(teams.map((team) => team.rank))]
    .filter((rank) => rank <= 3)
    .map((rank) => teams.filter((team) => team.rank === rank))
  const others = teams.filter((team) => team.rank > 3)
  // Second place on the left, first in the middle, third on the right.
  const order = steps.length > 1 ? [1, 0, 2].filter((index) => steps[index]) : [0]

  useGSAP(
    () => {
      // So Space or Enter opens the awards, once the winner has had their moment.
      const offerAwards = () =>
        root.current
          ?.querySelector<HTMLButtonElement>('[data-awards]')
          ?.focus({ preventScroll: true })
      if (reducedMotion()) return offerAwards()
      const find = (selector: string) => root.current!.querySelector(selector)!
      // Seconds from now. Third place rises first, and each name follows its step.
      let at = 0.3
      for (let index = steps.length - 1; index >= 0; index--) {
        const block = find(`[data-step="${index}"] [data-block]`) as HTMLElement
        block.style.transformOrigin = 'bottom'
        enter(
          block,
          { transform: 'scaleY(0)' },
          { duration: 600, delay: at * 1000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        )
        gsap.delayedCall(at, () => playSound(index === 0 ? 'win' : 'step'))
        at += 0.6
        enter(
          find(`[data-step="${index}"] [data-name]`),
          { transform: 'scale(0.4)', opacity: 0 },
          { duration: 500, delay: at * 1000 },
        )
        if (index === 0) gsap.delayedCall(at, () => celebrate('big'))
        at += index === 0 ? 0.5 : 1.1
      }
      root.current!.querySelectorAll('[data-after]').forEach((part, index) => {
        enter(
          part,
          { transform: 'translateY(12px)', opacity: 0 },
          { duration: 400, delay: (at + index * 0.1) * 1000, easing: 'ease-out' },
        )
      })
      gsap.delayedCall(at + 0.5, offerAwards)
    },
    { scope: root },
  )

  const links = (
    <>
      <Link
        href={`/boards/${game.board.id}/play`}
        className={buttonVariants({ size: 'lg', variant: 'outline' })}
      >
        <Play /> Play this board again
      </Link>
      <Link href="/" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
        Back to your boards
      </Link>
    </>
  )

  if (showAwards) {
    return (
      <AwardsView awards={awards}>
        <Button size="lg" className="px-4" onClick={() => setShowAwards(false)}>
          <CrownIcon /> Back to the winners
        </Button>
        {links}
      </AwardsView>
    )
  }

  return (
    <section
      ref={root}
      aria-label="Winners"
      className="flex min-h-0 flex-1 flex-col items-center gap-[2vh] overflow-y-auto"
    >
      <h2 className="sr-only">
        {names(steps[0])} {steps[0].length > 1 ? 'win' : 'wins'}
      </h2>
      <ol className="relative flex w-full max-w-5xl shrink-0 grow basis-[40vh] justify-center gap-3">
        {/* One tree on the same ground as the steps, only where there is room beside them. */}
        {theme === 'christmas' && (
          <li aria-hidden className="absolute right-full bottom-0 mr-3 hidden xl:block">
            <ChristmasTree className="h-40 w-36 min-[1500px]:h-60 min-[1500px]:w-52" />
          </li>
        )}
        {order.map((index) => (
          <li
            key={index}
            data-step={index}
            className="flex min-w-0 flex-1 flex-col justify-end gap-2"
          >
            <div
              data-name
              className="flex shrink-0 flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center"
            >
              {index === 0 && (
                // A row of its own, above tied names that sit side by side.
                <div className="flex w-full justify-center">
                  <Crown className="size-[clamp(3.5rem,min(11vw,17vh),11rem)] motion-safe:animate-[crown-wobble_1.1s_ease-in-out_infinite_alternate]" />
                </div>
              )}
              {steps[index].map((team) => (
                <p
                  key={team.id}
                  className="line-clamp-3 px-1 leading-tight font-extrabold wrap-anywhere sm:px-3"
                  style={nameSize(steps[index], index === 0, longest, steps.length === 1)}
                >
                  {team.name}
                </p>
              ))}
            </div>
            <div className="flex min-h-24 shrink basis-[55%] items-end short:min-h-16">
              <div
                data-block
                style={teamColor(steps[index][0].color)}
                className={cn(
                  'flex w-full flex-col items-center justify-center rounded-t-2xl bg-(--team) polka-dots p-2 font-sign text-(--team-ink)',
                  HEIGHTS[index],
                )}
              >
                <span className="text-[clamp(1.25rem,3vw,3rem)] leading-none">
                  {ordinal(steps[index][0].rank)}
                </span>
                <span className="text-[clamp(1.25rem,3.4vw,3.5rem)] leading-tight tabular-nums">
                  {steps[index][0].score}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {others.length > 0 && (
        <ol
          data-after
          className="flex flex-wrap justify-center gap-x-6 gap-y-1 px-2 text-sm sm:px-3 sm:text-lg"
        >
          {others.map((team) => (
            <li key={team.id}>
              <strong>{ordinal(team.rank)}</strong> {team.name}, {team.score}
            </li>
          ))}
        </ol>
      )}
      <div data-after className="flex flex-wrap justify-center gap-3 pb-1">
        {awards.length > 0 && (
          <Button data-awards size="lg" className="px-4" onClick={() => setShowAwards(true)}>
            <Medal /> See the awards
          </Button>
        )}
        {links}
      </div>
    </section>
  )
}
