'use client'

import { PageLoading } from '@/components/page-loading'
import {
  ClipboardPaste,
  Download,
  EllipsisVertical,
  Pencil,
  Play,
  Plus,
  Upload,
} from 'lucide-react'
import Link, { Leaving } from '@/components/link'
import { useRouter } from 'next/navigation'
import { useLayoutEffect, useRef, useState, useTransition, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAfterMenu } from '@/components/ui/use-after-menu'
import { countCards } from '@/lib/boards/board'
import type { Board } from '@/lib/boards/schema'
import { useStorageStatus } from '@/lib/storage'
import { boardToCells, hasExtras } from '@/lib/boards/paste'
import { needsBackup, useBoardStore } from '@/lib/boards/store'
import { importBoards, MAX_IMPORT_BYTES } from '@/lib/boards/transfer'
import { ConfirmDialog, type Confirmation } from './confirm-dialog'
import { copyText, downloadBoards } from './download'
import { MiniBoard } from './mini-board'
import { PasteDialog } from './paste-dialog'
import { useOpenBoard } from './use-open-board'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

const WHICH_BUTTON =
  'Writing questions in Sheets or Excel? Use Paste from a spreadsheet. Bringing back a saved file? Use Restore backup.'

export function BoardList() {
  const { boards, ready, lastExportedAt, addBoard, addImported, markExported } = useBoardStore()
  const { opening, openBoard } = useOpenBoard()
  const [pasting, setPasting] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  // Next.js keeps this page's state after leaving it, so going back would show the dialog again.
  useLayoutEffect(() => () => setPasting(false), [])

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    if (file.size > MAX_IMPORT_BYTES) {
      toast.error('This file is too big. Board files can be up to 2 MB.')
    } else {
      const result = importBoards(await file.text())
      if (result.ok) {
        addImported(result.boards)
        const count = result.boards.length
        const what = count === 1 ? `“${result.boards[0].name}”` : `${count} boards`
        // A failed save has its own warning, so don't claim success over it.
        if (!useStorageStatus.getState().saveFailed) toast.success(`Restored and saved ${what}`)
      } else {
        toast.error(result.error)
      }
    }
    // Lets the host choose the same file again after fixing it.
    input.value = ''
  }

  function exportAll() {
    downloadBoards(boards, 'all-boards', markExported)
  }

  const newBoard = (
    <Button size="lg" busy={opening} disabled={!ready} onClick={() => openBoard(addBoard())}>
      {!opening && <Plus />} {opening ? 'Opening…' : 'New board'}
    </Button>
  )
  const pasteButton = (
    <Button size="lg" variant="outline" disabled={!ready} onClick={() => setPasting(true)}>
      <ClipboardPaste /> Paste from a spreadsheet
    </Button>
  )
  const importButton = (
    <Button
      size="lg"
      variant="outline"
      disabled={!ready}
      onClick={() => fileInput.current?.click()}
    >
      <Upload /> Restore backup
    </Button>
  )

  return (
    <section aria-label="Boards" className="flex flex-col gap-6">
      <input
        ref={fileInput}
        type="file"
        accept=".json,.txt,application/json,text/plain"
        aria-label="Backup file to restore"
        className="hidden"
        onChange={importFile}
      />

      <PasteDialog open={pasting} onClose={() => setPasting(false)} />

      {!ready && <PageLoading shape="boards" />}

      {ready && boards.length === 0 && (
        <div className="flex flex-col items-start gap-5 rounded-xl border-2 border-dashed border-input p-8 sm:p-12">
          <div className="flex max-w-md flex-col gap-2">
            <h2 className="font-sign text-2xl leading-tight">Make your first board</h2>
            <p className="text-muted-foreground">
              Start with 5 categories and 5 questions each, then change the size to suit your game.
            </p>
            <p className="text-muted-foreground">{WHICH_BUTTON}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {newBoard}
            {pasteButton}
            {importButton}
          </div>
        </div>
      )}

      {ready && boards.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-sign text-2xl leading-tight">Your boards</h2>
            <div className="flex flex-wrap gap-2">
              {pasteButton}
              {importButton}
              {newBoard}
            </div>
          </div>
          <p className="-mt-3 text-sm text-muted-foreground">{WHICH_BUTTON}</p>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board, index) => (
              <BoardTile key={board.id} board={board} index={index} />
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <Button variant="outline" onClick={exportAll}>
              <Download /> Back up all boards
            </Button>
            <p>
              Boards save automatically, in this browser only.{' '}
              {lastExportedAt === null
                ? 'You haven’t downloaded a backup yet.'
                : needsBackup(boards, lastExportedAt)
                  ? `You’ve made changes since your last backup on ${dateFormat.format(lastExportedAt)}.`
                  : `Everything is backed up as of ${dateFormat.format(lastExportedAt)}.`}
            </p>
          </div>
        </>
      )}
    </section>
  )
}

function BoardTile({ board, index }: { board: Board; index: number }) {
  const { copyBoard, deleteBoard } = useBoardStore()
  const { afterMenu, onOpenChangeComplete } = useAfterMenu()
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const router = useRouter()
  const [leaving, startLeaving] = useTransition()
  const { ready, total } = countCards(board)
  const name = board.name.trim() || 'Untitled board'

  async function copyCells() {
    try {
      await copyText(boardToCells(board))
      toast.success(`Copied “${name}”. Paste it into Excel or Google Sheets.`, {
        description: hasExtras(board)
          ? 'Pictures, card timers and power-up cards aren’t included. Use Download backup to keep them.'
          : undefined,
      })
    } catch {
      toast.error('Your browser blocked copying. Allow clipboard access and try again.')
    }
  }

  return (
    <li
      style={{ animationDelay: `${Math.min(index, 8) * 80}ms` }}
      className="group/tile flex flex-col gap-4 rounded-2xl border-2 border-border bg-card card-lines p-4 shadow-[0_5px_0_var(--border)] motion-safe:animate-[tile-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_backwards]"
    >
      {leaving && <Leaving />}
      <MiniBoard board={board} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-lg font-bold wrap-anywhere">{name}</h3>
          <p className="text-sm text-muted-foreground">
            {ready === total ? `All ${total} cards ready` : `${ready} of ${total} cards ready`}
          </p>
        </div>
        <DropdownMenu onOpenChangeComplete={onOpenChangeComplete}>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon" aria-label={`Options for ${name}`} />}
          >
            <EllipsisVertical />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => copyBoard(board.id)}>Duplicate</DropdownMenuItem>
            <DropdownMenuItem onClick={() => downloadBoards([board], name)}>
              Download backup
            </DropdownMenuItem>
            <DropdownMenuItem onClick={copyCells}>Copy for spreadsheet</DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => startLeaving(() => router.push(`/boards/${board.id}/print`))}
            >
              Print host sheet
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={afterMenu(() =>
                setConfirmation({
                  title: `Delete “${name}”?`,
                  description: 'This removes the board and its questions from this browser.',
                  action: 'Delete board',
                  onConfirm: () => deleteBoard(board.id),
                }),
              )}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Link
          href={`/boards/${board.id}/play`}
          aria-label={`Play ${name}`}
          className={buttonVariants({ size: 'lg' })}
        >
          <Play /> Play
        </Link>
        <Link
          href={`/boards/${board.id}`}
          aria-label={`Edit ${name}`}
          className={buttonVariants({ size: 'lg', variant: 'outline' })}
        >
          <Pencil /> Edit
        </Link>
      </div>
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
    </li>
  )
}
