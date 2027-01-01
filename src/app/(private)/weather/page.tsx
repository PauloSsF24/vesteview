import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { Suspense } from "react"
import { getWeather, session } from "@/lib/vesteview/data"
import { searchPlaces, type Place } from "@/lib/vesteview/weather"
import { CityButton } from "@/components/weather/city-button"
import "./forecast.css"
import { Refresh } from "@/components/dashboard/refresh"
import { Planner } from "@/components/weather/planner"
import { points } from "@/lib/vesteview/planning"
import { planLooks } from "@/lib/vesteview/plan-looks"

export const metadata = { title: "Clima" }
const button = "min-h-11 cursor-pointer rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground"
const valid = (q: string) => q.length >= 2 && q.length <= 80

async function save(query: string, label: string) {
  "use server"
  const { db, id } = await session()
  if (!valid(query)) redirect("/weather?erro=1")
  const results = await searchPlaces(query).catch(() => [])
  const place = results.find(p => p.label === label)
  if (!place) redirect("/weather?erro=1")
  const { data, error } = await db.from("profiles").update({ city: place.label, country_code: place.country })
    .eq("id", id).select("id").maybeSingle()
  if (error || !data) redirect("/weather?erro=1")
  revalidatePath("/dashboard")
  revalidatePath("/outfits")
  revalidatePath("/weather")
  redirect("/weather?salvo=1")
}

async function Current() {
  const state = await getWeather()
  if (!state.data) return <section role="status" className="space-y-3 rounded-3xl border bg-card p-6">
    <h2 className="text-lg font-semibold">{state.city ? "Previsão indisponível" : "Escolha sua cidade"}</h2>
    <p className="text-sm text-muted-foreground">{state.message}</p>
    <p className="text-sm">Use a busca acima para escolher uma cidade ou o botão de atualização para tentar novamente.</p>
  </section>
  const w = state.data
  const plan = await planLooks(points(w))
  return <Planner key={w.city + w.time} weather={w} plan={plan} />
}

async function Results({ query }: { query: string }) {
  if (!valid(query)) return <p>Digite de 2 a 80 caracteres.</p>
  let results: Place[]
  try { results = await searchPlaces(query) }
  catch { return <p role="alert">A busca está indisponível. Tente novamente em instantes.</p> }
  if (!results.length) return <p>Nenhuma cidade encontrada. Confira o nome e tente novamente.</p>
  return <div className="space-y-2"><p className="text-sm text-muted-foreground">Selecione a cidade para salvá-la no seu perfil.</p>
    {results.map(p => <form key={p.label} action={save.bind(null, query, p.label)}>
      <CityButton label={p.label} />
    </form>)}
  </div>
}

export default async function Weather({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await session()
  const params = await searchParams
  const query = typeof params.q === "string" ? params.q.trim() : ""
  return <div className="vv-weather space-y-5">
    <header className="flex items-center justify-between gap-3">
      <div><h1 className="text-3xl font-semibold tracking-tight">Clima</h1>
        <p className="mt-1 text-sm text-muted-foreground">Escolha o dia e o horário para ver a previsão e o look sugerido.</p></div><Refresh />
    </header>
    {params.salvo && <p role="status" className="text-sm text-primary">Cidade salva. A previsão também aparece no início.</p>}
    <details key={query || (params.erro ? "erro" : "inicio")} className="rounded-2xl border bg-card p-4" open={Boolean(query || params.erro)}>
      <summary className="cursor-pointer text-sm font-semibold text-primary">Buscar ou alterar cidade</summary>
      <div className="mt-4 space-y-4">
        <form action="/weather" method="get">
          <label htmlFor="city" className="font-semibold">Buscar cidade no Brasil</label>
          <div className="vv-city-search mt-3">
            <input id="city" name="q" defaultValue={query} required minLength={2} maxLength={80} placeholder="Ex. Campinas" className="h-11 min-w-0 flex-auto rounded-xl border border-input bg-background px-3" />
            <button type="submit" className={button}>Buscar</button>
          </div>
        </form>
        {params.erro && <p role="alert" className="text-destructive">Não foi possível salvar a cidade. Repita a busca.</p>}
        {query && <Suspense key={query} fallback={<p role="status">Buscando cidades…</p>}><Results query={query} /></Suspense>}
        <p className="text-xs text-muted-foreground">Busca por <a href="https://open-meteo.com/" className="underline">Open-Meteo</a> e <a href="https://www.geonames.org/" className="underline">GeoNames</a>.</p>
      </div>
    </details>
    <Suspense fallback={<section role="status" className="space-y-4">
      <p className="text-sm text-muted-foreground">Carregando previsão e sugestões…</p>
      <div aria-hidden className="h-56 rounded-3xl bg-muted motion-safe:animate-pulse"/>
      <div aria-hidden className="h-36 rounded-3xl bg-muted motion-safe:animate-pulse"/>
    </section>}><Current /></Suspense>
  </div>
}
