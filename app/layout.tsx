import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BoardStorage } from '@/components/boards/board-storage'
import { OpenInBrowser } from '@/components/boards/open-in-browser'
import { SaveFileDialog } from '@/components/boards/save-file-dialog'
import { OfflineSupport } from '@/components/offline-support'
import { Celebration } from '@/components/game/celebration'
import { Toaster } from '@/components/ui/sonner'
import { fontVariables } from './fonts'
import './globals.css'

const description = 'A quiz board game for one host, a big screen and teams with whiteboards.'

export const metadata: Metadata = {
  title: { default: 'Jegpardy', template: '%s | Jegpardy' },
  description,
  openGraph: { title: 'Jegpardy', description, siteName: 'Jegpardy', type: 'website' },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      {/* Browser extensions such as ColorZilla add attributes to <body> before React starts. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <OpenInBrowser />
        <BoardStorage />
        {children}
        <Celebration />
        <SaveFileDialog />
        <Toaster />
        <Suspense>
          <OfflineSupport />
        </Suspense>
      </body>
    </html>
  )
}
