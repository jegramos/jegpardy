import {
  MAX_COLUMNS,
  MAX_ROWS,
  type Board,
  type Card,
  type Column,
  type FinalQuestion,
} from './schema'

export type CardStatus = 'blank' | 'unfinished' | 'ready'

export function pointsForRow(row: number) {
  return (row + 1) * 100
}

function blankCard(row: number): Card {
  return { points: pointsForRow(row), question: '', answer: '' }
}

function blankColumn(rows: number): Column {
  return {
    id: crypto.randomUUID(),
    category: '',
    cards: Array.from({ length: rows }, (_, row) => blankCard(row)),
  }
}

export function createBoard(name = 'New board', columns = 5, rows = 5): Board {
  return {
    id: crypto.randomUUID(),
    name,
    updatedAt: Date.now(),
    columns: Array.from({ length: columns }, () => blankColumn(rows)),
  }
}

export function rowCount(board: Board) {
  return board.columns[0].cards.length
}

export function cardStatus(card: Card): CardStatus {
  const question = card.question.trim() !== ''
  const answer = card.answer.trim() !== ''
  if (question && answer) return 'ready'
  return question || answer ? 'unfinished' : 'blank'
}

export function countCards(board: Board) {
  const cards = board.columns.flatMap((column) => column.cards)
  return { ready: cards.filter((card) => cardStatus(card) === 'ready').length, total: cards.length }
}

/** Whether removing these cards would throw away something the host typed. */
export function hasContent(cards: Card[]) {
  return cards.some((card) => cardStatus(card) !== 'blank' || card.hint || card.image)
}

export function duplicateBoard(board: Board): Board {
  return {
    ...board,
    id: crypto.randomUUID(),
    name: `${board.name} copy`.slice(0, 200),
    updatedAt: Date.now(),
    columns: board.columns.map((column) => ({ ...column, id: crypto.randomUUID() })),
  }
}

export function addColumn(board: Board): Board {
  if (board.columns.length >= MAX_COLUMNS) return board
  return { ...board, columns: [...board.columns, blankColumn(rowCount(board))] }
}

export function removeColumn(board: Board, columnId: string): Board {
  if (board.columns.length <= 1) return board
  return { ...board, columns: board.columns.filter((column) => column.id !== columnId) }
}

export function moveColumn(board: Board, columnId: string, by: -1 | 1): Board {
  const from = board.columns.findIndex((column) => column.id === columnId)
  const to = from + by
  if (from < 0 || to < 0 || to >= board.columns.length) return board
  const columns = [...board.columns]
  columns.splice(to, 0, ...columns.splice(from, 1))
  return { ...board, columns }
}

export function setCategory(board: Board, columnId: string, category: string): Board {
  return {
    ...board,
    columns: board.columns.map((column) =>
      column.id === columnId ? { ...column, category } : column,
    ),
  }
}

export function addRow(board: Board): Board {
  const row = rowCount(board)
  if (row >= MAX_ROWS) return board
  return {
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      cards: [...column.cards, blankCard(row)],
    })),
  }
}

export function removeLastRow(board: Board): Board {
  if (rowCount(board) <= 1) return board
  return {
    ...board,
    columns: board.columns.map((column) => ({ ...column, cards: column.cards.slice(0, -1) })),
  }
}

export function updateCard(
  board: Board,
  columnId: string,
  row: number,
  changes: Partial<Card>,
): Board {
  return {
    ...board,
    columns: board.columns.map((column) =>
      column.id === columnId
        ? {
            ...column,
            cards: column.cards.map((card, index) =>
              index === row ? { ...card, ...changes } : card,
            ),
          }
        : column,
    ),
  }
}

export function updateFinal(board: Board, changes: Partial<FinalQuestion>): Board {
  return { ...board, final: { question: '', answer: '', ...board.final, ...changes } }
}
