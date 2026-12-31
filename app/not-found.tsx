import type { Metadata } from 'next'
import Link from '@/components/link'
import { FullPageMessage } from '@/components/full-page-message'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <FullPageMessage
      tiles="404"
      title="There’s no page here"
      text="Check the link for typos. Your boards and any saved game are on the home page."
    >
      <Link href="/" className={buttonVariants({ size: 'lg' })}>
        Go to your boards
      </Link>
    </FullPageMessage>
  )
}
