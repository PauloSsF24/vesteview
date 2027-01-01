"use client"

import { weeklyScale } from "./range"
import { keyOf } from "@/lib/vesteview/favorite-key"
import { FavoriteButton } from "@/components/dashboard/favorite-button"
import Link from "next/link"
import { useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSun, Droplets, MapPin, Moon, Shirt, Snowflake, Sparkles, Sun, Sunrise, Sunset, Wind } from "lucide-react"
import { LookReasons } from "@/components/dashboard/look-reasons"
import { LookGallery } from "@/components/dashboard/look-gallery"
import { degrees } from "@/lib/closet/gallery"
import { describe, type Forecast, type Hour } from "@/lib/vesteview/weather"
import { rainExpected } from "@/lib/vesteview/looks"
import { advice, defaultHour, localDate, percent, points, weekday } from "@/lib/vesteview/planning"
import type { Plan } from "@/lib/vesteview/plan-looks"

const card = "min-w-0 rounded-3xl border bg-card p-5 sm:p-7"
const choice = "flex shrink-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border text-sm transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
const arrow = "grid size-11 cursor-pointer place-items-center rounded-full border hover:bg-muted"
function sky(code: number, light: boolean) {
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86
  const icon = code >= 95 ? CloudLightning : snow ? Snowflake : code >= 51 ? CloudRain :
    code >= 45 ? CloudFog : code === 3 ? Cloud : code ? (light ? CloudSun : CloudMoon) : light ? Sun : Moon
  const background = !light ? "from-[#151331] via-[#322353] to-[#584080]" :
    code >= 45 ? "from-[#1b2941] via-[#33496b] to-[#4b597a]" :
    code > 1 ? "from-[#24385e] via-[#475982] to-[#61538a]" : "from-[#183b75] via-[#355fa1] to-[#6d56ad]"
  return { icon, background }
}

function Landscape({ h }: { h: Hour }) {
  return <svg aria-hidden="true" viewBox="0 0 720 220" preserveAspectRatio="xMaxYMax slice" className="pointer-events-none absolute inset-0 size-full opacity-60">
    {!h.daylight && [[421,40],[540,66],[625,26],[658,105],[367,77],[595,110],[482,28],[695,38],[557,12]].map(([x,y]) =>
      <circle key={x} cx={x} cy={y} r="1.5" fill="white" />)}
    <circle cx="603" cy="87" r="80" fill="white" opacity=".07" />
    <circle cx="603" cy="87" r="61" fill="white" opacity=".1" />
    <path d="M0 178 Q140 120 320 177 T575 151 Q640 107 720 133 V220 H0Z" fill="#ddd6fe" opacity=".18" />
    <path d="M0 183 Q190 233 350 172 T593 170 T720 149 V220 H0Z" fill="#16143b" opacity=".45" />
    <path d="M0 202 Q280 176 468 207 T720 174 V220 H0Z" fill="#0f1230" opacity=".53" />
  </svg>
}

function Headline({ h, city, now }: { h: Hour; city: string; now: boolean }) {
  const { icon:Icon, background } = sky(h.code,h.daylight)
  return <div className={"vv-sky relative isolate flex min-h-56 items-center justify-between gap-2 overflow-hidden rounded-3xl bg-linear-to-br p-5 text-white sm:p-8 " + background}>
    <Landscape h={h} />
    <div className="relative min-w-0 space-y-3">
      <p className="text-xs font-semibold tracking-widest text-violet-100 uppercase">{now ? "Agora" : "Previsão"} · {localDate(h.time)} · {h.time.slice(11,16)}</p>
      <h2 className="flex items-center gap-2 font-medium wrap-anywhere"><MapPin size={17} className="shrink-0" />{city}</h2>
      <div className="text-4xl font-semibold tracking-tight sm:text-6xl">{degrees(h.temp)}</div>
      <p className="text-sm">{describe(h.code,h.daylight)} · Sensação de {degrees(h.feels)}</p>
    </div>
    <Icon aria-hidden strokeWidth={1.25} className="relative size-14 shrink-0 sm:mr-8 sm:size-24" />
  </div>
}

export function Planner({ weather:w, plan }: { weather: Forecast; plan: Plan | null }) {
  const [selected, setSelected] = useState(w.time)
  const rail = useRef<HTMLDivElement>(null)
  const hours = points(w)
  const scale = weeklyScale(w.days)
  const h = hours.find(hour => hour.time === selected) ?? hours[0]
  const now = h.time === w.time
  const date = h.time.slice(0,10)
  const day = w.days.find(d => d.date === date) ?? w.days[0]
  const today = date === w.days[0].date
  const visible = today ? hours.slice(0,24) : hours.filter(hour => hour.time.startsWith(date))
  const tips = advice(hours,h,rainExpected,plan?.shift)
  const later=plan?.carryByTime[h.time]
  const pieces = plan ? (plan.byTime[h.time] ?? []).map(id =>
    later && later.id===id ? {...plan.catalog[id],carry:later.time} : plan.catalog[id]) : []
  const ids = pieces.map(piece=>piece.id)
  const signature = keyOf(ids)
  const marked = pieces.filter(item => item.rain_suitable).length
  function choose(value: string) {
    setSelected(value)
    requestAnimationFrame(() => {
      const row = rail.current
      const target = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (target && row) row.scrollLeft = target.offsetLeft - (row.clientWidth-target.clientWidth)/2
    })
  }
  function scroll(direction: number) {
    const row = rail.current
    if (row) row.scrollBy({left:direction*row.clientWidth*0.8})
  }
  return <div className="space-y-5">
    <div className="vv-weather-top">
      <Headline h={h} now={now} city={w.city} />
      <dl className="vv-readings rounded-3xl border bg-card">
        {([[Droplets,"Umidade",percent(h.humidity)],[Wind,"Vento",h.wind === null ? "—" : Math.round(h.wind)+" km/h"],
          [CloudRain,"Chance de chuva",percent(h.rain)],[Sun,"UV máximo do dia",day.uv === null ? "—" : String(day.uv).replace(".",",")],
          [Sunrise,"Nascer do sol",day.sunrise ?? "—"],[Sunset,"Pôr do sol",day.sunset ?? "—"]] as const).map(([Icon,label,value]) =>
          <div key={label} className="min-w-0"><dt className="text-xs text-muted-foreground"><Icon size={19} className="mb-2 text-primary" />{label}</dt>
            <dd className="mt-1 font-semibold">{value}</dd></div>)}
      </dl>
    </div>
    <section className={card}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Planeje sua semana</h2>
        <button className="min-h-11 cursor-pointer text-sm font-medium text-primary hover:underline" onClick={() => choose(w.time)}>Voltar para agora</button>
      </div>
      <div className="vv-week" role="group" aria-label="Escolher dia">
        {w.days.map((d,i) => {
          const Icon = sky(d.code,true).icon
          const first = defaultHour(hours,d.date)
          return <button key={d.date} aria-pressed={date === d.date} disabled={!first}
            onClick={() => first && choose(first.time)} title={describe(d.code)}
            className={choice + " vv-day min-w-0 px-1 py-3 disabled:cursor-default disabled:opacity-50"}>
            <span className="vv-day-label"><strong>{i === 0 ? "Hoje" : weekday(d.date)}</strong>
              <span className="text-xs">{localDate(d.date)}</span></span>
            <Icon size={23} className="text-primary" aria-label={describe(d.code)} />
            <span className="vv-range">
              <span className="text-xs tabular-nums"><span className="sr-only">Mínima </span>{Math.round(d.min)}° <span aria-hidden>/</span> <strong><span className="sr-only">Máxima </span>{Math.round(d.max)}°</strong></span>
              <span aria-hidden className="vv-track"><span style={scale[i]}/></span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs"><CloudRain aria-hidden size={13} /><span className="sr-only">Chance de chuva </span>{percent(d.rain)}</span>
          </button>
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Mínima / máxima e maior chance de chuva do dia. As barras comparam as temperaturas da semana. Horários locais da cidade.</p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-5">
        <h3 className="font-semibold">{today ? "Próximas horas" : "Horários de " + localDate(date)}</h3>
        <div className="flex gap-2">
          <button type="button" aria-label="Horários anteriores" className={arrow} onClick={() => scroll(-1)}><ArrowLeft size={17} /></button>
          <button type="button" aria-label="Horários seguintes" className={arrow} onClick={() => scroll(1)}><ArrowRight size={17} /></button>
        </div>
      </div>
      <div className="vv-hour-strip relative mt-3 flex gap-2 overflow-x-auto p-1 pb-3" ref={rail} role="group" aria-label="Escolher horário">
        {visible.map(hour => {
          const Icon = sky(hour.code,hour.daylight).icon
          return <button key={hour.time} title={describe(hour.code,hour.daylight)} onClick={() => choose(hour.time)}
            aria-pressed={h.time === hour.time} className={choice + " vv-hour w-24 py-3"}>
            <span className="text-xs">{hour.time === w.time ? "Agora" : hour.time.slice(11,16)}</span>
            <span className="text-xs text-muted-foreground">{localDate(hour.time)}</span>
            <Icon size={22} aria-label={describe(hour.code,hour.daylight)} className="text-primary" />
            <strong>{degrees(hour.temp)}</strong>
            <span className="inline-flex items-center gap-1 text-xs"><CloudRain aria-hidden size={14} /><span className="sr-only">Chance de chuva </span>{percent(hour.rain)}</span>
          </button>
        })}
      </div>
      {hours.length === 1 && <p role="status" className="text-sm text-muted-foreground">Sem previsão para os próximos horários. Os dados atuais continuam disponíveis.</p>}
      <div className="vv-selected">
        <span role="status"><strong>{now ? "Agora" : localDate(h.time)+" às "+h.time.slice(11,16)}</strong> · Sensação de {degrees(h.feels)}</span>
        <a href="#vv-planned-look" className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">Ver sugestão ↓</a>
      </div>
    </section>
    <section id="vv-planned-look" tabIndex={-1} className={card}>
      <div aria-live="polite">
        <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold"><Sparkles size={20} className="text-primary" />Look para {now ? "agora" : localDate(h.time) + " às " + h.time.slice(11,16)}</h2>
        <p className="mt-2 text-sm text-muted-foreground">Sensação de {degrees(h.feels)} na saída · Tendência até {tips.until}</p>
        <ul className="mt-4 space-y-1 rounded-2xl bg-secondary p-4 text-sm leading-6 text-secondary-foreground">
          {tips.notes.map(note => <li key={note}>{note}</li>)}
          {tips.wet && pieces.length > 0 && <li>{marked ? "Peças marcadas para chuva neste look: " + marked + " de " + pieces.length + "." : "Nenhuma peça do look está marcada para chuva."}</li>}
        </ul>
      </div>
      {!plan ? <p role="alert" className="mt-4">Não foi possível consultar o closet. Atualize a página para tentar novamente.</p> :
        pieces.length ? <LookGallery items={pieces} large /> :
        <p className="mt-4 text-sm">{plan.empty ? "Cadastre sua primeira peça para começar." : "Falta uma combinação compatível com a sensação térmica desse horário."}</p>}
      {plan && pieces.length > 0 && <FavoriteButton allowWear={now} key={signature + h.time} ids={ids}
        favorite={plan.favorites ? plan.favorites[signature] ?? null : undefined}
        label={"Look de " + localDate(h.time) + " às " + h.time.slice(11,16)} />}
      {plan && pieces.length > 0 && <LookReasons pieces={pieces} reasons={plan.reasons[h.time] ?? []} />}
      <Link className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline" href={plan && !pieces.length ? "/closet/new" : "/closet"}>
        <Shirt size={17} />{plan && !pieces.length ? "Cadastrar peça" : "Abrir meu closet"}
      </Link>
    </section>
    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
      <p>Dados de <a className="underline" href="https://open-meteo.com/">Open-Meteo</a> · Referência local {localDate(w.time)} às {w.time.slice(11,16)} · — indica dado indisponível.</p>
    </div>
  </div>
}
