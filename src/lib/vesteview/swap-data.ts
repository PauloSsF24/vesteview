import { loadLook, type LookItem } from "./look-selection"
import type { Category, Score } from "./looks"

export type Option = { piece:LookItem & {carry?:string}; reason:string }

export async function swapData(rows:Score[], categories:Category[], occasion?:string) {
  const options:Option[] = []
  // Limite a extensão da URL do filtro IN do PostgREST.
  for (let i=0;i<rows.length;i+=40) {
    const batch=rows.slice(i,i+40)
    const loaded=await loadLook(batch.map(r=>r.item),categories)
    if (!loaded) return null
    for (const [j,piece] of loaded.entries()) {
      const row=batch[j]
      if (occasion && !piece.occasions.includes(occasion)) continue
      if (piece.color!==row.item.color || piece.fabric!==row.item.fabric) continue
      options.push({
        piece:row.carry ? {...piece,carry:row.carry} : piece,
        reason:(occasion ? "Marcada para “"+occasion+"”. " : "")+row.reason,
      })
    }
  }
  return options
}
