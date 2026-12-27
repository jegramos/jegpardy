import type { Metadata } from 'next'
import { Bungee, Figtree } from 'next/font/google'
import { BoardStorage } from '@/components/boards/board-storage'
import { Celebration } from '@/components/game/celebration'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin', 'latin-ext'] })
const bungee = Bungee({ variable: '--font-bungee', weight: '400', subsets: ['latin', 'latin-ext'] })

export const metadata: Metadata = {
  title: { default: 'Jegpardy', template: '%s | Jegpardy' },
  description: 'A quiz board game for one host, a big screen and teams with whiteboards.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${figtree.variable} ${bungee.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <BoardStorage />
        {children}
        <Celebration />
        <Toaster />
      </body>
    </html>
  )
}
