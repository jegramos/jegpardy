import { afterEach, beforeEach, expect, test, vi } from 'vitest'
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
    boards: [{ id, name: 'Family night' }],
  })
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
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  useBoardStore.getState().addBoard()
  expect(useBoardStore.getState().saveFailed).toBe(true)
  expect(useBoardStore.getState().boards).toHaveLength(1)

  vi.restoreAllMocks()
  useBoardStore.getState().addBoard()
  expect(useBoardStore.getState().saveFailed).toBe(false)
})

test('asks for a backup after changes', () => {
  const id = useBoardStore.getState().addBoard()
  const { boards } = useBoardStore.getState()
  expect(needsBackup([], null)).toBe(false)
  expect(needsBackup(boards, null)).toBe(true)
  expect(needsBackup(boards, boards[0].updatedAt)).toBe(false)
  expect(boards[0].id).toBe(id)
})
