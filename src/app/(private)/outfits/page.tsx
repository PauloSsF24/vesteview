import { Suspense } from "react"
import { LookCard, Pending } from "@/components/dashboard/cards"
import Link from "next/link"
import { session } from "@/lib/vesteview/data"
import { selectedOccasion, type Occasion } from "@/lib/vesteview/occasions"
import { BriefcaseBusiness, Check, Dumbbell, Footprints, PartyPopper, Plus, Shirt, Sparkles, Watch } from "lucide-react"

import "./suggestions.css"

export const metadata = { title: "Sugestões de looks" }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }
const icons = new Map([
  ["", Sparkles], ["casual", Shirt], ["work", BriefcaseBusiness], ["sport", Dumbbell],
  ["formal", Watch], ["outing", Footprints], ["party", PartyPopper],
])

async function Suggestions({ searchParams }: Props) {
  const [{ db }, params] = await Promise.all([session(), searchParams])
  const { data, error } = await db.from("occasions").select("id,slug,name").order("name")
  const options: Occasion[] = data ?? []
  const active = selectedOccasion(options, params.ocasiao)
  const all = { id: "all", slug: "", name: "Qualquer ocasião" }
  return <>
    <nav aria-label="Ocasião do look" className="rounded-3xl border bg-card p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Qual é a ocasião?</h2>
      <div className="vv-occasions mt-4 flex flex-wrap gap-2">
        {[all,...options].map(option => {
          const current = (active?.slug ?? "") === option.slug
          const Icon = icons.get(option.slug) ?? Shirt
          return <Link key={option.id} scroll={false} prefetch={false}
            href={option.slug ? "/outfits?ocasiao=" + encodeURIComponent(option.slug) : "/outfits"}
            aria-current={current ? "page" : undefined}
            className={"inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary " +
              (current ? "border-primary bg-primary text-primary-foreground" : "hover:bg-secondary")}>
            <Icon size={16} aria-hidden />{option.name}{current && <Check size={15} aria-hidden />}
          </Link>
        })}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        {error || !options.length ? "As ocasiões estão indisponíveis. Exibindo o look geral."
          : params.ocasiao && !active ? "Ocasião desconhecida. Exibindo o look geral."
          : active ? "Só entram peças marcadas para “" + active.name + "”. Você pode ajustar as ocasiões no closet."
          : "Sem filtro de ocasião, a sugestão considera todo o closet e o clima de hoje."}
      </p>
    </nav>
    <Suspense key={active?.slug ?? "all"} fallback={<div role="status" className="rounded-3xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">Preparando sugestões para {active?.name ?? "qualquer ocasião"}…</p>
      <div aria-hidden className="mt-4 grid grid-cols-2 gap-3 motion-safe:animate-pulse sm:grid-cols-4">
        {[1,2,3,4].map(n=><div key={n} className="h-40 rounded-2xl bg-muted"/>)}
      </div>
    </div>}>
      <LookCard details occasion={active} />
    </Suspense>
  </>
}

export default function Outfits(props: Props) {
  return <div className="vv-suggestions space-y-5">
    <Link className="text-sm font-medium text-primary hover:underline" href="/dashboard">← Voltar ao início</Link>
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-semibold tracking-tight">Sugestões de looks</h1>
      <Link href="/outfits/new" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90"><Plus size={17} aria-hidden />Montar look</Link>
    </header>
    <Suspense fallback={<Pending />}><Suggestions searchParams={props.searchParams} /></Suspense>
  </div>
}
