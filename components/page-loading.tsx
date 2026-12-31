import { cn } from '@/lib/utils'

const bar = 'rounded-xl bg-foreground/12'
const list = (length: number) => Array.from({ length }, (_, index) => index)

const shapes = {
  /** The boards on the home page. */
  boards: (
    <div className="flex flex-col gap-6">
      <div className={cn(bar, 'h-9 w-48')} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list(3).map((index) => (
          <div key={index} className={cn(bar, 'h-72 rounded-2xl')} />
        ))}
      </div>
    </div>
  ),
  editor: (
    <div className="flex flex-col gap-4">
      <div className={cn(bar, 'h-11 w-2/3 max-w-md')} />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {list(20).map((index) => (
          <div key={index} className={cn(bar, 'h-20', index % 5 > 2 && 'max-sm:hidden')} />
        ))}
      </div>
    </div>
  ),
  setup: (
    <div className="flex flex-col gap-8">
      <div className={cn(bar, 'h-10 w-2/3 max-w-md')} />
      <div className="grid gap-8 lg:grid-cols-2">
        {list(2).map((side) => (
          <div key={side} className="flex flex-col gap-4">
            <div className={cn(bar, 'h-7 w-40')} />
            {list(3).map((index) => (
              <div key={index} className={cn(bar, 'h-11')} />
            ))}
          </div>
        ))}
      </div>
    </div>
  ),
  sheet: (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-5">
      <div className={cn(bar, 'h-9 w-1/2')} />
      {list(6).map((index) => (
        <div key={index} className={cn(bar, 'h-14')} />
      ))}
    </div>
  ),
  /** The board and the scores, filling the screen like the game does. */
  game: (
    <div className="flex h-dvh flex-col gap-3 p-3">
      <div className={cn(bar, 'h-11 w-full')} />
      <div className="grid min-h-0 flex-1 grid-cols-5 grid-rows-6 gap-2">
        {list(30).map((index) => (
          <div key={index} className={bar} />
        ))}
      </div>
      <div className="flex gap-2">
        {list(3).map((index) => (
          <div key={index} className={cn(bar, 'h-16 flex-1 short:h-8')} />
        ))}
      </div>
    </div>
  ),
}

/** The outline of a page, shown while its content is on the way. */
export function PageLoading({ shape }: { shape: keyof typeof shapes }) {
  return (
    <div role="status" className="w-full">
      <span className="sr-only">Loading…</span>
      <div aria-hidden className="motion-safe:animate-pulse">
        {shapes[shape]}
      </div>
    </div>
  )
}
