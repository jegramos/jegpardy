'use client'

import { ErrorMessage } from '@/components/error-message'
import { fontVariables } from './fonts'
import './globals.css'

/** Shown when the root layout itself breaks, so it needs its own document. */
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Something went wrong | Jegpardy</title>
        <ErrorMessage {...props} />
      </body>
    </html>
  )
}
