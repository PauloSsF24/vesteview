import Link from "next/link"
import { Suspense } from "react"
import { session } from "@/lib/vesteview/data"
import { favorites } from "@/lib/vesteview/favorites"
import { convertRow, type Row, type Item } from "@/lib/closet/gallery"
import { isSlot, type Choice } from "@/lib/vesteview/builder"
import { Builder } from "@/components/outfits/builder"

export const metadata = { title:"Montar look" }

async function catalog() {
  const {db,id} = await session()
  const items: (Item & Choice)[] = []
  for (let start=0; ; start+=100) {
    const {data,error} = await db.from("clothing_items")
      .select("id,updated_at,name,color,fabric,description,image_path,min_temperature,max_temperature,rain_suitable,categories(name,slot),clothing_occasions(occasions(name))")
      .eq("user_id",id).order("created_at",{ascending:false}).order("id").range(start,start+99)
    if (error || !data) return null
    for (const row of data as unknown as Row[]) {
      const category = Array.isArray(row.categories) ? row.categories[0] : row.categories
      const slot = category && "slot" in category ? category.slot : null
      if (isSlot(slot)) items.push({...convertRow(row),slot})
    }
    if (data.length<100) return {items,id}
  }
}

async function Workspace() {
  const [closet,saved] = await Promise.all([catalog(),favorites()])
  if (!closet) return <p role="alert">Não foi possível carregar o closet. Atualize a página para tentar novamente.</p>
  if (!closet.items.length) return <section className="rounded-3xl border bg-card px-5 py-12 text-center">
    <h2 className="text-xl font-semibold">Comece pelo seu closet</h2>
    <p className="mt-2 text-sm text-muted-foreground">Cadastre uma peça única ou uma parte de cima e uma de baixo.</p>
    <Link href="/closet/new" className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">Cadastrar peça</Link>
  </section>
  return <Builder key={closet.id} items={closet.items} saved={saved}/>
}

export default function NewOutfit() {
  return <div className="space-y-5">
    <Link href="/outfits" className="text-sm font-medium text-primary hover:underline">← Voltar às sugestões</Link>
    <h1 className="text-3xl font-semibold tracking-tight">Montar look</h1>
    <Suspense fallback={<p role="status">Abrindo seu closet…</p>}><Workspace/></Suspense>
  </div>
}
