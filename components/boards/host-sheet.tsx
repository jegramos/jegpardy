'use client'

import { PageLoading } from '@/components/page-loading'
import { Printer } from 'lucide-react'
import Link from '@/components/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { cardStatus } from '@/lib/boards/board'
import { useBoardStore } from '@/lib/boards/store'
import { POWER_UPS } from '@/lib/game/power-ups'

/** Everything a host needs to run the game with paper and a real die. */
export function HostSheet() {
  const { id } = useParams<{ id: string }>()
  const ready = useBoardStore((state) => state.ready)
  const board = useBoardStore((state) => state.boards.find((item) => item.id === id))

  if (!ready) return <PageLoading shape="sheet" />
  if (!board) return <p>This board isn’t in this browser.</p>

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4 print:hidden">
        <Button size="lg" onClick={() => window.print()}>
          <Printer /> Print
        </Button>
        <Link href="/" className="underline">
          Back to your boards
        </Link>
        <p>For playing without a screen. It shows the answers, so keep it to yourself.</p>
      </div>
      <h1 className="text-2xl font-bold">{board.name.trim() || 'Untitled board'}</h1>
      {board.columns.map((column, index) => (
        <section key={column.id} className="break-inside-avoid">
          <h2 className="border-b-2 border-black text-lg font-bold">
            {column.category.trim() || `Category ${index + 1}`}
          </h2>
          <ol>
            {column.cards.map((card, row) =>
              cardStatus(card) !== 'ready' ? null : (
                <li
                  key={row}
                  className="grid grid-cols-[1.25rem_3.5rem_1fr] gap-2 border-b border-black/20 py-1.5"
                >
                  <span aria-hidden className="mt-1 size-4 border border-black" />
                  <strong>{card.points}</strong>
                  <span>
                    <span className="whitespace-pre-line">{card.question}</span>
                    <br />
                    <strong className="whitespace-pre-line">{card.answer}</strong>
                    {card.hint && ` (Hint: ${card.hint})`}
                    {card.powerUp && ' (Power-up)'}
                    {card.fact && <span className="block">Fun fact: {card.fact}</span>}
                  </span>
                </li>
              ),
            )}
          </ol>
        </section>
      ))}
      {board.final?.question && (
        <section className="break-inside-avoid">
          <h2 className="border-b-2 border-black text-lg font-bold">Final question</h2>
          {board.final.topic?.trim() && (
            <p className="pt-1.5">Say the topic before teams bet: {board.final.topic}</p>
          )}
          <p className="py-1.5">
            {board.final.question}
            <br />
            <strong>{board.final.answer}</strong>
            {board.final.fact && <span className="block">Fun fact: {board.final.fact}</span>}
          </p>
        </section>
      )}
      <section className="break-inside-avoid">
        <h2 className="border-b-2 border-black text-lg font-bold">Power-ups</h2>
        <p className="py-1.5">
          Use one on about 1 in 5 cards. Pick a team that got the card right and have it roll a die.
        </p>
        <ol>
          {POWER_UPS.map(({ roll, name, rule }) => (
            <li key={roll}>
              <strong>
                {roll}. {name}.
              </strong>{' '}
              {rule}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
