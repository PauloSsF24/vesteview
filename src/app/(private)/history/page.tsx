import Link from "next/link"
import { Fragment, Suspense } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, History, Shirt, ChartColumn, Search } from "lucide-react"
import { session } from "@/lib/vesteview/data"
import { validDay, wearToday } from "@/lib/vesteview/wear-day"
import { favoriteIndex } from "@/lib/vesteview/favorites"
import { keyOf } from "@/lib/vesteview/favorite-key"
import { convertRow, type Row } from "@/lib/closet/gallery"
import { LookGallery } from "@/components/dashboard/look-gallery"
import { FavoriteButton } from "@/components/dashboard/favorite-button"
import { Remove } from "./remove"
import { br, monthInfo, summarize, type Entry } from "./model"

import { interval, periods, weekday } from "./stats/model"
import { LookReasons } from "@/components/dashboard/look-reasons"
import "@/components/outfits/collections.css"
import "./history.css"

export const metadata = {title:"Histórico"}
type Props = {searchParams:Promise<Record<string,string|string[]|undefined>>}
const card="min-w-0 rounded-3xl border bg-card p-5 sm:p-6"
const field="mt-1 block min-h-11 w-full min-w-0 rounded-xl border bg-background px-3 text-sm"
const pill="inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-medium hover:bg-secondary"
const arrow="grid size-11 place-items-center rounded-full border hover:bg-secondary"
const order=["full_body","top","bottom","outerwear","footwear","accessory"]
const failure=<p role="alert" className={card}>Não foi possível consultar o histórico. Atualize a página para tentar novamente.</p>

async function Timeline({searchParams}:Props) {
  const [{db,id},params]=await Promise.all([session(),searchParams])
  const get=(key:string):string=>{const value=params[key]; return typeof value==="string" ? value : ""}
  const today=wearToday()
  const start=get("de"), end=get("ate"), query=get("q").trim().slice(0,100)
  if ((start && !validDay(start,today)) || (end && !validDay(end,today)) || (start && end && start>end))
    return <div role="alert" className={card}>Confira as datas. O início deve ser anterior ou igual ao fim e nenhuma data pode ser futura. <Link className="text-primary underline" href="/history">Limpar filtros</Link></div>
  const selectedMonth=get("mes")
  const month=validDay(selectedMonth+"-01",today) && (!start || selectedMonth>=start.slice(0,7)) && (!end || selectedMonth<=end.slice(0,7))
    ? selectedMonth : (end || start || today).slice(0,7)
  const info=monthInfo(month)
  const custom=!!(start || end || get("todos")==="1")
  const from=custom ? start : month+"-01"
  const until=custom ? end || today : info.end<today ? info.end : today
  const day=validDay(get("dia"),today) && get("dia")>=from && get("dia")<=until && get("dia").startsWith(month+"-") ? get("dia") : ""
  const link=(overrides:Record<string,string>)=>{
    const url=new URLSearchParams()
    for(const [k,v] of Object.entries({q:query,mes:month,de:start,ate:end,todos:custom && !start && !end ? "1":"",dia:day,...overrides})) if(v) url.set(k,v)
    return "/history?"+url.toString()
  }
  const entries:Entry[]=[]
  for(let offset=0;;offset+=200){
    let request=db.from("outfit_history").select("id,wear_day,look_name,piece_ids,piece_names")
      .eq("user_id",id).lte("wear_day",until)
    if(from) request=request.gte("wear_day",from)
    const {data,error}=await request.order("wear_day",{ascending:false}).order("worn_at",{ascending:false}).order("id",{ascending:false}).range(offset,offset+199)
    if(error || !data) return failure
    entries.push(...data as Entry[])
    if(data.length<200) break
  }
  const ranges=periods.map(([key,label])=>{
    const span=interval(key,today)
    const rolling=key!=="mes" && key!=="todos"
    const active=rolling ? custom && start===span.start && end===today :
      key==="mes" ? !custom && month===today.slice(0,7) : custom && !start && !end
    const href=link({mes:today.slice(0,7),dia:"",de:rolling?span.start:"",ate:rolling?today:"",todos:key==="todos"?"1":""})
    return {key,label,active,href}
  })
  const period=ranges.find(item=>item.active)?.key
  const stats=summarize(entries,query,day,Number(get("pagina")))
  const ids=[...new Set(stats.rows.flatMap(row=>row.piece_ids ?? []))]
  const index=ids.length ? await favoriteIndex() : null
  const rows:Row[]=[]
  if(ids.length){
    const {data,error}=await db.from("clothing_items")
      .select("id,updated_at,name,color,fabric,description,image_path,min_temperature,max_temperature,rain_suitable,categories(name,slot),clothing_occasions(occasions(name))")
      .eq("user_id",id).in("id",ids)
    if(error || !data) return failure
    rows.push(...data as unknown as Row[])
  }
  const catalog=new Map(rows.map(row=>{
    const category=(Array.isArray(row.categories)?row.categories[0]:row.categories) as {slot?:string}|null
    const piece=convertRow(row)
    return [row.id,{...piece,role:piece.category,slot:category?.slot ?? ""}] as const
  }))
  const prev=month>"0001-01" && (!custom || !from || month>from.slice(0,7))
  const next=month<until.slice(0,7) || (!custom && month<today.slice(0,7))
  return <>
    <nav className="vv-periods" aria-label="Períodos rápidos">
      {ranges.map(r=><Link key={r.key} prefetch={false} href={r.href} aria-current={r.active?"page":undefined} className={pill}>{r.label}</Link>)}
    </nav>
    <form key={[month,start,end,query].join("|")} action="/history" method="get" className={card+" vv-history-filters text-sm font-medium"}>
      <input type="hidden" name="mes" value={month}/>
      {custom && !start && !end && <input type="hidden" name="todos" value="1"/>}
      <label className="relative min-w-0">Buscar no histórico<Search aria-hidden size={16} className="absolute bottom-3.5 left-3 text-muted-foreground"/><input className={field} type="search" name="q" maxLength={100} defaultValue={query} placeholder="Nome do look ou da peça"/></label>
      <label className="min-w-0">De<input className={field} type="date" name="de" max={today} defaultValue={start}/></label>
      <label className="min-w-0">Até<input className={field} type="date" name="ate" max={today} defaultValue={end}/></label>
      <button className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground">Filtrar</button>
      <Link href="/history" className="grid min-h-11 place-items-center text-primary">Limpar filtros</Link>
    </form>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <p className="font-medium">{custom ? (from ? br(from) : "Início do histórico")+" até "+br(until) : info.label}</p>
      {period && !query ? <Link className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline" href={"/history/stats?periodo="+period}>
        <ChartColumn aria-hidden size={16}/>Estatísticas do período
      </Link> : <Link className="inline-flex min-h-11 items-center gap-2 text-primary hover:underline" href="/history/stats"><ChartColumn aria-hidden size={16}/>Estatísticas gerais</Link>}
    </div>
    <div className="vv-history-totals grid grid-cols-3 gap-2 sm:gap-4">
      {([[History,"Usos",stats.total],[CalendarDays,"Dias com uso",stats.days.size],[Shirt,"Peças distintas",stats.unique]] as const).map(([Icon,label,value])=>
        <div key={label} className="rounded-2xl border bg-card p-3 sm:p-5">
          <Icon size={18} className="text-primary" aria-hidden/>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
          <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
        </div>)}
    </div>
    <div className="vv-history-body">
      <section className="vv-calendar min-w-0 rounded-3xl border bg-card p-4" aria-label="Calendário de usos">
        <div className="flex items-center justify-between">
          {prev?<Link prefetch={false} scroll={false} href={link({mes:info.previous,dia:""})} aria-label="Mês anterior" className={arrow}><ChevronLeft size={18}/></Link>:<span className="size-11"/>}
          <h2 className="font-semibold first-letter:uppercase">{info.label}</h2>
          {next?<Link prefetch={false} scroll={false} href={link({mes:info.next,dia:""})} aria-label="Próximo mês" className={arrow}><ChevronRight size={18}/></Link>:<span className="size-11"/>}
        </div>
        <div className="vv-dates mt-3 grid grid-cols-7 gap-y-1 text-center text-xs">
          {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d=><span key={d} className="py-2 text-muted-foreground">{d}</span>)}
          {Array.from({length:info.offset},(_,i)=><span key={"pad"+i}/>)}
          {Array.from({length:info.length},(_,i)=>{
            const date=month+"-"+String(i+1).padStart(2,"0")
            const count=stats.days.get(date)
            const base="mx-auto grid h-10 w-full max-w-10 place-content-center rounded-xl tabular-nums "+(date===today?"ring-1 ring-primary ring-inset ":"")
            return count ? <Link key={date} prefetch={false} scroll={false} href={link({dia:day===date?"":date})}
              aria-current={date===day?"date":undefined} aria-label={br(date)+" · "+count+(count===1?" uso":" usos")}
              className={base+(day===date?"bg-primary text-primary-foreground":"bg-secondary font-semibold text-secondary-foreground hover:ring-1 hover:ring-primary")}>
              {i+1}<span aria-hidden className="mt-1 flex justify-center gap-0.5">
                {Array.from({length:Math.min(count,3)},(_,n)=><span key={n} className="size-1 rounded-full bg-current"/>)}
              </span>
            </Link>:<span className={base+(date>until || date<from?"opacity-35":"text-muted-foreground")} key={date}>{i+1}</span>
          })}
        </div>
        <p className="mt-4 border-t pt-3 text-xs leading-5 text-muted-foreground">Selecione um dia com pontos para ver os looks. Três pontos indicam três ou mais usos. Os totais acima continuam mostrando o período filtrado.</p>
      </section>
      <section className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{day?br(day):"Registros"} · {stats.count}</h2>
          {day && <Link className="inline-flex min-h-11 items-center text-sm text-primary" scroll={false} href={link({dia:""})}>Mostrar período</Link>}
        </div>
        {!stats.count && <div className={card}><h3 className="font-semibold">Nenhum uso encontrado</h3>
          <p className="mt-2 text-sm text-muted-foreground">Ajuste o período ou a busca. Para registrar um look, escolha “Vou usar este look” nas sugestões.</p><Link href="/outfits" className={pill+" mt-4"}>Ver sugestões</Link></div>}
        {stats.rows.map((entry,i)=>{
          const keys=entry.piece_ids ?? []
          const pieces=keys.flatMap(key=>catalog.get(key) ?? []).sort((a,b)=>order.indexOf(a.slot)-order.indexOf(b.slot))
          const slots=new Set(pieces.map(p=>p.slot))
          const complete=pieces.length===keys.length && slots.size===keys.length && (slots.has("full_body") ? !slots.has("top") && !slots.has("bottom") : slots.has("top") && slots.has("bottom"))
          const name=entry.look_name || "Look registrado"
          const first=i===0 || stats.rows[i-1].wear_day!==entry.wear_day
          const count=stats.days.get(entry.wear_day) ?? 0
          const dayName=weekday[new Date(entry.wear_day+"T12:00:00Z").getUTCDay()]
          return <Fragment key={entry.id}>
            {first && !day && <h3 className="vv-date-heading">
              <time dateTime={entry.wear_day}>{dayName} · {br(entry.wear_day)}</time>
              <span>{count===1?"1 uso":count+" usos"}</span>
            </h3>}
            <article className={card+" vv-collection-card"}>
            <header className="flex flex-wrap items-center justify-between gap-2">
              {day ? <h3 className="text-lg font-semibold wrap-anywhere">{name}</h3> :
                <h4 className="text-lg font-semibold wrap-anywhere">{name}</h4>}
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{keys.length===1?"1 peça":keys.length+" peças"}</span>
            </header>
            {!!pieces.length && <>
              <div className="vv-collection-pics" data-size={pieces.length}><LookGallery items={pieces} large={false}/></div>
              <div className="vv-collection-tones"><LookReasons pieces={pieces} reasons={[]} paletteOnly/></div>
            </>}
            <p className="mt-3 text-xs leading-5 text-muted-foreground wrap-anywhere">{entry.piece_names?.length ? "Na data do uso · "+entry.piece_names.join(" · ") : "Registro sem detalhes das peças."}</p>
            {!complete && <p className="mt-2 text-sm text-muted-foreground">A combinação original está indisponível para favoritar.</p>}
            <div className="vv-history-actions mt-4 flex flex-wrap items-end justify-between gap-x-2 border-t">
              {complete && <FavoriteButton key={keyOf(keys)} ids={keys} label={name} allowWear={false} favorite={index ? index.get(keyOf(keys)) ?? null : undefined}/>}
              <Remove id={entry.id} name={name} date={br(entry.wear_day)}/>
            </div>
            </article>
          </Fragment>
        })}
        {stats.pages>1 && <nav aria-label="Páginas do histórico" className="flex flex-wrap items-center justify-center gap-3 text-sm">
          {stats.current>1 && <Link className={pill} href={link({pagina:String(stats.current-1)})}>Anterior</Link>}
          {stats.current} de {stats.pages}
          {stats.current<stats.pages && <Link className={pill} href={link({pagina:String(stats.current+1)})}>Próxima</Link>}
        </nav>}
      </section>
    </div>
  </>
}

export default function Page(props:Props) {
  return <div className="vv-history space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-3xl font-semibold tracking-tight">Histórico</h1>
        <p className="mt-2 text-sm text-muted-foreground">Datas de Brasília · Fotos e cores atuais do closet</p></div>
      <div className="flex flex-wrap gap-2">
        <Link href="/outfits" className={pill}>Ver sugestões</Link>
      </div>
    </header>
    <Suspense fallback={<p role="status">Carregando histórico…</p>}><Timeline {...props}/></Suspense>
  </div>
}
