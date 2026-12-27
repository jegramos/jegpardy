'use client'

import { useEffect, useRef } from 'react'
import { useGameStore } from '@/lib/game/store'
import { playBoom } from '@/lib/sound'
import { between, createShow, type Shell } from './fireworks'
import { reducedMotion } from './motion'

type Amount = 'small' | 'big'
type Show = ReturnType<typeof createShow>
type Cue = [at: number, run: (show: Show) => void]

type Listener = (amount: Amount, behind: boolean) => void
const listeners = new Set<Listener>()

/**
 * Sets off confetti, or fireworks in the New Year theme. Use `behind` on screens with a lot to
 * read. The long show always plays behind.
 */
export function celebrate(amount: Amount, { behind = amount === 'big' } = {}) {
  listeners.forEach((listener) => listener(amount, behind))
}

const rocket =
  (across?: number, shell?: Shell, big = false) =>
  (show: Show) =>
    show.rocket({ across, shell, big })

/** The winner's show: an opening pair, a slow build-up, a volley, then gold rain. */
function finale(): Cue[] {
  return [
    [0, rocket(0.18, 'peony', true)],
    [250, rocket(0.82, 'peony', true)],
    ...Array.from({ length: 6 }, (_, index): Cue => [1500 + index * 750, rocket()]),
    ...[0.12, 0.88, 0.3, 0.7, 0.5].map((across, index): Cue => [
      6300 + index * 180,
      rocket(across, index % 2 ? 'crackle' : 'ring', index === 4),
    ]),
    [8300, rocket(0.2, 'willow', true)],
    [8500, rocket(0.8, 'willow', true)],
  ]
}

const SHOWS: Record<'regular' | 'newYear', Record<Amount, () => Cue[]>> = {
  regular: {
    small: () => [[0, (show) => show.cannons(110)]],
    big: () => [
      [0, (show) => show.cannons(240)],
      [900, (show) => show.confetti(160)],
      [2200, (show) => show.cannons(200)],
      [3600, (show) => show.confetti(200)],
    ],
  },
  newYear: {
    small: () =>
      [0.14, 0.86, 0.2].map((across, index) => [
        index * 170,
        rocket(across + between(-0.05, 0.05), undefined, index === 2),
      ]),
    big: finale,
  },
}

export function Celebration() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const theme = useGameStore((state) => state.theme)

  useEffect(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const show = createShow(canvas, playBoom)
    const timers = new Set<ReturnType<typeof setTimeout>>()

    function start(amount: Amount, behind: boolean) {
      if (reducedMotion()) return
      canvas.dataset.behind = String(behind)
      for (const [at, run] of SHOWS[theme][amount]()) {
        const timer = setTimeout(() => {
          timers.delete(timer)
          run(show)
        }, at)
        timers.add(timer)
      }
    }

    listeners.add(start)
    return () => {
      listeners.delete(start)
      timers.forEach(clearTimeout)
      show.stop()
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 size-full data-[behind=true]:-z-10 data-[behind=true]:opacity-75"
    />
  )
}
