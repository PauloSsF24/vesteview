"use server"

import { revalidatePath } from "next/cache"
import { session } from "@/lib/vesteview/data"
import { encode, valid } from "@/lib/vesteview/preferences"

export async function saveStyle(values: string[]) {
  if (!valid(values)) return false
  const { db,id } = await session()
  const profile = await db.from("profiles").select("style_preferences,updated_at").eq("id",id).single()
  if (profile.error || !profile.data) return false
  const {data,error} = await db.from("profiles")
    .update({style_preferences:encode(profile.data.style_preferences,values)})
    .eq("id",id).eq("updated_at",profile.data.updated_at).select("id").single()
  if (error || !data) return false
  for (const path of ["/dashboard","/outfits","/weather","/settings"]) revalidatePath(path)
  return true
}
