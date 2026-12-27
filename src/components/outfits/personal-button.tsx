"use client"

import { useId, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { BookmarkPlus, Copy, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { savePersonal, deletePersonal } from "@/app/(private)/my-looks/actions"
import type { Personal } from "@/lib/vesteview/personal"

type Props = {mode:"create";ids:string[];label?:string} | {mode:"update";ids:string[];look:Personal} |
  {mode:"copy"|"delete";look:Personal}

export function PersonalButton(props:Props) {
  const router=useRouter()
  const dialog=useRef<HTMLDialogElement>(null)
  const title=useId()
  const [name,setName]=useState("")
  const [error,setError]=useState("")
  const [pending,start]=useTransition()
  const remove=props.mode==="delete"
  const Icon=remove ? Trash2 : props.mode==="copy" ? Copy : props.mode==="update" ? Pencil : BookmarkPlus
  const text={create:"Salvar em Meus looks",update:"Salvar alterações",copy:"Duplicar",delete:"Excluir"}[props.mode]
  const initial=props.mode==="create" ? props.label ?? "Meu look" :
    (props.mode==="copy" ? "Cópia de " : "")+props.look.name
  function submit() {
    if (pending) return
    setError("")
    start(async()=>{
      try {
        const result=props.mode==="delete" ? await deletePersonal(props.look) :
          await savePersonal("ids" in props ? props.ids : props.look.piece_ids,name,props.mode==="update" ? props.look : null)
        if (result!=="ok") {
          setError(result==="stale" ? "O look foi alterado ou excluído. Atualize a página antes de continuar." :
            result==="invalid" ? "Confira o nome e a composição do look." :
            "Não foi possível concluir. Confira sua sessão e se as peças ainda estão no closet.")
          return
        }
        dialog.current?.close()
        toast.success(remove ? "Look excluído." : props.mode==="update" ? "Alterações salvas." : "Look salvo em Meus looks.")
        if (props.mode==="update") router.replace("/my-looks")
      } catch {
        setError("Falha de conexão. Confira Meus looks antes de tentar novamente.")
      }
    })
  }
  return <>
    <button type="button" aria-haspopup="dialog"
      onClick={()=>{setName(Array.from(initial).slice(0,80).join(""));setError("");dialog.current?.showModal()}}
      className={"inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium "+
        (remove ? "text-destructive hover:bg-destructive/10" : props.mode==="update" ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
      <Icon size={16} aria-hidden/>{text}
    </button>
    <dialog ref={dialog} aria-labelledby={title} onCancel={e=>{if(pending)e.preventDefault()}}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-3xl border bg-card p-6 text-card-foreground shadow-xl backdrop:bg-black/50">
      <form className="space-y-5" onSubmit={e=>{e.preventDefault();submit()}}>
        <h3 id={title} className="text-xl font-semibold">{remove ? "Excluir de Meus looks?" : props.mode==="copy" ? "Duplicar look" : text}</h3>
        {remove ? <p className="text-sm leading-6 wrap-anywhere">A exclusão de “{initial}” é permanente. Suas peças, favoritos e registros de uso serão mantidos.</p> :
          <label className="block text-sm font-medium">Nome do look
            <input className="mt-2 min-h-11 w-full rounded-xl border bg-background px-3" required maxLength={80} disabled={pending}
              value={name} onChange={e=>setName(e.target.value)} />
          </label>}
        {props.mode==="update" && <p className="text-sm text-muted-foreground">A alteração vale apenas para Meus looks. Favoritos e usos anteriores mantêm a combinação original.</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="min-h-11 rounded-full border px-4 text-sm" disabled={pending} onClick={()=>dialog.current?.close()}>Cancelar</button>
          <button type="submit" disabled={pending || (!remove && !name.trim())}
            className={"min-h-11 rounded-full px-5 text-sm font-medium disabled:opacity-50 "+(remove ? "bg-red-700 text-white" : "bg-primary text-primary-foreground")}>
            {pending ? "Aguarde…" : remove ? "Excluir look" : props.mode==="copy" ? "Criar cópia" : "Salvar"}
          </button>
        </div>
      </form>
    </dialog>
  </>
}
