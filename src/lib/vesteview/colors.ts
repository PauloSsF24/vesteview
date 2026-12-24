type Colored = { color?: string | null }
type Tone = { hex: string; hue: number | null }
const tones = new Map<string,Tone>()
function add(names: string, hex: string, hue: number | null = null) {
  for (const name of names.split("|")) tones.set(name,{hex:"#"+hex,hue})
}

// Famílias aproximadas no círculo cromático tradicional.
add("preto|preta","202024")
add("branco|branca","ffffff")
add("off white|offwhite|marfim","faf7ec")
add("cinza","92919a")
add("cinza claro|prata","c6c7cd")
add("grafite|cinza escuro|chumbo","494952")
add("bege","dfcbb2")
add("areia|creme","efe2c9")
add("caqui","b4a482")
add("marrom|castanho","81513c")
add("caramelo","b97b46")
add("vermelho|vermelha","d54451",0)
add("vinho|bordo|burgundy","781935",0)
add("coral","f37c67",30)
add("laranja","ee8745",60)
add("terracota","bd6247",45)
add("amarelo|amarela","f3cf53",120)
add("mostarda|dourado","c69822",105)
add("verde oliva|oliva|verde militar","747d43",155)
add("verde","45936f",180)
add("verde escuro|verde musgo","285440",180)
add("verde claro|menta","97ddae",180)
add("turquesa|verde agua","34b9b2",210)
add("azul","4074c2",240)
add("azul marinho|marinho|azul escuro","182d53",240)
add("azul claro|azul bebe|azul ceu","9dc8f0",240)
add("azul royal","3054dc",240)
add("azul jeans|jeans","547da9",240)
add("roxo|roxa|violeta","8453ca",300)
add("lilas|lavanda","bda2e2",300)
add("rosa","ec95b4",330)
add("pink|magenta","d4378b",330)
add("rosa claro|rosa bebe","f8c8dc",330)

export function tone(color?: string | null) {
  const name = color?.trim().toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[-_\s]+/g," ")
  return name ? tones.get(name) : undefined
}

function pair(a: Tone, b: Tone) {
  if (a.hue === null || b.hue === null) return 23
  const delta = Math.abs(a.hue-b.hue)
  const distance = Math.min(delta,360-delta)
  if (distance === 0) return 25
  if (distance <= 60) return 22
  if (distance >= 165) return 20
  return 15
}

export function palette(items: Colored[]) {
  const known = items.flatMap(item => {
    const t = tone(item.color)
    return t ? [t] : []
  })
  const hues = [...new Set(known.flatMap(t => t.hue === null ? [] : [t.hue]))]
  const hasNeutral = known.some(t => t.hue === null)
  const spread = hues.length === 2 ? Math.min(Math.abs(hues[0]-hues[1]),360-Math.abs(hues[0]-hues[1])) : 0
  const description = known.length < 2 ? "Cadastre pelo menos duas cores reconhecidas para comparar os tons."
    : !hues.length ? "Paleta neutra. Os tons discretos combinam entre si."
    : hues.length === 1 ? (hasNeutral ? "Os tons neutros dão destaque a uma família de cor." : "Paleta monocromática. As peças seguem a mesma família de cor.")
    : spread >= 165 ? "Cores complementares. Tons opostos criam um contraste marcante."
    : spread && spread <= 60 ? "Cores análogas. Tons vizinhos criam uma transição suave."
    : "Paleta variada. As famílias de cor criam contraste entre as peças."
  return { description, partial: known.length < items.length }
}

// Compara apenas peças empatadas na pontuação climática de cada posição.
// Conserva até 16 alternativas por rodada para limitar o custo da previsão semanal.
export function coordinate<T extends {item: Colored}>(groups: T[][]): T[] {
  if (groups.every(g => g.length === 1)) return groups.flat()
  let paths: {rows:T[]; colors:(Tone | undefined)[]; points:number}[] = [{rows:[],colors:[],points:0}]
  for (const group of groups) {
    const options = new Map<number | null | undefined,T>()
    for (const row of group) {
      const family = tone(row.item.color)?.hue
      if (!options.has(family)) options.set(family,row)
    }
    const candidates: typeof paths = []
    for (const path of paths) {
      for (const row of options.values()) {
        const color = tone(row.item.color)
        const extra = path.colors.reduce((sum,other) => sum + (color && other ? pair(color,other) : 0),0)
        candidates.push({rows:[...path.rows,row],colors:[...path.colors,color],points:path.points+extra})
      }
    }
    paths = candidates.sort((a,b) => b.points-a.points).slice(0,16)
  }
  return paths[0]?.rows ?? []
}
