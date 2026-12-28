import { exportBoards, importBoards } from './transfer'
import { createBoard } from './board'
import { describe, expect, test } from 'vitest'
import { boardFromPaste, boardToCells } from './paste'
import { boardSchema, type Board } from './schema'

const line = (...cells: string[]) => cells.join('\t')

test('groups rows by category and fills gaps with blank cards', () => {
  const result = boardFromPaste(
    [
      line('Category', 'Question', 'Answer', 'Points'),
      line('Food', 'Q1', 'A1'),
      line('Places', 'Q2', 'A2', '1,000'),
      line('Food', '"Two\nlines, ""quoted"""', 'A3'),
      '',
    ].join('\r\n'),
  )
  if (!result.ok) throw new Error(result.error)
  expect(boardSchema.safeParse(result.board).success).toBe(true)
  const [food, places] = result.board.columns
  expect(food.cards.map((card) => [card.question, card.points])).toEqual([
    ['Q1', 100],
    ['Two\nlines, "quoted"', 200],
  ])
  expect(places.cards.map((card) => [card.question, card.points])).toEqual([
    ['Q2', 1000],
    ['', 200],
  ])
})

test('explains what is wrong', () => {
  expect(boardFromPaste('  \n')).toEqual({ ok: false, error: 'Paste at least one row.' })
  expect(boardFromPaste(line('Food', 'Q1', 'A1') + '\nno tabs here')).toMatchObject({
    error: expect.stringContaining('Row 2'),
  })
  const many = Array.from({ length: 9 }, (_, i) => line(`C${i}`, 'Q', 'A')).join('\n')
  expect(boardFromPaste(many)).toMatchObject({ error: expect.stringContaining('This has 9') })
})

test('reads hints and the final question', () => {
  const result = boardFromPaste(
    [line('Food', 'Q1', 'A1', '', 'H1'), line('final question', 'FQ', 'FA', '', 'FH')].join('\n'),
  )
  if (!result.ok) throw new Error(result.error)
  expect(result.board.columns).toHaveLength(1)
  expect(result.board.columns[0].cards[0].hint).toBe('H1')
  expect(result.board.final).toEqual({ question: 'FQ', answer: 'FA', hint: 'FH' })
  const twice = [line('A', 'Q', 'A'), line('Final question', 'Q', 'A')]
  expect(boardFromPaste([...twice, twice[1]].join('\n'))).toMatchObject({
    error: expect.stringContaining('second final'),
  })
  expect(boardFromPaste(twice[1])).toMatchObject({ ok: false })
})

test('a copied board comes back the same', () => {
  const card = (question: string, answer: string, hint?: string) => ({
    points: 250,
    question,
    answer,
    ...(hint && { hint }),
  })
  const board: Board = {
    id: 'b',
    name: 'B',
    updatedAt: 1,
    columns: [
      {
        id: '1',
        category: 'Piñata 🎉',
        cards: [card('=1+1', '-5', '"Two"\nlines\there'), card('', '')],
      },
      { id: '2', category: '', cards: [card('Q', 'A'), card('Q2', 'A2')] },
      { id: '3', category: 'Final question', cards: [card('Q', 'A'), card('Q2', 'A2')] },
      { id: '4', category: 'piñata 🎉', cards: [card('Q', 'A'), card('Q2', 'A2')] },
    ],
    final: { question: '@home?', answer: '"Oo"', hint: '+1' },
  }
  const cells = boardToCells(board)
  // Nothing may start like a formula.
  expect(cells).not.toMatch(/(^|[\t\n])"?[=+\-@]/)
  const result = boardFromPaste(cells)
  if (!result.ok) throw new Error(result.error)
  expect(result.board.columns.map((column) => column.category)).toEqual([
    'Piñata 🎉',
    'Category 2',
    'Final question (2)',
    'piñata 🎉 (2)',
  ])
  expect(result.board.columns.map((column) => column.cards)).toEqual(
    board.columns.map((column) => column.cards),
  )
  expect(result.board.final).toEqual(board.final)
})

test('reads fun facts, and rows without them', () => {
  const result = boardFromPaste(
    [
      line('Food', 'Q1', 'A1', '', '', 'F1'),
      line('Food', 'Q2', 'A2'),
      line('Final question', 'FQ', 'FA', '', '', 'FF'),
    ].join('\n'),
  )
  if (!result.ok) throw new Error(result.error)
  const [first, second] = result.board.columns[0].cards
  expect(first.fact).toBe('F1')
  expect(first.hint).toBeUndefined()
  expect(second.fact).toBeUndefined()
  expect(result.board.final).toEqual({ question: 'FQ', answer: 'FA', fact: 'FF' })
  const copied = boardFromPaste(boardToCells(result.board))
  if (!copied.ok) throw new Error(copied.error)
  expect(copied.board.columns[0].cards[0].fact).toBe('F1')
  expect(copied.board.final?.fact).toBe('FF')
})

test('rejects points it can’t use instead of replacing them', () => {
  for (const points of ['abc', '-5', '1.5', '100001']) {
    const result = boardFromPaste(`A\tq\ta\t${points}`)
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('points') })
  }
  expect(boardFromPaste('A\tq\ta\t1,000').ok).toBe(true)
})

test('new boards stop at 6 by 6, and bigger backups still restore', () => {
  const rows = (categories: number, questions: number) =>
    Array.from({ length: categories * questions }, (_, i) => `c${i % categories}\tq\ta`).join('\n')
  expect(boardFromPaste(rows(6, 6)).ok).toBe(true)
  expect(boardFromPaste(rows(7, 1)).ok).toBe(false)
  expect(boardFromPaste(rows(1, 7)).ok).toBe(false)

  const big = createBoard('Old', 8, 8)
  expect(importBoards(exportBoards([big])).ok).toBe(true)
})

describe('the final question’s topic', () => {
  const oldHeader = line('Category', 'Question', 'Answer', 'Points', 'Hint', 'Fun fact')
  const withTopic = [
    line('Category', 'Question', 'Answer', 'Points', 'Hint', 'Fun fact', 'Topic'),
    line('Food', 'Q1', 'A1', '', '', '', 'not for ordinary cards'),
    line('Final question', 'FQ', 'FA', '', '', '', 'Mapa ng Pilipinas 🗺'),
  ].join('\n')

  test('comes from its own column and copies back', () => {
    const final = { topic: 'Mapa ng Pilipinas 🗺', question: 'FQ', answer: 'FA' }
    // The heading row is optional.
    for (const cells of [withTopic, withTopic.slice(withTopic.indexOf('\n') + 1)]) {
      const result = boardFromPaste(cells)
      if (!result.ok) throw new Error(result.error)
      expect(result.board.final).toEqual(final)
      expect(result.board.columns[0].cards[0]).toEqual({
        question: 'Q1',
        answer: 'A1',
        points: 100,
      })
      const copied = boardFromPaste(boardToCells(result.board))
      if (!copied.ok) throw new Error(copied.error)
      expect(copied.board.final).toEqual(final)
    }
  })

  test('is missing from sheets made before, even with notes in a spare column', () => {
    const result = boardFromPaste(
      [
        oldHeader,
        line('Food', 'Q1', 'A1'),
        line('Final question', 'FQ', 'FA', '500', '', '', 'my note'),
      ].join('\n'),
    )
    if (!result.ok) throw new Error(result.error)
    expect(result.board.final).toEqual({ question: 'FQ', answer: 'FA' })
    expect(boardToCells(result.board).split('\n')[0]).toBe(oldHeader)
  })

  test('can’t be too long for the big screen', () => {
    expect(boardFromPaste(withTopic.replace('Mapa ng Pilipinas 🗺', 'a'.repeat(101))).ok).toBe(false)
  })
})
