import "@/components/outfits/collections.css"
import Link from "next/link"
import { Suspense } from "react"
import { Plus, Layers } from "lucide-react"
import { favorites } from "@/lib/vesteview/favorites"
import { catalog, personalLooks } from "@/lib/vesteview/personal-data"
import { Collection } from "@/components/outfits/collection"

export const metadata={title:"Meus looks"}
const create=<Link href="/outfits/new" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"><Plus size={16} aria-hidden/>Montar look</Link>

async function Saved() {
  const looks=await personalLooks()
  if (!looks) return <p role="alert" className="rounded-2xl border p-5">Não foi possível abrir Meus looks. Atualize a página para tentar novamente.</p>
  if (!looks.length) return <section className="rounded-3xl border bg-card px-5 vv-collection-empty text-center">
    <Layers aria-hidden className="mx-auto text-primary" size={36}/>
    <h2 className="mt-4 text-xl font-semibold">Guarde sua primeira combinação</h2>
    <p className="mx-auto my-4 max-w-md text-sm text-muted-foreground">Monte um look ou escolha uma sugestão e toque em “Salvar em Meus looks”.</p>
    <Link href="/outfits" className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm hover:bg-secondary">Explorar sugestões</Link>
  </section>
  const [closet,saved]=await Promise.all([catalog(),favorites()])
  if (!closet) return <p role="alert">Não foi possível abrir o closet. Atualize a página.</p>
  const used=new Set(looks.flatMap(l=>l.piece_ids))
  return <Collection key={closet.id} looks={looks} items={closet.items.filter(p=>used.has(p.id))} saved={saved}/>
}

export default function MyLooks() {
  return <div className="vv-collections space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Meus looks</h1>
        <p className="mt-1 text-sm text-muted-foreground">Organize suas combinações e escolha o que vestir.</p>
      </div>
      {create}
    </header>
    <Suspense fallback={<p role="status">Carregando seus looks…</p>}><Saved/></Suspense>
  </div>
}
