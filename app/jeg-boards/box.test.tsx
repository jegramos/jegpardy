// TEMPORARY: remove this folder, its lines in app/page.tsx and the JEG_BOARDS setting on Vercel.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createBoard } from '@/lib/boards/board'
import { useBoardStore } from '@/lib/boards/store'
import { useStorageStatus } from '@/lib/storage'
import { TemporaryBoards } from './box'
import { POST } from './route'

const file = ['One', 'Two', 'Three']
  .map((name) => `# ${name}\nFood\t"First line\nSecond line"\tRice\nFinal question\tHow many?\t7`)
  .join('\n')
const names = () => useBoardStore.getState().boards.map((board) => board.name)
const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  localStorage.clear()
  useBoardStore.setState({ ...useBoardStore.getInitialState(), ready: true }, true)
  useStorageStatus.setState({ saveFailed: false })
  fetchMock.mockReset().mockImplementation(async () => new Response(file))
  vi.stubGlobal('fetch', fetchMock)
  render(<TemporaryBoards />)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function type(word = 'anything') {
  fireEvent.change(screen.getByLabelText('Secret word'), { target: { value: word } })
  fireEvent.submit(screen.getByRole('form'))
}

test('adds every board once, in order, and says so', async () => {
  type()
  await screen.findByText('Added 3 boards.')
  expect(names()).toEqual(['One', 'Two', 'Three'])
  expect(useBoardStore.getState().boards[0]).toMatchObject({
    columns: [{ category: 'Food', cards: [{ question: 'First line\nSecond line', points: 100 }] }],
    final: { question: 'How many?', answer: '7' },
  })

  type()
  await screen.findByText('All 3 boards are already here, so nothing changed.')
  expect(names()).toEqual(['One', 'Two', 'Three'])
})

test('adds only the missing boards and leaves edited ones alone', async () => {
  const edited = { ...createBoard('Two', 1, 1), updatedAt: 7 }
  useBoardStore.setState({ boards: [edited] })
  type()
  await screen.findByText('Added 2 boards. 1 board was already here and didn’t change.')
  expect(names()).toEqual(['One', 'Three', 'Two'])
  expect(useBoardStore.getState().boards[2]).toBe(edited)
})

test('brings back a deleted board', async () => {
  type()
  await screen.findByText('Added 3 boards.')
  useBoardStore.getState().deleteBoard(useBoardStore.getState().boards[0].id)
  type()
  await screen.findByText('Added 1 board. 2 boards were already here and didn’t change.')
  expect(names()).toEqual(['One', 'Two', 'Three'])
})

test('a second Enter while loading does nothing', async () => {
  type()
  fireEvent.submit(screen.getByRole('form'))
  await screen.findByText('Added 3 boards.')
  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(names()).toHaveLength(3)
})

test.each([
  ['a wrong word', async () => new Response(null, { status: 403 }), /isn’t the secret word/],
  ['a server error', async () => new Response(null, { status: 503 }), /didn’t load/],
  ['a broken answer', async () => new Response('<html>'), /didn’t load/],
  ['a broken board', async () => new Response(`${file}\n# Four\nFood`), /didn’t load/],
  ['no connection', async () => Promise.reject(new TypeError('offline')), /didn’t load/],
])('%s leaves the boards as they are', async (_, answer, message) => {
  const mine = createBoard('Mine')
  useBoardStore.setState({ boards: [mine] })
  fetchMock.mockImplementation(answer)
  type()
  await screen.findByText(message)
  expect(useBoardStore.getState().boards).toEqual([mine])
})

test('says when the browser can’t save', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  type()
  await screen.findByText(/^Added 3 boards\. This browser couldn’t save them/)
})

test.each([{ word: 'wrong' }, { word: null }, {}, null, 'text'])(
  'the server keeps the boards from %j',
  async (body) => {
    vi.stubEnv('JEG_BOARDS', file)
    const request = new Request('http://localhost', { method: 'POST', body: JSON.stringify(body) })
    const response = await POST(request)
    expect(response.status).toBe(403)
    expect(await response.text()).toBe('')
  },
)
