'use client'

import { Brain, Hourglass, Rocket, Target, type LucideIcon } from 'lucide-react'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import type { Award, AwardId } from '@/lib/game/awards'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { celebrate } from './celebration'
import { gsap, reducedMotion, useGSAP } from './motion'
import { teamColor } from './team-color'

const LOOKS: Record<AwardId, { icon: LucideIcon; color: string }> = {
  attacked: { icon: Target, color: '#ff8f7f' },
  close: { icon: Hourglass, color: '#7fdce9' },
  comeback: { icon: Rocket, color: '#b9e36b' },
  correct: { icon: Brain, color: '#ffc91f' },
}

/** Cards that turn over one at a time, so the host can read each one out. */
export function AwardsView({ awards, children }: { awards: Award[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (reducedMotion()) return
      const timeline = gsap.timeline({ delay: 0.2 })
      timeline.from('[data-title]', { scale: 0.4, opacity: 0, duration: 0.5, ease: 'back.out(2)' })
      gsap.utils.toArray<HTMLElement>('[data-award]').forEach((card, index, cards) => {
        const last = index === cards.length - 1
        timeline
          .from(card, {
            rotationY: 180,
            scale: 0.5,
            opacity: 0,
            transformPerspective: 900,
            duration: 0.7,
            ease: 'back.out(1.4)',
            onStart: () => playSound(last ? 'power' : 'reveal'),
          })
          .to({}, { duration: last ? 0 : 0.7 })
      })
      timeline
        .call(() => celebrate('small', { behind: true }))
        .from('[data-actions]', { opacity: 0, y: 12, duration: 0.4 })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      aria-label="Awards"
      className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-[3vh] overflow-x-hidden overflow-y-auto"
    >
      <h2
        data-title
        className="rounded-2xl bg-background px-4 font-sign text-[clamp(2rem,6vw,6rem)] leading-none"
      >
        Awards
      </h2>
      <ul className="flex w-full max-w-7xl flex-wrap justify-center gap-[clamp(0.6rem,1.4vw,1.5rem)] px-1">
        {awards.map(({ id, title, detail, winners }) => {
          const { icon: Icon, color } = LOOKS[id]
          return (
            <li
              key={id}
              data-award
              style={{ '--award': color } as CSSProperties}
              className={cn(
                'flex min-w-0 items-center gap-3 rounded-3xl border-4 border-[#141c4d] bg-(--award) p-3 text-[#141c4d] max-sm:w-full max-sm:rounded-2xl max-sm:p-2',
                'sm:min-h-[44vh] sm:max-w-80 sm:flex-1 sm:flex-col sm:justify-center sm:gap-[2vh] sm:p-[clamp(0.75rem,1.4vw,1.5rem)] sm:text-center',
              )}
            >
              <span className="grid size-[clamp(3.5rem,16vh,9rem)] shrink-0 place-items-center rounded-full border-4 border-[#141c4d] bg-white max-sm:size-13">
                <Icon aria-hidden className="size-3/5" strokeWidth={2.25} />
              </span>
              <div className="flex min-w-0 flex-col gap-1.5 max-sm:flex-1 sm:w-full sm:items-center sm:gap-[1.4vh]">
                <h3 className="font-sign text-[clamp(1.1rem,1.9vw,2rem)] leading-none text-balance">
                  {title}
                </h3>
                <p className="flex max-w-full flex-wrap gap-1.5 sm:justify-center">
                  {winners.map((team) => (
                    <span
                      key={team.id}
                      style={teamColor(team.color)}
                      className="line-clamp-2 rounded-xl border-2 border-[#141c4d] bg-(--team) px-3 py-1 text-[clamp(1rem,1.7vw,1.9rem)] leading-tight font-extrabold wrap-anywhere text-(--team-ink) max-sm:px-2 max-sm:py-0.5 max-sm:text-sm"
                    >
                      {team.name}
                    </span>
                  ))}
                </p>
                <p className="text-[clamp(0.9rem,1.25vw,1.35rem)] leading-tight font-bold text-balance">
                  {detail}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
      <div data-actions className="flex flex-wrap justify-center gap-3 pb-1">
        {children}
      </div>
    </section>
  )
}
