import { create } from 'zustand'
import { exportBoards, exportFileName } from '@/lib/boards/transfer'
import type { Board } from '@/lib/boards/schema'

/**
 * Browsers built into apps (Messenger, Facebook, Instagram and the like) ignore download links,
 * above all on iPhone, so the file has to leave by sharing or copying instead.
 */
const IN_APP_BROWSER =
  /FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Bytedance|Snapchat|LinkedInApp|Twitter/i

export function isInAppBrowser() {
  return typeof navigator !== 'undefined' && IN_APP_BROWSER.test(navigator.userAgent)
}

/** A link that leaves the built-in browser for the phone's own, or null where none is known. */
export function systemBrowserLink(href: string): string | null {
  if (typeof navigator === 'undefined') return null
  const url = new URL(href)
  // iOS 17 and later open these in Safari.
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return `x-safari-${url.href}`
  if (/Android/.test(navigator.userAgent)) {
    const scheme = url.protocol.replace(':', '')
    return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=${scheme};end`
  }
  return null
}

export type PendingSave = { text: string; fileName: string; onSaved?: () => void }

/** A file waiting for the host to share or copy it, where downloading doesn't work. */
export const usePendingSave = create<{ pending: PendingSave | null }>(() => ({ pending: null }))

export function downloadText(text: string, fileName: string, onSaved?: () => void) {
  if (isInAppBrowser()) {
    usePendingSave.setState({ pending: { text, fileName, onSaved } })
    return
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Give the browser time to start the download before the link stops working.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  onSaved?.()
}

/** A file the system share sheet accepts, or null where sharing files isn't possible. */
export function shareableFile(text: string, fileName: string): File | null {
  if (typeof navigator === 'undefined' || !navigator.canShare) return null
  const json = new File([text], fileName, { type: 'application/json' })
  if (navigator.canShare({ files: [json] })) return json
  // Some browsers only share plain text files. Import accepts these too.
  const plain = new File([text], fileName.replace(/\.json$/, '.txt'), { type: 'text/plain' })
  return navigator.canShare({ files: [plain] }) ? plain : null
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

export function downloadBoards(boards: Board[], name: string, onSaved?: () => void) {
  downloadText(exportBoards(boards), exportFileName(name), onSaved)
}
