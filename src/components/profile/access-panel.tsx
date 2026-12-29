"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ChevronDown, Eye, EyeOff, KeyRound, Mail } from "lucide-react"
import { changeAccess } from "@/app/(private)/profile/access-actions"
import { strength, type RequestKind, type Result } from "@/lib/vesteview/access"

const field="mt-1 block min-h-12 w-full rounded-2xl border bg-background px-4 text-base focus-visible:outline-primary"
const button="min-h-11 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-60"
const labels={current:"Senha atual",password:"Nova senha",repeat:"Confirme a nova senha"}

function Secret({name}:{name:keyof typeof labels}) {
  const [visible,show]=useState(false)
  const [level,rate]=useState(0)
  return <div>
    <label htmlFor={"access-"+name} className="text-sm font-medium">{labels[name]}</label>
    <div className="relative">
      <input id={"access-"+name} className={field+" pr-14"} name={name} required
        autoComplete={name==="current"?"current-password":"new-password"}
        type={visible?"text":"password"} minLength={name==="current"?1:8}
        onChange={name==="password"?e=>rate(strength(e.target.value)):undefined}/>
      <button type="button" aria-label={(visible?"Ocultar ":"Mostrar ")+labels[name].toLowerCase()}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-full text-muted-foreground"
        onClick={()=>show(!visible)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button>
    </div>
    {name==="password" && <div className="mt-2 text-xs text-muted-foreground">
      <div className="mb-1 flex gap-1" aria-hidden>{[1,2,3,4].map(i=>
        <span key={i} className={"h-1 flex-1 rounded-full "+(i<=level?"bg-primary":"bg-muted")}/>)}</div>
      {level>0 && "Força estimada · "+["","Fraca","Razoável","Boa","Forte"][level]+". "}Use pelo menos 8 caracteres.
    </div>}
  </div>
}

export function AccessPanel({owner,email}:{owner:string;email:string}) {
  const [open,toggle]=useState<"password"|"email"|null>(null)
  const [result,report]=useState<Result|null>(null)
  const [challenge,ask]=useState(false)
  const [revision,reset]=useState(0)
  const [busy,setBusy]=useState(false)
  const lock=useRef(false)
  const [wait,setWait]=useState({email:0,password:0,nonce:0})
  const counting=Object.values(wait).some(n=>n>0)
  useEffect(()=>{
    if (!counting) return
    const tick=setInterval(()=>setWait(w=>({
      password:Math.max(0,w.password-1),email:Math.max(0,w.email-1),nonce:Math.max(0,w.nonce-1)
    })),1000)
    return ()=>clearInterval(tick)
  },[counting])

  async function submit(mode:RequestKind,data:FormData) {
    if (lock.current || wait[mode]) return
    lock.current=true
    setBusy(true)
    report(null)
    try {
      data.set("owner",owner)
      data.set("account",email)
      data.set("mode",mode)
      const response=await changeAccess(data)
      report(response)
      const seconds=response.wait ?? 0
      if (seconds) setWait(w=>({...w,[mode]:seconds}))
      if (response.status==="challenge") ask(true)
      if (response.status==="saved" || response.status==="confirm") {
        reset(n=>n+1)
        ask(false)
      }
    } catch {
      report({status:"error",message:"Conexão interrompida. Confira sua conta antes de repetir a alteração."})
    } finally {
      lock.current=false
      setBusy(false)
    }
  }

  return <section className="rounded-3xl border bg-card p-5 sm:p-7">
    <h2 className="mb-3 text-lg font-semibold">Segurança e acesso</h2>
    {(["password","email"] as const).map(mode=>{
      const active=open===mode
      const password=mode==="password"
      return <div className="border-t" key={mode}>
        <button type="button" className="flex min-h-14 w-full items-center gap-3 text-sm font-medium"
          aria-expanded={active} disabled={busy} onClick={()=>{
            toggle(active?null:mode)
            report(null)
            ask(false)
          }}>
          {password?<KeyRound size={18} className="text-primary"/>:<Mail size={18} className="text-primary"/>}
          {password?"Alterar senha":"Alterar e-mail"}
          <ChevronDown size={16} className={"ml-auto "+(active?"rotate-180":"")}/>
        </button>
        {active && <form method="post" aria-busy={busy} className="space-y-4 pb-5"
          onSubmit={e=>{e.preventDefault();void submit(mode,new FormData(e.currentTarget))}}>
          <fieldset disabled={busy} key={revision} className="min-w-0 space-y-4">
            {password?<>
              <input readOnly hidden name="username" autoComplete="username" value={email}/>
              <Secret name="current"/>
              <Link href="/forgot-password" className="inline-block text-sm text-primary hover:underline">Esqueci minha senha</Link>
              <Secret name="password"/>
              <Secret name="repeat"/>
              {challenge && <div className="space-y-2">
                <label className="block text-sm font-medium">Código de segurança
                  <input className={field} name="nonce" required autoComplete="one-time-code" inputMode="numeric"/>
                </label>
                <button type="button" disabled={!!wait.nonce} className="min-h-11 text-sm text-primary disabled:opacity-60"
                  onClick={()=>void submit("nonce",new FormData())}>
                  {wait.nonce?"Reenviar em "+wait.nonce+" s":"Solicitar código por e-mail"}
                </button>
              </div>}
            </>:<>
              <p className="text-sm text-muted-foreground wrap-anywhere">Endereço atual · {email}. Mantenha acesso às duas caixas de entrada até concluir a troca.</p>
              {["email","confirmEmail"].map(name=><label className="block text-sm font-medium" key={name}>
                {name==="email"?"Novo e-mail":"Confirme o novo e-mail"}
                <input className={field} name={name} type="email" autoComplete="off" required maxLength={254}/>
              </label>)}
            </>}
          </fieldset>
          {result && <p role={result.status==="error"?"alert":"status"}
            className={"rounded-2xl bg-muted p-3 text-sm "+(result.status==="error"?"text-destructive":"")}>{result.message}</p>}
          <button type="submit" disabled={busy||!!wait[mode]} className={button}>
            {busy?"Aguarde…":wait[mode]?"Tentar novamente em "+wait[mode]+" s":password?"Salvar nova senha":"Solicitar alteração"}
          </button>
        </form>}
      </div>
    })}
  </section>
}
