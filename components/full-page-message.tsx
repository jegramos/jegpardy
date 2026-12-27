import type { ReactNode } from 'react'
import { LetterTiles } from './game/letter-tiles'

/** A whole page that says what went wrong and offers a way back. */
export function FullPageMessage({
  tiles,
  title,
  text,
  children,
}: {
  tiles: string
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-5 py-10 text-center">
      <LetterTiles text={tiles} />
      <h1 className="mt-3 text-3xl font-extrabold text-balance">{title}</h1>
      <p className="max-w-lg text-lg text-pretty text-muted-foreground">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </main>
  )
}
