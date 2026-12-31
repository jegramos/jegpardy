import { PageLoading } from '@/components/page-loading'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BoardEditor } from '@/components/boards/board-editor'

export const metadata: Metadata = { title: 'Edit board' }

export default function BoardPage() {
  return (
    <main className="flex w-full flex-1 flex-col px-4 py-5 sm:px-6">
      <Suspense fallback={<PageLoading shape="editor" />}>
        <BoardEditor />
      </Suspense>
    </main>
  )
}
