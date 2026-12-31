'use client'

import { CircleHelp, Play } from 'lucide-react'
import Link from '@/components/link'
import { useState } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cardsLeft } from '@/lib/game/engine'
import { ranked } from '@/lib/game/ranks'
import { useGameStore } from '@/lib/game/store'
import { Guide } from './guide'
import { ThemePicker } from './theme-picker'

export function HomeTools() {
  const { ready, seenGuide } = useGameStore()
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ThemePicker />
      <Button size="lg" variant="outline" className="text-foreground" onClick={() => setOpen(true)}>
        <CircleHelp /> How to play
      </Button>
      <Guide open={open || (ready && !seenGuide)} onClose={() => setOpen(false)} />
    </div>
  )
}

export function ResumeGame() {
  const game = useGameStore((state) => state.game)
  if (!game || game.state.phase === 'podium') return null
  const leaders = ranked(game.state.teams).filter((team) => team.rank === 1)
  const left = cardsLeft(game)
  return (
    <section
      aria-label="Game in progress"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-(--route-3) polka-dots p-5 text-(--route-3-ink)"
    >
      <div>
        <h2 className="font-sign text-xl leading-tight">You have a game in progress</h2>
        <p>
          {game.board.name}, {left} {left === 1 ? 'card' : 'cards'} left.{' '}
          {leaders.length === 1 && `${leaders[0].name} is leading with ${leaders[0].score}.`}
        </p>
      </div>
      <Link
        href="/play"
        className={buttonVariants({ size: 'lg', variant: 'panel', className: 'px-5' })}
      >
        <Play /> Resume game
      </Link>
    </section>
  )
}
