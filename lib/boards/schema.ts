import { z } from 'zod'

/** The most a host can add. Bigger boards can’t be read on a phone. */
export const MAX_COLUMNS = 6
export const MAX_ROWS = 6
/** Boards saved or exported under the old limit must still open. */
export const LARGEST_SAVED = 8
/** Short enough to read across the room. */
export const LONGEST_TOPIC = 100

export const imageUrlSchema = z.url({
  protocol: /^https$/,
  error: 'Use a link starting with https://',
})

export const cardSchema = z.object({
  points: z.number().int().min(0).max(100_000),
  question: z.string().max(2_000),
  answer: z.string().max(1_000),
  hint: z.string().max(1_000).optional(),
  /** Something to learn, shown with the answer. */
  fact: z.string().max(1_000).optional(),
  /** Kept as typed, so it may be unfinished. Check it with `imageUrlSchema` before showing it. */
  image: z.string().max(2_000).optional(),
  /** Seconds on the clock. Uses the game's default when missing. */
  seconds: z.number().int().min(5).max(600).optional(),
  /** Always hides a power-up on this card. */
  powerUp: z.boolean().optional(),
})

/** One last question that teams bet their points on. */
export const finalSchema = cardSchema.omit({ points: true, powerUp: true }).extend({
  /** What the question is about. Teams see it before they bet. Older boards don't have one. */
  topic: z.string().max(LONGEST_TOPIC).optional(),
})

export const columnSchema = z.object({
  id: z.string().min(1),
  category: z.string().max(200),
  cards: z.array(cardSchema).min(1).max(LARGEST_SAVED),
})

export function hasEvenColumns(columns: { cards: unknown[] }[]) {
  return columns.every((column) => column.cards.length === columns[0].cards.length)
}

export const boardSchema = z.object({
  id: z.string().min(1),
  name: z.string().max(200),
  updatedAt: z.number(),
  final: finalSchema.optional(),
  columns: z
    .array(columnSchema)
    .min(1)
    .max(LARGEST_SAVED)
    .refine(hasEvenColumns, 'Every column needs the same number of cards'),
})

export type Card = z.infer<typeof cardSchema>
export type FinalQuestion = z.infer<typeof finalSchema>
export type Column = z.infer<typeof columnSchema>
export type Board = z.infer<typeof boardSchema>
