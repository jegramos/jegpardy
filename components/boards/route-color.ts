import type { CSSProperties } from 'react'

/** Sets `--route` and `--route-ink` for a column, so its parts share one colour. */
export function routeColor(column: number) {
  const number = (column % 8) + 1
  return {
    '--route': `var(--route-${number})`,
    '--route-ink': `var(--route-${number}-ink)`,
  } as CSSProperties
}
