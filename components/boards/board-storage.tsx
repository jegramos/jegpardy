'use client'

import { useEffect } from 'react'
import { STORAGE_KEY, UNREADABLE_KEY, useBoardStore } from '@/lib/boards/store'
import { Button } from '@/components/ui/button'
import { downloadText } from './download'

/** Loads saved boards, keeps open tabs in step, and warns when saving goes wrong. */
export function BoardStorage() {
  const saveFailed = useBoardStore((state) => state.saveFailed)
  const foundUnreadable = useBoardStore((state) => state.foundUnreadable)

  useEffect(() => {
    void useBoardStore.persist.rehydrate()

    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY && event.newValue) void useBoardStore.persist.rehydrate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  if (!saveFailed && !foundUnreadable) return null

  return (
    <div role="alert" className="flex flex-col gap-2 bg-destructive px-5 py-3 text-white">
      {saveFailed && (
        <p>
          Your latest changes aren’t saved because this browser’s storage is full or blocked. Export
          your boards before closing this tab.
        </p>
      )}
      {foundUnreadable && (
        <div className="flex flex-wrap items-center gap-3">
          <p>Your saved boards couldn’t be opened. The original data has been kept.</p>
          <Button
            variant="secondary"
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
