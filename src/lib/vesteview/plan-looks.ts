import { wardrobe } from "./data"
import { suggest, rainExpected, type Piece } from "./looks"
import { loadLook, type LookItem } from "./look-selection"
import { advice } from "./planning"
import type { Hour } from "./weather"

export type Plan = { byTime: Record<string,string[]>; catalog: Record<string,LookItem>; empty: boolean }

export async function planLooks(hours: Hour[]): Promise<Plan | null> {
  const closet = await wardrobe()
  if (closet.failed) return null
  const byTime: Record<string,string[]> = {}
  const chosen = new Map<string,Piece>()
  for (const h of hours) {
    const { wet } = advice(hours,h,rainExpected)
    const items = suggest(closet.pieces,closet.categories,h.feels,wet)
    byTime[h.time] = items.map(p => p.id)
    for (const item of items) chosen.set(item.id,item)
  }
  const catalog: Record<string,LookItem> = {}
  const entries = [...chosen.values()]
  for (let i=0; i<entries.length; i+=40) {
    const result = await loadLook(entries.slice(i,i+40),closet.categories)
    if (!result) return null
    for (const item of result) catalog[item.id] = item
  }
  return { byTime, catalog, empty:!closet.pieces.length }
}
