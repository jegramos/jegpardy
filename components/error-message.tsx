'use client'

import { useEffect } from 'react'
import { FullPageMessage } from './full-page-message'
import { Button } from './ui/button'

/** Loads the whole page again, because the app itself may be what broke. */
function reloadAtHome() {
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign('/')
}

const RELOADED_KEY = 'jegpardy:reloaded-at'

/** Part of the app didn't download, on weak Wi-Fi or just after an update. A reload fetches it. */
function reloadIfAFileWasMissing(error: unknown) {
  if (!(error instanceof Error)) return
  if (!/chunk|module script|imported module/i.test(`${error.name} ${error.message}`)) return
  try {
    // Only once a minute, so a file that stays missing can't keep reloading the page.
    if (Date.now() - Number(sessionStorage.getItem(RELOADED_KEY)) < 60_000) return
    sessionStorage.setItem(RELOADED_KEY, String(Date.now()))
  } catch {
    return
  }
  window.location.reload()
}

export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
    reloadIfAFileWasMissing(error)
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
