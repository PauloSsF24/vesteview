import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, ChartColumn, CloudSun, Shirt, Sparkles } from "lucide-react"
import { LookCard, Summary, Pending } from "@/components/dashboard/cards"
import { Greeting } from "@/components/dashboard/greeting"
import { account } from "../account"
import { ForecastPanel } from "./forecast"
import "./home.css"

export const metadata = { title: "Início" }

async function Welcome() {
  const name=await account()
  return <section className="vv-welcome overflow-hidden rounded-3xl border bg-card">
    <div className="min-w-0 self-center p-5 sm:p-7">
      <p className="text-xs font-semibold tracking-widest text-primary uppercase">Meu espaço</p>
      <h1 className="mt-2 font-semibold tracking-tight wrap-anywhere"><Greeting/>, {name.split(/\s+/)[0]}!</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Seu guarda-roupa e a previsão do dia, em um só lugar.</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
        <Link href="/closet" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Abrir meu closet <ArrowUpRight size={16} aria-hidden/></Link>
        <Link href="/outfits/new" className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">Montar look →</Link>
      </div>
    </div>
    <div className="vv-editorial relative">
      <Image src="/vesteview-editorial.webp" alt="" fill loading="eager" sizes="(max-width: 767px) 100vw, (max-width: 1280px) 44vw, 480px" className="object-cover"/>
    </div>
  </section>
}

export default function Dashboard() {
  return <div className="vv-home">
    <Suspense fallback={<Pending/>}><Welcome/></Suspense>
    <div className="vv-overview">
      <div className="vv-climate"><Suspense fallback={<Pending/>}><ForecastPanel/></Suspense></div>
      <div className="vv-look"><Suspense fallback={<Pending/>}><LookCard/></Suspense></div>
      <div className="vv-counts"><Suspense fallback={<Pending/>}><Summary/></Suspense></div>
    </div>
    <section aria-labelledby="vv-shortcuts">
      <h2 id="vv-shortcuts" className="mb-3 text-lg font-semibold">Acesso rápido</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([
          ["/closet/new","Cadastrar peça",Shirt],["/weather","Clima",CloudSun],
          ["/outfits","Sugestões de looks",Sparkles],["/history/stats","Estatísticas",ChartColumn],
        ] as const).map(([href,label,Icon])=><Link key={href} href={href} className="flex min-w-0 flex-wrap items-center gap-2 rounded-2xl border bg-card p-4 text-sm font-medium hover:border-primary">
          <Icon className="shrink-0 text-primary" size={19} aria-hidden/><span className="min-w-0 wrap-anywhere">{label}</span>
        </Link>)}
      </div>
    </section>
  </div>
}
