'use client'

import { Crown, EllipsisVertical, Maximize, Undo2, Users, Volume2, VolumeX } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore, type ComponentProps } from 'react'
import { ConfirmDialog, type Confirmation } from '@/components/boards/confirm-dialog'
import { routeColor } from '@/components/boards/route-color'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAfterMenu } from '@/components/ui/use-after-menu'
import { cardsLeft, currentCard } from '@/lib/game/engine'
import { ranked } from '@/lib/game/ranks'
import type { Game, Phase, Team } from '@/lib/game/schema'
import { useStorageStatus } from '@/lib/storage'
import { useGameStore, type Theme } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { BoardView } from './board-view'
import { celebrate } from './celebration'
import { Bunting, Burst, NewYearGarland, StringLights } from './decor'
import { FinalIntro, FinalMarks } from './final-view'
import { Guide } from './guide'
import { MarkTeams } from './mark-teams'
import { PodiumView } from './podium-view'
import { PowerUpView } from './power-up-view'
import { QuestionView } from './question-view'
import { StandingsView } from './standings-view'
import { TeamStrip } from './team-strip'
import { TeamsDialog } from './teams-dialog'

/** Fireworks in the empty corners above the second and third steps. */
function PodiumDecor({ theme }: { theme: Theme }) {
  if (theme !== 'newYear') return null
  const size = 'fixed top-[22%] -z-10 size-28 sm:size-60'
  return (
    <>
      <Burst color="#ffcf3f" className={`${size} left-2 sm:left-[6%]`} />
      <Burst color="#ff5a4d" delay={900} className={`${size} right-2 sm:right-[6%]`} />
    </>
  )
}

/** Whether a team climbed a rank, or broke a tie to take the lead. */
function movedUp(before: Team[], after: Team[]) {
  const was = new Map(ranked(before).map((team) => [team.id, team.rank]))
  const now = ranked(after)
  if (now.some((team) => team.rank < was.get(team.id)!)) return true
  const tied = ranked(before).filter((team) => team.rank === 1)
  const alone = now.filter((team) => team.rank === 1)
  // The first points of the game don’t count: nobody was ahead yet.
  return tied.length > 1 && tied[0].score > 0 && alone.length === 1
}

const neverChanges = () => () => {}

export function GameScreen() {
  const ready = useGameStore((state) => state.ready)
  const game = useGameStore((state) => state.game)

  if (!ready) return <p className="m-auto text-muted-foreground">Opening the game…</p>
  if (!game) {
    return (
      <div className="m-auto flex max-w-md flex-col items-start gap-4 p-6">
        <h1 className="text-2xl font-bold">No game is running</h1>
        <p className="text-muted-foreground">Pick a board and press Play to start one.</p>
        <Link href="/" className={buttonVariants({ size: 'lg' })}>
          Choose a board
        </Link>
      </div>
    )
  }
  return <GameTable game={game} />
}

function hostTip(game: Game, theme: Theme): string {
  const { state } = game
  const picker = state.teams.find((team) => team.id === state.pickerId)
  const tips: Record<Phase, string> = {
    board: `${picker?.name} picks the next card. Click it to open.`,
    question: 'Read it out. Teams write their answers.',
    answer: 'Click every team that got it right, then give the points.',
    powerUp: 'Read it out, then pick a team if it asks.',
    standings: 'See who moved up.',
    finalIntro: 'Give teams a minute to write their bets.',
    finalQuestion: 'Read it out. Teams write their answers under their bets.',
    finalAnswer: 'Type each team’s bet and mark who was right.',
    podium: {
      regular: 'That’s the game!',
      christmas: 'Merry Christmas!',
      newYear: 'Happy New Year!',
    }[theme],
  }
  return tips[state.phase]
}

function GameTable({ game }: { game: Game }) {
  const { act, undo, quit, toggleMuted, toggleClock, muted, theme } = useGameStore()
  const { afterMenu, onOpenChangeComplete } = useAfterMenu()
  const router = useRouter()
  // iPhone browsers can’t put a page in full screen, so the button is left out there.
  const canFullScreen = useSyncExternalStore(
    neverChanges,
    () => document.fullscreenEnabled,
    () => false,
  )
  const [dialog, setDialog] = useState<'guide' | 'teams' | null>(null)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const saveFailed = useStorageStatus((status) => status.saveFailed)
  const { state, board } = game
  const { phase } = state
  const card = currentCard(game)
  const left = cardsLeft(game)
  const busy = dialog !== null || confirmation !== null

  function score() {
    playSound(state.marked.length ? 'score' : 'miss')
    const before = state.teams
    act({ type: 'score' })
    const after = useGameStore.getState().game?.state.teams ?? []
    // Confetti is for news, not for every point: someone overtaking.
    if (movedUp(before, after)) celebrate('small')
  }

  function reveal() {
    playSound('reveal')
    act({ type: 'reveal' })
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if (busy || target.closest('input, textarea, [role=menu], [role=dialog]')) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        return undo()
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      const onButton = target.closest('button, a') !== null

      if (phase === 'question' || phase === 'finalQuestion') {
        if (event.key.toLowerCase() === 'p') toggleClock()
        if (event.key === ' ' && !onButton) {
          event.preventDefault()
          reveal()
        }
      }
      if (phase === 'answer') {
        const index = '1234567890'.indexOf(event.key)
        const team = index >= 0 && event.key.length === 1 ? state.teams[index] : undefined
        if (team) {
          playSound('mark')
          act({ type: 'mark', teamId: team.id })
        }
        // Enter always gives the points, even right after clicking a team.
        if (event.key === 'Enter' && (!onButton || target.closest('[data-mark]'))) {
          event.preventDefault()
          score()
        }
      }
      if (!onButton && (event.key === ' ' || event.key === 'Enter')) {
        if (phase === 'standings') {
          event.preventDefault()
          act({ type: 'continue' })
        }
        // The button only appears once the reveal is over.
        if (phase === 'powerUp') {
          event.preventDefault()
          document.querySelector<HTMLButtonElement>('[data-continue]')?.click()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div className="flex h-dvh flex-col gap-[clamp(0.5rem,1.2vh,1rem)] p-[clamp(0.5rem,1.2vw,1.25rem)]">
      {theme === 'christmas' && (
        <StringLights className="-mx-[clamp(0.5rem,1.2vw,1.25rem)] -mt-[clamp(0.5rem,1.2vw,1.25rem)] -mb-2 shrink-0" />
      )}
      {theme === 'regular' && (
        <Bunting className="-mx-[clamp(0.5rem,1.2vw,1.25rem)] -mt-[clamp(0.5rem,1.2vw,1.25rem)] -mb-1 shrink-0" />
      )}
      {theme === 'newYear' && (
        <NewYearGarland className="-mx-[clamp(0.5rem,1.2vw,1.25rem)] -mt-[clamp(0.5rem,1.2vw,1.25rem)] -mb-2 shrink-0" />
      )}
      {phase === 'podium' && <PodiumDecor theme={theme} />}
      <header className="flex items-center justify-between gap-x-4 gap-y-2 max-sm:flex-wrap">
        <div className="min-w-0">
          <h1 className="line-clamp-2 text-sm leading-snug text-muted-foreground sm:line-clamp-1">
            {board.name}
            {left > 0 &&
              phase !== 'podium' &&
              !phase.startsWith('final') &&
              `, ${left} ${left === 1 ? 'card' : 'cards'} left`}
            {!saveFailed && '. Scores save automatically.'}
          </h1>
          <p
            role="status"
            className="line-clamp-2 text-[clamp(0.95rem,1.5vw,1.4rem)] leading-snug font-bold sm:line-clamp-1"
          >
            {hostTip(game, theme)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <ToolButton label="Undo" disabled={!game.past.length} onClick={undo}>
            <Undo2 />
          </ToolButton>
          <ToolButton
            label="Standings"
            disabled={phase !== 'board'}
            onClick={() => act({ type: 'showStandings' })}
          >
            <Crown />
          </ToolButton>
          <ToolButton
            label="Teams"
            disabled={phase !== 'board' && phase !== 'podium'}
            onClick={() => setDialog('teams')}
          >
            <Users />
          </ToolButton>
          <Button
            size="icon-lg"
            variant="outline"
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            title={muted ? 'Turn sound on' : 'Turn sound off'}
            onClick={toggleMuted}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </Button>
          {canFullScreen && (
            <Button
              size="icon-lg"
              variant="outline"
              aria-label="Full screen"
              title="Full screen"
              onClick={() => {
                // Not every browser allows full screen; the game works without it.
                const change = document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
                change.catch(() => {})
              }}
            >
              <Maximize />
            </Button>
          )}
          <DropdownMenu onOpenChangeComplete={onOpenChangeComplete}>
            <DropdownMenuTrigger
              render={<Button size="icon-lg" variant="outline" aria-label="Game menu" />}
            >
              <EllipsisVertical />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={afterMenu(() => setDialog('guide'))}>
                How to play
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/')}>
                Leave and resume later
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={phase !== 'board'}
                onClick={afterMenu(() =>
                  setConfirmation({
                    title: 'Go to the finish?',
                    description: `There are ${left} cards left. You can undo this if you change your mind.`,
                    action: 'Finish now',
                    cancel: 'Keep playing',
                    onConfirm: () => act({ type: 'finish' }),
                  }),
                )}
              >
                Finish early
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={afterMenu(() =>
                  setConfirmation({
                    title: 'Delete this game?',
                    description: 'The scores will be gone for good. Your board stays as it is.',
                    action: 'Delete game',
                    cancel: 'Keep playing',
                    onConfirm: () => {
                      quit()
                      router.push('/')
                    },
                  }),
                )}
              >
                Delete game
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col">
        {phase === 'board' && <BoardView game={game} />}
        {(phase === 'question' || phase === 'answer') && card && state.current && (
          <QuestionView
            key={`${state.current.column}-${state.current.row}`}
            title={
              board.columns[state.current.column].category.trim() ||
              `Category ${state.current.column + 1}`
            }
            points={card.points}
            card={card}
            color={routeColor(state.current.column)}
            answered={phase === 'answer'}
            teams={state.teams}
            onReveal={reveal}
            onPutBack={() => act({ type: 'putBack' })}
          >
            <MarkTeams game={game} points={card.points} onScore={score} />
          </QuestionView>
        )}
        {phase === 'powerUp' && <PowerUpView game={game} />}
        {phase === 'standings' && <StandingsView game={game} />}
        {phase === 'finalIntro' && <FinalIntro game={game} />}
        {(phase === 'finalQuestion' || phase === 'finalAnswer') && board.final && (
          <QuestionView
            title="Final question"
            card={board.final}
            color={routeColor(2)}
            answered={phase === 'finalAnswer'}
            crowded={state.teams.length > 6}
            teams={[]}
            onReveal={reveal}
          >
            <FinalMarks game={game} />
          </QuestionView>
        )}
        {phase === 'podium' && <PodiumView game={game} />}
      </main>

      {phase === 'board' && <TeamStrip game={game} />}

      <Guide open={dialog === 'guide'} onClose={() => setDialog(null)} />
      <TeamsDialog open={dialog === 'teams'} teams={state.teams} onClose={() => setDialog(null)} />
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
    </div>
  )
}

function ToolButton({
  label,
  children,
  ...props
}: ComponentProps<typeof Button> & { label: string }) {
  return (
    <Button size="lg" variant="outline" aria-label={label} title={label} {...props}>
      {children}
      <span className="hidden lg:inline">{label}</span>
    </Button>
  )
}
