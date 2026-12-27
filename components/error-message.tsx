'use client'

import { useEffect } from 'react'
import { FullPageMessage } from './full-page-message'
import { Button } from './ui/button'

/** Loads the whole page again, because the app itself may be what broke. */
function reloadAtHome() {
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign('/')
}

export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <FullPageMessage
      tiles="OOPS"
      title="Something went wrong"
      text="Your boards and scores are still saved in this browser. Try again first. If that doesn’t work, go to your boards and resume the game from there."
    >
      <Button size="lg" onClick={retry}>
        Try again
      </Button>
      <Button size="lg" variant="outline" onClick={reloadAtHome}>
        Go to your boards
      </Button>
    </FullPageMessage>
  )
}
