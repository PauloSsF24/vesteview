export const slots = ["top","bottom","full_body","outerwear","footwear","accessory"] as const
export type Slot = typeof slots[number]
export const labels: Record<Slot,string> = {
  top:"Parte de cima", bottom:"Parte de baixo", full_body:"Peça única",
  outerwear:"Camada extra", footwear:"Calçado", accessory:"Acessório",
}
export type Choice = { id:string; slot:Slot }
export const isSlot = (value:unknown): value is Slot => slots.some(slot=>slot===value)

export function conflicts(a:Slot,b:Slot) {
  return (a==="full_body" && (b==="top" || b==="bottom")) ||
    (b==="full_body" && (a==="top" || a==="bottom"))
}

export function choose<T extends Choice>(current:T[], next:T) {
  return [...current.filter(p=>p.id!==next.id && p.slot!==next.slot && !conflicts(p.slot,next.slot)),next]
    .sort((a,b)=>slots.indexOf(a.slot)-slots.indexOf(b.slot))
}

export function complete(current:Choice[]) {
  const used = new Set(current.map(p=>p.slot))
  return used.has("full_body") || (used.has("top") && used.has("bottom"))
}
