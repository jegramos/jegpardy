import { expect, test } from 'vitest'
import { ARROWS, closestSpot, nextSpot } from './board-nav'

const spot = (column: number, row: number) => ({ column, row })

test('up and down stay in the column and skip used cards', () => {
  const open = [spot(0, 1), spot(0, 3), spot(1, 0)]
  expect(nextSpot(open, spot(0, 1), ARROWS.ArrowDown)).toEqual(spot(0, 3))
  expect(nextSpot(open, spot(0, 1), ARROWS.ArrowUp)).toBeNull()
})

test('left and right go to the next column with a card, at the nearest row', () => {
  const open = [spot(0, 0), spot(1, 2), spot(2, 0)]
  expect(nextSpot(open, spot(0, 0), ARROWS.ArrowRight)).toEqual(spot(1, 2))
  expect(nextSpot(open, spot(2, 0), ARROWS.ArrowLeft)).toEqual(spot(1, 2))
  expect(nextSpot(open, spot(0, 0), ARROWS.ArrowLeft)).toBeNull()
})

test('the first arrow press starts at the open card closest to the last one', () => {
  expect(closestSpot([spot(0, 0), spot(3, 2)], spot(3, 3))).toEqual(spot(3, 2))
  expect(closestSpot([], spot(0, 0))).toBeNull()
})
