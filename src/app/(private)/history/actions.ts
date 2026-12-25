"use server"

import { revalidatePath } from "next/cache"
import { session } from "@/lib/vesteview/data"
import { validLook } from "@/lib/vesteview/favorite-key"
import { validDay } from "@/lib/vesteview/wear-day"

export async function recordWear(ids:string[],name:string,day:string,occasion:string|null) {
  if (!validDay(day) || !validLook(ids,name,occasion)) return "invalid"
  const {db} = await session()
  const {data,error} = await db.rpc("vv_record_wear",{
    p_items:ids, p_name:name.trim(), p_day:day, p_occasion:occasion
  })
  if (error || (data !== "saved" && data !== "duplicate")) return "failed"
  revalidatePath("/dashboard")
  revalidatePath("/history")
  return data === "saved" ? "saved" : "duplicate"
}
