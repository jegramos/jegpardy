import { Check, X } from 'lucide-react'

/** The big screen and How to play both read these, so they always say the same thing. */
export const finalRules = (hasTopic: boolean) => [
  {
    title: 'Bet',
    text: hasTopic
      ? 'Check the topic and secretly write your bet.'
      : 'Secretly write your bet before you see the question.',
  },
  { title: 'Answer', text: 'Write your answer under your bet.' },
  {
    title: 'Boards up!',
    text: 'A right answer adds your bet to your score. A wrong one takes it away.',
  },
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
