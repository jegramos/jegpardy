import { newId } from '@/lib/id'
import { pointsForRow } from './board'
import {
  LONGEST_TOPIC,
  MAX_COLUMNS,
  MAX_ROWS,
  type Board,
  type Card,
  type FinalQuestion,
} from './schema'

export const SHEET_COLUMNS = ['Category', 'Question', 'Answer', 'Points', 'Hint', 'Fun fact']
/** A row with this category is the board's final question. */
export const FINAL_ROW = 'Final question'
/** An extra last column that only the final question's row uses. */
export const TOPIC_COLUMN = 'Topic'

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

/** Spreadsheets run cells that start like a formula. A space in front keeps them as text. */
function toCell(value: string) {
  const text = /^[=+\-@]/.test(value) ? ` ${value}` : value
  return /[\t\n"]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Category names that work as spreadsheet rows: never blank, repeated or taken by the final. */
function rowNames(board: Board) {
  const taken = new Set([FINAL_ROW.toLowerCase()])
  return board.columns.map((column, index) => {
    const name = column.category.trim() || `Category ${index + 1}`
    let unique = name
    for (let copy = 2; taken.has(unique.toLowerCase()); copy++) unique = `${name} (${copy})`
    taken.add(unique.toLowerCase())
    return unique
  })
}

/** The board as spreadsheet cells. `boardFromPaste` reads them back. */
export function boardToCells(board: Board): string {
  const names = rowNames(board)
  const rows = board.columns.flatMap((column, index) =>
    column.cards.map((card) => [
      names[index],
      card.question,
      card.answer,
      String(card.points),
      card.hint ?? '',
      card.fact ?? '',
    ]),
  )
  const { final } = board
  const header = [...SHEET_COLUMNS]
  if (final && (final.question.trim() || final.answer.trim())) {
    const row = [FINAL_ROW, final.question, final.answer, '', final.hint ?? '', final.fact ?? '']
    // Boards without a topic copy exactly as they did before topics existed.
    if (final.topic) {
      header.push(TOPIC_COLUMN)
      row.push(final.topic)
    }
    rows.push(row)
  }
  return [header, ...rows].map((row) => row.map(toCell).join('\t')).join('\n')
}

/** Whether the board has parts that don't fit in the spreadsheet columns. */
export function hasExtras(board: Board) {
  return [...board.columns.flatMap((column) => column.cards), board.final].some(
    (card) => card && (card.image || card.seconds || ('powerUp' in card && card.powerUp)),
  )
}

/** Builds a board from rows of: category, question, answer, and optionally points, hint and fun fact. */
export function boardFromPaste(text: string, name = 'Pasted board'): PasteResult {
  const rows = parseCells(text.replace(/\r\n?/g, '\n'))
  // Only a column named Topic counts, so the host's own notes in a spare column never show.
  let topicAt = -1
  if (/^categor(y|ies)$/i.test(rows[0]?.[0] ?? '')) {
    topicAt = rows
      .shift()!
      .findIndex(
        (name, index) =>
          index >= SHEET_COLUMNS.length && name.toLowerCase() === TOPIC_COLUMN.toLowerCase(),
      )
  }
  if (!rows.length) return { ok: false, error: 'Paste at least one row.' }

  const categories = new Map<string, Card[]>()
  let final: FinalQuestion | undefined
  for (const [index, row] of rows.entries()) {
    const [category = '', question = '', answer = '', points = '', hint = '', fact = ''] = row
    const isFinal = category.toLowerCase() === FINAL_ROW.toLowerCase()
    // Copied boards can have blank cards, but half a card is usually a mistake.
    const blank = !question && !answer && row.length >= 3 && !isFinal
    if (!category || (!blank && (!question || !answer))) {
      return {
        ok: false,
        error: `Row ${index + 1} needs a category, a question and an answer in separate cells.`,
      }
    }
    if (
      question.length > 2_000 ||
      answer.length > 1_000 ||
      hint.length > 1_000 ||
      fact.length > 1_000 ||
      category.length > 200
    ) {
      return { ok: false, error: `Row ${index + 1} has a cell that is too long.` }
    }
    const extra = { ...(hint && { hint }), ...(fact && { fact }) }
    if (isFinal) {
      if (final) return { ok: false, error: `Row ${index + 1} is a second final question.` }
      const topic = row[topicAt] ?? ''
      if (topic.length > LONGEST_TOPIC) {
        return { ok: false, error: `The topic can be up to ${LONGEST_TOPIC} characters long.` }
      }
      final = { ...(topic && { topic }), question, answer, ...extra }
      continue
    }
    const value = Number(points.replace(/,/g, ''))
    const usable = Number.isInteger(value) && value >= 0 && value <= 100_000
    if (points !== '' && !usable) {
      return {
        ok: false,
        error: `Row ${index + 1}: points must be a whole number from 0 to 100,000, or left empty.`,
      }
    }
    const cards = categories.get(category) ?? []
    cards.push({
      question,
      answer,
      points: points === '' ? pointsForRow(cards.length) : value,
      ...extra,
    })
    categories.set(category, cards)
    if (cards.length > MAX_ROWS) {
      return { ok: false, error: `“${category}” has more than ${MAX_ROWS} questions.` }
    }
  }
  if (!categories.size) return { ok: false, error: 'Add at least one category besides the final.' }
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
      ...(final && { final }),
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
