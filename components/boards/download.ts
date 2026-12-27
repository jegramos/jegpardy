import { exportBoards, exportFileName } from '@/lib/boards/transfer'
import type { Board } from '@/lib/boards/schema'

export function downloadText(text: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Give the browser time to start the download before the link stops working.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Copies text, also on plain http addresses, where the clipboard API is missing. */
export async function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text)
  let copied = false
  const onCopy = (event: ClipboardEvent) => {
    event.preventDefault()
    event.stopImmediatePropagation()
    event.clipboardData?.setData('text/plain', text)
    copied = true
  }
  document.addEventListener('copy', onCopy, true)
  document.execCommand('copy')
  document.removeEventListener('copy', onCopy, true)
  if (!copied) throw new Error('The browser blocked copying.')
}

export function downloadBoards(boards: Board[], name: string) {
  downloadText(exportBoards(boards), exportFileName(name))
}
