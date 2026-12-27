import { create } from 'zustand'
import type { StateStorage } from 'zustand/middleware'

/** True while the browser refuses to save, for example because storage is full. */
export const useStorageStatus = create(() => ({ saveFailed: false }))

export const browserStorage: StateStorage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value)
      useStorageStatus.setState({ saveFailed: false })
    } catch {
      useStorageStatus.setState({ saveFailed: true })
    }
  },
  removeItem: (key) => localStorage.removeItem(key),
}
