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

export function downloadBoards(boards: Board[], name: string) {
  downloadText(exportBoards(boards), exportFileName(name))
}
