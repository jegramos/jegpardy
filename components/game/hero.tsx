'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { routeColor } from '@/components/boards/route-color'
import { useGameStore } from '@/lib/game/store'
import { between, createShow } from './fireworks'
import { HomeTools } from './home'
import { reducedMotion } from './motion'

/** Letters are cards from the board: a colour each, and a slight tilt. */
const LETTERS = [
  { letter: 'J', color: 0, tilt: -4 },
  { letter: 'E', color: 2, tilt: 3 },
  { letter: 'G', color: 3, tilt: -2 },
  { letter: 'P', color: 5, tilt: 4 },
  { letter: 'A', color: 4, tilt: -3 },
  { letter: 'R', color: 2, tilt: 2 },
  { letter: 'D', color: 0, tilt: -3 },
  { letter: 'Y', color: 3, tilt: 5 },
]

const FLAGS = [0, 2, 3, 5, 4, 6]

/** Fireworks behind the title, in the New Year theme only. */
function Sky() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!canvasRef.current || reducedMotion()) return
    const show = createShow(canvasRef.current)
    let timer: ReturnType<typeof setTimeout>
    function launch() {
      if (!document.hidden) show.rocket()
      timer = setTimeout(launch, between(900, 2200))
    }
    timer = setTimeout(launch, 900)
    return () => {
      clearTimeout(timer)
      show.stop()
    }
  }, [])
  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
}

export function Hero() {
  const theme = useGameStore((state) => state.theme)
  return (
    <header className="relative isolate overflow-hidden bg-(--hero) text-(--hero-ink)">
      <div aria-hidden className="sunburst absolute inset-0 -z-10" />
      {theme === 'newYear' && <Sky />}
      <div aria-hidden className="absolute inset-x-0 top-0 flex justify-center border-t-4">
        {Array.from({ length: 36 }, (_, index) => (
          <span
            key={index}
            className="h-9 w-12 shrink-0 origin-top bg-(--route) [clip-path:polygon(6%_0,94%_0,50%_100%)] motion-safe:animate-[flag-sway_2.6s_ease-in-out_infinite_alternate]"
            style={{ ...routeColor(FLAGS[index % 6]), animationDelay: `${index * -370}ms` }}
          />
        ))}
      </div>
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 pt-16 pb-9 text-center sm:px-8 sm:pb-12">
        <h1 className="font-sign">
          <span className="sr-only">Jegpardy</span>
          <span aria-hidden className="flex justify-center gap-1 sm:gap-2">
            {LETTERS.map(({ letter, color, tilt }, index) => (
              <span
                key={index}
                className="letter-tile"
                style={
                  { ...routeColor(color), rotate: `${tilt}deg`, '--order': index } as CSSProperties
                }
              >
                {letter}
              </span>
            ))}
          </span>
        </h1>
        <p className="rounded-2xl bg-(--hero) px-5 py-1.5 text-lg font-bold text-balance sm:text-2xl">
          Pick a card. Write your answer. Beat your cousins.
        </p>
        <HomeTools />
      </div>
    </header>
  )
}
