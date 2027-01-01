'use client'

import { PageLoading } from '@/components/page-loading'
import {
  ArrowLeft,
  Check,
  Download,
  EllipsisVertical,
  Minus,
  Play,
  Plus,
  TriangleAlert,
} from 'lucide-react'
import Link from '@/components/link'
import { useParams } from 'next/navigation'
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAfterMenu } from '@/components/ui/use-after-menu'
import {
  addColumn,
  addRow,
  cardStatus,
  countCards,
  hasContent,
  moveColumn,
  removeColumn,
  removeLastRow,
  rowCount,
  setCategory,
  updateCard,
  updateFinal,
} from '@/lib/boards/board'
import { PhoneNote } from '@/components/ui/phone-note'
import { MAX_COLUMNS, MAX_ROWS, type Board, type Card, type Column } from '@/lib/boards/schema'
import { useBoardStore } from '@/lib/boards/store'
import { useStorageStatus } from '@/lib/storage'
import { cn } from '@/lib/utils'
import { CardForm } from './card-form'
import { ConfirmDialog, type Confirmation } from './confirm-dialog'
import { downloadBoards } from './download'
import { routeColor } from './route-color'

export function BoardEditor() {
  const { id } = useParams<{ id: string }>()
  const ready = useBoardStore((state) => state.ready)
  const board = useBoardStore((state) => state.boards.find((item) => item.id === id))

  if (!ready) return <PageLoading shape="editor" />
  if (!board) {
    return (
      <div className="m-auto flex max-w-md flex-col items-start gap-4">
        <h1 className="text-2xl font-bold">This board isn’t in this browser</h1>
        <p className="text-muted-foreground">
          It was deleted or made on another device. If you have a backup, you can restore it from
          the home page.
        </p>
        <Link href="/" className={buttonVariants({ size: 'lg' })}>
          Go to your boards
        </Link>
      </div>
    )
  }
  return <Editor key={board.id} board={board} />
}

const ARROWS: Record<string, [column: number, row: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

function Editor({ board }: { board: Board }) {
  const editBoard = useBoardStore((state) => state.editBoard)
  const saveFailed = useStorageStatus((state) => state.saveFailed)
  const { afterMenu, onOpenChangeComplete } = useAfterMenu()
  const [selected, setSelected] = useState({ column: 0, row: 0 })
  const [onFinal, setOnFinal] = useState(false)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const [openedAt] = useState(() => Date.now())
  const grid = useRef<HTMLDivElement>(null)
  const question = useRef<HTMLTextAreaElement>(null)

  const columns = board.columns.length
  const rows = rowCount(board)
  const frame = useRef<HTMLDivElement>(null)
  const height = useRef<number | null>(null)

  // Slides to the new height when rows change, so what is underneath doesn't jump.
  useLayoutEffect(() => {
    const element = frame.current
    if (!element) return
    const before = height.current
    const after = element.offsetHeight
    height.current = after
    if (before === null || before === after) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    element.animate([{ height: `${before}px` }, { height: `${after}px` }], {
      duration: 320,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    })
  }, [rows])
  // The board can shrink under the selection, including from another tab.
  const column = Math.min(selected.column, columns - 1)
  const row = Math.min(selected.row, rows - 1)
  const current = board.columns[column]
  const { ready, total } = countCards(board)

  const final = board.final ?? { question: '', answer: '' }
  const finalStatus = cardStatus({ points: 0, ...final })

  const change = (update: (board: Board) => Board) => editBoard(board.id, update)

  function confirmIfFilled(cards: Card[], what: string, remove: () => void) {
    if (!hasContent(cards)) return remove()
    setConfirmation({
      title: `Delete ${what}?`,
      description: 'Its questions will be deleted too.',
      action: 'Delete',
      onConfirm: remove,
    })
  }

  function deleteColumn(target: Column, index: number) {
    confirmIfFilled(target.cards, target.category.trim() || `column ${index + 1}`, () =>
      change((latest) => removeColumn(latest, target.id)),
    )
  }

  function deleteLastRow() {
    confirmIfFilled(
      board.columns.map((item) => item.cards[rows - 1]),
      'the bottom row',
      () => change(removeLastRow),
    )
  }

  function edit(nextColumn: number, nextRow: number) {
    setSelected({ column: nextColumn, row: nextRow })
    setOnFinal(false)
    question.current?.focus()
  }

  function moveWithArrows(event: KeyboardEvent) {
    const step = ARROWS[event.key]
    if (!step) return
    event.preventDefault()
    const next = {
      column: Math.min(Math.max(column + step[0], 0), columns - 1),
      row: Math.min(Math.max(row + step[1], 0), rows - 1),
    }
    setSelected(next)
    setOnFinal(false)
    grid.current
      ?.querySelector<HTMLButtonElement>(`[data-cell="${next.column}-${next.row}"]`)
      ?.focus()
  }

  const isLastCard = column === columns - 1 && row === rows - 1

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Link
          href="/"
          aria-label="Back to your boards"
          className={buttonVariants({ variant: 'ghost', size: 'icon-lg' })}
        >
          <ArrowLeft />
        </Link>
        <h1 className="min-w-60 flex-1">
          <input
            aria-label="Board name"
            value={board.name}
            maxLength={200}
            placeholder="Untitled board"
            onChange={(event) => {
              const name = event.target.value
              change((latest) => ({ ...latest, name }))
            }}
            className="w-full rounded-xl border-3 border-dashed border-input bg-transparent px-3 py-1 font-sign text-lg outline-none placeholder:text-muted-foreground hover:bg-card focus-visible:border-solid focus-visible:border-ring focus-visible:bg-card focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-2xl"
          />
        </h1>
        <p className="text-sm text-muted-foreground">
          {ready} of {total} cards ready
        </p>
        <SaveStatus key={board.updatedAt} failed={saveFailed} edited={board.updatedAt > openedAt} />
        <Button
          size="lg"
          variant="outline"
          onClick={() => downloadBoards([board], board.name.trim() || 'board')}
        >
          <Download /> Download backup
        </Button>
        <Link href={`/boards/${board.id}/play`} className={buttonVariants({ size: 'lg' })}>
          <Play /> Play
        </Link>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-label="Board" className="flex min-w-0 flex-col gap-4">
          <div ref={frame} className="-m-1 shrink-0 overflow-x-auto overflow-y-hidden p-1">
            <div
              ref={grid}
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(7.5rem, 1fr))` }}
            >
              {board.columns.map((item, index) => (
                <div
                  key={item.id}
                  style={routeColor(index)}
                  className="flex min-w-0 flex-col gap-2"
                >
                  <div className="relative rounded-lg bg-(--route) text-(--route-ink)">
                    <textarea
                      aria-label={`Category ${index + 1}`}
                      value={item.category}
                      maxLength={200}
                      rows={3}
                      placeholder={`Category ${index + 1}`}
                      onChange={(event) => {
                        const category = event.target.value
                        change((latest) => setCategory(latest, item.id, category))
                      }}
                      className="block w-full resize-none rounded-lg border-2 border-dashed border-current/50 bg-transparent py-1.5 pr-5 pl-1.5 text-sm leading-tight font-extrabold outline-none placeholder:text-current placeholder:opacity-75 focus-visible:border-solid focus-visible:border-current focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 sm:pr-7 sm:pl-2 sm:text-base"
                    />
                    <DropdownMenu onOpenChangeComplete={onOpenChangeComplete}>
                      <DropdownMenuTrigger
                        aria-label={`Options for category ${index + 1}`}
                        className="absolute top-1 right-1 grid size-7 place-items-center rounded-md outline-none hover:bg-white/25 focus-visible:ring-3 focus-visible:ring-current"
                      >
                        <EllipsisVertical className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem
                          disabled={index === 0}
                          onClick={() => change((latest) => moveColumn(latest, item.id, -1))}
                        >
                          Move left
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={index === columns - 1}
                          onClick={() => change((latest) => moveColumn(latest, item.id, 1))}
                        >
                          Move right
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={columns === 1}
                          onClick={afterMenu(() => deleteColumn(item, index))}
                        >
                          Delete column
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {item.cards.map((card, cardRow) => {
                    const status = cardStatus(card)
                    const isTabStop = index === column && cardRow === row
                    const isSelected = isTabStop && !onFinal
                    return (
                      <button
                        key={cardRow}
                        type="button"
                        data-cell={`${index}-${cardRow}`}
                        aria-pressed={isSelected}
                        aria-label={`${item.category.trim() || `Category ${index + 1}`}, ${card.points} points, ${status}`}
                        tabIndex={isTabStop ? 0 : -1}
                        onClick={() => edit(index, cardRow)}
                        onKeyDown={moveWithArrows}
                        className={cn(
                          'flex h-24 flex-col gap-1 rounded-lg border-2 p-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring',
                          status === 'ready'
                            ? 'border-transparent bg-(--route) text-(--route-ink)'
                            : 'border-dashed border-input bg-card',
                          status === 'unfinished' && 'border-(--route)',
                          isSelected &&
                            'ring-3 ring-foreground ring-offset-2 ring-offset-background',
                        )}
                      >
                        <span className="font-sign text-xl leading-none">{card.points}</span>
                        <span className="line-clamp-2 text-xs leading-snug wrap-anywhere">
                          {card.question || (status === 'unfinished' && 'Needs a question')}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-pressed={onFinal}
            onClick={() => {
              setOnFinal(true)
              question.current?.focus()
            }}
            className={cn(
              'flex flex-col gap-1 rounded-lg border-2 px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring',
              finalStatus === 'ready'
                ? 'border-transparent bg-(--route-2) text-(--route-2-ink)'
                : 'border-dashed border-input bg-card',
              onFinal && 'ring-3 ring-foreground ring-offset-2 ring-offset-background',
            )}
          >
            <span className="font-bold">Final question (optional)</span>
            <span className="line-clamp-1 text-sm">
              {final.question || 'Teams bet on one last question.'}
            </span>
          </button>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Stepper
              label="Columns"
              value={columns}
              max={MAX_COLUMNS}
              onAdd={() => change(addColumn)}
              onRemove={() => deleteColumn(board.columns[columns - 1], columns - 1)}
            />
            <Stepper
              label="Rows"
              value={rows}
              max={MAX_ROWS}
              onAdd={() => change(addRow)}
              onRemove={deleteLastRow}
            />
          </div>
          {(columns > 5 || rows > 5) && (
            <PhoneNote>
              Big boards are hard to read on phones. Use a TV or stick to 5 × 5.
            </PhoneNote>
          )}
        </section>

        {onFinal ? (
          <CardForm
            card={final}
            cardKey="final"
            category="Final question"
            color={routeColor(1)}
            questionRef={question}
            onChange={(changes) => change((latest) => updateFinal(latest, changes))}
            playHref={`/boards/${board.id}/play`}
          />
        ) : (
          <CardForm
            card={current.cards[row]}
            cardKey={`${current.id}-${row}`}
            category={current.category.trim() || `Category ${column + 1}`}
            color={routeColor(column)}
            questionRef={question}
            onChange={(changes) => change((latest) => updateCard(latest, current.id, row, changes))}
            playHref={`/boards/${board.id}/play`}
            onNext={
              isLastCard
                ? undefined
                : () => (row < rows - 1 ? edit(column, row + 1) : edit(column + 1, 0))
            }
          />
        )}
      </div>
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
    </div>
  )
}

/** Keyed by the last change, so it pops each time something is saved. */
function SaveStatus({ failed, edited }: { failed: boolean; edited: boolean }) {
  const Icon = failed ? TriangleAlert : Check
  return (
    <p
      className={cn(
        'flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-bold',
        failed
          ? 'border-destructive text-destructive'
          : 'border-foreground bg-foreground text-background',
        !failed && edited && 'motion-safe:animate-[pop_0.3s_ease-out]',
      )}
    >
      <Icon className="size-4" />
      {failed ? 'Not saved' : edited ? 'Changes saved' : 'Saves automatically'}
    </p>
  )
}

type StepperProps = {
  label: string
  value: number
  max: number
  onAdd: () => void
  onRemove: () => void
}

function Stepper({ label, value, max, onAdd, onRemove }: StepperProps) {
  const thing = label.toLowerCase().slice(0, -1)
  return (
    <div className="flex items-center gap-2">
      <span className="font-medium">{label}</span>
      <Button
        variant="outline"
        size="icon"
        aria-label={`Remove last ${thing}`}
        disabled={value <= 1}
        onClick={onRemove}
      >
        <Minus />
      </Button>
      <span className="w-5 text-center font-bold tabular-nums">{value}</span>
      <Button
        variant="outline"
        size="icon"
        aria-label={`Add ${thing}`}
        disabled={value >= max}
        onClick={onAdd}
      >
        <Plus />
      </Button>
    </div>
  )
}
