'use client'

import { useEffect, useRef } from 'react'
import { routeColor } from '@/components/boards/route-color'
import { useGameStore, type Theme } from '@/lib/game/store'
import { between, createShow } from './fireworks'
import {
  Burst,
  ChristmasTree,
  Family,
  Kids,
  NewYearGarland,
  StringLights,
  Torotot,
  Trophy,
} from './decor'
import { HomeTools } from './home'
import { LetterTiles } from './letter-tiles'
import { reducedMotion } from './motion'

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
      timer = setTimeout(launch, between(2200, 4500))
    }
    timer = setTimeout(launch, 900)
    return () => {
      clearTimeout(timer)
      show.stop()
    }
  }, [])
  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
}

const TREE = 'absolute bottom-0 h-28 w-22 sm:h-60 sm:w-48'
const BURST = 'absolute size-24 sm:size-52'

function HeroDecor({ theme }: { theme: Theme }) {
  if (theme === 'christmas') {
    return (
      <>
        <StringLights className="absolute inset-x-0 top-0" />
        <ChristmasTree className={`${TREE} left-1 sm:left-[4%]`} />
      </>
    )
  }
  if (theme === 'newYear') {
    return (
      <>
        <NewYearGarland className="absolute inset-x-0 top-0" />
        <Burst color="#ffcf3f" className={`${BURST} top-10 -left-4 sm:left-[6%]`} />
        <Burst color="#ff5a4d" delay={800} className={`${BURST} top-11 -right-4 sm:right-[7%]`} />
        <Torotot className="absolute bottom-1 left-2 h-20 w-24 sm:left-[6%] sm:h-40 sm:w-48" />
      </>
    )
  }
  return <Trophy className="absolute bottom-1 left-2 h-20 w-20 sm:left-[5%] sm:h-44 sm:w-40" />
}

export function Hero() {
  const theme = useGameStore((state) => state.theme)
  return (
    <header className="relative isolate overflow-hidden bg-(--hero) text-(--hero-ink)">
      <div aria-hidden className="sunburst absolute inset-0 -z-10" />
      {theme === 'newYear' && <Sky />}
      {theme === 'christmas' && <div aria-hidden className="absolute inset-0 snow" />}
      {theme === 'regular' && (
        <div aria-hidden className="absolute inset-x-0 top-0 flex justify-center border-t-4">
          {Array.from({ length: 36 }, (_, index) => (
            <span
              key={index}
              className="h-9 w-12 shrink-0 origin-top bg-(--route) [clip-path:polygon(6%_0,94%_0,50%_100%)] motion-safe:animate-[flag-sway_2.6s_ease-in-out_infinite_alternate]"
              style={{ ...routeColor(FLAGS[index % 6]), animationDelay: `${index * -370}ms` }}
            />
          ))}
        </div>
      )}
      {/* On phones the buttons wrap, so the bottom padding keeps them above the pictures. */}
      <HeroDecor theme={theme} />
      {theme === 'regular' ? (
        <Family className="absolute right-1 bottom-1 h-20 w-28 sm:right-[3%] sm:h-44 sm:w-64" />
      ) : (
        <Kids
          scene={theme === 'christmas' ? 'carol' : 'fireworks'}
          className="absolute right-1 bottom-1 h-20 w-28 sm:right-[3%] sm:h-44 sm:w-64"
        />
      )}
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 pt-16 pb-24 text-center sm:px-8 sm:pb-12">
        <h1>
          <span className="sr-only">Jegpardy</span>
          <LetterTiles text="JEGPARDY" />
        </h1>
        <p className="rounded-2xl bg-(--hero) px-5 py-1.5 text-lg font-bold text-balance sm:text-2xl">
          Pick a card, write your answer and beat your cousins.
        </p>
        <HomeTools />
      </div>
    </header>
  )
}
