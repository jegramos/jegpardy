import { Bungee, Figtree } from 'next/font/google'

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin', 'latin-ext'] })
const bungee = Bungee({ variable: '--font-bungee', weight: '400', subsets: ['latin', 'latin-ext'] })

/** Goes on <html>, so the styles can use both fonts. */
export const fontVariables = `${figtree.variable} ${bungee.variable}`
