'use client'

import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { POWER_UPS } from '@/lib/game/power-ups'
import { useGameStore } from '@/lib/game/store'
import { POWER_ICONS } from './power-up-view'
import { teamColor } from './team-color'

type Step = { title: string; text: string; picture: ReactNode }

function PictureBoard() {
  return (
    <div className="grid w-full max-w-72 grid-cols-4 gap-1.5">
      {Array.from({ length: 12 }, (_, index) => (
        <span
          key={index}
          className="grid h-12 place-items-center rounded-md bg-(--r) font-sign text-(--i)"
          style={
            {
              '--r': `var(--route-${(index % 4) + 1})`,
              '--i': `var(--route-${(index % 4) + 1}-ink)`,
              opacity: index === 5 ? 0.2 : 1,
            } as React.CSSProperties
          }
        >
          {(Math.floor(index / 4) + 1) * 100}
        </span>
      ))}
    </div>
  )
}

function PictureTeams({ marked = false }: { marked?: boolean }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {['Team Tito', 'Team Tita', 'Mga Pinsan'].map((name, index) => (
        <span
          key={name}
          style={teamColor(index)}
          className={
            marked && index === 1
              ? 'rounded-lg border-2 border-(--team) px-3 py-2 font-bold opacity-60'
              : 'rounded-lg border-2 border-(--team) bg-(--team) px-3 py-2 font-bold text-(--team-ink)'
          }
        >
          {name}
          {marked && index !== 1 && ' ✓'}
        </span>
      ))}
    </div>
  )
}

const STEPS: Step[] = [
  {
    title: 'You host, they write',
    text: 'You run the game on one big screen. Each team needs a whiteboard and a marker, or just paper. There are no buzzers and no phones.',
    picture: <PictureTeams />,
  },
  {
    title: 'Pick a board and add teams',
    text: 'Press Play on any board. Type the team names, then check the timer and rules. A team can be one person or a whole table.',
    picture: <PictureBoard />,
  },
  {
    title: 'Open a card and read it out',
    text: 'The team in last place picks a card. Everyone writes an answer before the clock runs out, then holds up their boards.',
    picture: (
      <div className="flex items-center gap-4">
        <span className="grid size-20 place-items-center rounded-full border-8 border-(--route-2) font-sign text-3xl">
          45
        </span>
        <p className="max-w-44 text-left font-bold">
          Saang probinsya makikita ang Chocolate Hills?
        </p>
      </div>
    ),
  },
  {
    title: 'Mark every team that got it',
    text: 'Show the answer, then click each team that was right. They all score. Made a mistake? Undo takes back the last step.',
    picture: <PictureTeams marked />,
  },
  {
    title: 'Watch for power-ups',
    text: 'Some cards hide one. It goes to a team that got the card right, and the game picks which one.',
    picture: (
      <ol className="grid w-full gap-x-5 gap-y-1.5 text-left text-sm sm:grid-cols-2">
        {POWER_UPS.map(({ roll, name, rule }) => {
          const Icon = POWER_ICONS[roll]
          return (
            <li key={roll} className="flex gap-2">
              <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
              <span>
                <strong>{name}.</strong> {rule}
              </span>
            </li>
          )
        })}
      </ol>
    ),
  },
  {
    title: 'Finish big',
    text: 'If the board has a final question, teams secretly bet their points on it. Then the podium crowns the winner.',
    picture: (
      <div className="flex items-end gap-2">
        {[
          ['2nd', 'h-14', 1],
          ['1st', 'h-20', 0],
          ['3rd', 'h-10', 2],
        ].map(([label, height, color]) => (
          <span
            key={label}
            style={teamColor(Number(color))}
            className={`grid w-20 place-items-center rounded-t-lg bg-(--team) font-sign text-(--team-ink) ${height}`}
          >
            {label}
          </span>
        ))}
      </div>
    ),
  },
]

export const SHORTCUTS: [keys: string, what: string][] = [
  ['Arrows, then Enter', 'Move around the board and open a card'],
  ['Space', 'Show the answer, or continue'],
  ['1 to 9, and 0', 'Mark a team right (0 is the tenth team)'],
  ['Enter', 'Give the points'],
  ['P', 'Pause or restart the clock'],
  ['Ctrl or ⌘ + Z', 'Undo'],
]

type Props = { open: boolean; onClose: () => void }

export function Guide({ open, onClose }: Props) {
  const [index, setIndex] = useState(0)
  const closeGuide = useGameStore((state) => state.closeGuide)
  const shortcuts = index === STEPS.length
  const step = STEPS[index]

  function close() {
    closeGuide()
    onClose()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && close()}
      onOpenChangeComplete={(next) => !next && setIndex(0)}
    >
      <DialogContent className="gap-5 p-6 text-base sm:max-w-xl">
        <div className="mt-5 grid min-h-52 place-items-center rounded-lg bg-muted polka-dots p-5">
          {shortcuts ? (
            <dl className="grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {SHORTCUTS.map(([keys, what]) => (
                <div key={keys} className="contents">
                  <dt className="font-bold">{keys}</dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
          ) : (
            step.picture
          )}
        </div>
        <div className="flex min-h-28 flex-col gap-2">
          <DialogTitle className="text-2xl font-bold">
            {shortcuts ? 'Handy keys for the host' : step.title}
          </DialogTitle>
          <DialogDescription className="text-base">
            {shortcuts
              ? 'Everything also works with a mouse. You can open this guide again from the game’s menu.'
              : step.text}
          </DialogDescription>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {index + 1} of {STEPS.length + 1}
          </p>
          <div className="flex gap-2">
            {index > 0 && (
              <Button size="lg" variant="outline" onClick={() => setIndex(index - 1)}>
                Back
              </Button>
            )}
            <Button size="lg" onClick={() => (shortcuts ? close() : setIndex(index + 1))}>
              {shortcuts ? 'Done' : 'Next'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
