"use client"

import { useId, useRef, useState } from "react"
import { ArrowLeftRight, X } from "lucide-react"
import { fold, interval } from "@/lib/closet/gallery"
import type { Option } from "@/lib/vesteview/swap-data"
import { Photo } from "./look-gallery"

type Piece = Option["piece"]
type Props = {current:Piece; original:Piece; options:Option[]; pick:(piece:Piece)=>void}

export function SwapPicker({current,original,options,pick}:Props) {
  const dialog=useRef<HTMLDialogElement>(null)
  const title=useId()
  const [query,setQuery]=useState("")
  const [open,setOpen]=useState(false)
  const available=options.filter(o=>o.piece.role===current.role && o.piece.id!==current.id && o.piece.id!==original.id)
  const reset=original.id!==current.id
  const choices=available.filter(({piece:p})=>fold([p.name,p.category,p.color,p.fabric].join(" ")).includes(fold(query)))
  function select(item:Piece) {
    dialog.current?.close()
    pick(item)
  }
  return <>
    <button type="button" aria-haspopup="dialog" aria-label={"Trocar "+current.name}
      disabled={!reset && !available.length}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-2 text-sm font-medium enabled:cursor-pointer enabled:hover:bg-secondary disabled:text-muted-foreground"
      onClick={()=>{setQuery("");setOpen(true);dialog.current?.showModal()}}>
      {reset || available.length ? <><ArrowLeftRight size={15} aria-hidden className="text-primary"/>Trocar peça</> : "Sem alternativas"}
    </button>
    <dialog aria-labelledby={title} ref={dialog} onClose={()=>setOpen(false)}
      className="vv-swap fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-3xl border bg-card text-card-foreground shadow-xl backdrop:bg-black/60">
      <header className="sticky top-0 z-10 border-b bg-card p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 id={title} className="text-lg font-semibold wrap-anywhere">Trocar {current.name}</h3>
          <button type="button" aria-label="Fechar" onClick={()=>dialog.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-full border hover:bg-secondary"><X size={17}/></button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">As demais peças serão mantidas.</p>
        {available.length>2 && <input type="search" value={query} onChange={e=>setQuery(e.target.value)}
          placeholder="Nome, categoria, cor ou tecido" aria-label="Buscar opções"
          className="mt-3 min-h-11 w-full rounded-xl border bg-background px-3 text-sm"/>}
      </header>
      {open && <div className="space-y-3 p-4 sm:p-5">
        {reset && <button type="button" className="min-h-11 text-left text-sm font-medium text-primary hover:underline wrap-anywhere"
          onClick={()=>select(original)}>Voltar à peça original · {original.name}</button>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm text-muted-foreground">
            {choices.length ? choices.length+(choices.length===1?" alternativa":" alternativas") : query ? "Nenhuma peça encontrada." : "Sem outras alternativas."}
          </p>
          {query && <button type="button" className="min-h-11 cursor-pointer text-sm font-medium text-primary hover:underline" onClick={()=>setQuery("")}>Limpar busca</button>}
        </div>
        {choices.map(({piece,reason})=><button key={piece.id} type="button" onClick={()=>select(piece)}
          className="vv-option flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left hover:border-primary focus-visible:outline-primary">
          <span className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-24"><Photo piece={piece} large={false}/></span>
          <span className="min-w-0 flex-1 space-y-1 text-xs text-muted-foreground wrap-anywhere">
            <span className="block text-sm font-semibold text-foreground">{piece.name}</span>
            <span className="block">{[piece.color,piece.fabric,interval(piece)].filter(Boolean).join(" · ")}</span>
            {piece.rain_suitable && <span className="block text-primary">Para chuva</span>}
            <span className="block leading-5">{reason}</span>
          </span>
        </button>)}
      </div>}
    </dialog>
  </>
}
