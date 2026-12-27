import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { z } from 'zod'
import { createBoard, duplicateBoard } from './board'
import { boardSchema, type Board } from './schema'

export const STORAGE_KEY = 'jegpardy:boards'
/** Holds saved data we could not read, so it is never silently overwritten. */
export const UNREADABLE_KEY = 'jegpardy:boards:unreadable'

const savedSchema = z.object({
  boards: z.array(boardSchema),
  lastExportedAt: z.number().nullable(),
})

type BoardStore = {
  boards: Board[]
  lastExportedAt: number | null
  ready: boolean
  saveFailed: boolean
  foundUnreadable: boolean
  addBoard: () => string
  addImported: (boards: Board[]) => void
  copyBoard: (id: string) => void
  deleteBoard: (id: string) => void
  editBoard: (id: string, change: (board: Board) => Board) => void
  markExported: () => void
}

const storage: StateStorage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value)
      if (useBoardStore.getState().saveFailed) useBoardStore.setState({ saveFailed: false })
    } catch {
      // Setting state saves again, so only do it on the first failure.
      if (!useBoardStore.getState().saveFailed) useBoardStore.setState({ saveFailed: true })
    }
  },
  removeItem: (key) => localStorage.removeItem(key),
}

function keepUnreadable() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) localStorage.setItem(UNREADABLE_KEY, raw)
  } catch {
    // Storage is blocked, so there is nothing to keep.
  }
}

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => ({
      boards: [],
      lastExportedAt: null,
      ready: false,
      saveFailed: false,
      foundUnreadable: false,

      addBoard: () => {
        const board = createBoard()
        set((state) => ({ boards: [board, ...state.boards] }))
        return board.id
      },
      addImported: (boards) => set((state) => ({ boards: [...boards, ...state.boards] })),
      copyBoard: (id) =>
        set((state) => ({
          boards: state.boards.flatMap((board) =>
            board.id === id ? [board, duplicateBoard(board)] : [board],
          ),
        })),
      deleteBoard: (id) =>
        set((state) => ({ boards: state.boards.filter((board) => board.id !== id) })),
      editBoard: (id, change) =>
        set((state) => ({
          boards: state.boards.map((board) => {
            if (board.id !== id) return board
            const changed = change(board)
            return changed === board ? board : { ...changed, updatedAt: Date.now() }
          }),
        })),
      markExported: () => set({ lastExportedAt: Date.now() }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => storage),
      partialize: ({ boards, lastExportedAt }) => ({ boards, lastExportedAt }),
      merge: (saved, current) => {
        if (saved === undefined) return { ...current, ready: true }
        const parsed = savedSchema.safeParse(saved)
        if (parsed.success) return { ...current, ...parsed.data, ready: true }
        keepUnreadable()
        return { ...current, ready: true, foundUnreadable: true }
      },
      onRehydrateStorage: () => (_state, error) => {
        if (!error) return
        keepUnreadable()
        useBoardStore.setState({ ready: true, foundUnreadable: true })
      },
    },
  ),
)

/** True when a board changed after the last full backup. */
export function needsBackup(boards: Board[], lastExportedAt: number | null) {
  return boards.some((board) => board.updatedAt > (lastExportedAt ?? 0))
}
