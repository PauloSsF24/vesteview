"use client"

import { useRef, useState } from "react"
import { ShieldCheck, Trash2 } from "lucide-react"
import { deleteMyAccount } from "@/app/(private)/profile/privacy-actions"

type Props={owner:string;session:string;email:string;enabled:boolean}
const danger="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-red-700 px-5 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-60"
const field="mt-1 min-h-11 w-full rounded-xl border bg-background px-3 text-base"

export function PrivacyPanel({owner,session,email,enabled}:Props) {
  const box=useRef<HTMLDialogElement>(null)
  const lock=useRef(false)
  const [busy,pending]=useState(false)
  const [error,report]=useState("")
  const [done,finish]=useState("")

  async function submit(form:HTMLFormElement) {
    if (lock.current) return
    lock.current=true
    pending(true)
    report("")
    const data=new FormData(form)
    data.set("owner",owner)
    data.set("session",session)
    data.set("email",email)
    form.reset()
    try {
      const result=await deleteMyAccount(data)
      if (result.ok) {
        box.current?.close()
        finish(result.message)
        window.location.replace("/login")
      } else report(result.message)
    } catch {
      report("A conexão foi interrompida. Verifique se ainda consegue entrar antes de repetir o pedido.")
    } finally {
      pending(false)
      lock.current=false
    }
  }

  return <section className="space-y-4 rounded-3xl border bg-card p-5 sm:p-7">
    <h2 className="flex items-center gap-2 text-lg font-semibold"><ShieldCheck className="text-primary" size={20}/>Privacidade e dados</h2>
    <p className="text-sm leading-6 text-muted-foreground">O VesteView usa seus dados de perfil, cidade, peças e histórico para organizar o closet e sugerir looks. Suas fotos ficam em áreas privadas do Supabase.</p>
    <div className="space-y-3 border-t pt-4">
      <h3 className="font-semibold">Excluir minha conta</h3>
      <p className="text-sm leading-6">A exclusão é permanente. Você perderá o acesso à conta, fotos, peças, looks, favoritos e histórico. Salve o que quiser guardar antes de continuar.</p>
      {done ? <p role="status">{done}</p> : enabled ?
        <button className="inline-flex min-h-11 items-center gap-2 rounded-full border border-destructive/40 px-4 text-sm font-medium text-destructive hover:bg-destructive/10"
          type="button" aria-haspopup="dialog" onClick={()=>{report("");box.current?.showModal()}}>
          <Trash2 size={16}/>Excluir minha conta
        </button> : <p className="text-sm text-muted-foreground">A exclusão está desativada para esta conta.</p>}
    </div>
    {enabled && <dialog ref={box} aria-labelledby="delete-title" aria-describedby="delete-note"
      onCancel={e=>{if(lock.current)e.preventDefault()}}
      onClose={e=>e.currentTarget.querySelector("form")?.reset()}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border bg-card p-6 text-card-foreground shadow-xl backdrop:bg-black/60">
      <h3 id="delete-title" className="text-lg font-semibold">Excluir a conta permanentemente?</h3>
      <p className="mt-2 text-sm font-medium wrap-anywhere">{email}</p>
      <p id="delete-note" className="my-4 text-sm leading-6">As fotos são apagadas primeiro. Se a operação falhar depois, você poderá perder fotos mesmo que a conta continue ativa. Esta ação não pode ser desfeita.</p>
      <form method="post" onSubmit={e=>{e.preventDefault();void submit(e.currentTarget)}}>
        <fieldset disabled={busy} className="min-w-0 space-y-4 text-sm">
          <input hidden readOnly value={email} autoComplete="username" name="username"/>
          <label className="block">Senha atual
            <input required name="password" type="password" autoComplete="current-password" className={field}/>
          </label>
          <label className="block">Digite <strong>EXCLUIR</strong> para confirmar
            <input required name="confirm" pattern="EXCLUIR" autoComplete="off" className={field}/>
          </label>
          <label className="flex items-start gap-2">
            <input required type="checkbox" name="ack" value="yes" className="mt-1 size-4 shrink-0 accent-primary"/>
            Entendo que perderei minha conta e meus dados permanentemente.
          </label>
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="min-h-11 rounded-full border px-4" onClick={()=>box.current?.close()}>Cancelar</button>
            <button className={danger} type="submit">{busy?"Excluindo…":"Excluir definitivamente"}</button>
          </div>
        </fieldset>
      </form>
    </dialog>}
  </section>
}
