import { recommend, type Conditions, type Category, type Piece, type Score } from "./looks"

// Avalie cada opção junto das peças fixas de uma sugestão da mesma estrutura.
// A rotação individual continua ativa, mas não se substitui o conjunto manual.
export function rankSwaps(items:Piece[], categories:Category[], context:Conditions, slides:Score[][]) {
  const roles = new Map(categories.map(c=>[c.id,c.slot]))
  const role = (p:Piece)=>roles.get(p.category_id)
  const fixed = new Map<string,Piece[]>()
  for (const slide of slides) {
    for (const row of slide) {
      const slot = role(row.item)
      if (slot && !fixed.has(slot)) fixed.set(slot,slide.map(r=>r.item).filter(p=>role(p)!==slot))
    }
  }
  const rotation = context.rotation
  const settings = rotation ? {...context,rotation:{...rotation,outfits:new Map<string,number>()}} : context
  const results:Score[] = []
  for (const item of items) {
    const rest = fixed.get(role(item) ?? "")
    if (!rest) continue
    const row = recommend([...rest,item],categories,settings).find(s=>s.item.id===item.id)
    if (row && !row.outside) results.push(row)
  }
  return results.sort((a,b)=>b.total-a.total || (b.personal ?? 0)-(a.personal ?? 0))
}

export type SwapItem = {id:string;role:string}
export function applySwaps<T extends SwapItem>(base:T[],choices:T[],changes:Record<string,string>) {
  return base.map(p=>choices.find(c=>c.role===p.role && c.id===changes[p.id]) ?? p)
}
