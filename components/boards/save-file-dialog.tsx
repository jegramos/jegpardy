'use client'

import { Copy, Share } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import {
  copyText,
  shareableFile,
  systemBrowserLink,
  usePendingSave,
  type PendingSave,
} from './download'

const close = () => usePendingSave.setState({ pending: null })

/** Saves an export where downloads don't work, such as in Messenger's built-in browser. */
export function SaveFileDialog() {
  const pending = usePendingSave((state) => state.pending)
  // Keeps the buttons in place while the dialog fades out.
  const [shown, setShown] = useState<PendingSave | null>(pending)
  if (pending && pending !== shown) setShown(pending)

  return (
    <Dialog open={pending !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="gap-4 p-6 text-base">
        <DialogTitle className="font-sign text-xl leading-tight font-normal">
          Save your backup
        </DialogTitle>
        <DialogDescription className="text-base">
          This app’s built-in browser can’t download files. Share the file to save it, or copy it
          and paste it into Jegpardy later.
        </DialogDescription>
        {shown && <SaveButtons save={shown} />}
        <OpenElsewhere />
      </DialogContent>
    </Dialog>
  )
}

function SaveButtons({ save }: { save: PendingSave }) {
  const file = shareableFile(save.text, save.fileName)

  async function share() {
    if (!file) return
    try {
      // Called straight from the tap, which sharing needs.
      await navigator.share({ files: [file], title: file.name })
      save.onSaved?.()
      close()
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast.error('Sharing didn’t work here. Copy the text instead.')
    }
  }

  async function copy() {
    try {
      await copyText(save.text)
      close()
      toast.success('Copied', {
        description:
          'To bring the boards back, choose Paste from a spreadsheet in Jegpardy and paste it there.',
      })
    } catch {
      toast.error('This browser blocked copying. Open the page in Safari or Chrome to download it.')
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      {file && (
        <Button size="lg" className="flex-1" onClick={share}>
          <Share /> Share file
        </Button>
      )}
      <Button size="lg" variant="outline" className="flex-1" onClick={copy}>
        <Copy /> Copy as text
      </Button>
    </div>
  )
}

function OpenElsewhere() {
  const link = typeof window === 'undefined' ? null : systemBrowserLink(window.location.href)
  return (
    <p className="text-sm text-muted-foreground">
      To download files normally,{' '}
      {link ? (
        <a href={link} className="font-medium text-foreground underline underline-offset-3">
          open this page in your phone’s browser
        </a>
      ) : (
        'open this page in Safari or Chrome from the browser’s menu'
      )}
      . Boards saved here don’t move across on their own, so bring them with Share or Copy first.
    </p>
  )
}
