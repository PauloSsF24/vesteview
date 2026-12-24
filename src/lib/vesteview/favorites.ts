import { cache } from "react"
import { session } from "./data"
import { keyOf, type Favorite } from "./favorite-key"

type Outfit = {name:string; outfit_items:{clothing_id:string}[]}
type Entry = {outfit_id:string; outfits:Outfit | Outfit[] | null}

export const favorites = cache(async (): Promise<Favorite[] | null> => {
  const {db,id} = await session()
  const list: Favorite[] = []
  for (let start=0; ; start+=100) {
    const {data,error} = await db.from("favorites")
      .select("outfit_id,outfits(name,outfit_items(clothing_id))")
      .eq("user_id",id).order("created_at",{ascending:false}).order("outfit_id")
      .range(start,start+99)
    if (error || !data) return null
    for (const row of data as unknown as Entry[]) {
      const outfit = Array.isArray(row.outfits) ? row.outfits[0] : row.outfits
      if (!outfit) return null
      list.push({id:row.outfit_id,name:outfit.name,ids:outfit.outfit_items.map(i=>i.clothing_id)})
    }
    if (data.length < 100) return list
  }
})

export async function favoriteIndex() {
  const rows = await favorites()
  if (!rows) return null
  return new Map(rows.map(row => [keyOf(row.ids),row]))
}
