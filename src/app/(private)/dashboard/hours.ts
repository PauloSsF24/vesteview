import type { Forecast } from "@/lib/vesteview/weather"

// Os horários chegam em hora local da cidade, sem conversão pelo navegador.
export function nextHours({time,hours}:Pick<Forecast,"time"|"hours">) {
  const current=time.slice(0,16)
  const seen=new Set<string>()
  return hours.filter(hour=>{
    const stamp=hour.time.slice(0,16)
    if (stamp<=current || seen.has(stamp) || !Number.isFinite(hour.temp)) return false
    seen.add(stamp)
    return true
  }).sort((a,b)=>a.time.localeCompare(b.time)).slice(0,4).map(hour=>({
    ...hour,clock:hour.time.slice(11,16),
    date:hour.time.slice(0,10)===current.slice(0,10)?"":hour.time.slice(8,10)+"/"+hour.time.slice(5,7)
  }))
}

export function sky(code:number,daylight:boolean) {
  if(code>=95) return "storm"
  if((code>=71 && code<=77)||code===85||code===86) return "snow"
  if(code>=50) return "rain"
  if(code>3) return "fog"
  if(code===3) return "cloud"
  if(!daylight) return code?"cloudMoon":"moon"
  return code?"cloudSun":"sun"
}
