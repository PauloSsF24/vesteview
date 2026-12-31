export type Piece={id:string;name:string;color:string|null;created_at:string;updated_at:string;photo:boolean}
export type Wear={wear_day:string;piece_ids:string[]|null;piece_names:string[]|null;look_name:string|null}
export const periods=[["mes","Este mês"],["7","7 dias"],["30","30 dias"],["90","90 dias"],["todos","Tudo"]] as const
export const br=(value:string)=>value.split("-").reverse().join("/")
export const weekday=["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"]
const byDay=(value:string)=>new Date(value+"T12:00:00Z").getUTCDay()
const dayGap=(from:string,to:string)=>(Date.parse(to)-Date.parse(from))/86400000
const format=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"})

export function interval(value:unknown,today:string) {
  const key=periods.find(([k])=>k===value)?.[0] ?? "mes"
  const date=new Date(today+"T12:00:00Z")
  if(key!=="todos" && key!=="mes") date.setUTCDate(date.getUTCDate()+1-Number(key))
  const start=key==="todos"?"":key==="mes"?today.slice(0,7)+"-01":date.toISOString().slice(0,10)
  return {key,start,end:today}
}

export function analyze(items:Piece[],rows:Wear[],favoriteIds:string[][],range:ReturnType<typeof interval>) {
  const perDay=new Map<string,number>()
  const tally=new Map<string,number>()
  const last=new Map<string,string>()
  const colors=new Map<string,{name:string;count:number}>()
  const combos=new Map<string,{key:string;name:string;pieces:string;count:number;last:string;favorite:boolean}>()
  const fav=new Set(favoriteIds.map(ids=>[...ids].sort().join(",")))
  const names=new Map(items.map(p=>[p.id,p.name]))
  let total=0,unknown=0
  for(const row of rows) {
    const day=row.wear_day
    if(day>range.end) continue
    const ids=[...new Set(row.piece_ids ?? [])].sort()
    for(const id of ids) if(day>(last.get(id) ?? "")) last.set(id,day)
    if(day<range.start) continue
    total++
    perDay.set(day,(perDay.get(day) ?? 0)+1)
    if(!ids.length) {unknown++;continue}
    for(const id of ids) tally.set(id,(tally.get(id) ?? 0)+1)
    const key=ids.join(",")
    const old=combos.get(key)
    if(old && old.last>=day) old.count++
    else combos.set(key,{key,count:(old?.count ?? 0)+1,last:day,favorite:fav.has(key),
      name:row.look_name?.trim() || "Look registrado",
      pieces:row.piece_names?.join(" · ") || ids.map(id=>names.get(id) ?? "Peça removida").join(" · ")})
  }
  const ranking=items.map(item=>{
    const name=item.color?.trim() || "Sem cor informada"
    const key=name.toLowerCase()
    const color=colors.get(key)
    if(color) color.count++
    else colors.set(key,{name,count:1})
    const seen=last.get(item.id)
    const since=seen || format.format(new Date(item.created_at))
    return {...item,uses:tally.get(item.id) ?? 0,last:seen,gap:Math.max(0,dayGap(since,range.end))}
  }).sort((a,b)=>b.uses-a.uses || a.name.localeCompare(b.name,"pt-BR") || a.id.localeCompare(b.id))
  const used=ranking.filter(p=>p.uses>0).length
  const days=[...perDay].sort(([a],[b])=>b.localeCompare(a)).map(([date,count])=>({date,count,day:byDay(date)}))
  const forgotten=ranking.filter(p=>p.gap>=30).sort((a,b)=>b.gap-a.gap)
  const looks=[...combos.values()].sort((a,b)=>b.count-a.count || b.last.localeCompare(a.last))
  return {total,unknown,days,ranking,used,distinct:tally.size,forgotten,looks,
    palette:[...colors.values()].sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,"pt-BR")),
    coverage:items.length?Math.round(100*used/items.length):0}
}
