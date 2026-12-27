"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { Camera, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { saveProfile } from "@/app/(private)/profile/actions"
import { cleanName } from "@/lib/vesteview/profile"
import { Avatar } from "./avatar"
import { preparePhoto } from "./prepare-photo"

type Props={owner:string;version:string;name:string;avatar:string|null}
type Selection={photo:Blob;preview:string}
const secondary="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-secondary disabled:opacity-50"

export function ProfileForm({owner,version,name,avatar}:Props) {
  const input=useRef<HTMLInputElement>(null)
  const [value,setValue]=useState(name)
  const [selection,setSelection]=useState<Selection|null>(null)
  const [removed,setRemoved]=useState(false)
  const [error,setError]=useState("")
  const [reading,setReading]=useState(false)
  const [pending,start]=useTransition()
  const busy=reading || pending
  const src=removed ? null : selection?.preview ?? avatar
  const dirty=!!selection || removed || value!==name
  useEffect(()=>()=>{if(selection) URL.revokeObjectURL(selection.preview)},[selection])

  async function pick(file:File) {
    setReading(true)
    setError("")
    try {
      const photo=await preparePhoto(file)
      setSelection({photo,preview:URL.createObjectURL(photo)})
      setRemoved(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao preparar a imagem.")
    } finally { setReading(false) }
  }

  function submit() {
    if (busy || !dirty) return
    if (!cleanName(value)) {setError("Digite um nome válido com até 80 caracteres.");return}
    setError("")
    const data=new FormData()
    data.set("owner",owner)
    data.set("version",version)
    data.set("name",value)
    data.set("mode",removed ? "remove" : selection ? "replace" : "keep")
    if (selection && !removed) data.set("photo",selection.photo,"avatar.jpg")
    start(async()=>{
      try {
        const result=await saveProfile(data)
        if (!result.ok) {setError(result.error);return}
        if (result.warning) toast.warning("Perfil salvo. Não foi possível apagar a foto anterior do armazenamento.")
        else toast.success("Perfil atualizado.")
      } catch {setError("Confira a conexão e atualize a página para verificar se o perfil foi salvo.")}
    })
  }

  return <form onSubmit={e=>{e.preventDefault();submit()}} className="rounded-3xl border bg-card p-5 sm:p-7">
    <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
      <Avatar key={src ?? "initials"} src={src} name={value} large/>
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">Foto de perfil</h2>
        <p className="mt-1 text-sm text-muted-foreground">JPG, PNG ou WebP de até 5 MB. O recorte é centralizado.</p>
        <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp"
          onChange={e=>{
            const file=e.target.files?.[0]
            e.target.value=""
            if (file) void pick(file)
          }}/>
        <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
          <button type="button" className={secondary} disabled={busy} onClick={()=>input.current?.click()}>
            <Camera size={17} className="text-primary" aria-hidden/>{reading ? "Preparando…" : src ? "Trocar foto" : "Escolher foto"}
          </button>
          {src && <button type="button" disabled={busy} className={secondary+" text-destructive"}
            onClick={()=>{setSelection(null);setRemoved(!!avatar);setError("")}}><Trash2 size={16} aria-hidden/>Remover foto</button>}
        </div>
        {(selection || removed) && <p role="status" className="mt-2 text-sm text-muted-foreground">
          {removed ? "Salve para remover a foto." : "Prévia da nova foto."}{" "}
          <button type="button" disabled={busy} className="font-medium text-primary" onClick={()=>{setSelection(null);setRemoved(false);setError("")}}>Desfazer</button>
        </p>}
      </div>
    </div>
    <div className="mt-6 border-t pt-6">
      <label htmlFor="profile-name" className="text-sm font-medium">Nome de exibição</label>
      <input id="profile-name" name="name" autoComplete="name" required maxLength={80} disabled={busy}
        className="mt-2 block min-h-12 w-full rounded-2xl border bg-background px-4 focus-visible:outline-primary"
        value={value} onChange={e=>{setValue(e.target.value);setError("")}}/>
      <p className="mt-2 text-sm text-muted-foreground">O primeiro nome aparece na saudação da página inicial.</p>
    </div>
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    <div className="mt-6 flex flex-wrap justify-end gap-2">
      {dirty && <button type="button" className={secondary} disabled={busy} onClick={()=>{
        setSelection(null);setRemoved(false);setValue(name);setError("")
      }}>Cancelar</button>}
      <button type="submit" disabled={busy || !dirty} className="min-h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">
        {pending ? "Salvando…" : "Salvar alterações"}
      </button>
    </div>
  </form>
}
