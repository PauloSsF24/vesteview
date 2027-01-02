"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeOff } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

const labels = {
  login: ["Boas-vindas de volta", "Entre para acessar seu guarda-roupa.", "Entrar"],
  register: ["Crie sua conta", "Comece a organizar suas peças e seus looks.", "Criar conta"],
  forgot: ["Esqueceu a senha?", "Informe seu e-mail para receber o link de recuperação.", "Enviar link"],
  recovery: ["Escolha uma nova senha", "Crie uma senha diferente da anterior.", "Salvar nova senha"],
  email: ["Confirme seu e-mail", "Continue para ativar sua conta no VesteView.", "Confirmar e entrar"],
}
type Mode = keyof typeof labels
const email = z.string().trim().email("Informe um e-mail válido.")
const password = z.string().min(8, "Use pelo menos 8 caracteres.")
function schema(mode: Mode) {
  const change = mode === "recovery" || mode === "register"
  return z.object({
    name: mode === "register" ? z.string().trim().min(2, "Informe seu nome.").max(100, "Use até 100 caracteres.") : z.string(),
    email: mode === "recovery" || mode === "email" ? z.string() : email,
    password: change ? password : mode === "login" ? z.string().min(1, "Informe sua senha.") : z.string(),
    repeat: z.string(),
  }).refine(v => !change || v.password === v.repeat, {
    path: ["repeat"], message: "As senhas não coincidem.",
  })
}

export function AuthForm({ mode, token, sessionUserId }: { mode: Mode; token?: string; sessionUserId?: string }) {
  const [title, subtitle, action] = labels[mode]
  const [visible, setVisible] = useState(false)
  const [notice, setNotice] = useState("")
  const [failure, setFailure] = useState("")
  const [verifiedId, setVerifiedId] = useState("")
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema(mode)),
    defaultValues: { name: "", email: "", password: "", repeat: "" },
  })
  const change = mode === "register" || mode === "recovery"
  const submit = handleSubmit(async values => {
    setFailure("")
    const { email, name, password } = values
    try {
      const { auth } = createClient()
      if (mode === "login") {
        const { error } = await auth.signInWithPassword({ email, password })
        if (error) return setFailure("Confira o e-mail e a senha e verifique se a conta foi confirmada.")
      } else if (mode === "register") {
        const { data, error } = await auth.signUp({
          email, password, options: { data: { full_name: name } },
        })
        if (error) {console.error("Erro no cadastro do Supabase:", { message: error.message, status: error.status, code: error.code,}); return setFailure("Não foi possível criar a conta. Tente novamente.");}
        if (!data.session) return setNotice("Se o cadastro estiver disponível, você receberá um link de confirmação. Confira também o spam.")
      } else if (mode === "forgot") {
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/auth/recovery",
        })
        if (error && error.status === 429) return setFailure("Aguarde um pouco antes de pedir outro link.")
        if (error && (!error.status || error.status >= 500)) throw error
        return setNotice("Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha.")
      } else {
        let id = sessionUserId || verifiedId
        if (!id) {
          if (!token) return setFailure("Link incompleto.")
          const { data, error } = await auth.verifyOtp({ token_hash: token, type: mode })
          if (error || !data.user || !data.session) return setFailure("Link inválido ou expirado. Solicite um novo link.")
          id = data.user.id
          setVerifiedId(id)
        }
        if (mode === "recovery") {
          const { data } = await auth.getUser()
          if (data.user?.id !== id) return setFailure("A sessão mudou. Solicite outro link.")
          const { error } = await auth.updateUser({ password })
          if (error) return setFailure("Use uma senha diferente da anterior e confira os requisitos da conta.")
          return setNotice("Senha atualizada. Você já pode acessar seu guarda-roupa.")
        }
      }
      window.location.replace("/dashboard")
    } catch {
      setFailure("Não foi possível conectar. Confira sua conexão e tente novamente.")
    }
  })

  function field(key: "name" | "email" | "password" | "repeat", label: string, autoComplete: string) {
    const secret = key === "password" || key === "repeat"
    const hint = key === "password" && change && !errors[key]
    return (
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor={key}>{label}</label>
        <div className="relative">
          <Input {...register(key)} id={key} autoComplete={autoComplete}
            type={secret ? visible ? "text" : "password" : key === "email" ? "email" : "text"}
            className="h-12 rounded-xl bg-card pr-12 text-base"
            aria-invalid={!!errors[key]} aria-describedby={errors[key] ? key + "-error" : hint ? "password-hint" : undefined} />
          {key === "password" && (
            <button type="button" onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-muted-foreground focus-visible:outline-ring"
              aria-label={change ? "Mostrar senha e confirmação" : "Mostrar senha"} aria-pressed={visible}>
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          )}
        </div>
        {hint && <p id="password-hint" className="text-sm text-muted-foreground">Use pelo menos 8 caracteres.</p>}
        {errors[key] && <p id={key+"-error"} className="text-sm text-destructive">{errors[key]?.message}</p>}
      </div>
    )
  }
  const link = "font-medium text-primary underline-offset-4 hover:underline"
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {notice ? <p role="status" className="mt-6 rounded-xl bg-secondary p-4 text-secondary-foreground">{notice}</p> : (
        <>
          <p className="mt-3 text-muted-foreground">{subtitle}</p>
          <form method="post" onSubmit={submit} noValidate aria-busy={isSubmitting} className="mt-8 space-y-5">
            {mode === "register" && field("name","Nome","name")}
            {mode !== "email" && mode !== "recovery" && field("email","E-mail","email")}
            {(change || mode === "login") && field("password",mode === "recovery" ? "Nova senha" : "Senha",change ? "new-password" : "current-password")}
            {change && field("repeat","Confirme a senha","new-password")}
            {mode === "login" && <div className="text-right text-sm"><Link className={link} href="/forgot-password">Esqueci minha senha</Link></div>}
            {failure && <p role="alert" className="text-sm text-destructive">{failure}</p>}
            <Button type="submit" disabled={isSubmitting} className="h-12 w-full rounded-xl text-base">
              {isSubmitting ? "Aguarde…" : action}
            </Button>
          </form>
        </>
      )}
      <div className="vv-auth-footer mt-7 text-center text-sm text-muted-foreground">
        {mode === "login" ? <>Ainda não tem conta? <Link className={link} href="/register">Criar conta</Link></> :
          mode === "recovery" && notice ? <Link className={link} href="/dashboard">Acessar meu painel</Link> :
          <Link className={link} href="/login">Voltar para o login</Link>}
        {failure && mode === "recovery" && <p className="mt-3"><Link className={link} href="/forgot-password">Pedir outro link</Link></p>}
      </div>
    </>
  )
}
