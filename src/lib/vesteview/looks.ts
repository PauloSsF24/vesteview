import { rotationWeight, signature, type Rotation } from "./rotation"
import { preference, offset } from "./preferences"
import { coordinate } from "./colors"

export type Piece = {
  id: string; name: string; category_id: string; min_temperature: number | null
  max_temperature: number | null; rain_suitable: boolean; color?: string | null; fabric?: string | null
}
export type Category = { id: string; slot: string; slug?: string }
export type Conditions = {
  temperatures?:number[]; layerTemperatures?:number[]; layerTime?:string
  feels: number; wet: boolean; rainPoints?:number; windLayer?:boolean; layerAt?:number; low?: number; high?: number; preferences?: string[]; rotation?: Rotation }
export type Score = { carry?:string; outside?:boolean; item: Piece; avoided?: boolean; personal?: number; thermal: number; weather: number; total: number; reason: string }

function material(text?: string | null) {
  const value = (text ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  if (/\b(la|wool|fleece|moletom|veludo|tricot|trico|cashmere|termic[oa]|flanela)\b/.test(value)) return "warm"
  if (/\b(jeans|denim|couro|sarja)\b/.test(value)) return "dense"
  if (/\b(linho|linen|viscose|algodao|cotton|liocel|lyocell)\b/.test(value)) return "light"
  return "unknown"
}

function scoreAt(item: Piece, category: Category, context: Conditions): Score | null {
  const { feels, wet } = context
  const min = item.min_temperature, max = item.max_temperature
  if (!Number.isFinite(feels) || (min !== null && feels < min) || (max !== null && feels > max)) return null

  const reasons: string[] = []
  const explicit = min !== null || max !== null
  const fitsLater = (min === null || (context.low ?? feels) >= min) && (max === null || (context.high ?? feels) <= max)
  let thermal = 15
  const slug = category.slug ?? ""
  const kind = material(item.fabric)
  const clothes = ["top","bottom","full_body","outerwear"].includes(category.slot)
  const adjusted = feels + offset(context.preferences)
  if (!explicit && clothes && adjusted !== feels && ((adjusted < 18) !== (feels < 18) || (adjusted >= 28) !== (feels >= 28))) {
    reasons.push("A estimativa considera sua sensibilidade térmica.")
  }
  if (explicit) {
    // Os dados pessoais de conforto substituem as estimativas por tecido e categoria.
    thermal = fitsLater ? 30 : 17
    reasons.push(fitsLater ? "A sensação prevista está dentro da faixa cadastrada." :
      "Parte da previsão fica fora da faixa de conforto cadastrada.")
  } else if (clothes && adjusted >= 28) {
    if (slug === "shorts" || slug === "skirt") {
      thermal += 8
      reasons.push("O corte mais aberto ganha preferência no calor.")
    } else if (slug === "tshirt" || slug === "dress") {
      thermal += 4
      reasons.push("O corte favorece o conforto no calor.")
    } else if (slug === "pants") {
      thermal -= 5
    }
    if (kind === "light") {
      thermal += 7
      reasons.push("O tecido é leve.")
    } else if (kind === "warm" || kind === "dense") {
      thermal -= kind === "warm" ? 14 : 8
      reasons.push("Esse tecido pode esquentar. Se preferir, procure uma opção mais leve.")
    }
  } else if (clothes && adjusted < 18) {
    if (slug === "pants" || category.slot === "outerwear") {
      thermal += 7
      reasons.push("A categoria oferece mais cobertura para o frio.")
    } else if (slug === "shorts" || slug === "skirt") {
      thermal -= 8
      reasons.push("A cobertura pode ser insuficiente para o frio.")
    }
    if (kind === "dense" || kind === "warm") {
      thermal += kind === "warm" ? 8 : 5
      reasons.push("O material ganha preferência com temperaturas baixas.")
    }
  } else if (category.slot === "outerwear" && wet && kind === "warm") {
    thermal -= 5
  }
  thermal = Math.max(0, Math.min(30,thermal))
  const weather = wet && item.rain_suitable ? (context.rainPoints ?? 15) : 0
  if (weather) reasons.push(weather>15 ? "A previsão de chuva reforçou a escolha desta peça." : "Marcada para chuva.")
  if (category.slot==="outerwear" && context.windLayer && !explicit) {
    thermal=Math.max(0,thermal-(kind==="warm" ? 6 : 0))
    reasons.push("Uma camada leve ajuda nos horários de vento.")
  }
  const personal = context.preferences?.length ? preference(context.preferences,item,slug) : null
  if (personal?.reason) reasons.push(personal.reason)
  if (!reasons.length) reasons.push("Sem limite térmico cadastrado.")
  return {item,...(personal ? {personal:personal.score} : {}),thermal,weather,total:thermal+weather,reason:reasons.join(" ")}
}

// Os limites pessoais são verificados na saída ou no primeiro horário de uso da camada.
// Para as demais peças, estima o conforto combinando saída, duração e extremos.
export function scorePiece(item:Piece,category:Category,context:Conditions):Score|null {
  const base=scoreAt(item,category,context)
  if(!base) return null
  const hours=context.temperatures ?? [context.feels]
  const min=item.min_temperature, max=item.max_temperature
  if(min!==null || max!==null) {
    const outside=hours.filter(t=>(min!==null && t<min) || (max!==null && t>max))
    if(!outside.length) return base
    const thermal=Math.round(17-10*outside.length/hours.length)
    return {...base,outside:true,thermal,total:thermal+base.weather}
  }
  if(hours.length<2 || !["top","bottom","full_body"].includes(category.slot)) return base
  const shift=offset(context.preferences)
  const low=Math.min(...hours),high=Math.max(...hours)
  const hot=high+shift>=28, cold=low+shift<18
  if(!hot && !cold) return base
  const normalized=(t:number)=>t+shift>=28 ? 1 : t+shift<18 ? -1 : 0
  const baseThermal = base.thermal
  const points=new Map<number,number>([[normalized(context.feels),baseThermal]])
  function thermalAt(t:number) {
    const band=normalized(t)
    if(!points.has(band)) points.set(band,scoreAt(item,category,{...context,feels:t})?.thermal ?? baseThermal)
    return points.get(band) ?? baseThermal
  }
  const mean=hours.reduce((sum,t)=>sum+thermalAt(t),0)/hours.length
  const extreme=hot && cold ? (thermalAt(low)+thermalAt(high))/2 : thermalAt(hot?high:low)
  const thermal=Math.round((0.4*base.thermal+0.35*mean+0.25*extreme)*10)/10
  if(thermal===base.thermal) return base
  const warmer=normalized(context.feels)<1 && hot
  const peak=String(warmer?high:low).replace(".",",")+"°C"
  const note=hot && cold && normalized(context.feels)===0 ? "A escolha considera o frio e o calor previstos para o período." : warmer ? (thermal>base.thermal ? "Ajuda a enfrentar o calor previsto de "+peak+"." :
    "Pode esquentar quando a sensação chegar a "+peak+".") :
    (thermal>base.thermal ? "Oferece cobertura quando a sensação cair para "+peak+"." :
    "Pode ficar leve demais quando a sensação cair para "+peak+".")
  const reason=(base.reason==="Sem limite térmico cadastrado." ? "" : base.reason+" ")+note
  return {...base,thermal,total:thermal+base.weather,reason}
}

function choose(items: Piece[], categories: Category[], context: Conditions) {
  const catalog = new Map(categories.map(c => [c.id,c]))
  const ties = new Map<string,Score[]>()
  const best = new Map<string,Score>()
  const { feels, wet } = context
  const cold = feels + offset(context.preferences) < 18
  const later=context.layerAt ?? (context.low!==undefined && context.low+offset(context.preferences)<18 && !cold ? context.low : undefined)
  const cooling=later!==undefined
  for (const item of items) {
    const category = catalog.get(item.category_id)
    if (!category) continue
    const slot = category.slot
    if (slot === "outerwear" && !cold && !cooling && !context.windLayer && !(wet && item.rain_suitable && feels < 25 && (context.rainPoints ?? 15)>=15)) continue
    const layer=slot==="outerwear"
    const temps=context.layerTemperatures?.length ? context.layerTemperatures : [later ?? feels]
    const base=scorePiece(item,category,layer ?
      {...context,feels:later ?? feels,temperatures:temps,low:Math.min(...temps),high:Math.max(...temps)} : context)
    if (!base) continue
    const adjustment = context.rotation && rotationWeight(context.rotation,item.id,slot)
    const score = adjustment ? {...base,avoided:base.personal===-10,personal:(base.personal ?? 0)+adjustment.points,
      reason:base.reason==="Sem limite térmico cadastrado." ? adjustment.reason : base.reason+" "+adjustment.reason} : base
    // Em empate, preserva a ordem por cadastro mais recente.
    const current = best.get(slot)
    if (current && !current.outside && score.outside) continue
    if (!current || (current.outside && !score.outside) || score.total > current.total ||
      (score.total === current.total && (score.personal ?? 0) > (current.personal ?? 0))) {
      best.set(slot,score)
      ties.set(slot,[score])
    } else if (score.total === current.total && score.personal === current.personal) ties.get(slot)?.push(score)
  }
  const top = best.get("top"), bottom = best.get("bottom"), full = best.get("full_body")
  const slots: string[] = []
  function preferFull(single:Score,upper:Score,lower:Score) {
    const pairOutside=Boolean(upper.outside || lower.outside)
    if(Boolean(single.outside)!==pairOutside) return !single.outside
    const delta=2*single.total-upper.total-lower.total
    if(Math.abs(delta)>0.0001) return delta>0
    return 2*(single.personal ?? 0)>(upper.personal ?? 0)+(lower.personal ?? 0)
  }
  if (full && (!top || !bottom || preferFull(full,top,bottom))) slots.push("full_body")
  else if (top && bottom) slots.push("top","bottom")
  else return []
  for (const slot of ["outerwear","footwear","accessory"]) {
    if (best.has(slot)) slots.push(slot)
  }
  const chosen = coordinate(slots.map(slot => ties.get(slot) ?? []))
  return chosen.map((row,i) => slots[i] === "outerwear" && !cold && cooling
    ? {...row,carry:context.layerTime ?? "mais tarde",reason:"Leve para vestir mais tarde, com sensação de "+String(later).replace(".",",")+"°C. " + row.reason}
    : row)
}

// Uma combinação recente pode ceder lugar a outra de conforto equivalente.
// Testa uma troca por posição e mantém todas as categorias complementares.
export function recommend(items: Piece[], categories: Category[], context: Conditions): Score[] {
  const first=choose(items,categories,context)
  const history=context.rotation
  if (!first.length || !history?.outfits.size) return first
  const recent=(look:Score[])=>{
    const last=history.outfits.get(signature(look.map(r=>r.item.id)))
    return last!==undefined && history.day-last<7
  }
  if (!recent(first)) return first
  const catalog=new Map(categories.map(c=>[c.id,c.slot]))
  const slot=(row:Score)=>catalog.get(row.item.category_id) ?? ""
  const core=(row:Score)=>["top","bottom","full_body"].includes(slot(row))
  const comfort=(look:Score[])=>{
    const main=look.filter(core)
    return main.reduce((n,r)=>n+r.total,0)/main.length
  }
  const extras=(look:Score[])=>look.filter(r=>!core(r)).map(r=>slot(r)+"="+r.total).join(",")
  const avoided=(look:Score[])=>look.filter(r=>r.avoided).length
  const originalAvoided=avoided(first)
  const originalOutside=first.filter(r=>r.outside).length
  const originalComfort=comfort(first)
  const originalExtras=extras(first)
  let best=first
  let bestValue=-Infinity
  let changedCore=false
  for (const old of first) {
    const candidate=choose(items.filter(p=>p.id!==old.item.id),categories,context)
    if (!candidate.length || candidate.filter(r=>r.outside).length>originalOutside || recent(candidate) || comfort(candidate)!==originalComfort ||
        extras(candidate)!==originalExtras || avoided(candidate)>originalAvoided) continue
    const main=candidate.filter(core)
    const value=main.reduce((sum,r)=>sum+(r.personal ?? 0),0)/main.length+
      candidate.filter(r=>!core(r)).reduce((sum,r)=>sum+(r.personal ?? 0),0)
    const changesMain=core(old)
    if ((changesMain && !changedCore) || (changesMain===changedCore && value>bestValue)) {
      changedCore=changesMain
      best=candidate
      bestValue=value
    }
  }
  const note=best===first ? "Esta combinação já apareceu nos últimos 7 dias." :
    "A combinação variou para evitar repetir um look dos últimos 7 dias com o mesmo conforto previsto."
  return best.map((row,i)=>i===0 ? {...row,reason:row.reason+" "+note} : row)
}

export function suggest(items: Piece[], categories: Category[], feels: number, wet: boolean) {
  return recommend(items,categories,{feels,wet}).map(entry => entry.item)
}

export function rainExpected(code: number, probability: number) {
  return probability >= 50 || (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82) || code >= 95
}

export function guidance(items: Pick<Piece,"rain_suitable">[], feels: number, wet: boolean, notes?:string[]) {
  const intro = "Sensação de " + String(feels).replace(".",",") + "°C. "
  if (!items.length) return ""
  if (notes?.length) {
    const marked=items.filter(item=>item.rain_suitable).length
    const status=!wet ? "" : marked ? " Para chuva, "+marked+" de "+items.length+" no look." : " Nenhuma peça deste look está marcada para chuva."
    return intro+notes.join(" ")+status
  }
  if (!wet) return intro + "A seleção considera o conforto na saída e a previsão das próximas horas."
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
