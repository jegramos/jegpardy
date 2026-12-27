import { BoardList } from '@/components/boards/board-list'
import { HomeTools, ResumeGame } from '@/components/game/home'

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-6">
        <h1 className="w-fit -rotate-1 rounded-lg border-4 border-(--route-1) bg-(--route-2) px-5 pt-2 pb-1 font-sign text-4xl text-(--route-1) sm:text-6xl">
          Jegpardy
        </h1>
        <HomeTools />
      </header>
      <ResumeGame />
      <BoardList />
    </main>
  )
}
