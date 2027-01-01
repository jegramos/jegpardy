'use client'

// TEMPORARY: remove this folder, its lines in app/page.tsx and the JEG_BOARDS setting on Vercel.
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { boardFromPaste } from '@/lib/boards/paste'
import { useBoardStore } from '@/lib/boards/store'
import { useStorageStatus } from '@/lib/storage'

const FAILED =
  'The boards didn’t load, and nothing here changed. Check the internet connection and try again.'

const countBoards = (count: number) => `${count} ${count === 1 ? 'board' : 'boards'}`

/** Reads spreadsheet rows, with a line like "# Board name" above each board. */
function readBoards(text: string) {
  const results = text
    .split(/^# /m)
    .slice(1)
    .map((part) => {
      const [name] = part.split('\n', 1)
      return boardFromPaste(part.slice(name.length + 1), name)
    })
  const boards = results.flatMap((result) => (result.ok ? [result.board] : []))
  return boards.length === results.length ? boards : []
}

/** Adds the boards that aren't here yet. One with the same name stays as it is, edits included. */
function addMissing(text: string) {
  const all = readBoards(text)
  if (!all.length) return FAILED
  const { boards, addImported } = useBoardStore.getState()
  const here = new Set(boards.map((board) => board.name.trim()))
  const missing = all.filter((board) => !here.has(board.name))
  const kept = all.length - missing.length
  if (!missing.length) return `All ${countBoards(kept)} are already here, so nothing changed.`

  addImported(missing)
  const added = `Added ${countBoards(missing.length)}.`
  if (useStorageStatus.getState().saveFailed) {
    return `${added} This browser couldn’t save them, so keep this tab open until you’re done.`
  }
  return kept
    ? `${added} ${countBoards(kept)} ${kept === 1 ? 'was' : 'were'} already here and didn’t change.`
    : added
}

async function loadBoards(word: string) {
  try {
    const response = await fetch('/jeg-boards', {
      method: 'POST',
      body: JSON.stringify({ word }),
      signal: AbortSignal.timeout(15_000),
    })
    if (response.status === 403) return 'That isn’t the secret word. Nothing here changed.'
    const text = await response.text()
    const what = response.ok ? addMissing(text) : FAILED
    return `${what} [${response.status} ${response.headers.get('x-vercel-id')} ${response.headers.get('x-vercel-error')} ${response.headers.get('content-type')} len ${text.length} ${response.ok ? '' : text.slice(0, 80)}]`
  } catch (error) {
    return `${FAILED} [${String(error)}]`
  }
}

export function TemporaryBoards() {
  const ready = useBoardStore((state) => state.ready)
  const [word, setWord] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  // State updates too late to stop a second Enter pressed right after the first.
  const busy = useRef(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy.current || !ready || !word.trim()) return
    busy.current = true
    setLoading(true)
    setMessage('')
    setMessage(await loadBoards(word))
    setWord('')
    setLoading(false)
    busy.current = false
  }

  return (
    <form
      aria-label="Temporary, for Jeg only"
      onSubmit={submit}
      className="flex max-w-xl flex-col gap-3 rounded-xl border-2 border-dashed border-input p-5"
    >
      <h2 className="font-sign text-lg leading-tight">Temporary, for Jeg only</h2>
      <Label htmlFor="jeg-word">Secret word</Label>
      <div className="flex gap-2">
        {/* Dots, because players may be looking at the same screen. */}
        <Input
          id="jeg-word"
          value={word}
          maxLength={50}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="[-webkit-text-security:disc]"
          onChange={(event) => setWord(event.target.value)}
        />
        <Button size="lg" type="submit" className="h-10" busy={loading} disabled={!ready}>
          {loading ? 'Loading…' : 'Load boards'}
        </Button>
      </div>
      <p role="status" className="min-h-6">
        {message}
      </p>
    </form>
  )
}
