import type { Metadata } from 'next'
import { Suspense } from 'react'
import { GameSetup } from '@/components/game/game-setup'

export const metadata: Metadata = { title: 'New game' }

export default function SetupPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 sm:px-8">
      <Suspense fallback={<p className="text-muted-foreground">Opening board…</p>}>
        <GameSetup />
      </Suspense>
    </main>
  )
}
