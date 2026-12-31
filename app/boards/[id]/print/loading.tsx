import { PageLoading } from '@/components/page-loading'

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 bg-white px-6 py-6 text-black">
      <PageLoading shape="sheet" />
    </main>
  )
}
