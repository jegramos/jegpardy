import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { connection } from 'next/server'

/**
 * Serves the board files in the private `seeds` folder on the host's own computer.
 * Git ignores that folder and builds leave it out, so a deployed site has nothing to serve.
 * The check for Vercel is a second lock, because these files contain the answers.
 */
export async function GET() {
  // Read the folder on each visit. Otherwise the build would keep its own copy of the answers.
  await connection()
  if (process.env.VERCEL) return Response.json([])
  const folder = join(process.cwd(), 'seeds')
  try {
    const names = (await readdir(folder)).filter((name) => name.endsWith('.json')).sort()
    return Response.json(await Promise.all(names.map((name) => readFile(join(folder, name), 'utf8'))))
  } catch {
    return Response.json([])
  }
}
