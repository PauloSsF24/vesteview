import { recommend, type Piece, type Category, type Conditions, type Score } from "./looks"

export function alternatives(items: Piece[], categories: Category[], context: Conditions): Score[][] {
  const first = recommend(items, categories, context)
  if (!first.length) return []
  const main = new Set(categories.filter(c => ["top","bottom","full_body"].includes(c.slot)).map(c => c.id))
  const core = (look: Score[]) => look.filter(r => main.has(r.item.category_id))
  const ids = (look: Score[]) => core(look).map(r => r.item.id)
  const key = (look: Score[]) => JSON.stringify(ids(look).sort())
  const results = [first]

  // Para cada look já exibido, exclua ao menos uma das suas peças principais.
  // Com dois looks anteriores há no máximo quatro pares de exclusões.
  while (results.length < 3) {
    let exclusions: string[][] = [[]]
    for (const look of results) {
      exclusions = exclusions.flatMap(prev => ids(look).map(id => [...prev,id]))
    }
    const used = new Set(results.flatMap(ids))
    exclusions.unshift([...used])
    const seen = new Set(results.map(key))
    let best: Score[] = []
    let highest = -Infinity
    let novelty = -1
    for (const excluded of exclusions) {
      const candidate = recommend(items.filter(p => !excluded.includes(p.id)), categories, context)
      const base = core(candidate)
      if (!base.length || seen.has(key(candidate))) continue
      seen.add(key(candidate))
      const comfort = base.reduce((sum,row) => sum + row.total,0) / base.length
      const fresh = base.filter(row => !used.has(row.item.id)).length / base.length
      if (comfort > highest || (comfort === highest && fresh > novelty)) {
        highest = comfort
        novelty = fresh
        best = candidate
      }
    }
    if (!best.length) break
    results.push(best)
  }
  return results
}
