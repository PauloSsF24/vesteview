"use client"

import Link from "next/link"
import { useState } from "react"
import { ChevronDown, CloudRain, LayoutGrid, List, Search, SlidersHorizontal, Sparkles, X } from "lucide-react"
import { degrees, initial, options, selectItems, type Filters, type Item } from "@/lib/closet/gallery"
import { Details, Piece } from "./piece"

type Today = { feels: number | null; city: string; message: string }
type Props = { items: Item[]; todayAction: () => Promise<Today> }
const field = "h-11 min-w-0 rounded-xl border bg-background px-3 text-sm font-normal focus-visible:outline-2 focus-visible:outline-ring"
const pill = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border px-3 text-sm font-medium hover:bg-accent aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground disabled:cursor-wait disabled:opacity-60"
const mode = "grid size-11 cursor-pointer place-items-center rounded-lg text-muted-foreground aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-sm"
const step = 12

export function Gallery({ items, todayAction }: Props) {
  const [filters,setFilters] = useState(initial)
  const [list,setList] = useState(false)
  const [alpha,setAlpha] = useState(false)
  const [limit,setLimit] = useState(step)
  const [selected,setSelected] = useState("")
  const [today,setToday] = useState<Today | null>(null)
  const [pending,setPending] = useState(false)
  const [expanded,setExpanded] = useState(false)
  const active = today !== null && today.feels !== null
  const choice = items.find(item => item.id === selected)
  const result = selectItems(items,filters,alpha)
  function update(next: Partial<Filters>) {
    setFilters(old => ({...old,...next}))
    setLimit(step)
  }
  function reset() {
    setToday(null)
    update(initial)
  }
  async function toggleWeather() {
    if (active) {
      setToday(null)
      update({degrees:""})
      return
    }
    setPending(true)
    try {
      const response = await todayAction()
      setToday(response)
      if (response.feels !== null) update({ degrees:String(response.feels) })
    } catch {
      setToday({feels:null,city:"",message:"Não foi possível consultar o clima. Tente de novo."})
    } finally { setPending(false) }
  }
  const tags = [
    { label:"Busca", value:filters.query.trim(), clear:()=>update({query:""}) },
    { label:"Categoria", value:filters.category, clear:()=>update({category:""}) },
    { label:"Cor", value:filters.color, clear:()=>update({color:""}) },
    { label:"Ocasião", value:filters.occasion, clear:()=>update({occasion:""}) },
    { label:"Sensação", thermal:true, value:filters.degrees ? degrees(Number(filters.degrees)) : "",
      clear:()=>{ setToday(null); update({degrees:""}) } },
    { label:"Chuva", value:filters.rain ? "Sim" : "", clear:()=>update({rain:false}) },
  ].filter(tag=>tag.value)
  return <div className="space-y-4">
    <section aria-label="Filtros do closet" className="vv-filters space-y-3 rounded-3xl border bg-card p-4 sm:p-5">
      <div className="vv-search">
        <label className="relative min-w-0 flex-auto">
          <Search size={18} className="absolute top-3.5 left-3 text-muted-foreground" />
          <input className={field + " w-full pl-10"} type="search" aria-label="Buscar por nome" placeholder="Buscar peça pelo nome"
            value={filters.query} onChange={e => update({query:e.target.value})} />
        </label>
        <button type="button" className={pill} disabled={pending} aria-pressed={active} onClick={toggleWeather}>
          <Sparkles size={17} className="text-primary" />{pending ? "Consultando…" : "Ideal para hoje"}
        </button>
        <button type="button" className={pill} aria-pressed={filters.rain} onClick={() => update({rain:!filters.rain})}>
          <CloudRain size={17} />Para chuva
        </button>
        <button type="button" className={pill+" vv-more"} aria-expanded={expanded} aria-controls="vv-advanced" onClick={()=>setExpanded(!expanded)}>
          <SlidersHorizontal size={16} aria-hidden/>Filtros<ChevronDown className={expanded?"rotate-180":""} size={15} aria-hidden/>
        </button>
      </div>
      {today && <p role="status" className="text-sm text-muted-foreground">
        {today.feels !== null ? <>Sensação de <strong>{degrees(today.feels)}</strong> em {today.city}. Inclui peças sem limites térmicos. <a href="https://open-meteo.com/" className="underline">Open-Meteo</a></>
          : <>{today.message} <Link className="font-medium text-primary underline" href="/weather">Ver clima</Link></>}
      </p>}
      <div id="vv-advanced" className="vv-advanced" data-expanded={expanded}>
        {([["category","Categoria",items.map(i => i.category)],["color","Cor",items.map(i => i.color)],
          ["occasion","Ocasião",items.flatMap(i => i.occasions)]] as const).map(([key,label,values]) =>
          <label className="flex min-w-0 flex-col gap-2 text-xs font-medium" key={key}>{label}
            <select className={field} value={filters[key]} onChange={e => update({[key]:e.target.value})}>
              <option value="">Todas</option>
              {options(values).map(v => <option value={v} key={v}>{v}</option>)}
            </select>
          </label>)}
        <label className="flex min-w-0 flex-col gap-2 text-xs font-medium">Sensação térmica (°C)
          <input className={field} type="number" placeholder="Qualquer" step="any" disabled={pending} value={filters.degrees}
            onChange={e => { setToday(null); update({degrees:e.target.value}) }} />
        </label>
      </div>
      {tags.length > 0 && <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        {tags.map(tag=><button type="button" key={tag.label} aria-label={"Remover filtro "+tag.label+": "+tag.value}
          className="inline-flex min-h-10 max-w-full cursor-pointer items-center gap-2 rounded-full bg-secondary px-3 text-xs font-medium text-secondary-foreground hover:underline disabled:opacity-60"
          disabled={pending && tag.thermal} onClick={tag.clear}>
          <span className="min-w-0 wrap-anywhere">{tag.label} · {tag.value}</span><X size={14} className="shrink-0" aria-hidden/>
        </button>)}
        <button type="button" disabled={pending} className="min-h-10 cursor-pointer px-2 text-sm font-medium text-primary hover:underline" onClick={reset}>Limpar filtros</button>
      </div>}
    </section>
    <div className="vv-toolbar">
      <p role="status" className="text-sm text-muted-foreground"><strong className="font-semibold text-foreground">{result.length}</strong> de {items.length} {items.length === 1 ? "peça" : "peças"}</p>
      <select aria-label="Ordenar peças" value={alpha ? "name" : "recent"} className={field} onChange={e => { setAlpha(e.target.value === "name"); setLimit(step) }}>
        <option value="recent">Mais recentes</option><option value="name">Nome de A a Z</option>
      </select>
      <div className="flex rounded-xl border bg-muted p-1" role="group" aria-label="Visualização">
        <button className={mode} aria-label="Grade" title="Grade" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid size={18} /></button>
        <button className={mode} aria-label="Lista" title="Lista" aria-pressed={list} onClick={() => setList(true)}><List size={19} /></button>
      </div>
    </div>
    {result.length === 0 ? <section className="rounded-3xl border bg-card px-5 py-12 text-center">
      <h2 className="text-lg font-semibold">Nenhuma peça encontrada</h2>
      <p className="mt-2 text-sm text-muted-foreground">Tente outro nome ou remova um dos filtros acima.</p>
      <button disabled={pending} className={pill + " mt-5"} onClick={reset}>Mostrar todas</button>
    </section> : <div className={list ? "vv-rows" : "vv-shelf"}>
      {result.slice(0,limit).map(item => <Piece key={item.id+":"+item.updated_at} item={item} list={list} open={() => setSelected(item.id)} />)}
    </div>}
    {limit < result.length && <div className="text-center"><button className={pill} onClick={() => setLimit(old => old + step)}>Mostrar mais peças ({Math.min(step,result.length-limit)})</button></div>}
    {choice && <Details item={choice} close={() => setSelected("")} />}
  </div>
}
