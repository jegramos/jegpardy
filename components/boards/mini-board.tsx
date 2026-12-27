import { cardStatus, rowCount } from '@/lib/boards/board'
import type { Board } from '@/lib/boards/schema'
import { routeColor } from './route-color'

/** A small picture of the board. Solid squares are cards that are ready to play. */
export function MiniBoard({ board }: { board: Board }) {
  return (
    <div
      aria-hidden
      className="grid aspect-[8/5] grid-flow-col gap-1"
      style={{ gridTemplateRows: `repeat(${rowCount(board)}, 1fr)`, gridAutoColumns: '1fr' }}
    >
      {board.columns.map((column, index) =>
        column.cards.map((card, row) => (
          <span
            key={`${column.id}-${row}`}
            style={routeColor(index)}
            className={
              cardStatus(card) === 'ready' ? 'rounded-xs bg-(--route)' : 'rounded-xs bg-muted'
            }
          />
        )),
      )}
    </div>
  )
}
