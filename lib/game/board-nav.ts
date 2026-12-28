export type Spot = { column: number; row: number }

export const ARROWS: Record<string, Spot> = {
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
}

/**
 * The card an arrow key moves to, skipping used ones, which are left out of `open`. Up and down
 * stay in the column. Left and right go to the next column that has a card, at the nearest row,
 * so every card can be reached.
 */
export function nextSpot(open: Spot[], from: Spot, step: Spot): Spot | null {
  const ahead = (spot: Spot) =>
    (spot.column - from.column) * step.column + (spot.row - from.row) * step.row
  const aside = (spot: Spot) => Math.abs(spot.row - from.row)
  const [best] = open
    .filter((spot) => ahead(spot) > 0 && (step.column !== 0 || spot.column === from.column))
    .sort((a, b) => ahead(a) - ahead(b) || aside(a) - aside(b))
  return best ?? null
}

/** Where to start when no card has focus yet: the open card closest to the last one. */
export function closestSpot(open: Spot[], to: Spot): Spot | null {
  const distance = (spot: Spot) => Math.abs(spot.column - to.column) + Math.abs(spot.row - to.row)
  return [...open].sort((a, b) => distance(a) - distance(b))[0] ?? null
}
