import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { useStorageStatus } from '@/lib/storage'
import { createBoard } from './board'
import { needsBackup, STORAGE_KEY, UNREADABLE_KEY, useBoardStore } from './store'

beforeEach(async () => {
  localStorage.clear()
  useBoardStore.setState(useBoardStore.getInitialState(), true)
  localStorage.clear()
})

afterEach(() => vi.restoreAllMocks())

test('boards survive a reload', async () => {
  await useBoardStore.persist.rehydrate()
  const id = useBoardStore.getState().addBoard()
  useBoardStore.getState().editBoard(id, (board) => ({ ...board, name: 'Family night' }))
  const saved = localStorage.getItem(STORAGE_KEY)!

  useBoardStore.setState(useBoardStore.getInitialState(), true)
  localStorage.setItem(STORAGE_KEY, saved)
  await useBoardStore.persist.rehydrate()

  expect(useBoardStore.getState()).toMatchObject({
    ready: true,
    boards: expect.arrayContaining([expect.objectContaining({ id, name: 'Family night' })]),
  })
})

test('boards saved before topics existed open unchanged', async () => {
  const board = {
    ...createBoard('New Year 2027'),
    final: { question: 'FQ', answer: 'FA', seconds: 60 },
  }
  const saved = { boards: [board], lastExportedAt: 1, seeded: [] }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: saved, version: 1 }))
  await useBoardStore.persist.rehydrate()
  expect(useBoardStore.getState().boards).toEqual([board])
  expect(useBoardStore.getState().foundUnreadable).toBe(false)
})

test.each(['{broken', '{"state":{"boards":[{"id":"x"}]},"version":1}'])(
  'unreadable data is kept aside: %s',
  async (raw) => {
    localStorage.setItem(STORAGE_KEY, raw)
    await useBoardStore.persist.rehydrate()
    expect(useBoardStore.getState()).toMatchObject({
      ready: true,
      foundUnreadable: true,
      boards: [],
    })
    expect(localStorage.getItem(UNREADABLE_KEY)).toBe(raw)
  },
)

test('a full disk is reported and the edit stays on screen', async () => {
  await useBoardStore.persist.rehydrate()
  const before = useBoardStore.getState().boards.length
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  useBoardStore.getState().addBoard()
  expect(useStorageStatus.getState().saveFailed).toBe(true)
  expect(useBoardStore.getState().boards).toHaveLength(before + 1)

  vi.restoreAllMocks()
  useBoardStore.getState().addBoard()
  expect(useStorageStatus.getState().saveFailed).toBe(false)
})

test('the first visit starts with sample boards, and deleting them sticks', async () => {
  await useBoardStore.persist.rehydrate()
  const samples = useBoardStore.getState().boards
  expect(samples.length).toBeGreaterThan(0)
  expect(needsBackup(samples, null)).toBe(false)

  for (const board of samples) useBoardStore.getState().deleteBoard(board.id)
  await useBoardStore.persist.rehydrate()
  expect(useBoardStore.getState().boards).toEqual([])
})

test('asks for a backup after changes', () => {
  const id = useBoardStore.getState().addBoard()
  const { boards } = useBoardStore.getState()
  expect(needsBackup([], null)).toBe(false)
  expect(needsBackup(boards, null)).toBe(true)
  expect(needsBackup(boards, boards[0].updatedAt)).toBe(false)
  expect(boards[0].id).toBe(id)
})

test('seed boards are added once, and new ones later', () => {
  const [first, second] = [createBoard('Delica 2025'), createBoard('Delica 2026')]
  const { addSeeds, deleteBoard } = useBoardStore.getState()
  addSeeds([first])
  addSeeds([first])
  expect(useBoardStore.getState().boards).toHaveLength(1)

  deleteBoard(first.id)
  addSeeds([first, second])
  expect(useBoardStore.getState().boards.map((board) => board.name)).toEqual(['Delica 2026'])
})
