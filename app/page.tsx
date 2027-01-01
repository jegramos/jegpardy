import { BoardList } from '@/components/boards/board-list'
import { Hero } from '@/components/game/hero'
import { ResumeGame } from '@/components/game/home'
import { TemporaryBoards } from './jeg-boards/box' // TEMPORARY: remove

export default function Home() {
  return (
    <>
      <Hero />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-8 sm:px-8">
        <ResumeGame />
        <BoardList />
        {/* TEMPORARY: remove */}
        <TemporaryBoards />
      </main>
    </>
  )
}
