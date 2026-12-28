import * as React from 'react'
import { cn } from 'cn'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex field-sizing-content min-h-16 w-full whiteboard px-3 py-2 text-base font-semibold',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
