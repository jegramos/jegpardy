import { z } from 'zod'
import {
  cardSchema,
  columnSchema,
  finalSchema,
  hasEvenColumns,
  imageUrlSchema,
  LARGEST_SAVED,
  type Board,
} from './schema'
import { newId } from '@/lib/id'

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024

const FORMAT = 'jegpardy-boards'
const VERSION = 1

const importedImage = imageUrlSchema.max(2_000).optional()

const fileSchema = z.object({
  format: z.literal(FORMAT),
  version: z.literal(VERSION),
  boards: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        final: finalSchema.extend({ image: importedImage }).optional(),
        columns: z
          .array(
            columnSchema.omit({ id: true }).extend({
              cards: z
                .array(cardSchema.extend({ image: importedImage }))
                .min(1)
                .max(LARGEST_SAVED),
            }),
          )
          .min(1)
          .max(LARGEST_SAVED)
          .refine(hasEvenColumns, 'Every column needs the same number of cards'),
      }),
    )
    .min(1)
    .max(200),
})

export type ImportResult = { ok: true; boards: Board[] } | { ok: false; error: string }

/** A half-typed image link would make the whole backup fail to import. */
function withUsableImage<T extends { image?: string }>(card: T): T {
  return imageUrlSchema.safeParse(card.image).success ? card : { ...card, image: undefined }
}

export function exportBoards(boards: Board[]): string {
  const file = {
    format: FORMAT,
    version: VERSION,
    boards: boards.map(({ name, columns, final }) => ({
      name: name.trim() || 'Untitled board',
      ...(final && { final: withUsableImage(final) }),
      columns: columns.map(({ category, cards }) => ({
        category,
        cards: cards.map(withUsableImage),
      })),
    })),
  }
  return JSON.stringify(file, null, 2) + '\n'
}

/** Turns a zod path into words the host can use to find the problem. */
function describeProblem(issue: z.core.$ZodIssue): string {
  const [, board, , column, , row, field] = issue.path
  const place = [
    typeof board === 'number' && `board ${board + 1}`,
    typeof column === 'number' && `column ${column + 1}`,
    typeof row === 'number' && `card ${row + 1}`,
    typeof field === 'string' && field,
  ].filter(Boolean)
  return place.length ? `Problem in ${place.join(', ')}: ${issue.message}.` : `${issue.message}.`
}

export function importBoards(text: string): ImportResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This file isn’t valid JSON. Choose a file exported from Jegpardy.' }
  }

  const header = z.object({ format: z.literal(FORMAT), version: z.number() }).safeParse(data)
  if (!header.success) {
    return { ok: false, error: 'This isn’t a Jegpardy board file.' }
  }
  if (header.data.version !== VERSION) {
    return { ok: false, error: 'This file was made by a different version of Jegpardy.' }
  }

  const file = fileSchema.safeParse(data)
  if (!file.success) return { ok: false, error: describeProblem(file.error.issues[0]) }

  return {
    ok: true,
    boards: file.data.boards.map((board) => ({
      id: newId(),
      name: board.name,
      final: board.final,
      updatedAt: Date.now(),
      columns: board.columns.map((column) => ({ id: newId(), ...column })),
    })),
  }
}

export function exportFileName(name: string, date = new Date()) {
  const slug = name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-')
  return `jegpardy-${slug || 'board'}-${day}.json`
}
