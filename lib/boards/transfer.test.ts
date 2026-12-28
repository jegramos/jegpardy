import { describe, expect, test } from 'vitest'
import { createBoard, updateCard, updateFinal } from './board'
import { exportBoards, exportFileName, importBoards } from './transfer'

function filledBoard() {
  const board = createBoard('Opeña Edition', 2, 2)
  return updateCard(board, board.columns[0].id, 0, {
    question: 'Saang probinsya makikita ang Chocolate Hills? 🩴',
    answer: 'Bohol',
    hint: 'Suot sa paa',
    image: 'https://example.com/a.png',
    seconds: 60,
    powerUp: true,
  })
}

/** Exports a board, lets the test damage the file, then imports it. */
function importChanged(change: (board: ReturnType<typeof JSON.parse>) => void) {
  const file = JSON.parse(exportBoards([filledBoard()]))
  change(file.boards[0])
  return importBoards(JSON.stringify(file))
}

test('a backup restores everything under new ids', () => {
  const original = filledBoard()
  const result = importBoards(exportBoards([original]))
  if (!result.ok) throw new Error(result.error)
  const [restored] = result.boards
  expect(restored.name).toBe(original.name)
  expect(restored.columns.map((column) => column.cards)).toEqual(
    original.columns.map((column) => column.cards),
  )
  expect(restored.id).not.toBe(original.id)
})

test('untitled boards and unfinished image links still make a usable backup', () => {
  const board = { ...filledBoard(), name: '  ' }
  const text = exportBoards([updateCard(board, board.columns[0].id, 0, { image: 'https:/' })])
  expect(importBoards(text).ok).toBe(true)
})

test('a final question restores with its topic, and without one', () => {
  const old = { ...filledBoard(), final: { question: 'FQ', answer: 'FA', hint: 'FH' } }
  for (const board of [old, updateFinal(old, { topic: 'Animals' })]) {
    const result = importBoards(exportBoards([board]))
    if (!result.ok) throw new Error(result.error)
    expect(result.boards[0].final).toEqual(board.final)
  }
})

describe('files that are refused', () => {
  test('not JSON, not ours, or another version', () => {
    expect(importBoards('hello').ok).toBe(false)
    expect(importBoards('{"boards":[]}').ok).toBe(false)
    expect(importBoards('{"format":"jegpardy-boards","version":99,"boards":[]}')).toEqual({
      ok: false,
      error: 'This file was made by a different version of Jegpardy.',
    })
  })

  test('uneven columns', () => {
    const result = importChanged((board) => board.columns[0].cards.pop())
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('same number') })
  })

  test('too many columns', () => {
    const result = importChanged((board) => {
      board.columns = Array.from({ length: 9 }, () => board.columns[0])
    })
    expect(result.ok).toBe(false)
  })

  test.each(['javascript:alert(1)', 'http://example.com/a.png', 'data:image/svg+xml,<svg/>'])(
    'image link %s',
    (image) => {
      const result = importChanged((board) => (board.columns[0].cards[0].image = image))
      expect(result).toMatchObject({
        ok: false,
        error: expect.stringContaining('board 1, column 1, card 1, image'),
      })
    },
  )
})

test('file names are safe and dated', () => {
  expect(exportFileName('Opeña Edition!', new Date(2026, 11, 7))).toBe(
    'jegpardy-opena-edition-2026-12-07.json',
  )
  expect(exportFileName('🎉', new Date(2026, 0, 1))).toBe('jegpardy-board-2026-01-01.json')
})
