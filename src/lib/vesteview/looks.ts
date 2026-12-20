export type Piece = {
  id: string; name: string; category_id: string; min_temperature: number | null
  max_temperature: number | null; rain_suitable: boolean
}
export type Category = { id: string; slot: string }

export function suggest(items: Piece[], categories: Category[], feels: number, wet: boolean) {
  const slots = new Map(categories.map(c => [c.id, c.slot]))
  const score = (p: Piece) => Number(wet && p.rain_suitable) * 4 +
    Number(p.min_temperature !== null) + Number(p.max_temperature !== null)
  const options = items.filter(p =>
    (p.min_temperature === null || feels >= p.min_temperature) &&
    (p.max_temperature === null || feels <= p.max_temperature)
  ).sort((a,b) => score(b) - score(a))
  const pick = (slot: string) => options.find(p => slots.get(p.category_id) === slot)
  const top = pick("top"), bottom = pick("bottom"), full = pick("full_body")
  const result: Piece[] = []
  if (full && (!top || !bottom || score(full) > (score(top) + score(bottom)) / 2)) result.push(full)
  else if (top && bottom) result.push(top, bottom)
  else return result
  const coat = pick("outerwear"), shoes = pick("footwear")
  if (coat && (feels < 18 || (wet && coat.rain_suitable && feels < 25))) result.push(coat)
  if (shoes) result.push(shoes)
  return result
}
