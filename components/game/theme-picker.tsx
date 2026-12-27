'use client'

import { useGameStore, type Theme } from '@/lib/game/store'
import { cn } from '@/lib/utils'
import { celebrate } from './celebration'

const THEMES: { id: Theme; name: string; swatch: string }[] = [
  { id: 'regular', name: 'Regular', swatch: 'linear-gradient(135deg, #eaf0fb 50%, #d62a1c 50%)' },
  { id: 'newYear', name: 'New Year', swatch: 'linear-gradient(135deg, #14123f 50%, #ffcf3f 50%)' },
]

export function ThemePicker() {
  const theme = useGameStore((state) => state.theme)
  const setTheme = useGameStore((state) => state.setTheme)
  return (
    <fieldset className="flex items-center gap-1 rounded-lg bg-muted p-1">
      <legend className="sr-only">Theme</legend>
      {THEMES.map(({ id, name, swatch }) => (
        <label
          key={id}
          className={cn(
            'flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium has-focus-visible:ring-3 has-focus-visible:ring-ring',
            theme === id && 'bg-card',
          )}
        >
          <input
            type="radio"
            name="theme"
            className="sr-only"
            checked={theme === id}
            onChange={() => {
              setTheme(id)
              // Wait until the new theme's effects are listening.
              if (id === 'newYear') setTimeout(() => celebrate('small'), 50)
            }}
          />
          <span
            className="size-4 rounded-full border border-foreground/30"
            style={{ background: swatch }}
          />
          {name}
        </label>
      ))}
    </fieldset>
  )
}
