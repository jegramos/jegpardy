// TEMPORARY: remove this folder, its lines in app/page.tsx and the JEG_BOARDS setting on Vercel.
import { createHash } from 'node:crypto'

/** Scrambled, so reading this public code doesn't give the word away. */
const WORD = '13b623dcc54a87a22241c9fbd5ae0a4f41a7420e0bbd18571dd702759beab60b'

/** Hands over Jeg's boards. They live in a Vercel setting, because they contain the answers. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  const typed = body && typeof body === 'object' && 'word' in body ? String(body.word) : ''
  const word = typed.toLowerCase().replace(/\s/g, '')
  if (createHash('sha256').update(word).digest('hex') !== WORD) {
    return new Response(null, { status: 403 })
  }
  const boards = process.env.JEG_BOARDS
  if (!boards) return new Response(null, { status: 503 })
  return new Response(boards, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

/** Only on this check branch: a fingerprint to compare with the sheet, never the text. */
export async function GET() {
  const text = process.env.JEG_BOARDS ?? ''
  const hash = (part: string) => createHash('sha256').update(part).digest('hex')
  return Response.json({ all: hash(text), lines: text.split('\n').map((l) => hash(l).slice(0, 6)) })
}
