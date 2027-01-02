"use client"

import { useState } from "react"
import Link from "next/link"
import { Pencil, Search } from "lucide-react"
import { options } from "@/lib/closet/gallery"
import { keyOf, type Favorite } from "@/lib/vesteview/favorite-key"
import { matchesLook, resolveLook, type Garment, type Personal } from "@/lib/vesteview/personal"
import { FavoriteButton } from "@/components/dashboard/favorite-button"
import { LookSummary } from "./look-summary"
import { PersonalButton } from "./personal-button"

const card="min-w-0 rounded-3xl border bg-card p-4 sm:p-6"
const field="min-h-11 w-full min-w-0 rounded-xl border bg-background px-3 text-sm"
const button="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-secondary"

export function Collection({looks,items,saved}:{looks:Personal[];items:Garment[];saved:Favorite[]|null}) {
  const [query,setQuery]=useState("")
  const [color,setColor]=useState("")
  const [status,setStatus]=useState("")
  const [alpha,setAlpha]=useState(false)
  const [limit,setLimit]=useState(8)
  const catalog=new Map(items.map(p=>[p.id,p] as const))
  const favorites=saved && new Map(saved.map(f=>[keyOf(f.ids),f] as const))
  const colors=options(items.map(p=>p.color))
  const rows=looks.map(look=>{
    const {pieces,repair}=resolveLook(look.piece_ids,catalog)
    const favorite=favorites ? favorites.get(keyOf(look.piece_ids)) ?? null : undefined
    return {look,pieces,repair,favorite}
  }).filter(({look,pieces,repair,favorite})=>
    matchesLook(look.name,pieces,query,color) &&
    (!status || (status==="favorites" ? !!favorite : repair)))
  if (alpha) rows.sort((a,b)=>a.look.name.localeCompare(b.look.name,"pt-BR",{numeric:true,sensitivity:"base"}))
  const filtered=Boolean(query || status || color)
  function clear() {
    setQuery("")
    setColor("")
    setStatus("")
    setLimit(8)
  }
  return <>
    <div className={card+" vv-collection-filters"}>
      <label className="relative min-w-0">
        <Search aria-hidden size={17} className="pointer-events-none absolute top-3.5 left-3 text-muted-foreground"/>
        <input type="search" aria-label="Buscar por look ou peça" placeholder="Buscar por look ou peça" className={field}
        value={query} onChange={e=>{setQuery(e.target.value);setLimit(8)}}/></label>
      <select aria-label="Filtrar por cor" className={field} value={color} onChange={e=>{setColor(e.target.value);setLimit(8)}}>
        <option value="">Todas as cores</option>
        {color && !colors.includes(color) && <option>{color}</option>}
        {colors.map(c=><option key={c}>{c}</option>)}
      </select>
      <select aria-label="Filtrar looks" className={field} value={status} onChange={e=>{setStatus(e.target.value);setLimit(8)}}>
        <option value="">Todos os looks</option>
        <option value="favorites" disabled={!saved}>Nos favoritos</option>
        <option value="repair">Revisar peças</option>
      </select>
      <select aria-label="Ordenar looks" className={field} value={alpha?"name":"recent"}
        onChange={e=>{setAlpha(e.target.value==="name");setLimit(8)}}>
        <option value="recent">Últimas alterações</option>
        <option value="name">Nome de A a Z</option>
      </select>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <p role="status" className="text-muted-foreground">{rows.length} de {looks.length} {looks.length===1 ? "look" : "looks"}</p>
      {filtered && <button type="button" className="min-h-11 text-sm font-medium text-primary hover:underline" onClick={clear}>Limpar filtros</button>}
    </div>
    {!rows.length && <section className={card+" text-center"}>
      <h2 className="text-lg font-semibold">Nenhuma combinação encontrada</h2>
      <p className="my-2 text-sm text-muted-foreground">Tente outro nome ou ajuste os filtros de cor e situação.</p>
      <button className={button} onClick={clear}>Mostrar todos os looks</button>
    </section>}
    <div className="vv-collection-grid">
      {rows.slice(0,limit).map(({look,pieces,repair,favorite})=>{
        const tiles=pieces.map(p=>({...p,role:p.category}))
        return <article className={card+" vv-collection-card"} key={look.id}>
          <LookSummary name={look.name} pieces={tiles} favorite={!!favorite}
            warning={repair?"Uma peça saiu do closet ou mudou de categoria. Edite o look para revisar a combinação.":undefined}/>
          <div className="vv-collection-actions">
            {!repair && <FavoriteButton ids={look.piece_ids} favorite={favorite} label={look.name}/>}
            <div className="vv-manage flex flex-wrap gap-2 border-t pt-4">
              <Link href={"/outfits/new?editar="+look.id} className={button}><Pencil size={15} aria-hidden/>Editar look</Link>
              {!repair && <PersonalButton mode="copy" look={look}/>}
              <PersonalButton mode="delete" look={look}/>
            </div>
          </div>
        </article>
      })}
    </div>
    {rows.length>limit && <div className="text-center"><button className={button} onClick={()=>setLimit(n=>n+8)}>Mostrar mais</button></div>}
  </>
}
