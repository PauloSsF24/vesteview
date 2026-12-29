export type RequestKind="password"|"email"|"nonce"
export type Result={status:"error"|"saved"|"confirm"|"challenge"|"sent";message:string;wait?:number}

export function strength(value:string) {
  const count=[/[a-z]/,/[A-Z]/,/[0-9]/,/[^a-zA-Z0-9]/].filter(re=>re.test(value)).length
  if (!value) return 0
  if (value.length<8 || new Set(value).size<4) return 1
  if (value.length>=16 && count>=3) return 4
  if (value.length>=12 && count>=2) return 3
  return 2
}

export function passwordIssue(current:string,next:string,repeat:string) {
  if (!current) return "Informe sua senha atual."
  if (next.length<8) return "Use pelo menos 8 caracteres na nova senha."
  if (current===next) return "Escolha uma senha diferente da atual."
  if (next!==repeat) return "A confirmação não coincide com a nova senha."
  return ""
}

export function emailIssue(current:string,next:string,repeat:string) {
  if (next.length>254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(next)) return "Informe um e-mail válido."
  if (current.toLowerCase()===next.toLowerCase()) return "Use um e-mail diferente do atual."
  if (next.toLowerCase()!==repeat.toLowerCase()) return "Os endereços de e-mail não coincidem."
  return ""
}

export function authProblem(error:{code?:string;status?:number}):Result {
  if (error.status===429 || error.code?.startsWith("over_"))
    return {status:"error",message:"Limite de solicitações atingido. Aguarde antes de tentar novamente.",wait:60}
  if (error.code==="reauthentication_needed")
    return {status:"challenge",message:"Para continuar, solicite um código de segurança e informe-o junto com as senhas."}
  const messages=new Map([
    ["same_password","Escolha uma senha diferente da atual."],
    ["weak_password","A senha não atende às regras de segurança da conta. Escolha uma senha mais longa e variada."],
    ["invalid_credentials","Confira a senha atual."],
    ["current_password_invalid","Confira a senha atual."],
    ["invalid_current_password","Confira a senha atual."],
    ["reauthentication_not_valid","O código expirou ou é inválido. Confira o código mais recente."],
    ["email_exists","Esse endereço não está disponível para alteração."],
    ["email_address_invalid","Confira o endereço de e-mail."],
    ["email_address_not_authorized","O serviço de envio não está autorizado para esse endereço."],
    ["session_not_found","Sessão expirada. Entre novamente."],
  ])
  return {status:"error",message:messages.get(error.code ?? "") ?? "Não foi possível concluir. Confira os dados e sua sessão antes de tentar novamente."}
}

export function confirmationUrl(site:string|undefined,production:boolean) {
  try {
    const url=new URL(site?.trim() || (production ? "" : "http://localhost:3000"))
    if (url.username || url.password || (url.protocol!=="https:" &&
      (production || url.protocol!=="http:" || !["localhost","127.0.0.1"].includes(url.hostname)))) return null
    return new URL("/auth/email-change",url.origin).href
  } catch {return null}
}
