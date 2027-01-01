'use client'

import { Check, Play, TriangleAlert } from 'lucide-react'
import { useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import Link from '@/components/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { imageUrlSchema, LONGEST_TOPIC, type Card } from '@/lib/boards/schema'
import { useStorageStatus } from '@/lib/storage'

type Props = {
  /** The final question has no points: teams bet their own. */
  card: Omit<Card, 'points'> & { points?: number; topic?: string }
  /** Changes with the selected card, so half-typed numbers don't carry over. */
  cardKey: string
  category: string
  color: CSSProperties
  questionRef: RefObject<HTMLTextAreaElement | null>
  onChange: (changes: Partial<Card & { topic: string }>) => void
  /** Missing on the last card. */
  onNext?: () => void
  /** Where the board is played from. */
  playHref: string
}

export function CardForm({
  card,
  cardKey,
  category,
  color,
  questionRef,
  onChange,
  onNext,
  playHref,
}: Props) {
  const saveFailed = useStorageStatus((state) => state.saveFailed)
  const image = card.image ?? ''
  const imageCheck = imageUrlSchema.safeParse(image)

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && onNext) {
      event.preventDefault()
      onNext()
    }
  }

  return (
    <section
      aria-label="Card"
      onKeyDown={onKeyDown}
      className="flex flex-col gap-4 rounded-xl bg-card card-lines p-5 lg:sticky lg:top-5"
    >
      <h2
        style={color}
        className="-mx-5 -mt-5 flex items-baseline justify-between gap-4 rounded-t-xl bg-(--route) px-5 py-3 text-(--route-ink)"
      >
        <span className="font-bold wrap-anywhere">{category}</span>
        <span className="font-sign text-2xl leading-none">{card.points}</span>
      </h2>

      <p className="flex items-center gap-1.5 text-sm font-bold">
        {saveFailed ? (
          <>
            <TriangleAlert className="size-4 shrink-0 text-destructive" />
            This browser isn’t saving your changes.
          </>
        ) : (
          <>
            <Check className="size-4 shrink-0" />
            Saves as you type.
          </>
        )}
      </p>

      {card.points === undefined && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="topic">
            Topic <span className="font-sans font-medium text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="topic"
            value={card.topic ?? ''}
            maxLength={LONGEST_TOPIC}
            placeholder="e.g. Animals"
            aria-describedby="topic-note"
            onChange={(event) => onChange({ topic: event.target.value || undefined })}
          />
          <p id="topic-note" className="text-sm text-muted-foreground">
            Teams see this before they bet, so don’t give the answer away.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="question">Question</Label>
        <Textarea
          id="question"
          ref={questionRef}
          value={card.question}
          maxLength={2000}
          className="min-h-28"
          onChange={(event) => onChange({ question: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="answer">Answer</Label>
        <Textarea
          id="answer"
          value={card.answer}
          maxLength={1000}
          onChange={(event) => onChange({ answer: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="hint">
          Hint <span className="font-sans font-medium text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="hint"
          value={card.hint ?? ''}
          maxLength={1000}
          onChange={(event) => onChange({ hint: event.target.value || undefined })}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="fact">
          Fun fact <span className="font-sans font-medium text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="fact"
          value={card.fact ?? ''}
          maxLength={1000}
          aria-describedby="fact-note"
          onChange={(event) => onChange({ fact: event.target.value || undefined })}
        />
        <p id="fact-note" className="text-sm text-muted-foreground">
          Shows with the answer.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {card.points !== undefined && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="points">Points</Label>
            <NumberInput
              key={`points-${cardKey}`}
              id="points"
              value={card.points}
              min={0}
              max={100_000}
              onChange={(points) => points !== undefined && onChange({ points })}
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="seconds">
            Seconds <span className="font-sans font-medium text-muted-foreground">(optional)</span>
          </Label>
          <NumberInput
            key={`seconds-${cardKey}`}
            id="seconds"
            value={card.seconds}
            min={5}
            max={600}
            optional
            placeholder="30"
            onChange={(seconds) => onChange({ seconds })}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="image">
          Image link <span className="font-sans font-medium text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="image"
          type="url"
          value={image}
          maxLength={2000}
          placeholder="https://"
          aria-invalid={image !== '' && !imageCheck.success}
          aria-describedby="image-note"
          onChange={(event) => onChange({ image: event.target.value.trim() || undefined })}
        />
        {image !== '' && (
          <div id="image-note" className="text-sm">
            {imageCheck.success ? (
              <ImagePreview key={image} src={image} />
            ) : (
              <p className="text-destructive">{imageCheck.error.issues[0].message}</p>
            )}
          </div>
        )}
      </div>

      {card.points !== undefined && (
        <>
          <label className="flex items-center gap-2.5 font-bold">
            <Checkbox
              checked={card.powerUp ?? false}
              onCheckedChange={(checked) => onChange({ powerUp: checked || undefined })}
            />
            Always hide a power-up here
          </label>

          {onNext ? (
            <>
              <Button size="lg" onClick={onNext}>
                Next card
              </Button>
              <p className="-mt-2 text-center text-xs text-muted-foreground">
                Or press Ctrl or ⌘ + Enter
              </p>
            </>
          ) : (
            <Link href={playHref} className={buttonVariants({ size: 'lg' })}>
              <Play /> Play this board
            </Link>
          )}
        </>
      )}
    </section>
  )
}

function ImagePreview({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <p className="text-destructive">This image can’t be loaded. Check the link.</p>
  return (
    // The image can be on any site, which next/image doesn't allow.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Preview of the card’s image"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="max-h-40 rounded-md object-contain"
    />
  )
}

type NumberInputProps = {
  id: string
  value: number | undefined
  min: number
  max: number
  optional?: boolean
  placeholder?: string
  onChange: (value: number | undefined) => void
}

/** Lets the host type freely, saves only valid numbers, and shows the saved one on leaving. */
function NumberInput({ value, min, max, optional, onChange, ...props }: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <Input
      {...props}
      className="text-center font-sign text-lg font-normal"
      inputMode="numeric"
      value={draft ?? value ?? ''}
      onChange={(event) => {
        const text = event.target.value.trim()
        setDraft(text)
        const number = Number(text)
        if (text === '') {
          if (optional) onChange(undefined)
        } else if (Number.isInteger(number) && number >= min && number <= max) {
          onChange(number)
        }
      }}
      onBlur={() => setDraft(null)}
    />
  )
}
