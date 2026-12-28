'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import type { Team } from '@/lib/game/schema'
import { useGameStore } from '@/lib/game/store'
import { nameProblem, TeamRows, type TeamRow } from './team-rows'

type Props = { open: boolean; teams: Team[]; onClose: () => void }

export function TeamsDialog({ open, teams, onClose }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] gap-4 overflow-y-auto p-6 text-base sm:max-w-lg">
        <DialogTitle className="font-sign text-xl leading-tight font-normal sm:text-2xl">
          Teams and scores
        </DialogTitle>
        <DialogDescription>
          Fix a score, rename a team, or add one that arrived late. You can undo this.
        </DialogDescription>
        {open && <TeamsForm teams={teams} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function TeamsForm({ teams, onClose }: Omit<Props, 'open'>) {
  const act = useGameStore((state) => state.act)
  const [rows, setRows] = useState<TeamRow[]>(() =>
    teams.map(({ id, name, color, score }) => ({ key: id, id, name, color, score })),
  )
  const problem = nameProblem(rows)
  return (
    <>
      <TeamRows rows={rows} onChange={setRows} withScores />
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="mr-auto text-sm text-destructive">
          {problem}
        </p>
        <Button size="lg" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          size="lg"
          disabled={problem !== null}
          onClick={() => {
            act({ type: 'editTeams', teams: rows })
            onClose()
          }}
        >
          Save changes
        </Button>
      </div>
    </>
  )
}
