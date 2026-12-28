'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Tells the service worker what this page uses, so it can be refreshed without a connection. */
export function OfflineSupport() {
  const pathname = usePathname()

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(({ active }) => {
        const files = performance
          .getEntriesByType('resource')
          .map((entry) => new URL(entry.name))
          .filter((url) => url.origin === location.origin)
          .map((url) => url.pathname)
          .filter((path) => path.startsWith('/_next/static/'))
        active?.postMessage({ urls: [pathname, ...files] })
      })
      // Some built-in browsers refuse service workers. The game works without one.
      .catch(() => {})
  }, [pathname])

  return null
}
