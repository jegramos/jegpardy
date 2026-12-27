import { newId } from '@/lib/id'
import { pointsForRow } from './board'
import { MAX_COLUMNS, MAX_ROWS, type Board, type Card } from './schema'

export type PasteResult = { ok: true; board: Board } | { ok: false; error: string }

/** Splits cells copied from a spreadsheet. Cells with line breaks arrive in quotes. */
function parseCells(text: string): string[][] {
  const rows: string[][] = [[]]
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (char === '"') quoted = false
      else cell += char
    } else if (char === '"' && cell === '') quoted = true
    else if (char === '\t' || char === '\n') {
      rows.at(-1)!.push(cell.trim())
      cell = ''
      if (char === '\n') rows.push([])
    } else cell += char
  }
  rows.at(-1)!.push(cell.trim())
  return rows.filter((row) => row.some(Boolean))
}

/** Builds a board from rows of: category, question, answer, and optionally points. */
export function boardFromPaste(text: string, name = 'Pasted board'): PasteResult {
  const rows = parseCells(text.replace(/\r\n?/g, '\n'))
  if (/^categor(y|ies)$/i.test(rows[0]?.[0] ?? '')) rows.shift()
  if (!rows.length) return { ok: false, error: 'Paste at least one row.' }

  const categories = new Map<string, Card[]>()
  for (const [index, [category = '', question = '', answer = '', points = '']] of rows.entries()) {
    if (!category || !question || !answer) {
      return {
        ok: false,
        error: `Row ${index + 1} needs a category, a question and an answer in separate cells.`,
      }
    }
    if (question.length > 2_000 || answer.length > 1_000 || category.length > 200) {
      return { ok: false, error: `Row ${index + 1} has a cell that is too long.` }
    }
    const cards = categories.get(category) ?? []
    const value = Number(points.replace(/,/g, ''))
    const usable = points !== '' && Number.isInteger(value) && value >= 0 && value <= 100_000
    cards.push({ question, answer, points: usable ? value : pointsForRow(cards.length) })
    categories.set(category, cards)
    if (cards.length > MAX_ROWS) {
      return { ok: false, error: `“${category}” has more than ${MAX_ROWS} questions.` }
    }
  }
  if (categories.size > MAX_COLUMNS) {
    return {
      ok: false,
      error: `A board can have up to ${MAX_COLUMNS} categories. This has ${categories.size}.`,
    }
  }

  const height = Math.max(...[...categories.values()].map((cards) => cards.length))
  return {
    ok: true,
    board: {
      id: newId(),
      name,
      updatedAt: Date.now(),
      columns: [...categories].map(([category, cards]) => ({
        id: newId(),
        category,
        cards: Array.from(
          { length: height },
          (_, row) => cards[row] ?? { points: pointsForRow(row), question: '', answer: '' },
        ),
      })),
    },
  }
}
