type LocationResult = {
  name: string
  admin1?: string
  country_code: string
  latitude: number
  longitude: number
}

export type Place = { label: string; lat: number; lon: number; country: string }
export type Day = { date: string; min: number; max: number; rain: number | null; code: number; uv: number | null; sunrise: string | null; sunset: string | null }
export type Hour = { time: string; temp: number; feels: number; code: number; daylight: boolean; rain: number | null; wind: number | null; humidity: number | null }
export type Forecast = {
  city: string; time: string; temp: number; feels: number; humidity: number
  wind: number; code: number; daylight: boolean; days: Day[]; hours: Hour[]
}

async function request(url: URL) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(7000) })
  if (!response.ok) throw new Error("Serviço de clima indisponível")
  return response.json()
}

export async function searchPlaces(query: string, country = "BR"): Promise<Place[]> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search")
  url.search = new URLSearchParams({ name: query, countryCode: country, count: "30", language: "pt" }).toString()
  const data: { results?: LocationResult[] } = await request(url)
  const places = new Map<string, Place>()
  for (const row of data.results ?? []) {
    if (!row.name || row.country_code !== country || !Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)) continue
    const label = [row.name, row.admin1].filter(Boolean).join(", ")
    if (!places.has(label)) places.set(label, { label, lat: row.latitude, lon: row.longitude, country })
  }
  return Array.from(places.values())
}

type Series = Array<number | null>
type Payload = {
  current: { time: string; temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number }
  daily: { time: string[]; temperature_2m_min: Series; temperature_2m_max: Series; precipitation_probability_max?: Series; weather_code: Series; uv_index_max?: Series; sunrise?: string[]; sunset?: string[] }
  hourly?: { time: string[]; temperature_2m: Series; apparent_temperature: Series; precipitation_probability?: Series; weather_code: Series; is_day: Series; relative_humidity_2m?: Series; wind_speed_10m?: Series }
}

function reading(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

export function parseWeather({ current: c, daily: d, hourly: h }: Payload, city: string): Forecast {
  const days: Day[] = []
  for (const [i,date] of d.time.slice(0,7).entries()) {
    const min = reading(d.temperature_2m_min[i]), max = reading(d.temperature_2m_max[i]), code = reading(d.weather_code[i])
    if (!date || min === null || max === null || code === null) continue
    days.push({date,min,max,code,rain:reading(d.precipitation_probability_max?.[i]),
      uv:reading(d.uv_index_max?.[i]), sunrise:d.sunrise?.[i]?.slice(11,16) || null, sunset:d.sunset?.[i]?.slice(11,16) || null})
  }
  if (!days.length || !c.time || days[0].date !== c.time.slice(0,10) || ![c.temperature_2m, c.apparent_temperature,
    c.relative_humidity_2m,c.wind_speed_10m,c.is_day,c.weather_code].every(Number.isFinite)) throw new Error("Previsão incompleta")
  const hours: Hour[] = []
  if (h) for (const [i,time] of h.time.entries()) {
    const temp = reading(h.temperature_2m[i]), feels = reading(h.apparent_temperature[i]), code = reading(h.weather_code[i])
    if (!time || temp === null || feels === null || code === null || !days.some(day => time.startsWith(day.date))) continue
    hours.push({time,temp,feels,code,daylight:h.is_day[i] === 1,rain:reading(h.precipitation_probability?.[i]),
      wind:reading(h.wind_speed_10m?.[i]),humidity:reading(h.relative_humidity_2m?.[i])})
  }
  return { city, time:c.time, temp:c.temperature_2m, feels:c.apparent_temperature, humidity:c.relative_humidity_2m,
    wind:c.wind_speed_10m, code:c.weather_code, daylight:c.is_day === 1, days, hours }
}

export async function forecast(place: Place) {
  const url = new URL("https://api.open-meteo.com/v1/forecast")
  const common = "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day"
  url.search = new URLSearchParams({
    latitude:String(place.lat), longitude:String(place.lon), timezone:"auto", forecast_days:"7",
    current:common, hourly:common+",precipitation_probability",
    daily:"temperature_2m_min,temperature_2m_max,precipitation_probability_max,weather_code,uv_index_max,sunrise,sunset",
  }).toString()
  return parseWeather(await request(url), place.label)
}

export function describe(code: number, light = true) {
  if (code === 0) return light ? "Céu limpo" : "Noite limpa"
  if (code < 3) return "Parcialmente nublado"
  if (code === 3) return "Nublado"
  if (code < 50) return "Nevoeiro"
  if (code < 60) return "Garoa"
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Neve"
  if (code >= 95) return "Trovoadas"
  return "Chuva"
}
