"use client"

import "./builder.css"
import type { Personal } from "@/lib/vesteview/personal"
import { PersonalButton } from "./personal-button"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowLeftRight, Check, Plus, Search, Shirt, X, Undo2 } from "lucide-react"
import { FavoriteButton } from "@/components/dashboard/favorite-button"
import { LookReasons } from "@/components/dashboard/look-reasons"
import { initial, interval, options, selectItems, type Item } from "@/lib/closet/gallery"
import { choose, complete, conflicts, labels, slots, type Slot, type Choice } from "@/lib/vesteview/builder"
import { keyOf, type Favorite } from "@/lib/vesteview/favorite-key"
import { palette } from "@/lib/vesteview/colors"

type Piece = Item & Choice
const card = "vv-build min-w-0 rounded-3xl border bg-card p-4 sm:p-6"
const field = "min-h-11 min-w-0 w-full rounded-xl border bg-background px-3 text-sm"
const action = "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline"
const optional:Slot[] = ["outerwear","footwear","accessory"]

function Photo({piece}:{piece:Piece}) {
  const [failed,setFailed] = useState(false)
  return <span className="vv-builder-photo relative grid aspect-square w-full place-items-center rounded-xl bg-muted/60">
    {piece.hasPhoto && !failed ?
      <Image fill unoptimized alt="" className="object-contain p-2"
        src={"/closet/photo?id="+piece.id+"&v="+encodeURIComponent(piece.updated_at) + "&thumb=card"}
        onError={()=>setFailed(true)}/> :
      <span className="text-center text-xs text-muted-foreground"><Shirt aria-hidden className="mx-auto mb-1 text-primary"/>{failed ? "Foto indisponível" : "Sem foto"}</span>}
  </span>
}

export function Builder({items,saved,look:initialLook,initialIds}:{items:Piece[];saved:Favorite[]|null;look:Personal|null;initialIds:string[]}) {
  const [look]=useState(initialLook)
  const [ids,setIds] = useState<string[]>(initialIds)
  const [previous,setPrevious] = useState<string[]|null>(null)
  const [active,setActive] = useState<Slot|"">("")
  const [filters,setFilters] = useState(initial)
  const [feedback,setFeedback] = useState("")
  const catalog = new Map(items.map(p=>[p.id,p] as const))
  const pieces = ids.flatMap(id=>catalog.get(id) ?? [])
  const selected = new Map(pieces.map(p=>[p.slot,p] as const))
  const visible:Slot[] = selected.has("full_body") ? ["full_body",...optional] : ["top","bottom",...optional]
  const ready = complete(pieces)
  const key = keyOf(pieces.map(p=>p.id))
  const favorite = saved ? saved.find(row=>keyOf(row.ids)===key) ?? null : undefined
  const results = selectItems(items,filters,false).filter(p=>!active || catalog.get(p.id)?.slot===active)
  const colors = options(items.map(p=>p.color))
  const occasions = options(items.flatMap(p=>p.occasions))

  const filtersOn=Boolean(active || filters.query || filters.occasion || filters.color)
  function resetFilters() {
    setActive("")
    setFilters(initial)
  }
  function undo() {
    if (!previous) return
    setIds(previous)
    setPrevious(null)
    setFeedback("Última alteração desfeita.")
  }
  function remove(piece:Piece) {
    update(pieces.filter(p=>p.id!==piece.id),piece.name+" saiu do look.")
  }
  function update(next:Piece[],message:string) {
    setFeedback(message)
    setPrevious(ids)
    setIds(next.map(p=>p.id))
  }
  function add(piece:Piece) {
    if (selected.get(piece.slot)?.id===piece.id) return
    const replaced = pieces.filter(p=>conflicts(p.slot,piece.slot))
    if (replaced.length && !window.confirm("Usar "+piece.name+" no lugar de "+replaced.map(p=>p.name).join(" e ")+"?")) return
    const current=selected.get(piece.slot)
    const before=current ? [current] : replaced
    update(choose(pieces,piece),before.length
      ? piece.name+" substituiu "+before.map(p=>p.name).join(" e ")+"."
      : piece.name+" entrou no look.")
  }
  function focusSlot(slot:Slot) {
    setActive(slot)
    setFilters(initial)
    const title=document.getElementById("catalog-title")
    title?.focus({preventScroll:true})
    title?.scrollIntoView({block:"start"})
  }
  return <>
    <section className={card} aria-labelledby="preview">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="preview" tabIndex={-1} className="text-lg font-semibold">Seu look · {pieces.length} {pieces.length===1 ? "peça" : "peças"}</h2>
        <div className="flex gap-4">
          {previous && <button className={action} onClick={undo}><Undo2 size={15} aria-hidden/>Desfazer</button>}
          {!!pieces.length && <button className={action} onClick={()=>update([],"Look limpo.")}>Limpar look</button>}
        </div>
      </header>
      <div className="vv-layout mt-3" data-slots={visible.length}>
        {visible.map(slot=>{
          const piece = selected.get(slot)
          return <div key={slot} data-filled={!!piece} className={"relative min-w-0 rounded-2xl border p-2 "+(piece ? "border-primary/40" : "border-dashed")}>
            <button onClick={()=>focusSlot(slot)} className="group block w-full rounded-xl text-left hover:text-primary"
              aria-label={piece ? "Trocar "+piece.name : "Escolher "+labels[slot]}>
              {piece ? <Photo key={piece.id} piece={piece}/> :
                <span className="vv-empty grid aspect-square place-items-center rounded-xl bg-muted/40 text-primary group-hover:bg-secondary"><Plus className="rounded-full border bg-card p-2" size={38} aria-hidden/></span>}
              <span className="mt-2 block text-xs text-muted-foreground">{labels[slot]}</span>
              <span className="block text-sm font-semibold wrap-anywhere">{piece?.name ?? (optional.includes(slot) ? "Opcional" : "Escolher")}</span>
            </button>
            {piece && <button aria-label={"Remover "+piece.name+" do look"} onClick={()=>remove(piece)}
              className="absolute top-2 right-2 grid size-10 place-items-center rounded-full border bg-card hover:text-destructive"><X size={17}/></button>}
          </div>
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4">
        {selected.has("full_body") ? <>
          <button className={action} onClick={()=>focusSlot("top")}>Escolher parte de cima</button>
          <button className={action} onClick={()=>focusSlot("bottom")}>Escolher parte de baixo</button>
        </> : <button className={action} onClick={()=>focusSlot("full_body")}>Usar peça única →</button>}
        {look && !ready && <Link href="/my-looks" className={action}>Cancelar edição</Link>}
      </div>
      {!!pieces.length && <div className="vv-harmony">
        <LookReasons pieces={pieces} reasons={[]} paletteOnly/>
        {pieces.length>1 && <p className="mt-2 text-sm text-muted-foreground">{palette(pieces).description}</p>}
      </div>}
      <p role="status" data-ready={ready} className="vv-complete mt-4 text-sm text-muted-foreground">
        {ready ? "Look completo. Ao salvar, você pode escolher o nome da combinação." :
          selected.has("top") ? "Escolha uma parte de baixo para completar o look." :
          selected.has("bottom") ? "Escolha uma parte de cima para completar o look." :
          "Combine uma parte de cima e uma de baixo ou escolha uma peça única."}
      </p>
      {ready && <div className="mt-4 flex flex-wrap items-center gap-2">
        {look ? <PersonalButton mode="update" ids={pieces.map(p=>p.id)} look={look}/> :
          <PersonalButton mode="create" ids={pieces.map(p=>p.id)}/>}
        {look && <Link href="/my-looks" className={action}>Cancelar edição</Link>}
        <div className="[&>div]:mt-0"><FavoriteButton key={key} ids={pieces.map(p=>p.id)} favorite={favorite} label={look?.name}/></div>
      </div>}
    </section>
    <section className={card+" vv-catalog space-y-4"} aria-labelledby="catalog-title">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="catalog-title" tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">Peças do closet</h2>
        <Link href="/closet/new" className={action}><Plus size={16} aria-hidden/>Cadastrar peça</Link>
      </header>
      <div className="vv-types flex flex-wrap gap-2" role="group" aria-label="Tipo de peça">
        {(["",...slots] as const).map(slot=><button key={slot} aria-pressed={active===slot} onClick={()=>setActive(slot)}
          className={"min-h-11 rounded-full border px-3 text-sm font-medium "+(active===slot ? "border-primary bg-primary text-primary-foreground" : "hover:bg-secondary")}>
          {slot ? labels[slot] : "Todas"}
        </button>)}
      </div>
      <div className="vv-search-fields">
        <label className="relative block min-w-0">
          <Search aria-hidden size={17} className="pointer-events-none absolute top-3.5 left-3 text-muted-foreground"/>
          <input className={field+" pl-10"} type="search" placeholder="Buscar por nome" aria-label="Buscar por nome" value={filters.query}
          onChange={e=>setFilters({...filters,query:e.target.value})}/></label>
        <select className={field} value={filters.color} aria-label="Cor" onChange={e=>setFilters({...filters,color:e.target.value})}>
          <option value="">Todas as cores</option>{colors.map(c=><option key={c}>{c}</option>)}
        </select>
        <select className={field} value={filters.occasion} aria-label="Ocasião" onChange={e=>setFilters({...filters,occasion:e.target.value})}>
          <option value="">Qualquer ocasião</option>{occasions.map(o=><option key={o}>{o}</option>)}
        </select>
      </div>
      <div className="flex flex-wrap items-center justify-between text-sm">
        <span role="status">{results.length} {results.length===1 ? "peça encontrada" : "peças encontradas"}</span>
        {filtersOn && <button className={action} onClick={resetFilters}>Limpar filtros</button>}
      </div>
      <div className="vv-review">
        <span role="status" aria-atomic="true" className="min-w-0 text-sm">
          <strong>{pieces.length} {pieces.length===1?"peça":"peças"} no look</strong>
          <span className="block truncate text-xs text-muted-foreground" title={feedback}>{feedback || "Selecione uma peça abaixo."}</span>
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {previous && <button className={action} onClick={undo}><Undo2 size={15} aria-hidden/>Desfazer</button>}
          <a href="#preview" className={action}>↑ Ver meu look</a>
        </div>
      </div>
      {!results.length && <div className="rounded-2xl border border-dashed p-6 text-center">
        <p className="font-semibold">Nenhuma peça encontrada</p>
        <p className="mt-1 text-sm text-muted-foreground">Tente outra busca ou cadastre uma peça dessa categoria.</p>
        <button className={action} onClick={resetFilters}>Mostrar todas</button>
      </div>}
      <div className="vv-catalog-grid">
        {results.map(item=>{
          const piece = catalog.get(item.id)!
          const current = selected.get(piece.slot)
          const included = current?.id===piece.id
          const swap = !!current || pieces.some(p=>conflicts(p.slot,piece.slot))
          return <button key={piece.id} aria-pressed={included} onClick={()=>included ? remove(piece) : add(piece)}
            className={"flex min-w-0 flex-col rounded-2xl border p-2 text-left hover:border-primary "+(included ? "border-primary bg-primary/5" : "")}>
            <span className="relative block w-full">
              <Photo key={piece.updated_at} piece={piece}/>
              {included && <span className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={16} aria-hidden/><span className="sr-only">No look</span></span>}
            </span>
            <span className="mt-2 text-xs text-muted-foreground wrap-anywhere">{piece.category} · {piece.color || "Sem cor"}</span>
            <span className="mt-1 text-sm font-semibold wrap-anywhere">{piece.name}</span>
            <span className="mb-3 text-xs text-muted-foreground">{interval(piece)}</span>
            <span className="vv-piece-action mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary">
              {included ? <X size={15} aria-hidden/> : swap ? <ArrowLeftRight size={15} aria-hidden/> : <Plus size={15} aria-hidden/>}
              {included ? "Remover" : swap ? "Trocar" : "Adicionar"}
            </span>
          </button>
        })}
      </div>
    </section>
  </>
}
