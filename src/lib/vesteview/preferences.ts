import { tone } from "./colors"

export const styles = [
  ["Minimalista","Cores neutras e peças simples"],
  ["Casual","Camisetas, jeans e bermudas"],
  ["Clássico","Camisas, calças e cortes tradicionais"],
  ["Esportivo","Peças para movimento e treino"],
  ["Streetwear","Moletom, jeans e modelagem ampla"],
  ["Elegante","Vestidos, alfaiataria e tecidos refinados"],
] as const
export const colors = ["Preto","Branco","Cinza","Bege","Marrom","Vermelho","Laranja","Amarelo","Verde","Azul","Roxo","Rosa"]
export const palettes = ["Sem preferência","Neutros","Vibrantes"]
export const comfort = ["Equilibrado","Sinto mais frio","Sinto mais calor"]
const prefix = "vv1:"
export const choices = [
  ...styles.map(([s]) => "estilo:"+s),
  ...colors.flatMap(c => ["favorita:"+c,"evitar:"+c]),
  ...palettes.slice(1).map(p => "paleta:"+p),
  ...comfort.slice(1).map(c => "conforto:"+c),
]
export function valid(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length > choices.length || !value.every(x => choices.includes(x))) return false
  const set = new Set<string>(value)
  return set.size === value.length && !colors.some(c => set.has("evitar:"+c) && set.has("favorita:"+c)) &&
    ["paleta:","conforto:"].every(k => value.filter(x => x.startsWith(k)).length <= 1)
}
function owned(s: string) {
  return s.startsWith(prefix) && choices.includes(s.slice(prefix.length))
}
export function decode(raw: unknown) {
  if (!Array.isArray(raw)) return []
  const data = raw.filter(x => typeof x === "string" && owned(x)).map(x => String(x).slice(prefix.length))
  return valid(data) ? data : []
}
export function encode(old: string[], values: string[]) {
  if (!valid(values)) throw new Error("Preferências inválidas")
  return [...old.filter(x => typeof x === "string" && !owned(x)),...values.map(x => prefix+x)]
}
export function offset(values: string[] = []) {
  return values.includes("conforto:Sinto mais frio") ? -2 : values.includes("conforto:Sinto mais calor") ? 2 : 0
}

export function preference(values: string[], item: {color?:string|null; name:string; fabric?:string|null}, slug: string) {
  const t = tone(item.color)
  const hue = t?.hue
  const family = t && colors.find(c => {
    const target = tone(c)
    if (!target) return false
    if (target.hue === null) {
      if (target.hex === t.hex) return true
      if (c === "Cinza") return ["#c6c7cd","#494952"].includes(t.hex)
      if (c === "Bege") return ["#efe2c9","#b4a482"].includes(t.hex)
      if (c === "Branco") return t.hex === "#faf7ec"
      return c === "Marrom" && t.hex === "#b97b46"
    }
    if (hue == null) return false
    if (target.hue === 180) return hue >= 155 && hue <= 210
    if (target.hue === 60) return hue >= 30 && hue <= 60
    if (target.hue === 120) return hue >= 105 && hue <= 120
    return target.hue === hue
  })
  const neutral = hue === null
  const text = (item.name + " " + (item.fabric ?? "")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  const fits = [
    neutral && ["tshirt","pants","shirt","dress"].includes(slug),
    ["tshirt","shorts"].includes(slug) || /jeans|denim/.test(text),
    ["shirt","pants","skirt"].includes(slug),
    /esport|treino|corrida|dry.fit|academia|legging/.test(text) || slug === "shorts",
    slug === "hoodie" || /moletom|oversized|cargo|jeans/.test(text),
    ["dress","shirt","jumpsuit"].includes(slug) || /alfaiataria|seda|cetim|blazer/.test(text),
  ]
  const match = styles.find(([label],i) => fits[i] && values.includes("estilo:"+label))
  const reasons: string[] = []
  let score = 0
  if (family && values.includes("evitar:"+family)) {
    return {score:-10, reason:"Você prefere evitar essa cor. Ela entrou entre as opções disponíveis para este clima."}
  }
  if (family && values.includes("favorita:"+family)) {
    score += 5
    reasons.push("A cor está entre as suas favoritas.")
  }
  const vibrant = t && !neutral && !["#182d53","#9dc8f0","#bda2e2","#f8c8dc","#747d43","#285440","#97ddae","#781935"].includes(t.hex)
  if ((neutral && values.includes("paleta:Neutros")) || (vibrant && values.includes("paleta:Vibrantes"))) {
    score += 2
    reasons.push(neutral ? "O tom neutro combina com sua paleta." : "A cor dá destaque à sua paleta.")
  }
  if (match) {
    score += 3
    reasons.push("A peça combina com seu estilo " + match[0].toLowerCase() + ".")
  }
  return {score,reason:reasons.join(" ")}
}
