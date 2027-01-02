"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Pencil, Trash2 } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { CloudRain, Shirt, Thermometer, X } from "lucide-react"
import { interval, swatch, type Item } from "@/lib/closet/gallery"

function Picture({ item, large = false }: { item: Item; large?: boolean }) {
  const [failed,setFailed] = useState(false)
  return item.hasPhoto && !failed
    ? <Image alt={item.name} src={"/closet/photo?id=" + item.id + "&v=" + encodeURIComponent(item.updated_at) + (large ? "" : "&thumb=card")} fill unoptimized onError={() => setFailed(true)}
        className="object-contain p-2 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
    : <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
        <Shirt className="text-primary/70" strokeWidth={1.2} size={large ? 72 : 36} />
        <span className="text-center text-xs">{failed ? "Foto indisponível" : "Sem foto"}</span>
      </span>
}

function Color({ value }: { value: string | null }) {
  const hex = value && swatch(value)
  return <span className="inline-flex min-w-0 items-center gap-1.5 wrap-anywhere">
    {hex && <span aria-hidden className="size-3 shrink-0 rounded-full border border-foreground/20" style={{backgroundColor:hex}} />}
    {value || "Cor não informada"}
  </span>
}

export function Piece({ item, list, open }: { item: Item; list: boolean; open: () => void }) {
  return <button type="button" aria-haspopup="dialog" aria-label={"Ver detalhes de " + item.name} onClick={open}
    className={"group flex min-w-0 cursor-pointer overflow-hidden rounded-2xl border bg-card text-left transition hover:border-primary/60 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-ring " +
      (list ? "items-center gap-3 p-3 sm:gap-5" : "flex-col")}>
    <span className={"relative block shrink-0 overflow-hidden bg-muted/70 " + (list ? "h-24 w-20 rounded-xl sm:h-28 sm:w-24" : "aspect-[5/6] w-full")}>
      <Picture item={item} />
    </span>
    <span className={"flex min-w-0 flex-col gap-1.5 wrap-anywhere " + (list ? "flex-1 sm:grid sm:grid-cols-2 sm:items-center" : "w-full flex-1 p-4")}>
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">{item.category}</span>
        <span className="line-clamp-2 font-semibold leading-snug">{item.name}</span>
        <span className="text-xs text-muted-foreground"><Color value={item.color} /></span>
      </span>
      <span className={"flex flex-wrap items-center gap-2 text-xs text-muted-foreground " + (list ? "sm:justify-end" : "mt-auto pt-3")}>
        <span className="inline-flex items-center gap-1"><Thermometer size={14} />{interval(item)}</span>
        {item.rain_suitable && <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-secondary-foreground"><CloudRain size={14} />Chuva</span>}
      </span>
    </span>
  </button>
}

export function Details({ item, close }: { item: Item; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [confirming,setConfirming] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState("")
  const cancel = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const router = useRouter()
  useEffect(() => {
    if (confirming) cancel.current?.focus()
  }, [confirming])
  function back() {
    setConfirming(false)
    setError("")
    requestAnimationFrame(() => trigger.current?.focus())
  }
  async function remove() {
    if (busy) return
    setBusy(true)
    setError("")
    const form = new FormData()
    form.set("id", item.id)
    form.set("version", item.updated_at)
    form.set("operation", "delete")
    try {
      const response = await fetch("/closet/manage", {method:"POST", headers:{"x-vesteview":"closet"}, body:form})
      const result = await response.json()
      if (!response.ok || result.id !== item.id) {
        setError(result.message || "Não foi possível excluir a peça.")
        return
      }
      ref.current?.close()
      close()
      if (result.warning) toast.warning(result.warning,{duration:9000})
      else toast.success("Peça excluída com sucesso!")
      router.refresh()
    } catch {
      setError("Não foi possível confirmar a exclusão. Recarregue o closet antes de repetir.")
    } finally { setBusy(false) }
  }
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  return <dialog ref={ref} aria-labelledby={confirming ? "confirm-delete" : "piece-name"}
    onCancel={event => {
      if (busy || confirming) event.preventDefault()
      if (confirming && !busy) back()
    }}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[92vw] max-w-3xl overflow-y-auto rounded-3xl border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/55"
    onClose={e => { if (!e.currentTarget.open) close() }}
    onClick={e => { if (!busy && e.target === e.currentTarget) ref.current?.close() }}>
    {confirming ? <section className="space-y-5 p-6 sm:p-9">
      <Trash2 aria-hidden size={28} className="text-destructive" />
      <h2 id="confirm-delete" className="text-xl font-semibold wrap-anywhere">Excluir “{item.name}”?</h2>
      <p className="leading-6 text-muted-foreground">A peça será retirada do closet e dos looks salvos que a utilizam. Os looks e o histórico permanecem. {item.hasPhoto && "A foto também será removida se não estiver em uso. "}Essa ação não pode ser desfeita.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" ref={cancel} disabled={busy} onClick={back} className="min-h-11 cursor-pointer rounded-xl border px-4 font-medium">Cancelar</button>
        <button type="button" disabled={busy} onClick={remove} className="min-h-11 cursor-pointer rounded-xl bg-destructive px-4 font-semibold text-[var(--destructive-foreground)] disabled:opacity-60">{busy ? "Excluindo…" : "Excluir peça"}</button>
      </div>
    </section> : <div className="relative grid sm:grid-cols-[2fr_3fr]">
      <button type="button" aria-label="Fechar detalhes" onClick={() => ref.current?.close()}
        className="absolute top-3 right-3 z-10 grid size-10 cursor-pointer place-items-center rounded-full border bg-card hover:bg-secondary"><X size={19} /></button>
      <div className="relative min-h-52 bg-muted sm:min-h-96"><Picture item={item} large /></div>
      <div className="min-w-0 space-y-5 p-6 wrap-anywhere sm:p-8">
        <div><p className="pr-10 text-sm font-medium text-primary">{item.category}</p>
          <h2 id="piece-name" className="mt-2 text-2xl font-semibold tracking-tight">{item.name}</h2></div>
        {item.description && <p className="text-sm whitespace-pre-wrap text-muted-foreground">{item.description}</p>}
        <dl className="space-y-3 text-sm">
          {([["Cor",<Color key="color" value={item.color} />],["Tecido ou material",item.fabric || "Não informado"],
            ["Ocasiões",item.occasions.join(" · ") || "Não informadas"],["Sensação térmica",interval(item)],
            ["Adequada para chuva",item.rain_suitable ? "Sim" : "Não marcada"]] as const).map(([label,value]) =>
              <div key={label} className="border-t pt-3"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}
        </dl>
        <div className="flex flex-wrap gap-3 border-t pt-5">
          <Link prefetch={false} onNavigate={() => ref.current?.close()} href={"/closet/edit?id=" + item.id}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"><Pencil size={16} />Editar peça</Link>
          <button ref={trigger} type="button" onClick={() => setConfirming(true)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-medium text-destructive hover:bg-destructive/10"><Trash2 size={16} />Excluir</button>
        </div>
      </div>
    </div>}
  </dialog>
}
