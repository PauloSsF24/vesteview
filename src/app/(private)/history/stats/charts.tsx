"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Shirt } from "lucide-react"
import { br, weekday, type analyze } from "./model"

type Stats=ReturnType<typeof analyze>
const pill="min-h-10 rounded-full border px-3 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
export function Frequency({days}:{days:Stats["days"]}) {
  const [selected,pick]=useState<number|null>(null)
  const [limit,expand]=useState(4)
  const counts=weekday.map((_,i)=>days.reduce((n,d)=>d.day===i?n+d.count:n,0))
  const max=Math.max(1,...counts)
  const visible=days.filter(d=>selected===null||selected===d.day)
  const sum=visible.reduce((n,d)=>n+d.count,0)
  return <>
    <p className="mt-1 text-sm text-muted-foreground">Selecione uma barra para consultar as datas. Toque de novo para ver todas.</p>
    <div className="my-5 grid grid-cols-7 gap-1 sm:gap-3">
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
    <p aria-live="polite" className="border-t pt-4 text-sm font-semibold">{selected===null?"Todos os dias":weekday[selected]} · {sum} {sum===1?"uso":"usos"}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      {visible.slice(0,limit).map(d=><Link key={d.date} prefetch={false} className="rounded-full border px-3 py-2 text-sm hover:bg-muted"
        href={"/history?de="+d.date+"&ate="+d.date}>{br(d.date)} · {d.count}</Link>)}
      {visible.length>limit && <button className="px-2 text-sm text-primary" onClick={()=>expand(limit+10)}>Mais datas</button>}
    </div>
  </>
}

export function Ranking({items}:{items:Stats["ranking"]}) {
  const [tab,choose]=useState(0)
  const [limit,expand]=useState(5)
  const rows=tab===1?[...items].sort((a,b)=>a.uses-b.uses):tab===2?items.filter(p=>!p.uses):items
  return <>
    <div className="my-4 flex flex-wrap gap-2">{["Mais usadas","Menos usadas","Sem uso"].map((text,i)=>
      <button type="button" key={text} className={pill} aria-pressed={tab===i} onClick={()=>{choose(i);expand(5)}}>{text}</button>)}</div>
    {!rows.length && <p className="text-sm text-muted-foreground">Todas as peças têm uso registrado neste período.</p>}
    <ul className="divide-y">{rows.slice(0,limit).map(p=><li key={p.id} className="flex items-center gap-3 py-3">
      <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted">
        {p.photo?<Image fill unoptimized sizes="56px" className="object-contain" alt="" src={"/closet/photo?id="+p.id+"&v="+encodeURIComponent(p.updated_at)}/>:<Shirt size={20}/>}
      </span>
      <div className="min-w-0 flex-1">
        <Link prefetch={false} href={"/closet/edit?id="+p.id} className="text-sm font-medium wrap-anywhere hover:underline">{p.name}</Link>
        <p className="text-xs text-muted-foreground">{p.last?"Último uso em "+br(p.last):"Sem uso identificado no histórico"}</p>
      </div>
      <span className="text-sm font-semibold tabular-nums">{p.uses} {p.uses===1?"uso":"usos"}</span>
    </li>)}</ul>
    {limit<rows.length && <button className="min-h-11 text-sm text-primary" onClick={()=>expand(limit+10)}>Mostrar mais peças</button>}
  </>
}
