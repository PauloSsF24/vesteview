"use server"

import { createClient } from "@/lib/supabase/server"

type Result={status:"signedOut"|"others"|"error";message:string}

export async function endSessions(owner:string,session:string,scope:"local"|"others"|"global"):Promise<Result> {
  if (scope!=="local" && scope!=="others" && scope!=="global")
    return {status:"error",message:"Opção de saída inválida."}
  const changed:Result={status:"error",message:"Sua sessão mudou ou expirou. Atualize a página antes de continuar."}
  if (!owner || !session) return changed
  try {
    const {auth}=await createClient()
    const user=await auth.getUser()
    if (user.error || user.data.user?.id!==owner) return changed
    const token=await auth.getClaims()
    if (token.error || token.data?.claims.sub!==owner || token.data?.claims.session_id!==session)
      return changed
    const {error}=await auth.signOut({scope})
    if (error) return {status:"error",message:error.status===429
      ? "Muitas tentativas. Aguarde um pouco antes de tentar novamente."
      : "Não foi possível confirmar a saída. Atualize a página e tente novamente."}
    return scope==="others"
      ? {status:"others",message:"As outras sessões não poderão ser renovadas. Você continua conectado aqui."}
      : {status:"signedOut",message:"Saída concluída."}
  } catch {
    return {status:"error",message:"Não foi possível confirmar a saída. Confira a conexão e atualize a página."}
  }
}
