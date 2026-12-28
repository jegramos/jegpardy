import { cardStatus, rowCount } from '@/lib/boards/board'
import type { Board } from '@/lib/boards/schema'
import { cn } from '@/lib/utils'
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
            style={{ ...routeColor(index), animationDelay: `${(index + row) * 45}ms` }}
            className={cn(
              'rounded-xs motion-safe:group-hover/tile:animate-[card-hop_0.45s_ease-out]',
              cardStatus(card) === 'ready' ? 'bg-(--route)' : 'bg-foreground/10',
            )}
          />
        )),
      )}
    </div>
  )
}
