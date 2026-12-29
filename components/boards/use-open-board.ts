'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useTransition } from 'react'

/** Opens boards in the editor. `opening` is true while the editor is still loading. */
export function useOpenBoard() {
  const router = useRouter()
  const [opening, startOpening] = useTransition()

  // Links load the editor only once they scroll into view, so a click on “New board” could
  // wait for the server. Every board shares one editor, so any address loads it for all.
  useEffect(() => router.prefetch('/boards/new'), [router])

  return {
    opening,
    openBoard: (id: string) => startOpening(() => router.push(`/boards/${id}`)),
  }
}
