import { expect, test } from 'vitest'
import { boardFromPaste } from './paste'
import { boardSchema } from './schema'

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
