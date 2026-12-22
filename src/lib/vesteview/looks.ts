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
  const accessory = pick("accessory")
  if (accessory) result.push(accessory)
  return result
}

export function rainExpected(code: number, probability: number) {
  return probability >= 50 || (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82) || code >= 95
}

export function guidance(items: Pick<Piece,"rain_suitable">[], feels: number, wet: boolean) {
  const intro = "Sensação de " + String(feels).replace(".",",") + "°C. "
  if (!items.length) return ""
  if (!wet) return intro + "As peças respeitam as faixas de conforto cadastradas."
  const count = items.filter(item => item.rain_suitable).length
  if (!count) return intro + "Há previsão de chuva. Nenhuma peça deste look está marcada para chuva. Considere levar um guarda-chuva."
  if (count === items.length) return intro + (count === 1
    ? "A peça foi marcada como adequada para chuva."
    : "Todas as peças deste look foram marcadas como adequadas para chuva.")
  return intro + "Há previsão de chuva. Peças marcadas para chuva neste look: " + count + " de " + items.length + "."
}

const labels: Record<string,string> = {
  top: "Parte de cima", bottom: "Parte de baixo", full_body: "Peça inteira",
  outerwear: "Casaco", footwear: "Calçado", accessory: "Acessório",
}
export function roleOf(item: Piece, categories: Category[]) {
  const slot = categories.find(c => c.id === item.category_id)?.slot
  return slot ? labels[slot] || "Peça" : "Peça"
}
