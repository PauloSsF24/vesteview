import Link from "next/link"
import { Cloud, CloudRain, CloudSun, Heart, History, MapPin, Moon, Plus, Shirt, Sparkles, Sun, Wind, Droplets } from "lucide-react"
import { getWeather, wardrobe, type WeatherState } from "@/lib/vesteview/data"
import { describe } from "@/lib/vesteview/weather"
import { suggest } from "@/lib/vesteview/looks"
import { Refresh } from "./refresh"

const box = "rounded-3xl border bg-card p-5 sm:p-7"
const action = "mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"

export function WeatherCard({ state, details = false }: { state: WeatherState; details?: boolean }) {
  const w = state.data
  const Icon = !w || w.code >= 50 ? CloudRain : w.code >= 3 ? Cloud : !w.daylight ? Moon : w.code ? CloudSun : Sun
  return <section className={box + " bg-linear-to-br from-secondary/65 to-card"}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex min-w-0 items-center gap-2 font-semibold wrap-anywhere"><MapPin className="shrink-0 text-primary" size={19} />{w?.city || state.city || "Clima na sua cidade"}</h2>
      <Refresh />
    </div>
    {!w ? <p className="mt-5 text-sm text-muted-foreground">{state.message}</p> : <>
      <div className="my-5 flex flex-wrap items-center gap-4">
        <Icon size={46} strokeWidth={1.6} className="text-primary" />
        <p className="text-4xl font-semibold tracking-tight">{Math.round(w.temp)}°C</p>
        <div className="text-sm"><p className="font-medium">{describe(w.code, w.daylight)}</p>
          <p className="text-muted-foreground">Sensação de {Math.round(w.feels)}°C</p></div>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-y py-4 text-sm sm:grid-cols-3">
        {([[CloudRain, "Chuva hoje", w.days[0].rain + "%"], [Droplets, "Umidade", w.humidity + "%"], [Wind, "Vento", Math.round(w.wind) + " km/h"]] as const).map(([Mark,label,value]) =>
          <div key={label}><dt className="flex items-center gap-1 text-xs text-muted-foreground"><Mark size={14} />{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>)}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">Hora local {w.time.slice(11,16)} · Chuva em % indica a maior probabilidade do dia · <a className="underline" href="https://open-meteo.com/">Open-Meteo</a></p>
      {details && <div className="mt-6">
        <h3 className="font-semibold">Previsão de 5 dias</h3>
        {w.days.map((d,i) => <div key={d.date} className="flex flex-wrap justify-between gap-2 border-b py-3 text-sm">
          <span className="w-16 font-medium">{i === 0 ? "Hoje" : d.date.slice(5).split("-").reverse().join("/")}</span>
          <span className="flex-1">{describe(d.code)}</span>
          <span className="inline-flex items-center gap-1 text-muted-foreground"><CloudRain size={15} />{d.rain}%</span>
          <span className="w-24 text-right">{Math.round(d.min)}° / {Math.round(d.max)}°</span>
        </div>)}
      </div>}
    </>}
    {!details && <Link href="/weather" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">{state.city ? "Ver previsão e alterar cidade" : "Escolher cidade"} →</Link>}
  </section>
}

export async function LookCard({ details = false }: { details?: boolean }) {
  const [closet, state] = await Promise.all([wardrobe(), getWeather()])
  const w = state.data
  const wet = !!w && (w.days[0].rain >= 50 || w.code >= 50)
  const items = w ? suggest(closet.pieces, closet.categories, w.feels, wet) : []
  const empty = !closet.pieces.length
  const message = closet.failed ? "Não foi possível consultar suas peças. Tente novamente em instantes."
    : empty ? "Adicione uma peça inteira ou uma parte de cima e uma de baixo para receber sua primeira combinação."
    : !w ? state.message
    : !items.length ? "Ainda falta uma combinação compatível com a sensação térmica de hoje."
    : "Para a sensação de " + Math.round(w.feels) + "°C" + (wet ? ", priorizamos peças próprias para chuva." : ".")
  const href = empty || (w && !items.length) ? "/closet/new" : !w ? "/weather" : details ? "/closet" : "/outfits"
  return <section className={box}>
    <h2 className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="text-primary" size={21} />Look do dia</h2>
    {!closet.failed && empty && <h3 className="mt-6 text-xl font-semibold">Comece pela primeira peça</h3>}
    <p className="mt-4 text-sm leading-6 text-muted-foreground">{message}</p>
    {!closet.failed && <>
      {!!items.length && <ul className="mt-4 flex flex-wrap gap-2">{items.map(p => <li key={p.id} className="rounded-xl bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground wrap-anywhere">{p.name}</li>)}</ul>}
      {details && !!items.length && <p className="mt-4 text-sm text-muted-foreground">A seleção respeita os limites de temperatura informados. Peças sem limites valem para qualquer temperatura.</p>}
      <Link className={action} href={href}>{href === "/closet/new" ? <><Plus size={16} />Cadastrar peça</> : href === "/weather" ? "Consultar clima" : details ? "Abrir meu closet" : "Ver sugestão"}</Link>
    </>}
  </section>
}

export async function Summary() {
  const { counts } = await wardrobe()
  return <section aria-label="Resumo do closet" className="grid gap-3 sm:grid-cols-3">
    {([[Shirt, "Peças", "/closet"], [Heart, "Favoritos", "/favorites"], [History, "Usos registrados", "/history"]] as const).map(([Icon,label,href],i) =>
      <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl border bg-card p-4 hover:border-primary">
        <Icon size={20} className="shrink-0 text-primary" /><span className="flex-1 text-sm text-muted-foreground">{label}</span>
        <strong className="text-xl" title={counts[i] == null ? "Consulta indisponível" : undefined}>{counts[i] ?? "—"}</strong>
      </Link>)}
  </section>
}

export function Pending() {
  return <div role="status" className="min-h-32 rounded-3xl border bg-muted p-6 text-sm text-muted-foreground motion-safe:animate-pulse">Carregando…</div>
}
