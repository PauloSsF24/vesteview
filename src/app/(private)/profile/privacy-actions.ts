"use server"

import { createClient as isolatedClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"

const buckets=["clothing-images","vesteview-avatars"]
const invalid="A sessão mudou ou expirou. Atualize a página e entre novamente."
const unavailable="Exclusão indisponível para esta conta. Confira a configuração do servidor."
const interrupted="Não foi possível concluir. Algumas fotos podem ter sido apagadas. Verifique o acesso antes de repetir a solicitação."
const failed=(message:string)=>({ok:false,message})
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}

export async function deleteMyAccount(form:FormData) {
  let started=false
  try {
    const password=form.get("password")
    if (form.get("confirm")!=="EXCLUIR" || form.get("ack")!=="yes" ||
        typeof password!=="string" || !password)
      return failed("Informe sua senha, marque a confirmação e digite EXCLUIR.")
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL
    const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    const secret=process.env.SUPABASE_SECRET_KEY?.trim()
    const scope=process.env.VESTEVIEW_DELETE_SCOPE?.trim()
    if (!url || !key || !secret || !scope) return failed(unavailable)
    const {auth}=await createClient()
    const current=await auth.getUser()
    const user=current.data.user
    if (current.error || !user?.email || user.id!==form.get("owner") ||
        user.email!==form.get("email") || !/^[a-f0-9-]{36}$/i.test(user.id)) return failed(invalid)
    const id=user.id
    if (scope!=="all" && scope!==id) return failed(unavailable)
    const claims=await auth.getClaims()
    if (claims.error || claims.data?.claims.sub!==id || !claims.data?.claims.session_id ||
        claims.data.claims.session_id!==form.get("session")) return failed(invalid)

    // A verificação de senha não usa os cookies da sessão do navegador.
    const proof=isolatedClient(url,key,options)
    const check=await proof.auth.signInWithPassword({email:user.email,password})
    if (check.error || !check.data.session)
      return failed(check.error?.status===429 ? "Muitas tentativas. Aguarde antes de tentar novamente." : "Não foi possível validar a senha atual.")
    try {
      if (check.data.user?.id!==id || check.data.user.factors?.some(f=>f.status==="verified"))
        return failed("Não foi possível confirmar a identidade com senha. A exclusão está bloqueada.")
    } finally {
      const logout=await proof.auth.signOut({scope:"local"})
      if (logout.error) throw new Error("verification")
    }
    const admin=isolatedClient(url,secret,options)
    const target=await admin.auth.admin.getUserById(id)
    if (target.error || target.data.user?.id!==id || target.data.user.email!==user.email)
      return failed(unavailable)

    async function inventory(bucket:string) {
      const files:string[]=[]
      for (let offset=0;offset<10000;offset+=100) {
        const {data,error}=await admin.storage.from(bucket).list(id,{
          offset,limit:100,sortBy:{column:"name",order:"asc"}
        })
        if (error || !data) throw new Error("storage")
        for (const file of data) {
          if (!file.id || !/^[a-f0-9-]{36}\.(jpg|jpeg|png|webp)$/i.test(file.name))
            throw new Error("unexpected file")
          files.push(id+"/"+file.name)
        }
        if (data.length<100) return files
      }
      throw new Error("limit")
    }
    const lists=await Promise.all(buckets.map(inventory))
    const last=await auth.getUser()
    if (last.error || last.data.user?.id!==id || last.data.user.email!==user.email)
      return failed(invalid)
    for (const [i,bucket] of buckets.entries()) {
      const files=lists[i]
      for (let index=0;index<files.length;index+=100) {
        started=true
        const {error}=await admin.storage.from(bucket).remove(files.slice(index,index+100))
        if (error) return failed(interrupted)
      }
    }
    for (const bucket of buckets) {
      if ((await inventory(bucket)).length) return failed(started?interrupted:"Os arquivos mudaram. Tente novamente.")
    }
    started=true
    const removed=await admin.auth.admin.deleteUser(id,false)
    if (removed.error) return failed(interrupted)
    try {
      const exit=await auth.signOut({scope:"local"})
      if (exit.error) throw new Error("session")
    } catch {
      return {ok:true,message:"Conta excluída. Limpe os dados deste site no navegador para remover a sessão local."}
    }
    return {ok:true,message:"Conta excluída. Você pode voltar à página de login."}
  } catch {
    return failed(started?interrupted:"A verificação falhou. Confira a conexão, a configuração e os arquivos do perfil e do closet.")
  }
}
