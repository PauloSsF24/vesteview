"use client"

import { useId, useRef, useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { removeWear } from "./actions"

export function Remove({id,name,date}:{id:string;name:string;date:string}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [pending,start] = useTransition()
  const [error,setError] = useState(false)
  return <>
    <button type="button" aria-haspopup="dialog" aria-label={"Excluir registro de "+name+" em "+date}
      className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm text-destructive hover:bg-destructive/10"
      onClick={()=>{setError(false);dialog.current?.showModal()}}><Trash2 size={16}/>Excluir registro</button>
    <dialog ref={dialog} aria-labelledby={title} onCancel={e=>{if(pending)e.preventDefault()}}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md space-y-4 rounded-3xl border bg-card p-6 text-card-foreground shadow-xl backdrop:bg-black/50">
      <h3 id={title} className="text-xl font-semibold">Excluir registro de uso?</h3>
      <p className="text-sm leading-6 wrap-anywhere">O uso de “{name}” em {date} será apagado do histórico. Suas peças, favoritos e demais registros serão mantidos. Esta ação não pode ser desfeita.</p>
      {error && <p role="alert" className="text-sm text-destructive">Não foi possível confirmar a exclusão. Atualize a página.</p>}
      <div className="flex flex-wrap justify-end gap-2 text-sm">
        <button disabled={pending} className="min-h-11 rounded-full border px-4" onClick={()=>dialog.current?.close()}>Cancelar</button>
        <button disabled={pending} className="min-h-11 rounded-full bg-red-700 px-5 font-medium text-white disabled:opacity-50" onClick={()=>{
          if (pending) return
          start(async()=>{
            try {
              if (!await removeWear(id)) return setError(true)
              dialog.current?.close()
              toast.success("Registro excluído.")
            } catch {setError(true)}
          })
        }}>{pending ? "Excluindo…" : "Excluir registro"}</button>
      </div>
    </dialog>
  </>
}
