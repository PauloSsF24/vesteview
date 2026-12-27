"use server"

import { revalidatePath } from "next/cache"
import { session } from "@/lib/vesteview/data"
import { validLook } from "@/lib/vesteview/favorite-key"
import { validRef, type Ref } from "@/lib/vesteview/personal"

function refresh() {
  revalidatePath("/my-looks")
  revalidatePath("/outfits/new")
}

export async function savePersonal(ids:string[],name:string,ref:Ref|null) {
  if (!validLook(ids,name,null) || (ref!==null && !validRef(ref))) return "invalid"
  const {db,id}=await session()
  const fields={name:name.trim(),piece_ids:ids}
  const table=db.from("personal_looks")
  const query=ref ? table.update(fields).eq("user_id",id).eq("id",ref.id).eq("revision",ref.revision) : table.insert(fields)
  const {data,error}=await query.select("id").maybeSingle()
  if (error) return "failed"
  if (!data) return "stale"
  refresh()
  return "ok"
}

export async function deletePersonal(ref:Ref) {
  if (!validRef(ref)) return "invalid"
  const {db,id}=await session()
  const {data,error}=await db.from("personal_looks").delete().eq("user_id",id)
    .eq("id",ref.id).eq("revision",ref.revision).select("id").maybeSingle()
  if (error) return "failed"
  if (!data) return "stale"
  refresh()
  return "ok"
}
