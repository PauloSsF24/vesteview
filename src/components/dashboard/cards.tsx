import { rankSwaps } from "@/lib/vesteview/swaps"
import { swapData } from "@/lib/vesteview/swap-data"
import { offset } from "@/lib/vesteview/preferences"
import { rotationData } from "@/lib/vesteview/rotation-data"
import { favoriteIndex } from "@/lib/vesteview/favorites"
import { keyOf } from "@/lib/vesteview/favorite-key"
import { FavoriteButton } from "./favorite-button"
import { alternatives } from "@/lib/vesteview/alternatives"
import { LookCarousel, type Slide } from "./look-carousel"
import { forOccasion, missingFor, type Occasion } from "@/lib/vesteview/occasions"
import { degrees } from "@/lib/closet/gallery"
import { points, advice, percent } from "@/lib/vesteview/planning"
import Link from "next/link"
import { Cloud, CloudRain, CloudSun, Heart, History, MapPin, Moon, Plus, Shirt, Sparkles, Sun, Wind, Droplets } from "lucide-react"
import { getWeather, wardrobe, type WeatherState } from "@/lib/vesteview/data"
import { describe } from "@/lib/vesteview/weather"
import { LookGallery } from "./look-gallery"
import { loadLook } from "@/lib/vesteview/look-selection"
import { LookReasons } from "./look-reasons"
import { guidance, rainExpected, recommend } from "@/lib/vesteview/looks"
import { Refresh } from "./refresh"

const box = "rounded-3xl border bg-card p-5 sm:p-7"
const action = "mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"

export function WeatherCard({ state }: { state: WeatherState }) {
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
        <p className="text-4xl font-semibold tracking-tight">{degrees(w.temp)}</p>
        <div className="text-sm"><p className="font-medium">{describe(w.code, w.daylight)}</p>
          <p className="text-muted-foreground">Sensação de {degrees(w.feels)}</p></div>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-y py-4 text-sm sm:grid-cols-3">
        {([[CloudRain, "Chuva hoje", percent(w.days[0].rain)], [Droplets, "Umidade", w.humidity + "%"], [Wind, "Vento", Math.round(w.wind) + " km/h"]] as const).map(([Mark,label,value]) =>
          <div key={label}><dt className="flex items-center gap-1 text-xs text-muted-foreground"><Mark size={14} />{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>)}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">Hora local {w.time.slice(11,16)} · Chuva em % indica a maior probabilidade do dia · <a className="underline" href="https://open-meteo.com/">Open-Meteo</a></p>
    </>}
    <Link href="/weather" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">{state.city ? "Ver previsão e alterar cidade" : "Escolher cidade"} →</Link>
  </section>
}

export async function LookCard({ details = false, occasion }: { details?: boolean; occasion?: Occasion }) {
  const [closet, state, rotation] = await Promise.all([occasion ? wardrobe(true) : wardrobe(), getWeather(), rotationData()])
  const w = state.data
  const hours = w ? points(w) : []
  const climate = w ? advice(hours,hours[0],rainExpected,offset(closet.preferences)) : null
  const wet = climate?.wet ?? false
  const candidates = forOccasion(closet.pieces, occasion)
  const conditions = w && climate && !closet.failed
    ? {feels:w.feels,...climate,preferences:closet.preferences,rotation} : null
  const options = !conditions ? [] : details
    ? alternatives(candidates, closet.categories, conditions)
    : [recommend(candidates, closet.categories, conditions)]
  const ranked = options[0] ?? []
  const selected = new Map(options.flat().map(row => [row.item.id,row.item]))
  const [loaded,index,swaps] = await Promise.all([
    loadLook([...selected.values()], closet.categories),
    selected.size ? favoriteIndex() : null,
    details && conditions && selected.size
      ? swapData(rankSwaps(candidates,closet.categories,conditions,options),closet.categories,occasion?.name)
      : null,
  ])
  const valid = loaded && (!occasion || loaded.every(item => item.occasions.includes(occasion.name)))
  const catalog = new Map((loaded ?? []).map(item => [item.id,item]))
  const slides: Slide[] = []
  if (valid && w) {
    for (const rows of options) {
      const pieces = rows.flatMap(row => {
        const piece=catalog.get(row.item.id)
        if(!piece) return []
        return [row.carry ? {...piece,carry:row.carry} : piece]
      })
      if (!pieces.length || pieces.length !== rows.length) continue
      slides.push({
        items: pieces,
        favorite: index ? index.get(keyOf(pieces.map(p=>p.id))) ?? null : undefined,
        occasion: occasion?.id,
        label: occasion ? "Look para " + occasion.name : "Meu look",
        reasons: rows.map(row => occasion ? "Marcada para “" + occasion.name + "”. " + row.reason : row.reason),
        message: guidance(pieces,w.feels,wet,climate?.notes),
      })
    }
  }
  const items = valid ? slides[0]?.items ?? [] : null
  const carouselKey = JSON.stringify([occasion?.id,slides.map(s => s.items.map(p => p.id))])
  const empty = !closet.pieces.length
  const message = closet.failed ? "Não foi possível consultar suas peças. Tente novamente em instantes."
    : empty ? "Adicione uma peça inteira ou uma parte de cima e uma de baixo para receber sua primeira combinação."
    : !w ? state.message
    : !items ? "Não foi possível conferir os detalhes das peças. Atualize a sugestão."
    : !items.length && occasion ? missingFor(candidates, closet.categories, occasion.name)
    : !items.length ? "Ainda falta uma combinação compatível com a sensação térmica de hoje."
    : guidance(items,w.feels,wet,climate?.notes)
  const href = occasion && w && !empty && !items?.length ? "/closet" : empty || (w && !items?.length) ? "/closet/new" : !w ? "/weather" : details ? "/closet" : "/outfits"
  return <section className={box}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="text-primary" size={21} />{occasion ? "Look para " + occasion.name : "Look do dia"}</h2>
      {details || closet.failed || !items ? <Refresh /> : !!items.length &&
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{items.length} {items.length === 1 ? "peça" : "peças"}</span>}
    </div>
    {details && w && <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <MapPin size={16} />{w.city} · {describe(w.code,w.daylight)} · Máxima de precipitação hoje · {percent(w.days[0].rain)}
    </p>}
    {!closet.failed && empty && <h3 className="mt-6 text-xl font-semibold">Comece pela primeira peça</h3>}
    {details && slides.length > 0
      ? <LookCarousel key={carouselKey} slides={slides} swaps={swaps}
          saved={index ? Array.from(index.values()) : null}
          forecast={{feels:w?.feels ?? 0,wet,notes:climate?.notes}} />
      : <p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p>}
    {!closet.failed && items && <>
      {!details && items.length > 0 && <>
        <LookGallery items={items} large={false} />
        <FavoriteButton key={keyOf(items.map(p=>p.id))} ids={items.map(p=>p.id)} favorite={slides[0]?.favorite} />
        <LookReasons pieces={items} reasons={ranked.map(row => row.reason)} />
      </>}
      {details && items.length > 0 && <p className="mt-5 text-sm text-muted-foreground">Selecione uma peça para ver os detalhes ou ajustar os limites de conforto.</p>}
      <Link className={action} href={href}>{href === "/closet/new" ? <><Plus size={16} />Cadastrar peça</> : href === "/weather" ? "Consultar clima" : details ? "Abrir meu closet" : "Ver look completo"}</Link>
    </>}
    {occasion && <Link href="/outfits" scroll={false} className="ml-3 mt-4 inline-block text-sm font-medium text-primary hover:underline">Limpar ocasião</Link>}
    {details && w && <Link href="/weather" className="ml-3 mt-4 inline-block text-sm font-medium text-primary hover:underline">Planejar outro dia →</Link>}
    {details && w && <p className="mt-4 text-xs text-muted-foreground">Dados de <a className="underline" href="https://open-meteo.com/">Open-Meteo</a> · {w.time.slice(11,16)} no horário local</p>}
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
