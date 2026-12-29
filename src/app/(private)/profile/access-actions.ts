"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { authProblem, confirmationUrl, emailIssue, passwordIssue, type Result } from "@/lib/vesteview/access"

function failed(message:string):Result {return {status:"error",message}}

export async function changeAccess(form:FormData):Promise<Result> {
  const read=(key:string)=>{
    const value=form.get(key)
    return typeof value==="string" ? value : ""
  }
  const mode=read("mode")
  if (!["password","email","nonce"].includes(mode)) return failed("Solicitação inválida.")
  const {auth}=await createClient()
  const session=await auth.getUser()
  const user=session.data.user
  if (session.error || !user || user.id!==read("owner") || !user.email || user.email!==read("account"))
    return failed("A sessão ou a conta mudou. Atualize a página e entre novamente.")
  if (mode==="nonce") {
    const {error}=await auth.reauthenticate()
    if (error) return authProblem(error)
    return {status:"sent",message:"Código solicitado. Confira seu e-mail e use o código mais recente.",wait:60}
  }
  if (mode==="password") {
    const current=read("current"), password=read("password"), nonce=read("nonce").trim()
    const problem=passwordIssue(current,password,read("repeat"))
    if (problem) return failed(problem)
    const {error}=await auth.updateUser({password,current_password:current,...(nonce ? {nonce} : {})})
    if (error) return authProblem(error)
    return {status:"saved",message:"Senha atualizada. Use a nova senha no próximo acesso."}
  }
  const email=read("email").trim()
  const problem=emailIssue(user.email,email,read("confirmEmail").trim())
  if (problem) return failed(problem)
  const emailRedirectTo=confirmationUrl(process.env.NEXT_PUBLIC_SITE_URL,process.env.NODE_ENV==="production")
  if (!emailRedirectTo) return failed("Configure a URL pública do VesteView antes de solicitar a troca.")
  const {data,error}=await auth.updateUser({email},{emailRedirectTo})
  if (error) return authProblem(error)
  if (data.user?.email?.toLowerCase()===email.toLowerCase()) {
    revalidatePath("/","layout")
    return {status:"saved",message:"O e-mail de acesso foi atualizado.",wait:60}
  }
  return {status:"confirm",message:"Solicitação enviada. Confira o e-mail atual e o novo, inclusive o spam. Abra todos os links de confirmação neste navegador.",wait:60}
}
