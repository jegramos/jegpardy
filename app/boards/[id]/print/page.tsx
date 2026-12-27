import type { Metadata } from 'next'
import { Suspense } from 'react'
import { HostSheet } from '@/components/boards/host-sheet'

export const metadata: Metadata = { title: 'Host sheet' }

export default function HostSheetPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 bg-white px-6 py-6 text-black">
      <Suspense fallback={<p>Opening board…</p>}>
        <HostSheet />
      </Suspense>
    </main>
  )
}
