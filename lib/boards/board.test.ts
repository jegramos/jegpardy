import { describe, expect, test } from 'vitest'
import {
  addColumn,
  addRow,
  cardStatus,
  countCards,
  createBoard,
  duplicateBoard,
  moveColumn,
  removeColumn,
  removeLastRow,
  rowCount,
  updateCard,
} from './board'

const repeat = <T>(times: number, value: T, change: (value: T) => T) =>
  Array.from({ length: times }).reduce<T>((current) => change(current), value)

describe('board size', () => {
  test('starts at 5 by 5 with points per row', () => {
    const board = createBoard()
    expect(board.columns).toHaveLength(5)
    expect(board.columns[0].cards.map((card) => card.points)).toEqual([100, 200, 300, 400, 500])
  })

  test('stays between 1 and 6 columns and rows', () => {
    const big = repeat(10, createBoard(), (board) => addRow(addColumn(board)))
    expect([big.columns.length, rowCount(big)]).toEqual([6, 6])

    const small = repeat(10, big, (board) =>
      removeLastRow(removeColumn(board, board.columns[0].id)),
    )
    expect([small.columns.length, rowCount(small)]).toEqual([1, 1])
  })

  test('new columns match the current number of rows', () => {
    const board = addColumn(addRow(createBoard()))
    expect(board.columns.every((column) => column.cards.length === 6)).toBe(true)
  })
})

test('moving a column swaps it with its neighbour and stops at the edges', () => {
  const board = createBoard('Test', 3, 1)
  const [a, b, c] = board.columns.map((column) => column.id)
  expect(moveColumn(board, a, 1).columns.map((column) => column.id)).toEqual([b, a, c])
  expect(moveColumn(board, a, -1)).toBe(board)
  expect(moveColumn(board, c, 1)).toBe(board)
})

test('editing a card leaves every other card alone', () => {
  const board = createBoard()
  const edited = updateCard(board, board.columns[1].id, 2, { question: 'Q', answer: 'A' })
  expect(countCards(edited)).toEqual({ ready: 1, total: 25 })
  expect(edited.columns[1].cards[2].points).toBe(300)
  expect(edited.columns[0]).toBe(board.columns[0])
})

test('a card is ready only with a question and an answer', () => {
  const card = { points: 100, question: '', answer: '' }
  expect(cardStatus({ ...card, question: '  ' })).toBe('blank')
  expect(cardStatus({ ...card, question: 'Q' })).toBe('unfinished')
  expect(cardStatus({ ...card, question: 'Q', answer: 'A' })).toBe('ready')
})

test('a duplicate gets its own ids', () => {
  const board = createBoard('Pinoy trivia')
  const copy = duplicateBoard(board)
  expect(copy.name).toBe('Pinoy trivia copy')
  expect(copy.id).not.toBe(board.id)
  expect(copy.columns[0].id).not.toBe(board.columns[0].id)
})
