import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { session } from "@/lib/vesteview/data"
import { ItemForm } from "@/components/closet/item-form"

export const metadata = { title: "Cadastrar peça" }

export default async function Page() {
  const { db, id } = await session()
  const [categories, occasions] = await Promise.all([
    db.from("categories").select("id,name").order("name"),
    db.from("occasions").select("id,name").order("name"),
  ])
  return <div className="space-y-6">
    <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
      <ArrowLeft size={16} /> Início
    </Link>
    <header>
      <p className="text-xs font-semibold tracking-widest text-primary uppercase">Meu closet</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Cadastrar peça</h1>
      <p className="mt-2 text-sm text-muted-foreground">Nome e categoria são obrigatórios. Os demais detalhes ajudam nas sugestões.</p>
    </header>
    {categories.error || occasions.error || !categories.data?.length || !occasions.data?.length
      ? <p role="alert" className="rounded-2xl border bg-card p-6">Não consegui carregar as categorias e ocasiões. Confira os dados iniciais do Supabase e recarregue a página.</p>
      : <ItemForm owner={id} categories={categories.data} occasions={occasions.data} />}
  </div>
}
