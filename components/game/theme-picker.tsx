'use client'

import { useGameStore, type Theme } from '@/lib/game/store'
import { cn } from '@/lib/utils'
import { celebrate } from './celebration'

const THEMES: { id: Theme; name: string; swatch: string }[] = [
  { id: 'regular', name: 'Classic', swatch: 'linear-gradient(135deg, #eaf0fb 50%, #1f4fe0 50%)' },
  {
    id: 'christmas',
    name: 'Christmas',
    swatch: 'linear-gradient(135deg, #cd241d 60%, #0e3325 60%)',
  },
  { id: 'newYear', name: 'New Year', swatch: 'linear-gradient(135deg, #14123f 50%, #ffcf3f 50%)' },
]

export function ThemePicker() {
  const theme = useGameStore((state) => state.theme)
  const setTheme = useGameStore((state) => state.setTheme)
  return (
    <fieldset className="flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-lg bg-muted p-1 text-foreground min-[400px]:gap-1">
      <legend className="sr-only">Theme</legend>
      {THEMES.map(({ id, name, swatch }) => (
        <label
          key={id}
          className={cn(
            'flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1.5 text-sm font-medium whitespace-nowrap has-focus-visible:ring-3 has-focus-visible:ring-ring min-[400px]:gap-2 min-[400px]:px-3',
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
              if (id !== 'regular') setTimeout(() => celebrate('small'), 50)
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
