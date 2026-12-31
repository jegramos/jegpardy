'use client'

import {
  Brain,
  Coins,
  Flame,
  Gem,
  Hourglass,
  Rocket,
  Target,
  Zap,
  type LucideIcon,
} from 'lucide-react'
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
  streak: { icon: Flame, color: '#ffa64d' },
  bet: { icon: Coins, color: '#c9a6ff' },
  topCards: { icon: Gem, color: '#8fb8ff' },
  powerUps: { icon: Zap, color: '#ff9fd0' },
}

const FACE = 'h-full rounded-3xl border-4 border-[#141c4d] backface-hidden max-sm:rounded-2xl'

/** Cards that turn over one at a time, so the host can read each one out. */
export function AwardsView({ awards, children }: { awards: Award[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (reducedMotion()) return
      const cards = gsap.utils.toArray<HTMLElement>('[data-award]')
      const flips = gsap.utils.toArray<HTMLElement>('[data-flip]')
      gsap.set(flips, { rotationY: 180 })
      const timeline = gsap.timeline({ delay: 0.2 })
      timeline
        .from('[data-title]', { scale: 0.4, opacity: 0, duration: 0.5, ease: 'back.out(2)' })
        // Deal the cards face down.
        .from(cards, { y: 60, opacity: 0, duration: 0.4, ease: 'power2.out', stagger: 0.08 }, 0.2)
        .to({}, { duration: 0.4 })
      flips.forEach((flip, index) => {
        const last = index === flips.length - 1
        timeline
          .call(() => playSound(last ? 'power' : 'flip'))
          .set(cards[index], { zIndex: 1 })
          // The turn itself runs in the browser, so it can't stall half way.
          .call(() => {
            flip.style.transform = ''
            flip.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)' }], {
              duration: 700,
              easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
            })
          })
          .to(cards[index], {
            scale: 1.06,
            duration: 0.35,
            ease: 'sine.out',
            repeat: 1,
            yoyo: true,
          })
          .set(cards[index], { zIndex: 0 })
          // Long enough for the host to read it out.
          .to({}, { duration: last ? 0 : 1.5 })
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
        className="rounded-2xl px-4 font-sign text-[clamp(2rem,6vw,6rem)] leading-none"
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
              className="relative min-w-0 perspective-distant max-sm:w-full sm:max-w-80 sm:flex-1"
            >
              <div data-flip className="relative h-full transform-3d">
                <div
                  className={cn(
                    FACE,
                    'flex items-center gap-3 bg-(--award) p-3 text-[#141c4d] max-sm:p-2',
                    'sm:min-h-[44vh] sm:flex-col sm:justify-center sm:gap-[2vh] sm:p-[clamp(0.75rem,1.4vw,1.5rem)] sm:text-center',
                  )}
                >
                  <span className="grid size-[clamp(3.5rem,16vh,9rem)] shrink-0 place-items-center rounded-full border-4 border-[#141c4d] bg-white/40 max-sm:size-13">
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
                </div>
                <div
                  aria-hidden
                  className={cn(
                    FACE,
                    'absolute inset-0 grid rotate-y-180 place-items-center bg-(--route-3) polka-dots font-sign text-[clamp(2.5rem,9vw,9rem)] leading-none text-white',
                  )}
                >
                  ?
                </div>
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
