import { offset } from "./preferences"
import { rotationData } from "./rotation-data"
import { forDay } from "./rotation"
import { favoriteIndex } from "./favorites"
import { keyOf, type Favorite } from "./favorite-key"
import { wardrobe } from "./data"
import { recommend, rainExpected, type Piece } from "./looks"
import { loadLook, type LookItem } from "./look-selection"
import { advice } from "./planning"
import type { Hour } from "./weather"

export type Plan = { carryByTime:Record<string,{id:string;time:string}>; shift:number; favorites: Record<string,Favorite> | null; reasons: Record<string,string[]>; byTime: Record<string,string[]>; catalog: Record<string,LookItem>; empty: boolean }

export async function planLooks(hours: Hour[]): Promise<Plan | null> {
  const [closet,history] = await Promise.all([wardrobe(),rotationData()])
  if (closet.failed) return null
  const shift=offset(closet.preferences)
  const carryByTime:Plan["carryByTime"]={}
  const byTime: Record<string,string[]> = {}
  const reasons: Record<string,string[]> = {}
  const chosen = new Map<string,Piece>()
  for (const h of hours) {
    const climate = advice(hours,h,rainExpected,shift)
    const ranked = recommend(closet.pieces,closet.categories,{feels:h.feels,...climate,preferences:closet.preferences,rotation:forDay(history,h.time)})
    const later=ranked.find(row=>row.carry)
    if(later?.carry) carryByTime[h.time]={id:later.item.id,time:later.carry}
    reasons[h.time] = ranked.map(row => row.reason)
    const items = ranked.map(row => row.item)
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
  const index = await favoriteIndex()
  const favorites: Record<string,Favorite> | null = index ? {} : null
  if (index && favorites) {
    for (const ids of Object.values(byTime)) {
      const key = keyOf(ids)
      const found = index.get(key)
      if (found) favorites[key] = found
    }
  }
  return { carryByTime, shift, favorites, reasons, byTime, catalog, empty:!closet.pieces.length }
}
