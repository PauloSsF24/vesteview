export type Entry = {id:string; wear_day:string; look_name:string|null; piece_ids:string[]|null; piece_names:string[]|null}
export const br = (day:string)=>day.split("-").reverse().join("/")
export const fold = (s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()
export function monthInfo(month:string) {
  const date=new Date(month+"-01T12:00:00Z")
  const shift=(n:number)=>{
    const copy=new Date(date)
    copy.setUTCMonth(copy.getUTCMonth()+n)
    return copy.toISOString().slice(0,7)
  }
  const last=new Date(date)
  last.setUTCMonth(date.getUTCMonth()+1,0)
  const label=date.toLocaleDateString("pt-BR",{month:"long",year:"numeric",timeZone:"UTC"})
  return {label,previous:shift(-1),next:shift(1),offset:date.getUTCDay(),length:last.getUTCDate(),end:last.toISOString().slice(0,10)}
}
export function summarize(entries:Entry[],query:string,day:string,page:number){
  const term=fold(query)
  const days=new Map<string,number>()
  const items=new Set<string>()
  const matches=entries.filter(row=>{
    if(term && ![row.look_name ?? "",...row.piece_names ?? []].some(name=>fold(name).includes(term))) return false
    days.set(row.wear_day,(days.get(row.wear_day) ?? 0)+1)
    for (const id of row.piece_ids ?? []) items.add(id)
    return true
  })
  const list=day ? matches.filter(r=>r.wear_day===day) : matches
  const pages=Math.max(1,Math.ceil(list.length/6))
  const current=Math.min(pages,Math.max(1,Math.floor(page)||1))
  return {days,unique:items.size,total:matches.length,count:list.length,pages,current,rows:list.slice((current-1)*6,current*6)}
}
