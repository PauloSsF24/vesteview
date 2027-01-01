"use client"

import { useFormStatus } from "react-dom"
import { ArrowRight, LoaderCircle, MapPin } from "lucide-react"

export function CityButton({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return <button type="submit" disabled={pending} aria-busy={pending}
    className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl border bg-background px-4 py-3 text-left text-sm hover:border-primary disabled:cursor-wait">
    <MapPin aria-hidden className="shrink-0 text-primary" size={17}/>
    <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
    {pending ? <><span role="status">Salvando…</span><LoaderCircle aria-hidden className="shrink-0 motion-safe:animate-spin" size={16}/></> :
      <ArrowRight aria-hidden className="shrink-0 text-primary" size={16}/>}
  </button>
}
