import { Suspense } from "react"
import { LookCard, Pending } from "@/components/dashboard/cards"
import { session } from "@/lib/vesteview/data"

export const metadata = { title: "Sugestões de looks" }

export default async function Outfits() {
  await session()
  return <div className="space-y-6">
    <h1 className="text-3xl font-semibold tracking-tight">Sugestões de looks</h1>
    <Suspense fallback={<Pending />}><LookCard details /></Suspense>
  </div>
}
