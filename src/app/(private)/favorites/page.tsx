import Link from "next/link"
import { Suspense } from "react"
import { Heart, Plus } from "lucide-react"
import { favorites } from "@/lib/vesteview/favorites"
import { session } from "@/lib/vesteview/data"
import { convertRow, type Row } from "@/lib/closet/gallery"
import { LookGallery } from "@/components/dashboard/look-gallery"
import { FavoriteButton } from "@/components/dashboard/favorite-button"
import { LookReasons } from "@/components/dashboard/look-reasons"

export const metadata = { title: "Favoritos" }
type Props = {searchParams:Promise<{pagina?:string | string[]}>}
const card = "min-w-0 rounded-3xl border bg-card p-5 sm:p-6"
const failure = <p role="alert" className={card}>Não foi possível carregar seus favoritos. Atualize a página para tentar novamente.</p>

async function Collection({searchParams}:Props) {
  const [list,params,{db,id}] = await Promise.all([favorites(),searchParams,session()])
  if (!list) return failure
  if (!list.length) return <section className={card+" py-14 text-center"}>
    <Heart size={34} className="mx-auto text-primary" />
    <h2 className="mt-5 text-xl font-semibold">Guarde seu primeiro look</h2>
    <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Toque no coração em uma sugestão para encontrar a combinação aqui.</p>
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
    <p className="text-sm text-muted-foreground">{list.length === 1 ? "1 look salvo" : list.length+" looks salvos"} · Mais recentes primeiro</p>
    <div className="grid gap-5 lg:grid-cols-2">
      {batch.map(entry=>{
        const pieces = entry.ids.flatMap(key=>catalog.get(key) ?? []).sort((a,b)=>order.indexOf(a.slot)-order.indexOf(b.slot))
        const slots = new Set(pieces.map(p=>p.slot))
        const incomplete = !slots.has("full_body") && !(slots.has("top") && slots.has("bottom"))
        return <article key={entry.id} className={card}>
          <h2 className="text-lg font-semibold wrap-anywhere">{entry.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{pieces.length === 1 ? "1 peça" : pieces.length+" peças"}</p>
          {incomplete && <p className="mt-3 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">Look incompleto. Algumas peças podem ter sido removidas do closet.</p>}
          {!!pieces.length && <>
            <LookGallery items={pieces} large={false} />
            <LookReasons pieces={pieces} reasons={[]} paletteOnly />
          </>}
          <FavoriteButton allowWear={!incomplete && pieces.length === entry.ids.length} favorite={entry} ids={entry.ids} />
        </article>
      })}
    </div>
    {pages>1 && <nav aria-label="Páginas de favoritos" className="flex items-center justify-center gap-5 text-sm">
      {page>1 && <Link href={"/favorites?pagina="+(page-1)}>← Anterior</Link>}
      <span>{page} de {pages}</span>
      {page<pages && <Link href={"/favorites?pagina="+(page+1)}>Próxima →</Link>}
    </nav>}
  </>
}

export default function Favorites({searchParams}:Props) {
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-semibold tracking-tight">Favoritos</h1>
      <Link href="/outfits" className="inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-medium hover:bg-secondary"><Plus size={16}/>Ver sugestões</Link>
    </header>
    <Suspense fallback={<p role="status">Carregando favoritos…</p>}><Collection searchParams={searchParams}/></Suspense>
  </div>
}
