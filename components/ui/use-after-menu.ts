import { useRef } from 'react'

/**
 * Runs an action once a dropdown menu has closed. A dialog that opens sooner hides the menu
 * from screen readers while it still has the keyboard focus.
 */
export function useAfterMenu() {
  const pending = useRef<(() => void) | null>(null)
  return {
    afterMenu: (action: () => void) => () => {
      pending.current = action
    },
    onOpenChangeComplete: (open: boolean) => {
      if (open) return
      const action = pending.current
      pending.current = null
      action?.()
    },
  }
}
