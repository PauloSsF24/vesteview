import { Suspense } from "react"
import { LookCard, Pending } from "@/components/dashboard/cards"
import Link from "next/link"
import { session } from "@/lib/vesteview/data"

export const metadata = { title: "Sugestões de looks" }

export default async function Outfits() {
  await session()
  return <div className="space-y-6">
    <Link className="text-sm font-medium text-primary hover:underline" href="/dashboard">← Voltar ao início</Link>
    <h1 className="text-3xl font-semibold tracking-tight">Sugestões de looks</h1>
    <Suspense fallback={<Pending />}><LookCard details /></Suspense>
  </div>
}
