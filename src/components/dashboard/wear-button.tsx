"use client"

import { useId, useRef, useState, useTransition } from "react"
import { CalendarCheck } from "lucide-react"
import { toast } from "sonner"
import { recordWear } from "@/app/(private)/history/actions"
import { wearToday } from "@/lib/vesteview/wear-day"

type Props = { ids:string[]; name:string; occasion?:string }

export function WearButton({ids,name,occasion}:Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [pending,start] = useTransition()
  const [day,setDay] = useState("")
  const [max,setMax] = useState("")
  const [error,setError] = useState("")
  return <>
    <button type="button" aria-haspopup="dialog"
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
      onClick={()=>{
        const today = wearToday()
        setMax(today)
        setDay(today)
        setError("")
        dialog.current?.showModal()
      }}>
      <CalendarCheck size={17} aria-hidden/>Vou usar este look
    </button>
    <dialog ref={dialog} aria-labelledby={title} onCancel={e=>{if(pending)e.preventDefault()}}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-3xl border bg-card p-6 text-card-foreground shadow-xl backdrop:bg-black/50">
      <form className="space-y-5" onSubmit={e=>{
        e.preventDefault()
        if (pending) return
        setError("")
        start(async()=>{
          try {
            const result = await recordWear(ids,name,day,occasion ?? null)
            if (result === "invalid") return setError("Confira a data e as peças do look.")
            if (result === "failed") return setError("Não foi possível registrar. Atualize a página e confira se as peças continuam disponíveis.")
            dialog.current?.close()
            if (result === "duplicate") toast.info("Este look já foi registrado nessa data.")
            else toast.success("Uso registrado em "+day.split("-").reverse().join("/")+".")
          } catch {
            setError("Conexão interrompida. Confira o histórico antes de tentar de novo.")
          }
        })
      }}>
        <h2 id={title} className="text-xl font-semibold">Registrar uso</h2>
        <p className="wrap-anywhere text-sm">{name} · {ids.length === 1 ? "1 peça" : ids.length+" peças"}</p>
        <label className="block text-sm font-medium">Data de uso
          <input type="date" required disabled={pending} value={day} max={max} min="0001-01-01"
            onChange={e=>{setDay(e.target.value);setError("")}}
            className="mt-2 block min-h-11 w-full rounded-xl border bg-background px-3 text-foreground"/>
        </label>
        <p className="text-sm text-muted-foreground">Escolha hoje ou uma data anterior pelo horário de Brasília. Cada combinação conta uma vez por dia.</p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" disabled={pending} onClick={()=>dialog.current?.close()} className="min-h-11 rounded-full border px-4 text-sm">Cancelar</button>
          <button type="submit" disabled={pending || !day} className="min-h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {pending ? "Registrando…" : "Registrar uso"}
          </button>
        </div>
      </form>
    </dialog>
  </>
}
