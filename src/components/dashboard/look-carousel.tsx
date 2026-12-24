"use client"

import { FavoriteButton } from "./favorite-button"
import type { Favorite } from "@/lib/vesteview/favorite-key"
import { useState } from "react"
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react"
import type { LookItem } from "@/lib/vesteview/look-selection"
import { LookGallery } from "./look-gallery"
import { LookReasons } from "./look-reasons"

export type Slide = { favorite?: Favorite | null; occasion?: string; label:string; items: LookItem[]; reasons: string[]; message: string }

const arrow = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border bg-card hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"

export function LookCarousel({ slides }: { slides: Slide[] }) {
  const [position,setPosition] = useState(0)
  const total = slides.length
  if (!total) return null
  const index = position % total
  const slide = slides[index]
  const move = (step: number) => setPosition(prev => (prev + step + total) % total)
  return <div role="region" aria-label="Combinações sugeridas" className="mt-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className={"inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold " +
        (index === 0 ? "bg-secondary text-secondary-foreground" : "bg-muted text-foreground")}>
        {index === 0 && <Sparkles size={15} aria-hidden />}
        {index === 0 ? "Sugestão principal" : "Alternativa " + index}
      </span>
      {total > 1 && <div className="flex items-center gap-2">
        <button type="button" className={arrow} aria-label="Look anterior" onClick={() => move(-1)}>
          <ArrowLeft size={17} aria-hidden />
        </button>
        <span className="min-w-12 text-center text-sm font-medium tabular-nums">{index+1} de {total}</span>
        <button type="button" className={arrow} aria-label="Próximo look" onClick={() => move(1)}>
          <ArrowRight size={17} aria-hidden />
        </button>
      </div>}
    </div>
    <p className="sr-only" role="status" aria-atomic="true">
      Look {index + 1} de {total}. {slide.items.map(p => p.name).join(", ")}
    </p>
    <div key={index}>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{slide.message}</p>
      <LookGallery items={slide.items} large />
      <FavoriteButton ids={slide.items.map(p=>p.id)} favorite={slide.favorite} label={slide.label} occasion={slide.occasion} />
      <LookReasons pieces={slide.items} reasons={slide.reasons} />
    </div>
  </div>
}
