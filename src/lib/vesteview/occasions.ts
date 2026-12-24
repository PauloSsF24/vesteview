import type { Category, Piece } from "./looks"

export type Occasion = { id: string; slug: string; name: string }
export type TaggedPiece = Piece & { clothing_occasions?: {occasion_id:string}[] }

export function selectedOccasion(options: Occasion[], value?: string | string[]) {
  return typeof value === "string" ? options.find(o => o.slug === value) : undefined
}

export function forOccasion(pieces: TaggedPiece[], occasion?: Occasion) {
  if (!occasion) return pieces
  return pieces.filter(p => p.clothing_occasions?.some(t => t.occasion_id === occasion.id))
}

export function missingFor(pieces: Piece[], categories: Category[], name: string) {
  const slots = new Map(categories.map(c => [c.id,c.slot]))
  const found = new Set(pieces.map(p => slots.get(p.category_id)))
  if (found.has("full_body") || (found.has("top") && found.has("bottom"))) {
    return "Há peças para " + name + ", mas os limites térmicos impedem uma combinação agora. Confira a sensação prevista e os limites das peças."
  }
  const missing = found.has("top") ? "uma parte de baixo" : found.has("bottom") ? "uma parte de cima" : "uma parte de cima e uma de baixo"
  return "Para montar esse look, marque " + missing + " ou uma peça inteira com a ocasião “" + name + "” no closet."
}
