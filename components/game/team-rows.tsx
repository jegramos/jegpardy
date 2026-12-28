'use client'

import { Plus, Trash2 } from 'lucide-react'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PhoneNote } from '@/components/ui/phone-note'
import { MAX_TEAMS, MIN_TEAMS } from '@/lib/game/schema'
import { newId } from '@/lib/id'
import { nextFreeColor, teamColor } from './team-color'

export type TeamRow = { key: string; id: string | null; name: string; color: number; score: number }

export function newRow(rows: TeamRow[], name = '', score = 0): TeamRow {
  return {
    key: newId(),
    id: null,
    name,
    color: nextFreeColor(rows.map((row) => row.color)),
    score,
  }
}

/** Says what to fix before the names can be used, or null when they are fine. */
export function nameProblem(rows: { name: string }[]) {
  const names = rows.map((row) => row.name.trim().toLowerCase())
  if (names.some((name) => !name)) return 'Every team needs a name.'
  if (new Set(names).size < names.length) return 'Two teams have the same name.'
  return null
}

type Props = {
  rows: TeamRow[]
  onChange: (rows: TeamRow[]) => void
  /** Shows score fields, for fixing scores during a game. */
  withScores?: boolean
}

export function TeamRows({ rows, onChange, withScores = false }: Props) {
  const list = useRef<HTMLUListElement>(null)
  const edit = (key: string, change: Partial<TeamRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...change } : row)))

  function add() {
    if (rows.length >= MAX_TEAMS) return
    // Late teams start level with whoever is last, so they have a chance.
    onChange([
      ...rows,
      newRow(rows, '', withScores ? Math.min(...rows.map((row) => row.score)) : 0),
    ])
    requestAnimationFrame(() =>
      list.current?.querySelector<HTMLInputElement>('li:last-child input')?.focus(),
    )
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <ul ref={list} className="flex w-full flex-col gap-2">
        {rows.map((row, index) => (
          <li key={row.key} style={teamColor(row.color)} className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Change the colour of ${row.name.trim() || `team ${index + 1}`}`}
              title="Change colour"
              onClick={() =>
                edit(row.key, {
                  color: nextFreeColor(
                    rows.filter((other) => other !== row).map((other) => other.color),
                    row.color,
                  ),
                })
              }
              className="size-9 shrink-0 rounded-full border-2 border-foreground/20 bg-(--team) outline-none focus-visible:ring-3 focus-visible:ring-ring"
            />
            <Input
              value={row.name}
              maxLength={40}
              placeholder={`Team ${index + 1} name`}
              aria-label={`Team ${index + 1} name`}
              className="h-11 text-lg font-bold [--frame:var(--team)]"
              // Typing replaces the old name, so filling in teams needs no deleting.
              onFocus={(event) => event.target.select()}
              onChange={(event) => edit(row.key, { name: event.target.value })}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                const inputs = list.current?.querySelectorAll<HTMLInputElement>(
                  'li > input:first-of-type',
                )
                if (index < rows.length - 1) inputs?.[index + 1].focus()
                else if (row.name.trim()) add()
              }}
            />
            {withScores && (
              <Input
                inputMode="numeric"
                value={row.score}
                aria-label={`Score for team ${index + 1}`}
                className="h-11 w-24 shrink-0 px-1.5 text-center font-sign font-normal [--frame:var(--team)]"
                onFocus={(event) => event.target.select()}
                onChange={(event) =>
                  edit(row.key, {
                    score: Number(event.target.value.replace(/\D/g, '').slice(0, 7)),
                  })
                }
              />
            )}
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={`Remove ${row.name.trim() || `team ${index + 1}`}`}
              disabled={rows.length <= MIN_TEAMS}
              onClick={() => onChange(rows.filter((other) => other !== row))}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" size="lg" disabled={rows.length >= MAX_TEAMS} onClick={add}>
        <Plus /> Add team
      </Button>
      {rows.length > 6 && (
        <PhoneNote>
          More than 6 teams gets hard to see on a phone. A laptop or TV works better.
        </PhoneNote>
      )}
    </div>
  )
}
