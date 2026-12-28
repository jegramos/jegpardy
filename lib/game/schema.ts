import { z } from 'zod'
import { columnSchema, finalSchema } from '@/lib/boards/schema'

export const MIN_TEAMS = 2
/** The most a host can add. */
export const MAX_TEAMS = 8
/** Games saved under the old limit must still open. */
const LARGEST_SAVED_TEAMS = 12

export const settingsSchema = z.object({
  seconds: z.number().int().min(5).max(600),
  powerUps: z.boolean(),
  wrongLosesPoints: z.boolean(),
  picker: z.enum(['last', 'turns']),
  /** Show standings after this many cards. 0 means only when the host asks. */
  standingsEvery: z.number().int().min(0),
  finalQuestion: z.boolean(),
})

export const teamSchema = z.object({
  id: z.string(),
  name: z.string().max(40),
  color: z
    .number()
    .int()
    .min(0)
    .max(LARGEST_SAVED_TEAMS - 1),
  score: z.number().int().min(0),
  double: z.boolean(),
  twoGuesses: z.boolean(),
  /** For the fun facts at the end. */
  correct: z.number(),
  attacked: z.number(),
  worstRank: z.number(),
  // Games saved before these awards existed don't have them.
  streak: z.number().default(0),
  bestStreak: z.number().default(0),
  topCards: z.number().default(0),
  powerUps: z.number().default(0),
  bestBet: z.number().default(0),
})

const powerUpSchema = z.object({
  winnerId: z.string(),
  roll: z.number().int().min(1).max(6).nullable(),
  targetId: z.string().nullable(),
  /** Points that changed hands, for the result text. */
  amount: z.number(),
  done: z.boolean(),
})

export const phaseSchema = z.enum([
  'board',
  'question',
  'answer',
  'powerUp',
  'standings',
  'finalIntro',
  'finalQuestion',
  'finalAnswer',
  'podium',
])

export const gameStateSchema = z.object({
  phase: phaseSchema,
  teams: z.array(teamSchema).min(1).max(LARGEST_SAVED_TEAMS),
  current: z.object({ column: z.number(), row: z.number() }).nullable(),
  /** Cards that are finished or blank, as "column-row". */
  used: z.array(z.string()),
  /** Teams marked right for the open question. */
  marked: z.array(z.string()),
  cardsPlayed: z.number(),
  pickerId: z.string().nullable(),
  lastAttackedId: z.string().nullable(),
  powerUp: powerUpSchema.nullable(),
  /** Scores when the card was opened, to show what changed. */
  before: z.record(z.string(), z.number()),
})

export const gameSchema = z.object({
  board: z.object({
    id: z.string(),
    name: z.string(),
    columns: z.array(columnSchema).min(1),
    final: finalSchema.optional(),
  }),
  settings: settingsSchema,
  powerCards: z.array(z.string()),
  state: gameStateSchema,
  past: z.array(gameStateSchema),
})

export type Settings = z.infer<typeof settingsSchema>
export type Team = z.infer<typeof teamSchema>
export type Phase = z.infer<typeof phaseSchema>
export type GameState = z.infer<typeof gameStateSchema>
export type Game = z.infer<typeof gameSchema>
