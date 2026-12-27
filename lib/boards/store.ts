import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { z } from 'zod'
import { browserStorage } from '@/lib/storage'
import { createBoard, duplicateBoard } from './board'
import { sampleBoards } from './samples'
import { boardSchema, type Board } from './schema'

export const STORAGE_KEY = 'jegpardy:boards'
/** Holds saved data we could not read, so it is never silently overwritten. */
export const UNREADABLE_KEY = 'jegpardy:boards:unreadable'

const savedSchema = z.object({
  boards: z.array(boardSchema),
  lastExportedAt: z.number().nullable(),
  /** Names of boards already added from the `seeds` folder, so deleting one sticks. */
  seeded: z.array(z.string()).default([]),
})

type BoardStore = {
  boards: Board[]
  lastExportedAt: number | null
  seeded: string[]
  ready: boolean
  foundUnreadable: boolean
  addBoard: () => string
  addImported: (boards: Board[]) => void
  addSeeds: (boards: Board[]) => void
  copyBoard: (id: string) => void
  deleteBoard: (id: string) => void
  editBoard: (id: string, change: (board: Board) => Board) => void
  markExported: () => void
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
      seeded: [],
      ready: false,
      foundUnreadable: false,

      addBoard: () => {
        const board = createBoard()
        set((state) => ({ boards: [board, ...state.boards] }))
        return board.id
      },
      addImported: (boards) => set((state) => ({ boards: [...boards, ...state.boards] })),
      addSeeds: (boards) =>
        set((state) => {
          const fresh = boards.filter((board) => !state.seeded.includes(board.name))
          if (!fresh.length) return {}
          return {
            // They already exist as files, so they don't need a backup.
            boards: [...fresh.map((board) => ({ ...board, updatedAt: 0 })), ...state.boards],
            seeded: [...state.seeded, ...fresh.map((board) => board.name)],
          }
        }),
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
      storage: createJSONStorage(() => browserStorage),
      partialize: ({ boards, lastExportedAt, seeded }) => ({ boards, lastExportedAt, seeded }),
      merge: (saved, current) => {
        // First visit: start with boards to try.
        if (saved === undefined) return { ...current, boards: sampleBoards(), ready: true }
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
