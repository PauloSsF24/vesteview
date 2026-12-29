"use client"

import { useRef, useState } from "react"
import { Monitor, MonitorSmartphone, LogOut } from "lucide-react"
import { endSessions } from "@/app/(private)/profile/session-actions"

const choices={
  local:{title:"Sair deste navegador",text:"As abas que compartilham esta sessão também perderão o acesso. Os outros dispositivos continuam conectados.",icon:Monitor},
  others:{title:"Sair das outras sessões",text:"Você continua conectado neste navegador. Outros navegadores e dispositivos precisarão entrar novamente.",icon:MonitorSmartphone},
  global:{title:"Sair de todas as sessões",text:"Você precisará entrar novamente em todos os dispositivos, inclusive neste navegador.",icon:LogOut},
}
type Scope=keyof typeof choices
const delay="Em outros dispositivos, o acesso pode continuar até o token atual expirar."

export function SessionPanel({owner,session}:{owner:string;session:string}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const lock=useRef(false)
  const [scope,choose]=useState<Scope>("local")
  const [busy,pending]=useState(false)
  const [notice,report]=useState<{error:boolean;message:string}|null>(null)

  async function confirmExit() {
    if (lock.current) return
    lock.current=true
    pending(true)
    try {
      const result=await endSessions(owner,session,scope)
      if (result.status==="signedOut") {
        window.location.replace("/login")
        return
      }
      report({error:result.status==="error",message:result.message})
    } catch {
      report({error:true,message:"Conexão interrompida. Atualize a página para conferir sua sessão."})
    } finally {
      dialog.current?.close()
      pending(false)
      lock.current=false
    }
  }

  return <section className="rounded-3xl border bg-card p-5 sm:p-7" aria-labelledby="sessions-heading">
    <h2 id="sessions-heading" className="text-lg font-semibold">Sessões e dispositivos</h2>
    <p className="mt-1 text-sm text-muted-foreground">{delay}</p>
    {notice && <p role={notice.error?"alert":"status"} className={"mt-4 rounded-2xl bg-muted p-4 text-sm "+(notice.error?"text-destructive":"")}>{notice.message}</p>}
    <div className="mt-4 divide-y">
      {(["local","others","global"] as const).map(key=>{
        const {title,text,icon:Icon}=choices[key]
        return <div key={key} className="flex flex-col items-start gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Icon aria-hidden size={19} className="mt-0.5 shrink-0 text-primary"/>
            <div>
              <h3 className="text-sm font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">{text}</p>
            </div>
          </div>
          <button type="button" disabled={busy} aria-label={title} aria-haspopup="dialog"
            className={"min-h-11 w-full shrink-0 rounded-full border px-5 text-sm font-medium hover:bg-muted sm:w-auto "+(key==="global"?"text-destructive":"")}
            onClick={()=>{choose(key);report(null);dialog.current?.showModal()}}>
            {key==="local"?"Sair daqui":key==="others"?"Sair das outras":"Sair de todas"}
          </button>
        </div>
      })}
    </div>
    <dialog ref={dialog} aria-labelledby="exit-title" aria-describedby="exit-note"
      onCancel={e=>{if(lock.current)e.preventDefault()}}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border bg-card p-6 text-card-foreground shadow-xl backdrop:bg-black/50">
      <h3 id="exit-title" className="text-lg font-semibold">{choices[scope].title}?</h3>
      <p id="exit-note" className="my-4 text-sm leading-6">{choices[scope].text} {scope!=="local" && delay}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" disabled={busy} className="min-h-11 rounded-full border px-4 text-sm" onClick={()=>dialog.current?.close()}>Cancelar</button>
        <button type="button" disabled={busy} className="min-h-11 rounded-full bg-destructive px-5 text-sm font-medium text-white disabled:opacity-60"
          onClick={()=>void confirmExit()}>{busy?"Saindo…":"Confirmar saída"}</button>
      </div>
    </dialog>
  </section>
}
