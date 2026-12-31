import { Suspense } from "react"
import Link from "next/link"
import { CalendarDays, Heart, History, Shirt, Sparkles } from "lucide-react"
import { session } from "@/lib/vesteview/data"
import { wearToday } from "@/lib/vesteview/wear-day"
import { favorites } from "@/lib/vesteview/favorites"
import { tone } from "@/lib/vesteview/colors"
import { analyze, br, interval, periods, type Piece, type Wear } from "./model"
import { Frequency, Ranking } from "./charts"

export const metadata={title:"Estatísticas"}
type Props={searchParams:Promise<{periodo?:string|string[]}>}
const card="min-w-0 rounded-3xl border bg-card p-5 sm:p-6"
const title="text-lg font-semibold tracking-tight"
const muted="mt-1 text-sm leading-6 text-muted-foreground"
const failure=<p className={card} role="alert">Não foi possível carregar todas as estatísticas. Atualize a página para tentar novamente.</p>

async function Dashboard({searchParams}:Props) {
  const [{db,id},params]=await Promise.all([session(),searchParams])
  const range=interval(params.periodo,wearToday())
  async function loadItems() {
    const items:Piece[]=[]
    for(let n=0;;) {
      const {data,error}=await db.from("clothing_items").select("id,name,color,created_at,updated_at,image_path")
        .eq("user_id",id).order("id").range(n,n+199)
      if(error||!data) return null
      for(const p of data) items.push({id:p.id,name:p.name,color:p.color,created_at:p.created_at,updated_at:p.updated_at,photo:!!p.image_path})
      if(!data.length) return items
      n+=data.length
    }
  }
  async function loadHistory() {
    const rows:Wear[]=[]
    for(let n=0;;) {
      const {data,error}=await db.from("outfit_history").select("wear_day,piece_ids,piece_names,look_name")
        .eq("user_id",id).lte("wear_day",range.end).order("wear_day",{ascending:false}).order("id").range(n,n+199)
      if(error||!data) return null
      rows.push(...data as Wear[])
      if(!data.length) return rows
      n+=data.length
    }
  }
  const [items,rows,favs]=await Promise.all([loadItems(),loadHistory(),favorites()])
  if(!items || !rows || !favs) return failure
  const stats=analyze(items,rows,favs.map(f=>f.ids),range)
  const history="/history?de="+range.start+"&ate="+range.end
  const first=stats.forgotten[0]
  const main=stats.ranking[0]
  const missing=items.length-stats.used
  const summary=[
    [History,"Usos",stats.total],[CalendarDays,"Dias com uso",stats.days.length],
    [Shirt,"Peças distintas",stats.distinct],[Heart,"Favoritos atuais",favs.length]
  ] as const
  return <div className="mx-auto max-w-6xl space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-3xl font-semibold tracking-tight">Estatísticas</h1>
        <p className={muted}>{range.start?br(range.start)+" a "+br(range.end):"Todo o histórico até "+br(range.end)} · Horário de Brasília</p>
      </div>
      <Link href={history} className="rounded-full border px-4 py-3 text-sm font-medium hover:bg-muted">Conferir no histórico →</Link>
    </header>
    <nav className="flex flex-wrap gap-2" aria-label="Período de uso">
      {periods.map(([key,label])=><Link key={key} prefetch={false} href={"/history/stats?periodo="+key}
        aria-current={range.key===key?"page":undefined}
        className={"rounded-full border px-4 py-3 text-sm font-medium "+(range.key===key?"border-primary bg-primary text-primary-foreground":"bg-card hover:bg-muted")}>{label}</Link>)}
    </nav>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {summary.map(([Icon,label,value])=><div key={label} className="rounded-2xl border bg-card p-4">
        <Icon size={18} aria-hidden className="mb-3 text-primary"/>
        <p className="text-2xl font-semibold tabular-nums">{value}</p><p className="text-sm text-muted-foreground">{label}</p>
      </div>)}
    </div>
    {stats.unknown>0 && <p className={muted}>Registros sem identificação das peças ({stats.unknown}) entram apenas no total de usos e na frequência.</p>}
    <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
      <section className={card}>
        <h2 className={title}>Usos por dia da semana</h2>
        {stats.total?<Frequency key={range.key} days={stats.days}/>:<p className={muted}>Nenhum uso neste período. <Link className="text-primary underline" href="/outfits">Ver sugestões de looks</Link></p>}
      </section>
      <section className={card}>
        <h2 className={title}>Quanto do closet você usou?</h2>
        {items.length?<><div className="mt-4 flex items-center gap-5">
          <div className="grid size-24 shrink-0 place-items-center rounded-full" style={{background:"conic-gradient(var(--primary) "+stats.coverage+"%,var(--muted) 0)"}}>
            <span className="grid size-20 place-items-center rounded-full bg-card text-xl font-semibold">{stats.coverage}%</span>
          </div>
          <p className="text-sm leading-6"><strong>{stats.used} de {items.length}</strong> peças do closet atual aparecem nos registros do período.</p>
        </div>
        <p className={muted}>{missing?missing+(missing===1?" peça ainda sem uso registrado.":" peças ainda sem uso registrado."):"Você usou todas as peças do closet neste período."}</p>
        <p className={muted}>O histórico também pode incluir peças removidas.</p></>:<Link href="/closet/new" className="mt-4 block text-primary">Cadastrar minha primeira peça →</Link>}
      </section>
    </div>
    {items.length>0 && <section className="rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <h2 className="flex items-center gap-2 font-semibold"><Sparkles aria-hidden size={18} className="text-primary"/>Para variar o look</h2>
      {first?<p className={muted}>Há {stats.forgotten.length} {stats.forgotten.length===1?"peça":"peças"} sem uso registrado há pelo menos 30 dias. Experimente incluir <strong className="text-foreground">{first.name}</strong> no próximo look. {first.last?"Último uso em "+br(first.last)+".":"Sem uso registrado desde o cadastro."}</p>:
       <p className={muted}>{main?.uses?"No período, "+main.name+" apareceu em "+main.uses+(main.uses===1?" registro.":" registros.")+" Teste outra combinação com essa peça.":"Registre um look para acompanhar a frequência das suas peças."}</p>}
      <Link className="mt-3 inline-block text-sm font-medium text-primary" href="/outfits/new">Montar look →</Link>
    </section>}
    <div className="grid items-start gap-5 lg:grid-cols-2">
      {items.length>0 && <section className={card}><h2 className={title}>Uso das peças</h2>
        <p className={muted}>Contagens do período e última utilização em todo o histórico.</p>
        <Ranking key={range.key} items={stats.ranking}/>
      </section>}
      <section className={card}>
        <h2 className={title}>Looks mais usados</h2>
        <p className={muted}>Até cinco combinações no período. O coração indica um favorito atual.</p>
        {!stats.looks.length && <p className="mt-4 text-sm">Sem combinações identificadas.</p>}
        <ol className="mt-2 divide-y">{stats.looks.slice(0,5).map(look=><li key={look.key} className="flex items-center justify-between gap-3 py-4 text-sm">
          <div className="min-w-0 wrap-anywhere"><strong>{look.name}</strong> {look.favorite && <Heart className="inline fill-primary text-primary" aria-label="Favorito" size={15}/>}
            <p className={muted}>{look.pieces}</p>
          </div><span className="shrink-0 font-medium">{look.count}×</span>
        </li>)}</ol>
        <Link className="mt-3 inline-block text-sm font-medium text-primary" href="/favorites">Ver favoritos →</Link>
      </section>
    </div>
    {items.length>0 && <section className={card}>
      <h2 className={title}>Cores do closet atual</h2>
      <p className={muted}>Todas as peças cadastradas, independentemente do período.</p>
      <div className="mt-4 flex h-4 overflow-hidden rounded-full border" aria-hidden>
        {stats.palette.map(c=><span key={c.name} style={{width:c.count/items.length*100+"%",background:tone(c.name)?.hex ?? "var(--muted)"}}/>)}
      </div>
      <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">{stats.palette.map(c=>
        <li className="flex items-center gap-2" key={c.name}><span aria-hidden className="size-4 shrink-0 rounded-full border" style={{background:tone(c.name)?.hex ?? "var(--muted)"}}/>
          <span className="wrap-anywhere">{c.name}</span><span className="ml-auto text-muted-foreground">{c.count} · {Math.round(c.count/items.length*100)}%</span></li>)}</ul>
    </section>}
  </div>
}

export default function Page(props:Props) {
  return <Suspense fallback={<p role="status">Calculando estatísticas…</p>}><Dashboard {...props}/></Suspense>
}
