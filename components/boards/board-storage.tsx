'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'
import { importBoards } from '@/lib/boards/transfer'
import { STORAGE_KEY, UNREADABLE_KEY, useBoardStore } from '@/lib/boards/store'
import { GAME_KEY, useGameStore } from '@/lib/game/store'
import { useStorageStatus } from '@/lib/storage'
import { Button } from '@/components/ui/button'
import { downloadText } from './download'

/** Adds boards from the private `seeds` folder when the app runs on the host's computer. */
async function loadSeeds() {
  try {
    const response = await fetch('/seeds')
    const files = z.array(z.string()).parse(await response.json())
    const results = files.map(importBoards)
    useBoardStore.getState().addSeeds(results.flatMap((result) => (result.ok ? result.boards : [])))
    for (const result of results) {
      if (!result.ok) toast.error(`A file in the seeds folder couldn’t be added. ${result.error}`)
    }
  } catch {
    // Optional: the game works without them.
  }
}

/** Loads saved boards, keeps open tabs in step, and warns when saving goes wrong. */
export function BoardStorage() {
  const saveFailed = useStorageStatus((state) => state.saveFailed)
  const foundUnreadable = useBoardStore((state) => state.foundUnreadable)

  const theme = useGameStore((state) => state.theme)
  const ready = useBoardStore((state) => state.ready)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (!ready) return
    void loadSeeds()
  }, [ready])

  useEffect(() => {
    void useBoardStore.persist.rehydrate()
    void useGameStore.persist.rehydrate()

    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY && event.newValue) void useBoardStore.persist.rehydrate()
      if (event.key === GAME_KEY && event.newValue) void useGameStore.persist.rehydrate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  if (!saveFailed && !foundUnreadable) return null

  return (
    <div role="alert" className="flex flex-col gap-2 bg-(--route-1) px-5 py-3 text-(--route-1-ink)">
      {saveFailed && (
        <p>
          Your latest changes aren’t saved because this browser’s storage is full or blocked.
          Download a backup of your boards before closing this tab.
        </p>
      )}
      {foundUnreadable && (
        <div className="flex flex-wrap items-center gap-3">
          <p>Your saved boards couldn’t be opened. The original data has been kept.</p>
          <Button
            variant="panel-secondary"
            onClick={() =>
              downloadText(
                localStorage.getItem(UNREADABLE_KEY) ?? '',
                'jegpardy-original-data.json',
              )
            }
          >
            Download original data
          </Button>
        </div>
      )}
    </div>
  )
}
