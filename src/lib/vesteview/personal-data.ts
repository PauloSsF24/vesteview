import { session } from "./data"
import { convertRow, type Row, type Item } from "@/lib/closet/gallery"
import { isSlot, type Choice } from "./builder"
import type { Personal } from "./personal"

export async function catalog() {
  const {db,id} = await session()
  const items: (Item & Choice)[] = []
  for (let start=0; ; start+=100) {
    const {data,error} = await db.from("clothing_items")
      .select("id,updated_at,name,color,fabric,description,image_path,min_temperature,max_temperature,rain_suitable,categories(name,slot),clothing_occasions(occasions(name))")
      .eq("user_id",id).order("created_at",{ascending:false}).order("id").range(start,start+99)
    if (error || !data) return null
    for (const row of data as unknown as Row[]) {
      const category = Array.isArray(row.categories) ? row.categories[0] : row.categories
      const slot = category && "slot" in category ? category.slot : null
      if (isSlot(slot)) items.push({...convertRow(row),slot})
    }
    if (data.length<100) return {items,id}
  }
}

export async function personalLooks() {
  const {db,id}=await session()
  const list:Personal[]=[]
  for (let start=0; ; start+=100) {
    const {data,error}=await db.from("personal_looks").select("id,name,piece_ids,revision")
      .eq("user_id",id).order("updated_at",{ascending:false}).order("id").range(start,start+99)
    if (error || !data) return null
    list.push(...data as Personal[])
    if (data.length<100) return list
  }
}
