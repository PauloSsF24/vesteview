import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { parseItem, limit, type Entry } from "@/lib/closet/validation"
import { saveEntry } from "@/lib/closet/save"

const fail = (message: string, status = 400) => Response.json({ message }, { status })

export async function POST(request: Request) {
  if (request.headers.get("x-vesteview") !== "closet" || request.headers.get("sec-fetch-site") === "cross-site")
    return fail("Solicitação inválida.",403)
  if (Number(request.headers.get("content-length")) > limit + 65536)
    return fail("A foto deve ter até 5 MB.",413)
  const db = await createClient()
  const { data, error } = await db.auth.getUser()
  if (error || !data.user) return fail("Entre novamente para cadastrar a peça.",401)
  const user = data.user.id
  const form = await request.formData().catch(() => null)
  if (!form || form.get("owner") !== user) return fail("Sua sessão mudou. Recarregue a página.",403)
  let entry: Entry
  try { entry = await parseItem(form) }
  catch (err) { return fail(err instanceof Error ? err.message : "Confira o formulário.") }

  const [category, occasions] = await Promise.all([
    db.from("categories").select("id").eq("id",entry.item.category_id).maybeSingle(),
    db.from("occasions").select("id"),
  ])
  if (category.error || occasions.error) return fail("Não foi possível consultar as opções. Tente novamente.",503)
  const allowed = new Set((occasions.data ?? []).map((o: { id: string }) => o.id))
  if (!category.data || entry.occasions.some(id => !allowed.has(id))) return fail("Recarregue as categorias e ocasiões.")
  const id = crypto.randomUUID()
  const bucket = db.storage.from("clothing-images")
  const message = await saveEntry(entry, user + "/" + id, {
    async upload(path, file) {
      const result = await bucket.upload(path, file, { contentType: file.type, upsert: false })
      return !result.error
    },
    async insert(image_path) {
      const result = await db.from("clothing_items").insert({ ...entry.item, user_id: user, id, image_path })
      return !result.error
    },
    async associate(ids) {
      const result = await db.from("clothing_occasions").insert(ids.map(occasion_id => ({ clothing_id: id, occasion_id })))
      return !result.error
    },
    async removeItem() {
      const result = await db.from("clothing_items").delete().eq("user_id",user).eq("id",id).select("id")
      return !result.error && result.data?.length === 1
    },
    async removePhoto(path) {
      const result = await bucket.remove([path])
      return !result.error && Boolean(result.data?.length)
    },
  })
  for (const route of ["/dashboard","/closet","/outfits"]) revalidatePath(route)
  if (message) return fail(message,500)
  return Response.json({ id }, { status: 201 })
}
