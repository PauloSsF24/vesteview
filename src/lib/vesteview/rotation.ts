export type Wear = { wear_day:string; piece_ids:string[] | null }
export type Rotation = { last:Map<string,number>; outfits:Map<string,number>; day:number }
const dayNumber = (date:string)=>Date.parse(date.slice(0,10)+"T00:00:00Z")/86400000
export const signature = (ids:string[])=>[...ids].sort().join(",")

export function buildRotation(rows:Wear[],today:string):Rotation | undefined {
  const day=dayNumber(today)
  const last=new Map<string,number>()
  const outfits=new Map<string,number>()
  for(const row of rows) {
    const date=dayNumber(row.wear_day)
    const ids=row.piece_ids
    if(!ids?.length || !Number.isFinite(date) || date>day) continue
    for(const id of ids) last.set(id,Math.max(last.get(id) ?? -Infinity,date))
    if(day-date<7){
      const key=signature(ids)
      outfits.set(key,Math.max(outfits.get(key) ?? -Infinity,date))
    }
  }
  return last.size ? {last,outfits,day} : undefined
}

export function forDay(history:Rotation | undefined,time:string) {
  if(!history) return undefined
  const day=dayNumber(time)
  return Number.isFinite(day) && day>history.day ? {...history,day} : history
}

export function rotationWeight(history:Rotation,id:string,slot:string) {
  const last=history.last.get(id)
  const gap=last===undefined ? Infinity : history.day-last
  const weight=gap===0 ? -6 : gap===1 ? -4 : gap<4 ? -2 : gap<7 ? -1 :
    gap===Infinity ? 2 : gap>=30 ? 1.5 : gap>=14 ? 1 : 0
  const extra=slot==="footwear" || slot==="accessory"
  const reason=last===undefined ? "Sem uso registrado, ganha prioridade para variar."
    : "Último uso registrado em "+new Date(last*86400000).toISOString().slice(0,10).split("-").reverse().join("/")+"."
      +(gap<7 ? (extra ? " A repetição pesa menos nesta categoria." : " O uso recente reduz a prioridade desta peça.")
        : gap>=14 ? " O tempo sem uso favoreceu a escolha." : "")
  return {points:weight*(extra?0.25:1),reason}
}
