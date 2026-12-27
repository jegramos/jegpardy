import type { CSSProperties } from 'react'
import { routeColor } from '@/components/boards/route-color'

const COLORS = [0, 2, 3, 5, 4, 2, 0, 3]
const TILTS = [-4, 3, -2, 4, -3, 2, -3, 5]

/** Letters as cards from the board: a colour each, and a slight tilt. */
export function LetterTiles({ text }: { text: string }) {
  return (
    <span aria-hidden className="flex justify-center gap-1 font-sign sm:gap-2">
      {[...text].map((letter, index) => (
        <span
          key={index}
          className="letter-tile"
          style={
            {
              ...routeColor(COLORS[index % COLORS.length]),
              rotate: `${TILTS[index % TILTS.length]}deg`,
              '--order': index,
            } as CSSProperties
          }
        >
          {letter}
        </span>
      ))}
    </span>
  )
}
