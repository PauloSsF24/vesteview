import Link from "next/link"
import { Suspense } from "react"
import { Heart, Plus } from "lucide-react"
import { favorites } from "@/lib/vesteview/favorites"
import { session } from "@/lib/vesteview/data"
import { convertRow, type Row } from "@/lib/closet/gallery"
import { LookSummary } from "@/components/outfits/look-summary"
import { FavoriteButton } from "@/components/dashboard/favorite-button"
import "@/components/outfits/collections.css"

export const metadata = { title: "Favoritos" }
type Props = {searchParams:Promise<{pagina?:string | string[]}>}
const card = "min-w-0 rounded-3xl border bg-card p-5 sm:p-6"
const failure = <p role="alert" className={card}>Não foi possível carregar seus favoritos. Atualize a página para tentar novamente.</p>

async function Collection({searchParams}:Props) {
  const [list,params,{db,id}] = await Promise.all([favorites(),searchParams,session()])
  if (!list) return failure
  if (!list.length) return <section className={card+" vv-collection-empty text-center"}>
    <Heart aria-hidden size={34} className="mx-auto text-primary" />
    <h2 className="mt-5 text-xl font-semibold">Seus favoritos aparecerão aqui</h2>
    <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Toque em “Favoritar look” nas sugestões ou em Meus looks para guardar uma combinação aqui.</p>
    <Link href="/outfits" className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Explorar sugestões</Link>
  </section>
  const pages = Math.ceil(list.length/8)
  const page = Math.min(pages, Math.max(1,Math.floor(Number(params.pagina)) || 1))
  const batch = list.slice((page-1)*8,page*8)
  const ids = [...new Set(batch.flatMap(row=>row.ids))]
  const rows: Row[] = []
  if (ids.length) {
    const {data,error} = await db.from("clothing_items")
      .select("id,updated_at,name,color,fabric,description,image_path,min_temperature,max_temperature,rain_suitable,categories(name,slot),clothing_occasions(occasions(name))")
      .eq("user_id",id).in("id",ids)
    if (error || !data) return failure
    rows.push(...data as unknown as Row[])
  }
  const order = ["full_body","top","bottom","outerwear","footwear","accessory"]
  const catalog = new Map(rows.map(row=>{
    const category = (Array.isArray(row.categories) ? row.categories[0] : row.categories) as {name:string; slot?:string}|null
    const item = convertRow(row)
    return [row.id,{...item,role:item.category,slot:category?.slot ?? ""}] as const
  }))
  return <>
    <p className="text-sm text-muted-foreground">{list.length === 1 ? "1 favorito" : list.length+" favoritos"} · Mais recentes primeiro</p>
    <div className="vv-collection-grid">
      {batch.map(entry=>{
        const pieces = entry.ids.flatMap(key=>catalog.get(key) ?? []).sort((a,b)=>order.indexOf(a.slot)-order.indexOf(b.slot))
        const slots = new Set(pieces.map(p=>p.slot))
        const incomplete = !slots.has("full_body") && !(slots.has("top") && slots.has("bottom"))
        const missing = pieces.length !== entry.ids.length
        return <article key={entry.id} className={card+" vv-collection-card"}>
          <LookSummary name={entry.name} pieces={pieces} favorite
            warning={incomplete || missing ? "Há peças ausentes ou incompatíveis. O registro de uso está indisponível para esta combinação." : undefined}/>
          <div className="vv-collection-actions">
            <FavoriteButton showRemove allowWear={!incomplete && !missing} favorite={entry} ids={entry.ids} />
          </div>
        </article>
      })}
    </div>
    {pages>1 && <nav aria-label="Páginas de favoritos" className="vv-collection-pages flex flex-wrap items-center justify-center gap-3 text-sm">
      {page>1 && <Link href={"/favorites?pagina="+(page-1)}>← Anterior</Link>}
      <span>{page} de {pages}</span>
      {page<pages && <Link href={"/favorites?pagina="+(page+1)}>Próxima →</Link>}
    </nav>}
  </>
}

export default function Favorites({searchParams}:Props) {
  return <div className="vv-collections space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-3xl font-semibold tracking-tight">Favoritos</h1>
        <p className="mt-1 text-sm text-muted-foreground">Remover um favorito mantém as peças, os looks salvos e o histórico.</p></div>
      <Link href="/outfits" className="inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-medium hover:bg-secondary"><Plus size={16} aria-hidden/>Ver sugestões</Link>
    </header>
    <Suspense fallback={<p role="status">Carregando favoritos…</p>}><Collection searchParams={searchParams}/></Suspense>
  </div>
}
