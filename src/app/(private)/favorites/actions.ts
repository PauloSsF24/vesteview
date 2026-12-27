"use server"

import { revalidatePath } from "next/cache"
import { session } from "@/lib/vesteview/data"
import { uuid, validLook } from "@/lib/vesteview/favorite-key"

function refresh() {
  for (const path of ["/history","/favorites","/dashboard","/outfits","/outfits/new","/my-looks","/weather"]) revalidatePath(path)
}

export async function saveFavorite(ids:string[],name:string,occasion:string|null) {
  if (!validLook(ids,name,occasion)) return false
  const {db} = await session()
  const {data,error} = await db.rpc("vv_save_favorite",{p_items:ids,p_name:name.trim(),p_occasion:occasion})
  if (error || !data) return false
  refresh()
  return true
}

export async function removeFavorite(outfitId:string) {
  if (!uuid(outfitId)) return false
  const {db,id} = await session()
  const {error} = await db.from("favorites").delete().eq("user_id",id).eq("outfit_id",outfitId)
  if (error) return false
  refresh()
  return true
}
