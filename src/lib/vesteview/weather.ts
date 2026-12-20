type LocationResult = {
  name: string
  admin1?: string
  country_code: string
  latitude: number
  longitude: number
}

export type Place = { label: string; lat: number; lon: number; country: string }
export type Day = { date: string; min: number; max: number; rain: number; code: number }
export type Forecast = {
  city: string; time: string; temp: number; feels: number; humidity: number
  wind: number; code: number; daylight: boolean; days: Day[]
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

type Payload = {
  current: { time: string; temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number }
  daily: { time: string[]; temperature_2m_min: number[]; temperature_2m_max: number[]; precipitation_probability_max: number[]; weather_code: number[] }
}

export function parseWeather({ current: c, daily: d }: Payload, city: string): Forecast {
  const days = d.time.map((date, i) => ({
    date, min: d.temperature_2m_min[i], max: d.temperature_2m_max[i],
    rain: d.precipitation_probability_max[i], code: d.weather_code[i],
  }))
  if (!days.length || !c.time || ![c.temperature_2m, c.apparent_temperature, c.relative_humidity_2m,
    c.wind_speed_10m, c.is_day, c.weather_code, ...days.flatMap(day => [day.min, day.max, day.rain, day.code])].every(Number.isFinite)) {
    throw new Error("Previsão incompleta")
  }
  return { city, time: c.time, temp: c.temperature_2m, feels: c.apparent_temperature, humidity: c.relative_humidity_2m,
    wind: c.wind_speed_10m, code: c.weather_code, daylight: c.is_day === 1, days }
}

export async function forecast(place: Place) {
  const url = new URL("https://api.open-meteo.com/v1/forecast")
  url.search = new URLSearchParams({
    latitude: String(place.lat), longitude: String(place.lon), timezone: "auto", forecast_days: "5",
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "temperature_2m_min,temperature_2m_max,precipitation_probability_max,weather_code",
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
