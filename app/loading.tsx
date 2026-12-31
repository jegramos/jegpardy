import { PageLoading } from '@/components/page-loading'

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8">
      <PageLoading shape="boards" />
    </main>
  )
}
