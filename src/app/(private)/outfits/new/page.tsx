import Link from "next/link"
import { Suspense } from "react"
import { session } from "@/lib/vesteview/data"
import { favorites } from "@/lib/vesteview/favorites"
import { catalog } from "@/lib/vesteview/personal-data"
import { uuid } from "@/lib/vesteview/favorite-key"
import { resolveLook, type Personal } from "@/lib/vesteview/personal"
import { Builder } from "@/components/outfits/builder"

export const metadata = { title:"Montar look" }
type Props={searchParams:Promise<{editar?:string|string[]}>}

async function Workspace({searchParams}:Props) {
  const {editar}=await searchParams
  let look:Personal|null=null
  const unavailable=<p role="alert">Look indisponível. <Link href="/my-looks" className="text-primary">Voltar a Meus looks</Link></p>
  if (editar!==undefined) {
    if (!uuid(editar)) return unavailable
    const {db,id}=await session()
    const {data,error}=await db.from("personal_looks").select("id,name,piece_ids,revision")
      .eq("user_id",id).eq("id",editar).maybeSingle()
    if (error || !data) return unavailable
    look=data as Personal
  }
  const [closet,saved] = await Promise.all([catalog(),favorites()])
  if (!closet) return <p role="alert">Não foi possível carregar o closet. Atualize a página para tentar novamente.</p>
  if (!closet.items.length) return <section className="rounded-3xl border bg-card px-5 py-12 text-center">
    <h2 className="text-xl font-semibold">Comece pelo seu closet</h2>
    <p className="mt-2 text-sm text-muted-foreground">Cadastre uma peça única ou uma parte de cima e uma de baixo.</p>
    <Link href="/closet/new" className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">Cadastrar peça</Link>
  </section>
  const resolved=look ? resolveLook(look.piece_ids,new Map(closet.items.map(p=>[p.id,p] as const))) : null
  return <>
    <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">{look ? "Editar · "+look.name : "Montar look"}</h1>
    {resolved?.repair && <p role="status" className="rounded-2xl bg-secondary p-4 text-sm">Algumas peças mudaram de categoria ou saíram do closet. Confira a seleção antes de salvar.</p>}
    <Builder key={closet.id+(look?.id ?? "")} items={closet.items} saved={saved} look={look} initialIds={resolved?.pieces.map(p=>p.id) ?? []}/>
  </>
}

export default function NewOutfit(props:Props) {
  return <div className="space-y-5">
    <nav className="flex flex-wrap justify-between gap-3 text-sm font-medium text-primary">
      <Link href="/outfits">← Voltar às sugestões</Link>
      <Link href="/my-looks">Meus looks →</Link>
    </nav>
    <Suspense fallback={<p role="status">Abrindo seu closet…</p>}><Workspace {...props}/></Suspense>
  </div>
}
