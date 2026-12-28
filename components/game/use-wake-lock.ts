import { useEffect } from 'react'

/** Stops the screen from dimming or locking while teams think. */
export function useWakeLock() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let left = false

    async function request() {
      if (document.visibilityState !== 'visible' || (lock && !lock.released)) return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (left) await next.release()
        else lock = next
      } catch {
        // Refused, for example on low battery. The screen then behaves as usual.
      }
    }

    request()
    // The browser drops the lock whenever the tab is hidden.
    document.addEventListener('visibilitychange', request)
    return () => {
      left = true
      document.removeEventListener('visibilitychange', request)
      lock?.release()
    }
  }, [])
}
