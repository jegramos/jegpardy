'use client'

import {
  Check,
  Coins,
  Crown,
  Keyboard,
  Play,
  Pointer,
  Sheet,
  Timer,
  Tv,
  Users,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { SheetExample } from '@/components/boards/sheet-example'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { POWER_UPS } from '@/lib/game/power-ups'
import { useGameStore } from '@/lib/game/store'
import { cn } from '@/lib/utils'
import { finalRules, FinalExample } from './final-rules'
import { POWER_ICONS } from './power-up-view'
import { teamColor } from './team-color'

type Step = { icon: LucideIcon; title: string; text: string; picture: ReactNode }

const route = (index: number) =>
  ({ '--r': `var(--route-${index})`, '--i': `var(--route-${index}-ink)` }) as CSSProperties

function MiniBoard({ picking = false }: { picking?: boolean }) {
  return (
    <div className="grid w-full grid-cols-4 gap-1">
      {Array.from({ length: 12 }, (_, index) => (
        <span
          key={index}
          style={route((index % 4) + 1)}
          className={cn(
            'grid h-9 place-items-center rounded-md bg-(--r) font-sign text-sm text-(--i)',
            picking &&
              index === 5 &&
              'ring-3 ring-foreground motion-safe:animate-[picker-bounce_0.7s_ease-in-out_infinite_alternate]',
          )}
        >
          {(Math.floor(index / 4) + 1) * 100}
        </span>
      ))}
    </div>
  )
}

/** A team and the whiteboard it holds up. */
function Holder({
  team,
  written,
  children,
}: {
  team: number
  written: string
  children?: ReactNode
}) {
  return (
    <div style={teamColor(team)} className="relative flex flex-col items-center gap-1">
      {children}
      <span
        className="grid h-12 w-20 place-items-center rounded-md border-4 border-(--team) bg-white font-bold text-[#141c4d] motion-safe:animate-[hop_1s_ease-in-out_infinite_alternate]"
        style={{ animationDelay: `${team * -330}ms` }}
      >
        {written}
      </span>
      <Users aria-hidden className="size-9 rounded-full bg-(--team) p-1.5 text-(--team-ink)" />
    </div>
  )
}

/** You and the big screen, with the teams in front of it. */
function PictureHost() {
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-1">
      <div className="w-52 rounded-lg border-4 border-foreground bg-card p-1.5">
        <MiniBoard />
      </div>
      <span className="h-2 w-16 rounded-b bg-foreground" />
      {/* Room for the whiteboards to bob without reaching the stand. */}
      <div className="mt-4 flex justify-center gap-4">
        <Holder team={0} written="✎" />
        <Holder team={1} written="✎" />
        <Holder team={2} written="✎" />
      </div>
    </div>
  )
}

/** The icon’s lines don’t close up, so filling them leaves holes. A solid shape goes behind. */
function TapHand({ className }: { className: string }) {
  return (
    <span aria-hidden className={className}>
      <svg viewBox="0 0 24 24" className="absolute inset-0 size-full fill-white">
        <path d="M6 4a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14Z" />
      </svg>
      <Pointer className="relative size-full" />
    </span>
  )
}

function PictureSetup() {
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-3">
      <span className="relative flex items-center gap-2 rounded-lg bg-primary px-6 py-2 font-bold text-primary-foreground">
        <Play aria-hidden className="size-5" /> Play
        <TapHand className="absolute -right-4 -bottom-5 size-9 text-[#141c4d] motion-safe:animate-[pointer-tap_0.7s_ease-in-out_infinite_alternate]" />
      </span>
      {['Team Tito', 'Team Tita', 'Mga Pinsan'].map((name, index) => (
        <span
          key={name}
          style={{ ...teamColor(index), animationDelay: `${index * 200}ms` }}
          className="w-48 rounded-lg bg-(--team) px-3 py-1 text-center font-bold text-(--team-ink) motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-left-8"
        >
          {name}
        </span>
      ))}
    </div>
  )
}

function PictureCard() {
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-3">
      <div className="flex items-center gap-4">
        <span className="relative grid size-20 shrink-0 place-items-center font-sign text-2xl">
          <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 size-full -rotate-90">
            <circle cx="20" cy="20" r="17" fill="none" strokeWidth="5" className="stroke-card" />
            <circle
              cx="20"
              cy="20"
              r="17"
              fill="none"
              strokeWidth="5"
              pathLength="100"
              strokeDasharray="100"
              className="stroke-(--route-1) motion-safe:animate-[drain_6s_linear_infinite]"
            />
          </svg>
          30
        </span>
        <p className="max-w-44 rounded-lg bg-card p-2 text-left font-bold">
          Saang probinsya makikita ang Chocolate Hills?
        </p>
      </div>
      <div className="flex gap-4">
        <Holder team={0} written="Bohol" />
        <Holder team={1} written="Cebu?" />
        <Holder team={2} written="Bohol" />
      </div>
    </div>
  )
}

function PictureMark() {
  return (
    <div className="flex items-end gap-4">
      {[true, false, true].map((right, team) => (
        <Holder key={team} team={team} written={right ? 'Bohol' : 'Cebu?'}>
          {right ? (
            <span className="font-sign text-(--gain) motion-safe:animate-[float_1.8s_ease-out_infinite]">
              +200
            </span>
          ) : (
            <X aria-label="Wrong" className="size-6 text-destructive" strokeWidth={4} />
          )}
        </Holder>
      ))}
    </div>
  )
}

function PicturePowerUps() {
  return (
    <ol className="grid w-full gap-1.5 text-left text-sm sm:grid-cols-2">
      {POWER_UPS.map(({ roll, name, rule }, index) => {
        const Icon = POWER_ICONS[roll]
        return (
          <li key={roll} className="flex items-center gap-2 rounded-lg bg-card p-1.5">
            <span
              style={route((index % 6) + 1)}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-(--r) text-(--i)"
            >
              <Icon
                aria-hidden
                className="size-5 motion-safe:animate-[sway_1.2s_ease-in-out_infinite_alternate]"
              />
            </span>
            <span className="leading-tight">
              <strong>{name}.</strong> {rule}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function PictureFinal() {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <ol className="flex flex-col gap-1.5 text-left">
        {finalRules(true).map(({ title, text }, index) => (
          <li key={title} className="rounded-lg bg-(--stage) polka-dots px-3 py-2 text-white">
            <strong className="block font-sign leading-tight font-normal text-(--route-2)">
              {index + 1}. {title}
            </strong>
            <span className="block text-sm leading-snug font-semibold">{text}</span>
          </li>
        ))}
      </ol>
      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 pt-1.5 text-sm font-bold">
        <FinalExample />
      </p>
    </div>
  )
}

function PictureFinish() {
  return (
    <div className="flex items-end gap-2">
      {[
        ['2nd', 'h-16', 1],
        ['1st', 'h-24', 0],
        ['3rd', 'h-11', 2],
      ].map(([label, height, color]) => (
        <span key={label} className="flex flex-col items-center gap-1">
          {label === '1st' && (
            <Crown
              aria-hidden
              className="size-12 fill-(--route-2) text-(--route-2) motion-safe:animate-[crown-wobble_1.1s_ease-in-out_infinite_alternate]"
            />
          )}
          <span
            style={teamColor(Number(color))}
            className={`grid w-20 place-items-center rounded-t-lg bg-(--team) font-sign text-(--team-ink) ${height}`}
          >
            {label}
          </span>
        </span>
      ))}
    </div>
  )
}

const STEPS: Step[] = [
  {
    icon: Tv,
    title: 'You host, they write',
    text: 'You run the game on one big screen. Each team needs a whiteboard and a marker, or just paper. There are no buzzers and no phones.',
    picture: <PictureHost />,
  },
  {
    icon: Sheet,
    title: 'Write your questions',
    text: 'Type them in New board, or list them in Google Sheets or Excel like this, then copy the cells and press Paste from a spreadsheet. The yellow row is the final question. Teams see its topic before they bet.',
    picture: <SheetExample />,
  },
  {
    icon: Users,
    title: 'Pick a board and add teams',
    text: 'Press Play on any board. Type the team names, then check the timer and rules. A team can be one person or a whole table.',
    picture: <PictureSetup />,
  },
  {
    icon: Timer,
    title: 'Open a card and read it out',
    text: 'The team in last place picks a card. Everyone writes an answer before the clock runs out, then holds up their boards.',
    picture: <PictureCard />,
  },
  {
    icon: Check,
    title: 'Mark every team that got it',
    text: 'Show the answer, then click each team that was right. They all score. Made a mistake? Undo takes back the last step.',
    picture: <PictureMark />,
  },
  {
    icon: Zap,
    title: 'Watch for power-ups',
    text: 'Some cards hide one. It goes to a team that got the card right, and the game picks which one.',
    picture: <PicturePowerUps />,
  },
  {
    icon: Coins,
    title: 'Bet on the final question',
    text: 'It comes after the last card, if the board has one. Teams see its topic, if you wrote one, then bet from 0 up to their score. You can switch it off when you set up the game.',
    picture: <PictureFinal />,
  },
  {
    icon: Crown,
    title: 'Finish big',
    text: 'When the questions are done, the podium crowns the winner. Short on time? Pick Finish early in the game’s menu to skip the cards that are left.',
    picture: <PictureFinish />,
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

  function turnPage(key: string) {
    if (key === 'ArrowLeft') setIndex(Math.max(0, index - 1))
    if (key === 'ArrowRight') setIndex(Math.min(STEPS.length, index + 1))
  }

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
      <DialogContent
        onKeyDown={(event) => turnPage(event.key)}
        className="max-h-[94dvh] gap-4 overflow-y-auto p-6 text-base sm:max-w-xl"
      >
        <ol className="mt-5 flex justify-center gap-1.5">
          {[...STEPS, { icon: Keyboard, title: 'Handy keys for the host' }].map(
            ({ icon: Icon, title }, at) => (
              <li key={title} className="max-w-9 min-w-0 flex-1">
                <button
                  type="button"
                  aria-label={title}
                  aria-current={at === index ? 'step' : undefined}
                  onClick={() => setIndex(at)}
                  className={cn(
                    'grid aspect-square w-full place-items-center rounded-full',
                    at === index ? 'bg-primary text-primary-foreground' : 'bg-foreground/10',
                  )}
                >
                  <Icon aria-hidden className="size-4.5" />
                </button>
              </li>
            ),
          )}
        </ol>
        <div className="grid min-h-60 place-items-center rounded-lg bg-foreground/8 polka-dots p-5">
          {shortcuts ? (
            <dl className="grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {SHORTCUTS.map(([keys, what]) => (
                <div key={keys} className="contents">
                  <dt>
                    <kbd className="rounded-md border-b-3 border-foreground/40 bg-control px-2 py-0.5 font-sans font-bold">
                      {keys}
                    </kbd>
                  </dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
          ) : (
            step.picture
          )}
        </div>
        <div className="flex min-h-28 flex-col gap-2">
          <DialogTitle className="font-sign text-xl leading-tight font-normal sm:text-2xl">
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
