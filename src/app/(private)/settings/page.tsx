import "../account-view.css"
import { Suspense } from "react"
import Link from "next/link"
import { session } from "@/lib/vesteview/data"
import { decode } from "@/lib/vesteview/preferences"
import { StyleForm } from "./style-form"

export const metadata = { title: "Configurações" }

async function Profile() {
  const {db,id} = await session()
  const {data,error} = await db.from("profiles").select("style_preferences").eq("id",id).single()
  if (error || !data) return <p role="alert">Não foi possível carregar suas preferências. Atualize a página para tentar outra vez.</p>
  const values = decode(data.style_preferences)
  return <StyleForm key={id} initial={values} />
}

export default function Settings() {
  return <div className="vv-account vv-settings mx-auto max-w-4xl space-y-6">
    <div className="vv-account-head">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Configurações</h1>
        <p className="mt-2 text-sm text-muted-foreground">Escolha como o VesteView personaliza suas sugestões de looks.</p>
      </div>
      <nav aria-label="Atalhos das configurações" className="flex flex-wrap gap-2">
        <Link href="/profile" className="text-sm font-medium text-primary hover:underline">Meu perfil →</Link>
        <Link href="/weather" className="text-sm font-medium text-primary hover:underline">Alterar cidade →</Link>
      </nav>
    </div>
    <Suspense fallback={<p role="status">Carregando preferências…</p>}><Profile /></Suspense>
  </div>
}
