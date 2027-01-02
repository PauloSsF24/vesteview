"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Shirt } from "lucide-react"
import { br, weekday, type analyze } from "./model"

type Stats=ReturnType<typeof analyze>
const pill="min-h-11 rounded-full border px-3 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
export function Frequency({days}:{days:Stats["days"]}) {
  const [selected,pick]=useState<number|null>(null)
  const [limit,expand]=useState(4)
  const counts=weekday.map((_,i)=>days.reduce((n,d)=>d.day===i?n+d.count:n,0))
  const max=Math.max(1,...counts)
  const visible=days.filter(d=>selected===null||selected===d.day)
  const total=counts.reduce((a,b)=>a+b,0)
  const sum=visible.reduce((n,d)=>n+d.count,0)
  return <>
    <p className="mt-1 text-sm text-muted-foreground">Selecione uma barra para consultar as datas. Toque de novo para ver todas.</p>
    <div className="vv-week-bars my-5 grid grid-cols-7">
      {counts.map((n,i)=><button key={i} type="button" disabled={!n} aria-pressed={selected===i}
        aria-label={weekday[i]+", "+n+(n===1?" uso":" usos")}
        onClick={()=>{pick(selected===i?null:i);expand(4)}}
        className="group flex min-w-0 flex-col items-center gap-2 rounded-xl py-2 text-xs hover:bg-muted aria-pressed:bg-primary/10 disabled:opacity-50">
        <strong className="tabular-nums">{n}</strong>
        <span className="flex h-28 w-3/5 max-w-10 items-end overflow-hidden rounded-lg bg-muted">
          <span style={{height:n?Math.max(3,n*100/max)+"%":"0%"}} className="w-full rounded-lg bg-primary/70 group-aria-pressed:bg-primary"/>
        </span>
        {weekday[i].slice(0,3)}
      </button>)}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-x-2 border-t pt-3">
      <p aria-live="polite" className="text-sm font-semibold">{selected===null?"Todos os dias":weekday[selected]} · {sum} {sum===1?"uso":"usos"}
        {selected!==null && total>0 && " · "+Math.round(sum/total*100)+"% dos usos"}</p>
      {selected!==null && <button type="button" className="min-h-11 text-sm font-medium text-primary" onClick={()=>{pick(null);expand(4)}}>Ver todos os dias</button>}
    </div>
    <div className="vv-stat-dates mt-3 flex flex-wrap gap-2">
      {visible.slice(0,limit).map(d=><Link key={d.date} prefetch={false} className="rounded-full border px-3 py-2 text-sm hover:bg-muted"
        href={"/history?de="+d.date+"&ate="+d.date}>{br(d.date)} · {d.count}</Link>)}
      {visible.length>limit && <button className="px-2 text-sm text-primary" onClick={()=>expand(limit+10)}>Mais datas</button>}
    </div>
  </>
}

export function Ranking({items,total}:{items:Stats["ranking"];total:number}) {
  const [tab,choose]=useState(0)
  const [limit,expand]=useState(5)
  const rows=tab===1?[...items].sort((a,b)=>a.uses-b.uses):tab===2?items.filter(p=>!p.uses):items
  return <>
    <div role="group" aria-label="Ordenar e filtrar peças" className="my-4 flex flex-wrap gap-2">{["Mais usadas","Menos usadas","Sem uso"].map((text,i)=>
      <button type="button" key={text} className={pill} aria-pressed={tab===i} onClick={()=>{choose(i);expand(5)}}>{text}</button>)}</div>
    <p className="text-xs text-muted-foreground" role="status">{rows.length} {rows.length===1?"peça":"peças"}{total>0 && tab!==2 ? " · A barra mostra a participação nos usos do período." : ""}</p>
    {!rows.length && <p className="text-sm text-muted-foreground">Todas as peças têm uso registrado neste período.</p>}
    <ul className="vv-ranking divide-y">{rows.slice(0,limit).map(p=><li key={p.id} className="flex items-center gap-3 py-3">
      <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted">
        {p.photo?<Image fill unoptimized sizes="56px" className="object-contain" alt="" src={"/closet/photo?id="+p.id+"&v="+encodeURIComponent(p.updated_at) + "&thumb=small"}/>:<Shirt size={20}/>}
      </span>
      <div className="min-w-0 flex-1">
        <Link prefetch={false} href={"/closet/edit?id="+p.id} className="text-sm font-medium wrap-anywhere hover:underline">{p.name}</Link>
        <p className="text-xs text-muted-foreground">{p.last?"Último uso em "+br(p.last):"Sem uso identificado no histórico"}</p>
        {total>0 && tab!==2 && <span className="vv-use-track" aria-hidden><span style={{width:100*p.uses/total+"%"}}/></span>}
      </div>
      <span className="vv-use-count">{p.uses} {p.uses===1?"uso":"usos"}</span>
    </li>)}</ul>
    {limit<rows.length && <button className="min-h-11 text-sm text-primary" onClick={()=>expand(limit+10)}>Mostrar mais peças</button>}
  </>
}

type Shade = {name:string; count:number; hex:string|null}

export function ColorChart({colors,total}:{colors:Shade[];total:number}) {
  const [selected,setSelected]=useState("")
  const current=colors.find(c=>c.name===selected)
  const percent=(n:number)=>total ? Math.round(n/total*100)+"%" : "0%"
  return <>
    <div className="vv-color-strip" aria-hidden>
      {colors.map(c=><span key={c.name} style={{flex:c.count,backgroundColor:c.hex ?? "var(--muted)",opacity:current && current!==c ? 0.25 : 1}}/>)}
    </div>
    <p className="mt-3 text-sm wrap-anywhere" role="status">{current ?
      <><strong>{current.name}</strong> · {current.count} de {total} ({percent(current.count)}){!current.hex && " · Sem amostra de cor"}</> :
      "Selecione uma cor para destacá-la na barra. Toque novamente para ver todas."}</p>
    <ul className="vv-color-list">
      {colors.map(c=><li key={c.name}>
        <button type="button" aria-pressed={current===c} onClick={()=>setSelected(current===c?"":c.name)}>
          <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full border text-xs" style={{backgroundColor:c.hex ?? "var(--muted)"}}>{!c.hex && "?"}</span>
          <span className="min-w-0 wrap-anywhere">{c.name}</span>
          <span className="ml-auto shrink-0 tabular-nums">{c.count} · {percent(c.count)}</span>
        </button>
      </li>)}
    </ul>
  </>
}
