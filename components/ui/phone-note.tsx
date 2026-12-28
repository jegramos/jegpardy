import { Smartphone } from 'lucide-react'
import type { ReactNode } from 'react'

/** A tip that only phones show, held upright or sideways. */
export function PhoneNote({ children }: { children: ReactNode }) {
  return (
    <p className="hidden items-start gap-2 text-sm font-medium max-sm:flex short:flex">
      <Smartphone aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  )
}
