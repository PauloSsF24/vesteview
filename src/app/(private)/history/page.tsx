import Link from "next/link"
import { Suspense } from "react"
import { History } from "lucide-react"
import { session } from "@/lib/vesteview/data"

export const metadata = {title:"Histórico"}
const card = "rounded-3xl border bg-card p-6"
type Entry = {id:string; wear_day:string; look_name:string|null; piece_names:string[]|null}

async function Recent() {
  const {db,id} = await session()
  const {data,error} = await db.from("outfit_history")
    .select("id,wear_day,look_name,piece_names").eq("user_id",id)
    .order("worn_at",{ascending:false}).order("id",{ascending:false}).limit(10)
  if (error || !data) return <p role="alert" className={card}>Não foi possível consultar o histórico. Tente novamente.</p>
  if (!data.length) return <section className={card+" py-14 text-center"}>
    <History className="mx-auto text-primary" size={32}/>
    <h2 className="mt-4 text-xl font-semibold">Seu primeiro registro</h2>
    <p className="mt-2 text-sm text-muted-foreground">Escolha “Vou usar este look” em uma sugestão ou nos favoritos.</p>
  </section>
  return <ol className="space-y-3">{(data as Entry[]).map(entry=>
    <li key={entry.id} className={card}>
      <time className="text-sm font-medium text-primary" dateTime={entry.wear_day}>{entry.wear_day.split("-").reverse().join("/")}</time>
      <h2 className="mt-1 text-lg font-semibold wrap-anywhere">{entry.look_name || "Look registrado"}</h2>
      <p className="mt-2 text-sm text-muted-foreground wrap-anywhere">{entry.piece_names?.join(" · ") || "Registro anterior sem detalhes das peças."}</p>
    </li>
  )}</ol>
}

export default function Page() {
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Histórico</h1>
        <p className="mt-2 text-sm text-muted-foreground">Até 10 usos recentes · Horário de Brasília</p>
      </div>
      <Link href="/outfits" className="rounded-full border px-4 py-3 text-sm font-medium hover:bg-secondary">Ver sugestões</Link>
    </header>
    <Suspense fallback={<p role="status">Carregando histórico…</p>}><Recent/></Suspense>
  </div>
}
