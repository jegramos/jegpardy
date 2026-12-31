'use client'

import type { ComponentProps } from 'react'
import NextLink, { useLinkStatus } from 'next/link'

/** While this is on the page, the global CSS fades what is being left and runs a progress line. */
export const Leaving = () => <span data-pending hidden />

const Status = () => useLinkStatus().pending && <Leaving />

/**
 * Use instead of `next/link` for every link between pages. The next page's loading view is normally
 * here before the tap. On a slow connection it may not be, and then this shows the tap was noticed.
 */
export default function Link({ children, ...props }: ComponentProps<typeof NextLink>) {
  return (
    <NextLink {...props}>
      {children}
      <Status />
    </NextLink>
  )
}
