import type { Forecast, Hour } from "./weather"

export function localDate(iso: string) {
  return iso.slice(8,10) + "/" + iso.slice(5,7)
}
export function weekday(date: string) {
  const day = new Date(date + "T12:00:00Z").getUTCDay()
  return ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"][day]
}
export function percent(value: number | null) {
  return value === null ? "—" : value + "%"
}
export function points(w: Forecast): Hour[] {
  const rain = w.hours.find(h => h.time.slice(0,13) === w.time.slice(0,13))?.rain ?? null
  const current = { time:w.time, temp:w.temp, feels:w.feels, code:w.code, daylight:w.daylight, rain, humidity:w.humidity, wind:w.wind }
  return [current, ...w.hours.filter(h => h.time > w.time)]
}

export function defaultHour(hours: Hour[], date: string) {
  if (hours[0]?.time.startsWith(date)) return hours[0]
  const day = hours.filter(h => h.time.startsWith(date))
  return day.find(h => h.time.endsWith("T12:00")) ?? day[0]
}

export function windowFor(hours: Hour[], start: Hour) {
  const ms = (time: string) => Date.parse(time + "Z")
  return hours.filter(h => h.time >= start.time && ms(h.time) < ms(start.time) + 6 * 3600000)
}

export function advice(hours: Hour[], start: Hour, wet: (code: number, probability: number) => boolean, shift=0) {
  const span = windowFor(hours,start)
  if (!span.length) span.push(start)
  const notes:string[]=[]
  const degrees=(value:number)=>String(value).replace(".",",")+"°C"
  function at(h:Hour) {
    return h.time.slice(11,16)+(h.time.slice(0,10)===start.time.slice(0,10) ? "" : " de "+localDate(h.time))
  }
  const coldest=span.reduce((a,b)=>a.feels<=b.feels?a:b,start)
  const hottest=span.reduce((a,b)=>a.feels>=b.feels?a:b,start)
  const rain=span.find(h=>wet(h.code,h.rain ?? 0))
  const peak=Math.max(0,...span.map(h=>h.rain ?? 0))
  const storm=span.find(h=>h.code>=95)
  const rainPoints=!rain ? 0 : storm || peak>=70 ? 19 : peak>=50 ? 15 : 9
  if (storm) notes.push("Previsão de trovoadas às "+at(storm)+". Considere uma peça adequada à chuva.")
  else if (rain) notes.push("Possibilidade de chuva às "+at(rain)+". Vale levar um guarda-chuva.")

  // O vento e a sensação baixa precisam coincidir no mesmo horário.
  const windy=span.find(h=>(h.wind ?? 0)>=25 && h.feels+shift<21)
  const cold=coldest.feels+shift<18
  const needsLayer=(h:Hour)=>h.feels+shift<18 || ((h.wind ?? 0)>=25 && h.feels+shift<21)
  const layerHours=span.filter(needsLayer)
  const layer=layerHours[0]
  const later=!!layer && !needsLayer(start)
  const layerAt=later && layer ? layer.feels : undefined
  const windLayer=!!windy && !cold
  if (layer) {
    if (windLayer) notes.push("Vento de "+Math.round(layer.wind ?? 0)+" km/h às "+at(layer)+". Uma camada leve pode ajudar.")
    else if (later && layer.feels+shift>=18) notes.push("Leve uma camada extra para o vento às "+at(layer)+" e o frio mais tarde.")
    else if (later) notes.push("A sensação pode chegar a "+degrees(layer.feels)+" às "+at(layer)+". Leve uma camada extra para esse horário.")
    else notes.push("Um casaco pode deixar a saída mais confortável.")
  } else if (start.feels-coldest.feels>=5) {
    notes.push("A sensação pode cair para "+degrees(coldest.feels)+" às "+at(coldest)+".")
  }
  const gust=span.find(h=>(h.wind ?? 0)>=35)
  if (gust && !windLayer) notes.push("Vento de "+Math.round(gust.wind ?? 0)+" km/h às "+at(gust)+". Prefira peças que fiquem firmes no corpo.")
  if (hottest.feels>=35) notes.push("Calor intenso às "+at(hottest)+", com sensação de "+degrees(hottest.feels)+". Prefira tecidos leves e respiráveis.")
  else if (hottest.feels+shift>=28) notes.push(hottest.time===start.time ? "Para o calor, prefira roupas leves." :
    "Às "+at(hottest)+", a sensação pode chegar a "+degrees(hottest.feels)+". Prefira uma base leve.")
  if (!notes.length) notes.push("A previsão indica condições amenas nas próximas horas.")
  const temperatures=span.map(h=>h.feels)
  const layerTemperatures=layerHours.map(h=>h.feels)
  const layerTime=later && layer ? at(layer) : undefined
  return {temperatures,layerTemperatures,layerTime,wet:!!rain,rainPoints,windLayer,layerAt,low:coldest.feels,high:hottest.feels,notes,until:at(span[span.length-1] ?? start)}
}
