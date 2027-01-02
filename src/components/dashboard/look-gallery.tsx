"use client"

import Image from "next/image"
import { useState } from "react"
import { CloudRain, Expand, Shirt, Thermometer } from "lucide-react"
import { Details } from "@/components/closet/piece"
import { interval, swatch } from "@/lib/closet/gallery"
import type { LookItem } from "@/lib/vesteview/look-selection"

type GalleryItem = LookItem & {carry?:string}

export function Photo({ piece, large }: { piece: LookItem; large: boolean }) {
  const [failed,setFailed] = useState(false)
  if (!piece.hasPhoto || failed) return (
    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-1 text-center text-xs text-muted-foreground">
      <Shirt size={large ? 52 : 26} strokeWidth={1.4} className="text-primary/80" />
      {failed ? "Foto indisponível" : "Sem foto"}
    </span>
  )
  return <Image fill unoptimized alt={piece.name}
    src={"/closet/photo?id=" + piece.id + "&v=" + encodeURIComponent(piece.updated_at) + (large ? "&thumb=card" : "&thumb=small")}
    onError={() => setFailed(true)}
    className="object-contain p-1.5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
}

function Tile({ piece, large, timing, open }: { piece: GalleryItem; large: boolean; timing:boolean; open: () => void }) {
  const label=piece.carry ? "Levar · "+piece.carry : "Usar na saída"
  const hex = piece.color && swatch(piece.color)
  return <button type="button" onClick={open} aria-haspopup="dialog" aria-label={"Ver detalhes de " + piece.name+(timing ? " · "+label : "")}
    className={"group flex min-w-0 cursor-pointer flex-col overflow-hidden border bg-card text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring " +
      (large ? "rounded-2xl" : "rounded-xl")}>
    <span className={"relative block w-full shrink-0 overflow-hidden bg-muted/70 " +
      (large ? "aspect-[5/6] max-h-80" : "h-28")}>
      <Photo large={large} piece={piece} />
      {large && <span className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-card/90 shadow-sm"><Expand size={15} /></span>}
      {piece.rain_suitable && <span title="Adequada para chuva" className="absolute bottom-1.5 left-1.5 grid size-7 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <CloudRain size={16} /><span className="sr-only">Adequada para chuva</span>
      </span>}
    </span>
    <span className={"flex w-full flex-1 flex-col gap-1 wrap-anywhere " + (large ? "p-4" : "p-2")}>
      {timing && <span className={"w-fit rounded-xl px-2 py-1 text-xs font-medium "+(piece.carry ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
        {label}
      </span>}
      <span className="text-xs text-muted-foreground">{large ? piece.role : piece.category}</span>
      <span className={"line-clamp-2 font-semibold leading-snug " + (large ? "text-base" : "text-sm")}>{piece.name}</span>
      {large && <>
        <span className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          {piece.category}{piece.color && <> · {hex && <span style={{backgroundColor:hex}} className="size-3 rounded-full border border-foreground/20" />}{piece.color}</>}
        </span>
        <span className="mt-auto flex flex-wrap gap-2 pt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Thermometer size={14} />{interval(piece)}</span>
          {piece.rain_suitable && <span className="inline-flex items-center gap-1 text-primary"><CloudRain size={14} />Para chuva</span>}
        </span>
      </>}
    </span>
  </button>
}

export function LookGallery({ items, large, swap }: { swap?:(piece:GalleryItem)=>React.ReactNode; items: GalleryItem[]; large: boolean }) {
  const [selected,setSelected] = useState("")
  const timing=items.some(item=>item.carry)
  const choice = items.find(p => p.id === selected)
  const grid = large
    ? "grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]"
    : "grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,6rem),1fr))]"
  const width = items.length === 1 ? (large ? "max-w-xs" : "max-w-48") :
    large && items.length === 2 ? "max-w-2xl" : ""
  return <>
    <div className={grid + " mt-5 " + width}>
      {items.map(piece => {
        const tile = <Tile timing={timing} key={piece.id + piece.updated_at} piece={piece} large={large} open={() => setSelected(piece.id)} />
        return swap ? <div key={piece.role} className="grid min-w-0 grid-rows-[1fr_auto] gap-2">{tile}{swap(piece)}</div> : tile
      })}
    </div>
    {choice && <Details key={choice.id + choice.updated_at} item={choice} close={() => setSelected("")} />}
  </>
}
