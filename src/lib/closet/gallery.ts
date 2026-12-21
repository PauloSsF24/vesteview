export type Item = {
  id: string; updated_at: string; name: string; category: string; occasions: string[]
  fabric: string | null; description: string | null; color: string | null
  min_temperature: number | null; max_temperature: number | null
  rain_suitable: boolean; hasPhoto: boolean
}
type Named = { name: string }
type Relation = Named | Named[] | null
export type Row = Omit<Item, "category" | "occasions" | "hasPhoto"> & {
  image_path: string | null
  categories: Relation
  clothing_occasions: { occasions: Relation }[]
}
function relationName(row: Relation) {
  return (Array.isArray(row) ? row[0] : row)?.name ?? ""
}

export function convertRow(row: Row): Item {
  const { image_path, categories, clothing_occasions, ...piece } = row
  return {
    ...piece, hasPhoto: Boolean(image_path), category: relationName(categories) || "Sem categoria",
    occasions: clothing_occasions.map(link => relationName(link.occasions)).filter(Boolean).sort(),
  }
}

export const initial = { query: "", category: "", color: "", occasion: "", degrees: "", rain: false }
export type Filters = typeof initial
export const fold = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
export const degrees = (n: number) => String(n).replace(".",",") + "°C"
export function interval(item: Item) {
  const from = item.min_temperature, to = item.max_temperature
  if (from === null) return to === null ? "Sem limite térmico" : "Até " + degrees(to)
  return to === null ? "A partir de " + degrees(from) : degrees(from) + " a " + degrees(to)
}

export function options(values: (string | null)[]) {
  const unique = new Map<string,string>()
  for (const v of values) if (v && fold(v)) unique.set(fold(v), v)
  return [...unique.values()].sort((a,b) => a.localeCompare(b,"pt-BR"))
}

export function selectItems(items: Item[], f: Filters, alphabetical: boolean) {
  const q = fold(f.query)
  const t = f.degrees === "" ? null : Number(f.degrees.replace(",","."))
  const result = items.filter(p =>
    fold(p.name).includes(q) &&
    (!f.category || fold(p.category) === fold(f.category)) &&
    (!f.color || fold(p.color ?? "") === fold(f.color)) &&
    (!f.occasion || p.occasions.some(o => fold(o) === fold(f.occasion))) &&
    (!f.rain || p.rain_suitable) &&
    (t === null || ((p.min_temperature === null || t >= p.min_temperature) &&
      (p.max_temperature === null || t <= p.max_temperature)))
  )
  if (alphabetical) result.sort((a,b) => a.name.localeCompare(b.name,"pt-BR",{numeric:true,sensitivity:"base"}))
  return result
}

const palette: Record<string,string> = {
  preto:"#202024", branco:"#ffffff", cinza:"#92919a", bege:"#dfcbb2", marrom:"#81513c",
  vermelho:"#d54451", laranja:"#ee8745", amarelo:"#f3cf53", verde:"#45936f",
  azul:"#4074c2", roxo:"#8453ca", rosa:"#ec95b4", vinho:"#722f47", "azul marinho":"#162952",
}
export function swatch(color: string) {
  const key = fold(color)
  return Object.prototype.hasOwnProperty.call(palette,key) ? palette[key] :
    /^#[a-f0-9]{6}$/.test(key) ? key : undefined
}
