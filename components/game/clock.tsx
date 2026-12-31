'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { msLeft, useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const WARNING_SECONDS = 5

export function QuestionClock() {
  const clock = useGameStore((state) => state.clock)
  const toggleClock = useGameStore((state) => state.toggleClock)
  const addTime = useGameStore((state) => state.addTime)
  const [now, setNow] = useState(() => Date.now())
  const running = clock.endsAt !== null
  const seconds = Math.ceil(msLeft(clock, now) / 1000)
  const lastSeconds = useRef(seconds)

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (running && seconds < lastSeconds.current) {
      if (seconds === 0) playSound('timeUp')
      else if (seconds <= WARNING_SECONDS) playSound(seconds % 2 ? 'tick' : 'tock')
    }
    lastSeconds.current = seconds
  }, [running, seconds])

  const over = seconds === 0
  const urgent = !over && seconds <= WARNING_SECONDS

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <p
        role="timer"
        aria-label={over ? 'Time is up' : `${seconds} seconds left`}
        className={cn(
          'min-w-[2.2em] rounded-xl border-3 border-white bg-(--stage) px-4 py-1.5 text-center font-sign text-[clamp(2rem,7vh,4.5rem)] leading-none text-(--route-2) tabular-nums',
          urgent && 'bg-[#c4210f] text-white',
        )}
      >
        {/* A new element each second, so the beat plays again. */}
        <span
          key={seconds}
          className={cn(
            'inline-block',
            urgent && running && 'motion-safe:animate-[beat_0.5s_ease-out]',
          )}
        >
          {over ? 'Boards up!' : seconds}
        </span>
      </p>
      {!over && (
        <Button
          size="lg"
          variant="panel-secondary"
          onClick={() => {
            setNow(Date.now())
            toggleClock()
          }}
        >
          {running ? <Pause /> : <Play />} {running ? 'Pause' : 'Start'}
        </Button>
      )}
      <Button
        size="lg"
        variant="panel-secondary"
        onClick={() => {
          setNow(Date.now())
          addTime(15)
        }}
      >
        Add 15 seconds
      </Button>
    </div>
  )
}
