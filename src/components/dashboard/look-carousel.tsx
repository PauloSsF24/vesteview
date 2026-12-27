"use client"

import { PersonalButton } from "@/components/outfits/personal-button"
import { FavoriteButton } from "./favorite-button"
import { keyOf, type Favorite } from "@/lib/vesteview/favorite-key"
import { useState } from "react"
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react"
import type { LookItem } from "@/lib/vesteview/look-selection"
import { LookGallery } from "./look-gallery"
import { guidance } from "@/lib/vesteview/looks"
import { applySwaps } from "@/lib/vesteview/swaps"
import type { Option } from "@/lib/vesteview/swap-data"
import { SwapPicker } from "./swap-picker"
import { LookReasons } from "./look-reasons"

export type Slide = { favorite?: Favorite | null; occasion?: string; label:string; items: LookItem[]; reasons: string[]; message: string }

const arrow = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border bg-card hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"

type Props = {
  slides: Slide[]
  swaps: Option[] | null
  saved: Favorite[] | null
  forecast: {feels:number;wet:boolean;notes?:string[]}
}

export function LookCarousel({ slides, swaps, saved, forecast }: Props) {
  const [edits,setEdits]=useState<Record<number,Record<string,string>>>({})
  const [position,setPosition] = useState(0)
  const total = slides.length
  if (!total) return null
  const index = position % total
  const slide = slides[index]
  const choices=swaps ?? []
  const pieces=applySwaps(slide.items,choices.map(o=>o.piece),edits[index] ?? {})
  const ids=pieces.map(p=>p.id)
  const changed=pieces.some((p,i)=>p.id!==slide.items[i].id)
  const favorite=changed ? (saved ? saved.find(f=>keyOf(f.ids)===keyOf(ids)) ?? null : undefined) : slide.favorite
  const reasons=changed ? pieces.map((p,i)=>{
    const reason=choices.find(o=>o.piece.id===p.id)?.reason ?? slide.reasons[i]
      .replace(" Esta combinação já apareceu nos últimos 7 dias.","")
      .replace(" A combinação variou para evitar repetir um look dos últimos 7 dias com o mesmo conforto previsto.","")
    return (p.id===slide.items[i].id ? "" : "Você escolheu esta peça. ")+reason
  }) : slide.reasons
  const message=changed ? guidance(pieces,forecast.feels,forecast.wet,forecast.notes) : slide.message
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
      Look {index + 1} de {total}. {pieces.map(p => p.name).join(", ")}
    </p>
    <div key={index}>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p>
      {changed && <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-secondary px-4 py-1 text-sm">
        <span className="font-medium">Look personalizado</span>
        <button type="button" className="min-h-11 font-medium text-primary hover:underline"
          onClick={()=>setEdits(prev=>({...prev,[index]:{}}))}>Restaurar sugestão</button>
      </div>}
      {!swaps && <p role="status" className="mt-3 text-sm">Trocas indisponíveis. Atualize a página para tentar novamente.</p>}
      <LookGallery items={pieces} large swap={!swaps ? undefined : piece=>{
        const original=slide.items.find(p=>p.role===piece.role)
        if (!original) return null
        return <SwapPicker current={piece} original={original} options={choices}
          pick={next=>setEdits(prev=>({...prev,[index]:{...prev[index],[original.id]:next.id}}))}/>
      }}/>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PersonalButton mode="create" ids={ids} label={slide.label}/>
        <div className="[&>div]:mt-0"><FavoriteButton key={keyOf(ids)} ids={ids} favorite={favorite} label={slide.label} occasion={slide.occasion} /></div>
      </div>
      <LookReasons pieces={pieces} reasons={reasons} />
    </div>
  </div>
}
