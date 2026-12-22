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

export function advice(hours: Hour[], start: Hour, wet: (code: number, probability: number) => boolean) {
  const span = windowFor(hours,start)
  const rain = span.find(h => wet(h.code,h.rain ?? 0))
  const coldest = span.reduce((low,h) => h.feels < low.feels ? h : low,start)
  const drop = Math.round((start.feels - coldest.feels) * 10) / 10
  const notes: string[] = []
  function at(h: Hour) {
    return h.time.slice(11,16) + (h.time.slice(0,10) === start.time.slice(0,10) ? "" : " de " + localDate(h.time))
  }
  if (rain) notes.push("Possibilidade de chuva às " + at(rain) + ". Vale levar um guarda-chuva.")
  if (drop >= 5) notes.push("A sensação pode cair " + String(drop).replace(".",",") + "°C até " + at(coldest) + ". Leve uma camada extra.")
  else if (start.feels < 18) notes.push("Um casaco pode deixar a saída mais confortável.")
  if (start.feels >= 28) notes.push("Para o calor, prefira roupas leves e tecidos respiráveis.")
  if (!notes.length) notes.push("Escolha peças confortáveis para a sensação prevista no horário de saída.")
  return { wet:Boolean(rain), low:coldest.feels, high:Math.max(start.feels,...span.map(h => h.feels)), notes, until:at(span[span.length-1] ?? start) }
}
