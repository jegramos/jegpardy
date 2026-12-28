import { FINAL_ROW, SHEET_COLUMNS, TOPIC_COLUMN } from '@/lib/boards/paste'
import { cn } from '@/lib/utils'

const COLUMNS = [...SHEET_COLUMNS, TOPIC_COLUMN]
const ROWS = [
  ['Kain na!', 'Anong ulam ang…', 'Adobo', '100', 'May toyo at suka', 'Paborito ng marami', ''],
  [FINAL_ROW, 'Anong taon…', '1898', '', '', '', 'Kasaysayan'],
]
/** Points, hint and fun fact share one column where there is no room for three. */
const isOptional = (index: number) => index > 2 && index < SHEET_COLUMNS.length

/** The paste window and How to play both show this, so they always match. */
export function SheetExample() {
  const cell = 'border border-foreground/30 px-1.5 py-1.5 align-top leading-tight wrap-break-word'
  const wide = (index: number) => isOptional(index) && 'hidden @md:table-cell'
  return (
    <div className="@container w-full min-w-0">
      <table className="w-full border-collapse text-left text-xs @xl:text-sm">
        <thead className="bg-(--stage) text-white">
          <tr>
            {COLUMNS.map((name, index) => [
              index === 3 && (
                <th key="optional" className={cn(cell, '@md:hidden')}>
                  Points, hint, fun fact
                </th>
              ),
              <th key={name} className={cn(cell, wide(index))}>
                {name}
              </th>,
            ])}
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
              {row.map((text, index) => [
                index === 3 && (
                  <td key="optional" className={cn(cell, '@md:hidden')}>
                    {row[3] && `${row[3]}, …`}
                  </td>
                ),
                <td key={index} className={cn(cell, wide(index))}>
                  {text}
                </td>,
              ])}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
