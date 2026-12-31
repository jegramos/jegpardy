import { FINAL_ROW, SHEET_COLUMNS, TOPIC_COLUMN } from '@/lib/boards/paste'
import { cn } from '@/lib/utils'

const COLUMNS = [...SHEET_COLUMNS, TOPIC_COLUMN]
const ROWS = [
  ['Kain na!', 'Anong ulam ang…', 'Adobo', '100', 'May toyo at suka', 'Paborito ng marami', ''],
  [FINAL_ROW, 'Anong taon…', '1898', '', '', '', 'Kasaysayan'],
]
/** Hint and fun fact are left out where there is no room, and named under the table instead. */
const isExtra = (index: number) => index > 3 && index < SHEET_COLUMNS.length

/** The paste window and How to play both show this, so they always match. */
export function SheetExample() {
  const cell =
    'border border-foreground/30 px-1 py-1.5 align-top leading-tight wrap-break-word @xs:px-1.5'
  const wide = (index: number) => isExtra(index) && 'hidden @md:table-cell'
  return (
    <div className="@container w-full min-w-0 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[0.65rem] @xs:text-xs @xl:text-sm">
        <thead className="bg-(--stage) text-white">
          <tr>
            {COLUMNS.map((name, index) => (
              <th key={name} className={cn(cell, wide(index))}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr
              key={row[0]}
              className={cn(
                row[0] === FINAL_ROW && 'bg-(--route-2) font-bold text-(--route-2-ink)',
              )}
            >
              {row.map((text, index) => (
                <td key={index} className={cn(cell, wide(index))}>
                  {text}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs font-semibold @md:hidden">
        You can add Hint and Fun fact columns between Points and Topic.
      </p>
    </div>
  )
}
