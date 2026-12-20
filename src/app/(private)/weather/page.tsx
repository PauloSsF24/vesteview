import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { Suspense } from "react"
import { getWeather, session } from "@/lib/vesteview/data"
import { searchPlaces, type Place } from "@/lib/vesteview/weather"
import { Pending, WeatherCard } from "@/components/dashboard/cards"

export const metadata = { title: "Clima" }
const button = "min-h-11 cursor-pointer rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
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
  return <WeatherCard state={await getWeather()} details />
}

async function Results({ query }: { query: string }) {
  if (!valid(query)) return <p>Digite de 2 a 80 caracteres.</p>
  let results: Place[]
  try { results = await searchPlaces(query) }
  catch { return <p role="alert">A busca está indisponível. Tente novamente em instantes.</p> }
  if (!results.length) return <p>Nenhuma cidade encontrada. Confira o nome e tente novamente.</p>
  return <div className="space-y-2"><p className="text-sm text-muted-foreground">Selecione para salvar no seu perfil.</p>
    {results.map(p => <form key={p.label} action={save.bind(null, query, p.label)}>
      <button type="submit" className="w-full cursor-pointer rounded-xl border p-3 text-left text-sm hover:bg-accent">{p.label}</button>
    </form>)}
  </div>
}

export default async function Weather({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await session()
  const params = await searchParams
  const query = typeof params.q === "string" ? params.q.trim() : ""
  return <div className="space-y-6">
    <h1 className="text-3xl font-semibold tracking-tight">Clima</h1>
    <div className="grid items-start gap-5 xl:grid-cols-[2fr_3fr]">
      <section className="space-y-4 rounded-3xl border bg-card p-5 sm:p-7">
        <form action="/weather" method="get">
          <label htmlFor="city" className="font-semibold">Buscar cidade no Brasil</label>
          <div className="mt-3 flex flex-wrap gap-2">
            <input id="city" name="q" defaultValue={query} required minLength={2} maxLength={80} placeholder="Ex. Campinas" className="h-11 min-w-0 flex-auto rounded-xl border border-input bg-background px-3" />
            <button type="submit" className={button}>Buscar</button>
          </div>
        </form>
        {params.erro && <p role="alert" className="text-destructive">Não foi possível salvar a cidade. Repita a busca.</p>}
        {params.salvo && <p role="status">Cidade salva. A previsão também aparece no início.</p>}
        {query && <Suspense key={query} fallback={<Pending />}><Results query={query} /></Suspense>}
        <p className="text-xs text-muted-foreground">Busca por <a href="https://open-meteo.com/" className="underline">Open-Meteo</a> e <a href="https://www.geonames.org/" className="underline">GeoNames</a>.</p>
      </section>
      <Suspense fallback={<Pending />}><Current /></Suspense>
    </div>
  </div>
}
