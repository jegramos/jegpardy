'use client'

import { useRef, type CSSProperties } from 'react'
import { routeColor } from '@/components/boards/route-color'
import { ARROWS, closestSpot, nextSpot, type Spot } from '@/lib/game/board-nav'
import type { Game } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { playSound } from '@/lib/sound'
import { gsap, reducedMotion, useGSAP } from './motion'
import { zoomFrom } from './question-view'

let lastOpened: Spot = { column: 0, row: 0 }

/** Moves the focus around the board. It works even before any card has focus. */
export function moveOnBoard(key: string) {
  const buttons = new Map(
    [...document.querySelectorAll<HTMLButtonElement>('button[data-card]')].map((button) => [
      button.dataset.card!,
      button,
    ]),
  )
  const spot = (card: string) => {
    const [column, row] = card.split('-').map(Number)
    return { column, row }
  }
  const open = [...buttons.keys()].map(spot)
  const focused = (document.activeElement as HTMLElement | null)?.dataset.card
  const next = focused ? nextSpot(open, spot(focused), ARROWS[key]) : closestSpot(open, lastOpened)
  if (next) buttons.get(`${next.column}-${next.row}`)?.focus()
}

/** Fits the number inside its card, whatever the board's size. */
function pointsSize(points: number): CSSProperties {
  return { fontSize: `min(55cqh, ${120 / Math.max(String(points).length, 3)}cqw, 7rem)` }
}

/** Shrinks to fit the longest word, so words don't break in the middle. */

/** Shrinks a category name until its longest word fits, so no word breaks in the middle. */
function fitWords(element: HTMLElement | null) {
  if (!element?.parentElement) return
  const preferred = element.style.fontSize
  const observer = new ResizeObserver(() => {
    element.style.fontSize = preferred
    element.style.overflowWrap = 'normal'
    const { scrollWidth, clientWidth } = element
    if (scrollWidth <= clientWidth) return
    const size = (parseFloat(getComputedStyle(element).fontSize) * clientWidth) / scrollWidth
    element.style.fontSize = `${Math.max(size * 0.97, 7)}px`
    // A word too long even at the smallest size has to break.
    element.style.overflowWrap = 'anywhere'
  })
  observer.observe(element.parentElement)
  return () => observer.disconnect()
}

function categorySize(category: string): CSSProperties {
  const longest = Math.max(5, ...category.split(/\s+/).map((word) => word.length))
  return { fontSize: `max(0.55rem, min(27cqh, ${145 / longest}cqw, 3rem))` }
}

export function BoardView({ game }: { game: Game }) {
  const act = useGameStore((state) => state.act)
  const root = useRef<HTMLDivElement>(null)
  const { columns } = game.board
  const isStart = game.past.length === 0

  useGSAP(
    () => {
      if (!isStart) return
      playSound('start')
      if (reducedMotion()) return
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
          className="@container-size grid place-items-center overflow-hidden rounded-xl bg-(--route) polka-dots px-px py-0.5 text-center text-(--route-ink) sm:p-1.5"
        >
          <span
            key={column.category}
            ref={fitWords}
            className="line-clamp-3 w-full leading-tight font-extrabold tracking-tight"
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
              onClick={(event) => {
                lastOpened = { column: columnIndex, row }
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
