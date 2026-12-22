import { session } from "./data"
import { roleOf, type Category, type Piece } from "./looks"
import { convertRow, type Row, type Item } from "@/lib/closet/gallery"

export type LookItem = Item & { role: string }

export async function loadLook(pieces: Piece[], categories: Category[]): Promise<LookItem[] | null> {
  if (!pieces.length) return []
  const { db, id } = await session()
  const { data, error } = await db.from("clothing_items")
    .select("id,category_id,updated_at,name,color,fabric,description,image_path,min_temperature,max_temperature,rain_suitable,categories(name),clothing_occasions(occasions(name))")
    .eq("user_id", id).in("id", pieces.map(p => p.id))
  if (error || !data) return null
  const rows = data as unknown as (Row & { category_id: string })[]
  const result: LookItem[] = []
  for (const p of pieces) {
    const row = rows.find(item => item.id === p.id)
    if (!row || row.category_id !== p.category_id || row.min_temperature !== p.min_temperature || row.max_temperature !== p.max_temperature ||
        row.rain_suitable !== p.rain_suitable) return null
    result.push({ ...convertRow(row), role: roleOf(p,categories) })
  }
  return result
}
