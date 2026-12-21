import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { limit, parseItem, uuid, type Entry } from "@/lib/closet/validation"
import { change } from "@/lib/closet/change"

const fail = (message: string, status = 400) => Response.json({message},{status})
const conflict = "Esta peça foi alterada ou removida. Recarregue a página antes de continuar."

export async function POST(request: Request) {
  if (request.headers.get("x-vesteview") !== "closet" || request.headers.get("sec-fetch-site") === "cross-site")
    return fail("Solicitação inválida.",403)
  if (Number(request.headers.get("content-length")) > limit + 65536) return fail("A foto deve ter até 5 MB.",413)
  const db = await createClient()
  const { data: auth, error } = await db.auth.getUser()
  if (error || !auth.user) return fail("Entre novamente para continuar.",401)
  const owner = auth.user.id
  const form = await request.formData().catch(() => null)
  if (!form) return fail("Formulário inválido.")
  const id = String(form.get("id") ?? "")
  const op = form.get("operation")
  if (!uuid.test(id) || (op !== "update" && op !== "delete")) return fail("Operação inválida.")
  const current = await db.from("clothing_items").select("updated_at,image_path").eq("id",id).eq("user_id",owner).maybeSingle()
  if (current.error) return fail("Não foi possível consultar a peça.",503)
  if (!current.data || current.data.updated_at !== form.get("version")) return fail(conflict,409)
  const version = current.data.updated_at
  const original: string | null = current.data.image_path
  let entry: Entry | null = null
  if (op === "update") {
    if (form.get("owner") !== owner) return fail("Sessão alterada. Recarregue a página.",403)
    try { entry = await parseItem(form) }
    catch (err) { return fail(err instanceof Error ? err.message : "Confira os campos.") }
  }
  const file = entry?.photo
  const next = file ? owner + "/" + crypto.randomUUID() + "." + entry?.ext :
    op === "delete" || form.get("removePhoto") === "yes" ? null : original
  const storage = db.storage.from("clothing-images")
  const result = await change(original,next,{
    async upload(path) {
      if (!file) return false
      const response = await storage.upload(path,file,{contentType:file.type,upsert:false})
      return !response.error
    },
    async commit(path) {
      const response = await db.rpc("vesteview_manage_clothing",{
        p_id:id, p_version:version, p_operation:op,
        p_fields:entry ? {...entry.item,image_path:path} : {}, p_occasions:entry?.occasions ?? [],
      })
      if (response.error?.code === "PGRST202") return "setup"
      if (response.error) return response.status >= 400 && response.status < 500 ? "failed" : "unknown"
      if (response.data === false) return "conflict"
      return response.data === true ? "ok" : "unknown"
    },
    async clean(path) {
      const parts = path.split("/")
      if (parts.length !== 2 || parts[0] !== owner || !/^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(parts[1])) return false
      const refs = await db.from("clothing_items").select("id").eq("user_id",owner).eq("image_path",path).limit(1)
      if (refs.error || !refs.data) return false
      if (refs.data.length) return true
      const removed = await storage.remove([path])
      return !removed.error && Boolean(removed.data?.length)
    },
  })
  if (result.status === "ok" || result.status === "unknown") {
    for (const path of ["/closet","/closet/edit","/dashboard","/outfits","/favorites","/history"]) revalidatePath(path)
  }
  if (result.status !== "ok") {
    const messages = {
      conflict, upload:"Não foi possível enviar a nova foto. Confira o arquivo.",
      setup:"A função de gerenciamento ainda não está disponível. Confira a migração 08.3.",
      failed:"Não foi possível concluir. Confira os dados e as ocasiões.",
      unknown:"Não foi possível confirmar a operação. Recarregue o closet antes de repetir.",
    }
    return fail(messages[result.status] + (result.warning ? " Confira também o armazenamento da foto." : ""), result.status === "conflict" ? 409 : 500)
  }
  return Response.json({id, warning:result.warning ? "Alteração salva. Não foi possível confirmar a limpeza da foto antiga no Storage." : null})
}
