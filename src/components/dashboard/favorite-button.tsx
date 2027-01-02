"use client"

import { useId, useRef, useState, useTransition } from "react"
import { WearButton } from "./wear-button"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { saveFavorite, removeFavorite } from "@/app/(private)/favorites/actions"
import type { Favorite } from "@/lib/vesteview/favorite-key"

type Props = {
  ids:string[]
  favorite:Favorite | null | undefined
  occasion?:string
  allowWear?:boolean
  showRemove?:boolean
  label?:string
}

export function FavoriteButton({allowWear=true,...props}:Props) {
  return <div className="mt-4 flex flex-wrap items-center gap-2">
    <FavoriteToggle {...props} />
    {allowWear && <WearButton ids={props.ids} name={props.favorite?.name || props.label || "Meu look"} occasion={props.occasion}/>}
  </div>
}

function FavoriteToggle({ids,favorite,occasion,showRemove,label="Meu look"}:Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [pending,start] = useTransition()
  const [error,setError] = useState("")
  const [name,setName] = useState(label.slice(0,80))
  if (favorite === undefined) return <p className="text-sm text-muted-foreground">Favoritos indisponíveis. Atualize a página.</p>
  const action = favorite ? "Remover dos favoritos" : "Salvar nos favoritos"
  return <div>
    <button type="button" aria-label={favorite ? action+" · "+favorite.name : action} aria-haspopup="dialog"
      onClick={() => {setName(label.slice(0,80));setError("");dialog.current?.showModal()}}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary">
      <Heart size={17} className="text-primary" fill={favorite ? "currentColor" : "none"} aria-hidden />
      {favorite ? (showRemove ? "Remover dos favoritos" : "Nos favoritos") : "Favoritar look"}
    </button>
    <dialog ref={dialog} aria-labelledby={title} onCancel={e=>{if(pending)e.preventDefault()}}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-3xl border bg-card p-6 text-card-foreground shadow-xl backdrop:bg-black/50">
      <form className="space-y-5" onSubmit={e=>{
        e.preventDefault()
        if (pending) return
        setError("")
        start(async()=>{
          try {
            const ok = favorite ? await removeFavorite(favorite.id) : await saveFavorite(ids,name,occasion ?? null)
            if (!ok) {
              setError("Não foi possível concluir. Confira a sessão, as peças e a configuração do Supabase.")
              return
            }
            dialog.current?.close()
            toast.success(favorite ? "Look removido dos favoritos." : "Look salvo nos favoritos.")
          } catch {
            setError("Falha de conexão. Atualize a página e confira seus favoritos.")
          }
        })
      }}>
        <h3 id={title} className="text-xl font-semibold">{action}</h3>
        {favorite ? <p className="text-sm leading-6 text-muted-foreground wrap-anywhere">Remover “{favorite.name}” dos favoritos? As peças e os registros de uso serão mantidos.</p>
          : <label className="block text-sm font-medium">Nome do look
            <input className="mt-2 block min-h-11 w-full rounded-xl border bg-background px-3 text-foreground" required maxLength={80}
              value={name} onChange={e=>setName(e.target.value)} disabled={pending}/>
          </label>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" disabled={pending} onClick={()=>dialog.current?.close()} className="min-h-11 rounded-full border px-4 text-sm">Cancelar</button>
          <button type="submit" disabled={pending || (!favorite && !name.trim())}
            className="min-h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {pending ? "Aguarde…" : favorite ? "Remover" : "Salvar look"}
          </button>
        </div>
      </form>
    </dialog>
  </div>
}
