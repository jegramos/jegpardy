'use client'

import { useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { routeColor } from '@/components/boards/route-color'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { gsap, reducedMotion, useGSAP } from './motion'
import { zoomFrom } from './question-view'

const ARROWS: Record<string, [column: number, row: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Fits the number inside its card, whatever the board's size. */
function pointsSize(points: number): CSSProperties {
  return { fontSize: `min(55cqh, ${120 / Math.max(String(points).length, 3)}cqw, 7rem)` }
}

/** Shrinks to fit the longest word, so words don't break in the middle. */
function categorySize(category: string): CSSProperties {
  const longest = Math.max(5, ...category.split(/\s+/).map((word) => word.length))
  return { fontSize: `max(0.7rem, min(27cqh, ${145 / longest}cqw, 3rem))` }
}

export function BoardView({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  const root = useRef<HTMLDivElement>(null)
  const { columns } = game.board
  const isStart = game.past.length === 0

  useGSAP(
    () => {
      if (!isStart || reducedMotion()) return
      gsap.from('[data-pop]', {
        scale: 0.4,
        opacity: 0,
        duration: 0.45,
        ease: 'back.out(1.6)',
        stagger: { amount: 0.7, from: 'random' },
      })
    },
    { scope: root },
  )

  function moveWithArrows(event: KeyboardEvent<HTMLButtonElement>, column: number, row: number) {
    const step = ARROWS[event.key]
    if (!step) return
    event.preventDefault()
    // Skip over used cards, which can't be focused.
    let [nextColumn, nextRow] = [column + step[0], row + step[1]]
    while (columns[nextColumn]?.cards[nextRow]) {
      const cell = root.current?.querySelector<HTMLButtonElement>(
        `button[data-card="${nextColumn}-${nextRow}"]`,
      )
      if (cell) return cell.focus()
      nextColumn += step[0]
      nextRow += step[1]
    }
  }

  return (
    <div
      ref={root}
      className="grid min-h-0 flex-1 grid-flow-col gap-[clamp(0.3rem,0.7vw,0.75rem)]"
      style={{
        gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
        gridTemplateRows: `minmax(0, 1fr) repeat(${columns[0].cards.length}, minmax(0, 1fr))`,
      }}
    >
      {columns.map((column, columnIndex) => [
        <h2
          key={column.id}
          style={routeColor(columnIndex)}
          className="@container-size grid place-items-center overflow-hidden rounded-xl bg-(--route) polka-dots p-0.5 text-center text-(--route-ink) sm:p-1.5"
        >
          <span
            className="line-clamp-3 leading-tight font-extrabold wrap-anywhere"
            style={categorySize(column.category)}
          >
            {column.category.trim() || `Category ${columnIndex + 1}`}
          </span>
        </h2>,
        ...column.cards.map((card, row) => {
          const id = `${columnIndex}-${row}`
          if (game.state.used.includes(id)) {
            return <div key={id} aria-hidden className="rounded-xl bg-muted/60" />
          }
          return (
            <button
              key={id}
              type="button"
              data-card={id}
              data-pop
              style={routeColor(columnIndex)}
              aria-label={`${column.category.trim() || `Category ${columnIndex + 1}`} for ${card.points}`}
              onKeyDown={(event) => moveWithArrows(event, columnIndex, row)}
              onClick={(event) => {
                zoomFrom(event.currentTarget.getBoundingClientRect())
                playSound('open')
                act({ type: 'open', column: columnIndex, row })
              }}
              className="@container-size grid place-items-center overflow-hidden rounded-xl bg-(--route) polka-dots font-sign leading-none text-(--route-ink) shadow-[inset_0_-0.35rem_0_rgb(0_0_0/0.2)] transition-[scale,filter] outline-none hover:brightness-110 focus-visible:ring-5 focus-visible:ring-foreground motion-safe:hover:z-10 motion-safe:hover:scale-105"
            >
              <span style={pointsSize(card.points)}>{card.points}</span>
            </button>
          )
        }),
      ])}
    </div>
  )
}
