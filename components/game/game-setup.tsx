'use client'

import { PageLoading } from '@/components/page-loading'
import { ArrowLeft, TriangleAlert } from 'lucide-react'
import Link from '@/components/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useId, useState, useTransition, type ReactNode } from 'react'
import { ConfirmDialog, type Confirmation } from '@/components/boards/confirm-dialog'
import { MiniBoard } from '@/components/boards/mini-board'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { countCards } from '@/lib/boards/board'
import type { Board } from '@/lib/boards/schema'
import { useBoardStore } from '@/lib/boards/store'
import { hasFinal } from '@/lib/game/engine'
import type { Settings } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { newId } from '@/lib/id'
import { prepareSound } from '@/lib/sound'
import { MAX_TEAMS, MIN_TEAMS } from '@/lib/game/schema'
import { nameProblem, newRow, TeamRows, type TeamRow } from './team-rows'
import { ThemePicker } from './theme-picker'

export function GameSetup() {
  const { id } = useParams<{ id: string }>()
  const ready = useBoardStore((state) => state.ready)
  const gameReady = useGameStore((state) => state.ready)
  const board = useBoardStore((state) => state.boards.find((item) => item.id === id))

  if (!ready || !gameReady) return <PageLoading shape="setup" />
  if (!board) {
    return (
      <div className="flex flex-col items-start gap-4">
        <h1 className="text-2xl font-bold">This board isn’t in this browser</h1>
        <Link href="/" className={buttonVariants({ size: 'lg' })}>
          Choose another board
        </Link>
      </div>
    )
  }
  return <Setup board={board} />
}

function firstRows(lastTeams: { name: string; color: number }[]) {
  if (lastTeams.length) {
    return lastTeams
      .slice(0, MAX_TEAMS)
      .map((team) => ({ ...team, key: newId(), id: null, score: 0 }))
  }
  const rows: TeamRow[] = []
  for (let index = 1; index <= 3; index++) rows.push(newRow(rows, `Team ${index}`))
  return rows
}

function Setup({ board }: { board: Board }) {
  const { game, start, lastTeams, lastSettings } = useGameStore()
  const router = useRouter()
  const [starting, startStarting] = useTransition()
  // Fetched ahead, so the game opens as soon as “Start the game” is pressed.
  useEffect(() => router.prefetch('/play'), [router])
  const [rows, setRows] = useState<TeamRow[]>(() => firstRows(lastTeams))
  const [settings, setSettings] = useState<Settings>(lastSettings)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const { ready, total } = countCards(board)
  const final = hasFinal(board)
  const problem = nameProblem(rows)
  const set = (change: Partial<Settings>) => setSettings({ ...settings, ...change })

  function begin() {
    const go = () => {
      // Starting the sound system stalls the screen, so do it before the cards are dealt.
      prepareSound()
      start(board, rows, settings)
      startStarting(() => router.push('/play'))
    }
    if (!game || game.state.phase === 'podium') return go()
    setConfirmation({
      title: 'Start a new game?',
      description: `“${game.board.name}” is still in progress. Starting a new game deletes it.`,
      action: 'Start new game',
      cancel: 'Go back',
      onConfirm: go,
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Back to your boards"
          className={buttonVariants({ variant: 'ghost', size: 'icon-lg' })}
        >
          <ArrowLeft />
        </Link>
        <h1 className="font-sign text-2xl leading-tight wrap-anywhere sm:text-3xl">
          Play {board.name.trim() || 'Untitled board'}
        </h1>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <section aria-labelledby="teams-title" className="flex flex-col gap-4">
          <div>
            <h2 id="teams-title" className="font-sign text-xl leading-tight">
              Who’s playing?
            </h2>
            <p className="text-muted-foreground">
              {MIN_TEAMS} to {MAX_TEAMS} teams or players. Press Enter to go to the next name.
            </p>
          </div>
          <TeamRows rows={rows} onChange={setRows} />
        </section>

        <section aria-labelledby="rules-title" className="flex flex-col gap-5">
          <div>
            <h2 id="rules-title" className="font-sign text-xl leading-tight">
              How will you play?
            </h2>
            <p className="text-muted-foreground">These work well as they are.</p>
          </div>
          <Choice
            label="Time to write"
            value={settings.seconds}
            options={[
              [30, '30 sec'],
              [45, '45 sec'],
              [60, '1 min'],
              [90, '1½ min'],
            ]}
            onChange={(seconds) => set({ seconds })}
          />
          <Choice
            label="Who picks the next card"
            value={settings.picker}
            options={[
              ['last', 'Last place'],
              ['turns', 'Take turns'],
            ]}
            onChange={(picker) => set({ picker })}
          />
          <Choice
            label="Show standings"
            value={settings.standingsEvery}
            options={[
              [1, 'Every card'],
              [3, 'Every 3 cards'],
              [0, 'When I ask'],
            ]}
            onChange={(standingsEvery) => set({ standingsEvery })}
          />
          <div className="flex flex-col gap-3">
            <Toggle
              checked={settings.powerUps}
              onChange={(powerUps) => set({ powerUps })}
              label="Power-ups"
              note="About 1 in 5 cards hides one."
            />
            <Toggle
              checked={settings.wrongLosesPoints}
              onChange={(wrongLosesPoints) => set({ wrongLosesPoints })}
              label="Wrong answers lose points"
              note="Teams you don’t mark right lose the card’s points. No one goes below zero."
            />
            <Toggle
              checked={settings.finalQuestion && final}
              disabled={!final}
              onChange={(finalQuestion) => set({ finalQuestion })}
              label="Final question"
              note={
                final
                  ? 'Teams bet points on one last question. Win the bet or lose it.'
                  : 'This board doesn’t have one. Add it in the editor.'
              }
            />
          </div>
          <div className="flex flex-col items-start gap-2">
            <h3 className="font-sign text-sm">Theme</h3>
            <ThemePicker />
          </div>
        </section>
      </div>

      <footer className="flex flex-wrap items-center gap-5 rounded-xl bg-card card-lines p-4">
        <div className="w-28 shrink-0">
          <MiniBoard board={board} />
        </div>
        <div className="min-w-56 flex-1">
          {ready === 0 ? (
            <p>This board has no finished cards yet. Add a question and an answer first.</p>
          ) : ready < total ? (
            <p className="flex gap-2">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" />
              {total - ready} of {total} cards aren’t finished. They’ll show as already used.
            </p>
          ) : (
            <p>All {total} cards are ready.</p>
          )}
          <p role="status" className="text-destructive">
            {problem}
          </p>
        </div>
        <Link
          href={`/boards/${board.id}`}
          className={buttonVariants({ variant: 'outline', size: 'lg' })}
        >
          Edit board
        </Link>
        <Button
          className="h-12 px-8 text-lg"
          busy={starting}
          disabled={problem !== null || ready === 0}
          onClick={begin}
        >
          {starting ? 'Starting…' : 'Start the game'}
        </Button>
      </footer>
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
    </div>
  )
}

type ChoiceProps<T> = {
  label: string
  value: T
  options: [value: T, label: string][]
  onChange: (value: T) => void
}

function Choice<T extends string | number>({ label, value, options, onChange }: ChoiceProps<T>) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-2 font-sign text-sm">{label}</legend>
      <div className="flex w-fit flex-wrap gap-1 rounded-xl bg-muted p-1.5">
        {options.map(([option, text]) => (
          <label
            key={option}
            className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-bold has-checked:bg-primary has-checked:text-primary-foreground has-checked:shadow-[0_3px_0_var(--primary-lip)] has-focus-visible:ring-3 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={option === value}
              onChange={() => onChange(option)}
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type ToggleProps = {
  checked: boolean
  disabled?: boolean
  label: string
  note: ReactNode
  onChange: (checked: boolean) => void
}

function Toggle({ checked, disabled, label, note, onChange }: ToggleProps) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <Checkbox
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-describedby={`${id}-note`}
      />
      <div>
        <label htmlFor={id} className={disabled ? 'font-bold' : 'cursor-pointer font-bold'}>
          {label}
        </label>
        <p id={`${id}-note`} className="text-sm text-muted-foreground">
          {note}
        </p>
      </div>
    </div>
  )
}
