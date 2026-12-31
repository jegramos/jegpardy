import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { z } from 'zod'
import type { Board } from '@/lib/boards/schema'
import { browserStorage } from '@/lib/storage'
import { currentCard, play, startGame, undo, type Action, type NewTeam } from './engine'
import { gameSchema, settingsSchema, type Game, type Settings } from './schema'

export const GAME_KEY = 'jegpardy:game'

export const DEFAULT_SETTINGS: Settings = {
  seconds: 30,
  powerUps: true,
  wrongLosesPoints: false,
  picker: 'last',
  standingsEvery: 1,
  finalQuestion: true,
}

/** `endsAt` is set while the clock runs; `left` is what remains while it is paused. */
const clockSchema = z.object({ endsAt: z.number().nullable(), left: z.number() })
export type Clock = z.infer<typeof clockSchema>

const savedSchema = z.object({
  game: gameSchema.nullable(),
  clock: clockSchema,
  lastTeams: z.array(z.object({ name: z.string(), color: z.number().int().min(0).max(11) })),
  lastSettings: settingsSchema,
  muted: z.boolean(),
  /** The simpler sounds from before. Older saves don't have it. */
  lessSound: z.boolean().default(false),
  seenGuide: z.boolean(),
  /** Bets and marks typed for the final question, kept until the game ends. */
  finalDraft: z
    .object({ bets: z.record(z.string(), z.string()), right: z.array(z.string()) })
    .default({ bets: {}, right: [] }),
  theme: z.enum(['regular', 'christmas', 'newYear']),
})

export type Theme = z.infer<typeof savedSchema>['theme']
export type SoundChoice = 'full' | 'less' | 'muted'

type GameStore = z.infer<typeof savedSchema> & {
  ready: boolean
  start: (board: Board, teams: NewTeam[], settings: Settings) => void
  act: (action: Action) => void
  undo: () => void
  toggleClock: () => void
  addTime: (seconds: number) => void
  quit: () => void
  setFinalDraft: (draft: z.infer<typeof savedSchema>['finalDraft']) => void
  setSound: (sound: SoundChoice) => void
  closeGuide: () => void
  setTheme: (theme: Theme) => void
}

export function msLeft(clock: Clock, now: number) {
  return clock.endsAt === null ? clock.left : Math.max(0, clock.endsAt - now)
}

function pause(clock: Clock): Clock {
  return { endsAt: null, left: msLeft(clock, Date.now()) }
}

function secondsFor(game: Game) {
  const card = game.state.phase === 'finalQuestion' ? game.board.final : currentCard(game)
  return card?.seconds ?? game.settings.seconds
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      game: null,
      clock: { endsAt: null, left: 0 },
      lastTeams: [],
      lastSettings: DEFAULT_SETTINGS,
      muted: false,
      lessSound: false,
      seenGuide: false,
      finalDraft: { bets: {}, right: [] },
      theme: 'regular',
      ready: false,

      start: (board, teams, settings) =>
        set({
          game: startGame(board, teams, settings, Math.random),
          lastTeams: teams,
          lastSettings: settings,
          finalDraft: { bets: {}, right: [] },
          clock: { endsAt: null, left: 0 },
        }),
      act: (action) =>
        set(({ game, clock }) => {
          if (!game) return {}
          const next = play(game, action)
          if (next === game) return {}
          const { phase } = next.state
          if (phase === game.state.phase) return { game: next }
          if (phase === 'question' || phase === 'finalQuestion') {
            const ms = secondsFor(next) * 1000
            return { game: next, clock: { endsAt: Date.now() + ms, left: ms } }
          }
          return { game: next, clock: pause(clock) }
        }),
      undo: () => set(({ game, clock }) => (game ? { game: undo(game), clock: pause(clock) } : {})),
      toggleClock: () =>
        set(({ clock }) => ({
          clock:
            clock.endsAt === null ? { ...clock, endsAt: Date.now() + clock.left } : pause(clock),
        })),
      addTime: (seconds) =>
        set(({ clock }) => {
          const now = Date.now()
          const left = msLeft(clock, now) + seconds * 1000
          return { clock: { left, endsAt: clock.endsAt === null ? null : now + left } }
        }),
      quit: () => set({ game: null }),
      setFinalDraft: (finalDraft) => set({ finalDraft }),
      setSound: (sound) => set({ muted: sound === 'muted', lessSound: sound === 'less' }),
      closeGuide: () => set({ seenGuide: true }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: GAME_KEY,
      version: 2,
      // 45 seconds was the old default, so a saved 45 moves to the new one.
      migrate: (saved) => {
        const parsed = savedSchema.safeParse(saved)
        if (!parsed.success) return saved as GameStore
        const { lastSettings } = parsed.data
        const seconds =
          lastSettings.seconds === 45 ? DEFAULT_SETTINGS.seconds : lastSettings.seconds
        return { ...parsed.data, lastSettings: { ...lastSettings, seconds } } as GameStore
      },
      skipHydration: true,
      storage: createJSONStorage(() => browserStorage),
      partialize: ({
        game,
        clock,
        lastTeams,
        lastSettings,
        muted,
        lessSound,
        seenGuide,
        finalDraft,
        theme,
      }) => ({
        game,
        clock,
        lastTeams,
        lastSettings,
        muted,
        lessSound,
        seenGuide,
        finalDraft,
        theme,
      }),
      merge: (saved, current) => {
        const parsed = savedSchema.safeParse(saved)
        return { ...current, ...(parsed.success ? parsed.data : {}), ready: true }
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) useGameStore.setState({ ready: true })
      },
    },
  ),
)
