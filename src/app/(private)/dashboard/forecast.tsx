import Link from "next/link"
import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSun, Droplets, MapPin, Moon, Snowflake, Sun, Wind } from "lucide-react"
import { Refresh } from "@/components/dashboard/refresh"
import { getWeather } from "@/lib/vesteview/data"
import { describe } from "@/lib/vesteview/weather"
import { percent } from "@/lib/vesteview/planning"
import { degrees } from "@/lib/closet/gallery"
import { nextHours, sky } from "./hours"

const symbols={storm:CloudLightning,snow:Snowflake,rain:CloudRain,fog:CloudFog,cloud:Cloud,cloudMoon:CloudMoon,moon:Moon,cloudSun:CloudSun,sun:Sun}

export async function ForecastPanel() {
  const state=await getWeather()
  const w=state.data
  const upcoming=w?nextHours(w):[]
  const Icon=w?symbols[sky(w.code,w.daylight)]:CloudSun
  const day=w?.days[0]
  return <section className="vv-today min-w-0 rounded-3xl border bg-card p-5 sm:p-6" aria-labelledby="vv-city">
    <div className="flex items-center justify-between gap-3">
      <h2 id="vv-city" className="flex min-w-0 items-center gap-2 font-semibold wrap-anywhere"><MapPin size={18} className="shrink-0 text-primary" aria-hidden/>{w?.city||state.city||"Clima na sua cidade"}</h2>
      <Refresh/>
    </div>
    {w && day ? <>
      <div className="my-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Icon size={42} strokeWidth={1.6} className="text-primary" aria-hidden/>
          <strong className="text-4xl font-semibold tracking-tight">{degrees(w.temp)}</strong>
        </div>
        <div className="text-sm"><p className="font-medium">{describe(w.code,w.daylight)}</p>
          <p className="text-muted-foreground">Sensação de {degrees(w.feels)}</p></div>
      </div>
      <dl className="vv-conditions border-y py-4">
        {([[CloudRain,"Chuva hoje",percent(day.rain)],[Droplets,"Umidade",w.humidity+"%"],[Wind,"Vento",Math.round(w.wind)+" km/h"]] as const).map(([Mark,label,value])=>
          <div key={label}><dt className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"><Mark aria-hidden size={14}/>{label}</dt>
            <dd className="mt-1 text-sm font-semibold">{value}</dd></div>)}
      </dl>
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">Próximas horas</h3>
        <p className="text-xs text-muted-foreground">Hora local · {w.time.slice(11,16)}</p>
      </div>
      {upcoming.length ? <ol className="vv-hours mt-3">
        {upcoming.map(h=>{
          const Mark=symbols[sky(h.code,h.daylight)]
          const condition=describe(h.code,h.daylight)
          return <li key={h.time} className="rounded-2xl border bg-card/80 py-3 text-center text-xs" title={condition}>
            <time dateTime={h.time} className="font-medium">{h.clock}{h.date && <span className="ml-1">{h.date}</span>}</time>
            <span className="sr-only">{condition}</span>
            <Mark aria-hidden size={22} className="mx-auto my-2 text-primary"/>
            <strong className="block text-sm tabular-nums">{degrees(h.temp)}</strong>
            <span className="mt-1 flex items-center justify-center gap-1 text-muted-foreground">
              <CloudRain aria-hidden size={13}/><span className="sr-only">Chance de chuva</span>{percent(h.rain)}
            </span>
          </li>
        })}
      </ol>:<p className="mt-3 text-sm text-muted-foreground">Previsão por hora indisponível.</p>}
      <p className="mt-4 text-xs leading-5 text-muted-foreground">Chuva hoje indica a maior chance do dia. Dados de <a className="underline" href="https://open-meteo.com/">Open-Meteo</a>.</p>
    </>:<p role="status" className="mt-3 text-sm text-muted-foreground">{state.message||"Escolha sua cidade para consultar o clima."}</p>}
    <Link href="/weather" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
      {state.city?"Ver previsão e alterar cidade":"Escolher cidade"} →
    </Link>
  </section>
}
