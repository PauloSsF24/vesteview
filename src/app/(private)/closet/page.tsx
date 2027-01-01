import Link from "next/link"
import { Suspense } from "react"
import { Plus, Shirt } from "lucide-react"
import { session, getWeather } from "@/lib/vesteview/data"
import { convertRow, type Item, type Row } from "@/lib/closet/gallery"
import { Gallery } from "@/components/closet/gallery"

import "./closet.css"

export const metadata = { title: "Meu Closet" }

async function todayAction() {
  "use server"
  const state = await getWeather()
  return { feels: state.data?.feels ?? null, city: state.data?.city ?? "", message: state.message }
}

async function contents() {
  const { db, id } = await session()
  const items: Item[] = []
  const batch = 250
  for (;;) {
    const { data, error } = await db.from("clothing_items")
      .select("id,updated_at,name,color,fabric,description,image_path,min_temperature,max_temperature,rain_suitable,categories(name),clothing_occasions(occasions(name))")
      .eq("user_id",id).order("created_at",{ascending:false}).order("id",{ascending:false})
      .range(items.length,items.length + batch - 1)
    if (error || !data) return null
    if (!data.length) break
    items.push(...(data as unknown as Row[]).map(convertRow))
    if (data.length < batch) break
  }
  return { id, items }
}

const add = <Link href="/closet/new" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"><Plus size={17} />Cadastrar peça</Link>

async function Collection() {
  const result = await contents()
  if (!result) return <section className="rounded-3xl border bg-card p-7" role="alert">
    <h2 className="text-xl font-semibold">Não foi possível carregar seu closet.</h2>
    <p className="mt-2 text-muted-foreground">Recarregue a página para tentar novamente.</p>
  </section>
  if (!result.items.length) return <section className="flex flex-col items-center gap-4 rounded-3xl border bg-card px-5 py-16 text-center">
    <Shirt size={72} strokeWidth={1.4} className="rounded-3xl bg-secondary p-4 text-primary" />
    <h1 className="text-2xl font-semibold">Seu closet começa aqui</h1>
    <p className="max-w-sm text-muted-foreground">Comece com uma peça única ou combine uma parte de cima com uma de baixo para receber sugestões.</p>
    {add}
  </section>
  return <>
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Meu Closet</h1>
        <p className="mt-2 text-sm text-muted-foreground">{result.items.length} {result.items.length === 1 ? "peça cadastrada" : "peças cadastradas"} · Selecione para ver detalhes.</p></div>
      {add}
    </header>
    <Gallery key={result.id} items={result.items} todayAction={todayAction} />
  </>
}

export default function Page() {
  return <div className="vv-closet space-y-5">
    <Suspense fallback={<div role="status" className="space-y-5 motion-safe:animate-pulse">
      <div className="h-12 w-52 rounded-xl bg-muted" /><div className="h-32 rounded-3xl bg-muted" />
      <div className="vv-shelf">
        {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] rounded-3xl bg-muted" />)}
      </div><span className="sr-only">Carregando peças…</span></div>}>
      <Collection />
    </Suspense>
  </div>
}
