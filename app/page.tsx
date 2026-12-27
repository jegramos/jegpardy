import { BoardList } from '@/components/boards/board-list'

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-5 py-10 sm:px-8">
      <h1 className="w-fit -rotate-1 rounded-lg border-4 border-(--route-1) bg-(--route-2) px-5 pt-2 pb-1 font-sign text-4xl text-(--route-1) sm:text-6xl">
        Jegpardy
      </h1>
      <BoardList />
    </main>
  )
}
