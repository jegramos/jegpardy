'use client'

import { ExternalLink, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { isInAppBrowser, systemBrowserLink } from './download'

const DISMISSED_KEY = 'jegpardy:open-in-browser-dismissed'

/** In Messenger and similar apps, offers to move the game to the phone's own browser. */
export function OpenInBrowser() {
  const [link, setLink] = useState<string | null>(null)

  useEffect(() => {
    if (!isInAppBrowser() || sessionStorage.getItem(DISMISSED_KEY)) return
    // The user agent is only known in the browser, so this waits until after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLink(systemBrowserLink(window.location.href))
  }, [])

  if (!link) return null
  const ios = link.startsWith('x-safari-')

  return (
    <div
      role="region"
      aria-label="Open in your browser"
      className="relative flex flex-wrap items-center justify-center gap-x-3 gap-y-2 bg-foreground px-12 py-2.5 text-center text-sm text-background"
    >
      <p>Downloads and backups work best in {ios ? 'Safari' : 'your browser'}.</p>
      <a href={link} className={buttonVariants({ size: 'sm', variant: 'secondary' })}>
        <ExternalLink /> Open in {ios ? 'Safari' : 'browser'}
      </a>
      <button
        type="button"
        aria-label="Hide this"
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-2 opacity-80 hover:opacity-100"
        onClick={() => {
          sessionStorage.setItem(DISMISSED_KEY, '1')
          setLink(null)
        }}
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
