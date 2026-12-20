"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { RefreshCw } from "lucide-react"

export function Refresh() {
  const router = useRouter()
  const [pending, start] = useTransition()
  return <button type="button" disabled={pending} aria-label="Atualizar previsão" title="Atualizar previsão"
    onClick={() => start(() => router.refresh())}
    className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border bg-card hover:bg-muted">
    <RefreshCw size={16} className={pending ? "motion-safe:animate-spin" : ""} />
  </button>
}
