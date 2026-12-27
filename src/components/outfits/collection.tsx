"use client"

import { useState } from "react"
import Link from "next/link"
import { Pencil } from "lucide-react"
import { options } from "@/lib/closet/gallery"
import { keyOf, type Favorite } from "@/lib/vesteview/favorite-key"
import { matchesLook, resolveLook, type Garment, type Personal } from "@/lib/vesteview/personal"
import { FavoriteButton } from "@/components/dashboard/favorite-button"
import { LookGallery } from "@/components/dashboard/look-gallery"
import { LookReasons } from "@/components/dashboard/look-reasons"
import { PersonalButton } from "./personal-button"

const card="min-w-0 rounded-3xl border bg-card p-4 sm:p-6"
const field="min-h-11 w-full min-w-0 rounded-xl border bg-background px-3 text-sm"
const button="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-secondary"

export function Collection({looks,items,saved}:{looks:Personal[];items:Garment[];saved:Favorite[]|null}) {
  const [query,setQuery]=useState("")
  const [color,setColor]=useState("")
  const [status,setStatus]=useState("")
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
  function clear() {
    setQuery("")
    setColor("")
    setStatus("")
    setLimit(8)
  }
  return <>
    <div className={card+" grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"}>
      <input type="search" aria-label="Buscar por look ou peça" placeholder="Buscar por look ou peça" className={field}
        value={query} onChange={e=>{setQuery(e.target.value);setLimit(8)}}/>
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
      <button type="button" className="min-h-11 text-sm font-medium text-primary hover:underline" onClick={clear}>Limpar filtros</button>
    </div>
    <p role="status" className="text-sm text-muted-foreground">{rows.length===1 ? "1 look encontrado" : rows.length+" looks encontrados"}</p>
    {!rows.length && <div className={card}>Tente outro nome ou <button className="text-primary hover:underline" onClick={clear}>limpe os filtros</button>.</div>}
    <div className="grid gap-5 lg:grid-cols-2">
      {rows.slice(0,limit).map(({look,pieces,repair,favorite})=>{
        const tiles=pieces.map(p=>({...p,role:p.category}))
        return <article className={card+" flex flex-col"} key={look.id}>
          <h2 className="text-lg font-semibold wrap-anywhere">{look.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{pieces.length===1 ? "1 peça" : pieces.length+" peças"}</p>
          {repair && <p className="mt-3 rounded-xl bg-secondary p-3 text-sm">Uma peça saiu do closet ou mudou de categoria. Edite o look para revisar a combinação.</p>}
          {!!tiles.length && <>
            <LookGallery items={tiles} large={false}/>
            <LookReasons pieces={tiles} reasons={[]} paletteOnly/>
          </>}
          {!repair && <FavoriteButton ids={look.piece_ids} favorite={favorite} label={look.name}/>}
          <div className="mt-auto pt-5">
            <div className="flex flex-wrap gap-2 border-t pt-4">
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
