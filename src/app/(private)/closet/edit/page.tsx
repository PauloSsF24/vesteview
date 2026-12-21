import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { session } from "@/lib/vesteview/data"
import { uuid } from "@/lib/closet/validation"
import { ItemForm } from "@/components/closet/item-form"

export const metadata = { title: "Editar peça" }

export default async function Edit({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { db, id: owner } = await session()
  const { id } = await searchParams
  if (typeof id !== "string" || !uuid.test(id)) notFound()
  const [piece, categories, occasions] = await Promise.all([
    db.from("clothing_items").select("id,updated_at,name,description,color,fabric,category_id,min_temperature,max_temperature,rain_suitable,image_path,clothing_occasions(occasion_id)").eq("id",id).eq("user_id",owner).maybeSingle(),
    db.from("categories").select("id,name").order("name"),
    db.from("occasions").select("id,name").order("name"),
  ])
  if (piece.error || categories.error || occasions.error || !categories.data?.length || !occasions.data?.length)
    return <p role="alert">Não foi possível abrir o formulário. <Link href="/closet" className="underline">Voltar ao closet</Link></p>
  if (!piece.data) notFound()
  const { image_path, clothing_occasions, ...fields } = piece.data
  return <div className="space-y-6">
    <Link className="inline-flex items-center gap-2 text-sm text-muted-foreground" href="/closet"><ArrowLeft size={16} />Meu Closet</Link>
    <h1 className="text-3xl font-semibold tracking-tight">Editar peça</h1>
    <ItemForm key={id + fields.updated_at} owner={owner} categories={categories.data} occasions={occasions.data}
      existing={{ ...fields, hasPhoto:Boolean(image_path), occasionIds:clothing_occasions.map((c:{occasion_id:string}) => c.occasion_id) }} />
  </div>
}
