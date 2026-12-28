'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { countCards } from '@/lib/boards/board'
import { boardFromPaste, FINAL_ROW, SHEET_COLUMNS, TOPIC_COLUMN } from '@/lib/boards/paste'
import { useBoardStore } from '@/lib/boards/store'
import { importBoards } from '@/lib/boards/transfer'
import { useStorageStatus } from '@/lib/storage'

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
        {/* Seven columns don’t fit a phone, so the example scrolls on its own. */}
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                {[...SHEET_COLUMNS, TOPIC_COLUMN].map((name) => (
                  <th key={name} className="py-1 pr-3">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                [
                  'Kain na!',
                  'Anong ulam ang…',
                  'Adobo',
                  '100',
                  'May toyo at suka',
                  'Paborito ng marami',
                  '',
                ],
                [FINAL_ROW, 'Anong taon…', '1898', '', '', '', 'Kasaysayan'],
              ].map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td key={index} className="py-1 pr-3">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">
          Points, hints and fun facts are optional. For a final question, write “{FINAL_ROW}” as the
          category. Teams see its {TOPIC_COLUMN.toLowerCase()} before they bet, and you can leave
          that column out. If you copied a backup as text, you can paste that here too.
        </p>
        {open && <PasteForm onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function PasteForm({ onClose }: { onClose: () => void }) {
  const addImported = useBoardStore((state) => state.addImported)
  const router = useRouter()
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
    if (count === 1) router.push(`/boards/${backup.boards[0].id}`)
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
        router.push(`/boards/${result.board.id}`)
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
        <Button size="lg" type="submit" disabled={!(backup ?? result)?.ok}>
          {backup ? 'Add boards' : 'Create board'}
        </Button>
      </div>
    </form>
  )
}
