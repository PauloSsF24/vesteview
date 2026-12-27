"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { change } from "@/lib/closet/change"
import { avatarPath,bucket,cleanName,validPhoto } from "@/lib/vesteview/profile"
import { uuid } from "@/lib/vesteview/favorite-key"

const conflict="O perfil mudou em outra tela. Atualize a página e confira os dados antes de salvar."
const failure="Não foi possível salvar o perfil. Confira a conexão e tente novamente."
const fail=(error:string)=>({ok:false as const,error})

export async function saveProfile(form:FormData) {
  const name=cleanName(form.get("name"))
  if (!name) return fail("Informe um nome com até 80 caracteres.")
  const mode=form.get("mode")
  const file=form.get("photo")
  if (mode!=="keep" && mode!=="remove" && mode!=="replace") return fail("Opção de foto inválida.")
  if (mode==="replace" && (!(file instanceof Blob) || !await validPhoto(file))) return fail("Foto inválida. Escolha outra imagem.")
  const db=await createClient()
  const auth=await db.auth.getUser()
  const owner=auth.data.user?.id
  if (auth.error || !owner || owner!==form.get("owner")) return fail("Sessão alterada. Entre novamente.")
  const {data:current,error}=await db.from("profiles").select("avatar_id,updated_at").eq("id",owner).maybeSingle()
  if (error || !current) return fail("Perfil indisponível. Confira a migração de perfil no Supabase.")
  if (form.get("version")!==current.updated_at) return fail(conflict)
  const old=uuid(current.avatar_id) ? current.avatar_id : null
  const next=mode==="replace" ? crypto.randomUUID() : mode==="remove" ? null : old
  const storage=db.storage.from(bucket)
  const result=await change(old ? avatarPath(owner,old) : null,next ? avatarPath(owner,next) : null,{
    async upload(path) {
      if (!(file instanceof Blob)) return false
      const {error}=await storage.upload(path,file,{contentType:"image/jpeg",upsert:false})
      return !error
    },
    async commit() {
      const response=await db.from("profiles").update({full_name:name,avatar_id:next})
        .eq("id",owner).eq("updated_at",current.updated_at).select("id").maybeSingle()
      if (response.error) return response.status>=400 && response.status<500 ? "failed" : "unknown"
      return response.data ? "ok" : "conflict"
    },
    async clean(path) {
      const {error}=await storage.remove([path])
      return !error
    },
  })
  if (result.status==="conflict") return fail(conflict)
  if (result.status==="upload") return fail("Não foi possível enviar a foto. Confira o Storage e tente novamente.")
  if (result.status==="unknown") return fail("Não foi possível confirmar o salvamento. Atualize o perfil antes de tentar novamente.")
  if (result.status!=="ok") return fail(failure)
  revalidatePath("/","layout")
  return {ok:true as const,warning:result.warning}
}
