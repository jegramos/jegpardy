import { Check, X } from 'lucide-react'

/** The big screen and How to play both read these, so they always say the same thing. */
export const finalRules = (hasTopic: boolean) => [
  {
    title: 'Bet',
    text: hasTopic
      ? 'You only see the topic. How sure are you? Secretly write how many points you bet.'
      : 'Secretly write how many points you bet, before you see the question.',
  },
  { title: 'Answer', text: 'When the question shows, write your answer under your bet.' },
  { title: 'Boards up!', text: 'Right? You win what you bet. Wrong? You lose what you bet.' },
]

export function FinalExample() {
  return (
    <>
      Say you have 1000 and bet 400.
      {/* One group, so a narrow screen never splits the two results. */}
      <span className="flex gap-2">
        <span className="flex items-center gap-2 rounded-xl bg-[#08794a] px-3 py-1 text-white">
          <Check aria-hidden className="size-[1.1em]" strokeWidth={4} /> Right: 1400
        </span>
        <span className="flex items-center gap-2 rounded-xl bg-[#c4210f] px-3 py-1 text-white">
          <X aria-hidden className="size-[1.1em]" strokeWidth={4} /> Wrong: 600
        </span>
      </span>
    </>
  )
}
