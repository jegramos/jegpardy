'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { countCards } from '@/lib/boards/board'
import { boardFromPaste, FINAL_ROW } from '@/lib/boards/paste'
import { useBoardStore } from '@/lib/boards/store'
import { importBoards } from '@/lib/boards/transfer'
import { useStorageStatus } from '@/lib/storage'
import { SheetExample } from './sheet-example'
import { useOpenBoard } from './use-open-board'

type Props = { open: boolean; onClose: () => void }

export function PasteDialog({ open, onClose }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[92dvh] gap-4 overflow-y-auto p-6 text-base sm:max-w-2xl">
        <DialogTitle className="font-sign text-xl leading-tight font-normal sm:text-2xl">
          Paste from a spreadsheet
        </DialogTitle>
        <DialogDescription className="text-base">
          In Google Sheets or Excel, put one question on each row like this. Then copy the cells and
          paste them below.
        </DialogDescription>
        <SheetExample />
        <p>
          <strong>Adding a final question?</strong> Write “{FINAL_ROW}” in its category cell, like
          the yellow row. Teams see its topic before they bet.
        </p>
        <p className="text-sm text-muted-foreground">
          Points, hints, fun facts and the topic are optional. If you copied a backup as text, you
          can paste that here too.
        </p>
        {open && <PasteForm onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function PasteForm({ onClose }: { onClose: () => void }) {
  const addImported = useBoardStore((state) => state.addImported)
  const { opening, openBoard } = useOpenBoard()
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  // A backup copied as text is a whole file, not spreadsheet cells.
  const backup = text.trim().startsWith('{') ? importBoards(text) : null
  const result = backup
    ? null
    : text.trim()
      ? boardFromPaste(text, name.trim() || 'Pasted board')
      : null

  function addBackup() {
    if (!backup?.ok) return
    addImported(backup.boards)
    const count = backup.boards.length
    const what = count === 1 ? `“${backup.boards[0].name}”` : `${count} boards`
    if (!useStorageStatus.getState().saveFailed) toast.success(`Restored and saved ${what}`)
    if (count === 1) openBoard(backup.boards[0].id)
    else onClose()
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (backup) return addBackup()
        if (!result?.ok) return
        addImported([result.board])
        if (!useStorageStatus.getState().saveFailed) {
          toast.success(`Created and saved “${result.board.name}”`)
        }
        openBoard(result.board.id)
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="paste-name">Board name</Label>
        <Input
          id="paste-name"
          value={name}
          maxLength={200}
          placeholder="Pasted board"
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="paste-cells">Cells</Label>
        <Textarea
          id="paste-cells"
          value={text}
          autoFocus
          className="field-sizing-fixed h-40 whitespace-pre"
          onChange={(event) => setText(event.target.value)}
        />
      </div>
      <div className="flex items-center justify-between gap-4">
        <p
          role="status"
          className={(result ?? backup)?.ok === false ? 'text-destructive' : undefined}
        >
          {backup &&
            (backup.ok
              ? `Found ${backup.boards.length} ${backup.boards.length === 1 ? 'board' : 'boards'} in this backup.`
              : backup.error)}
          {result &&
            (result.ok
              ? `Found ${countCards(result.board).ready} questions in ${result.board.columns.length} ${result.board.columns.length === 1 ? 'category' : 'categories'}${result.board.final ? ', and a final question' : ''}${result.board.final?.topic ? ` about “${result.board.final.topic}”` : ''}.`
              : result.error)}
        </p>
        <Button size="lg" type="submit" disabled={!(backup ?? result)?.ok || opening}>
          {opening ? 'Opening…' : backup ? 'Add boards' : 'Create board'}
        </Button>
      </div>
    </form>
  )
}
