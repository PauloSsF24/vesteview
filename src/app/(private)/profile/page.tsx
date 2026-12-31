import { PrivacyPanel } from "@/components/profile/privacy-panel"
import { SessionPanel } from "@/components/profile/session-panel"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Suspense } from "react"
import { CalendarDays, Mail } from "lucide-react"
import { profileInfo } from "../account"
import { AccessPanel } from "@/components/profile/access-panel"
import { ProfileForm } from "@/components/profile/profile-form"

export const metadata={title:"Meu perfil"}

async function Details() {
  const profile=await profileInfo()
  const {auth}=await createClient()
  const {data}=await auth.getClaims()
  const session=data?.claims.sub===profile.id ? data?.claims.session_id : null
  if (!profile.version) return <p role="alert" className="rounded-2xl border bg-card p-5">Não foi possível abrir o perfil. Confira se a migração de perfil foi aplicada e atualize a página.</p>
  const date=new Intl.DateTimeFormat("pt-BR",{dateStyle:"long",timeZone:"America/Sao_Paulo"}).format(new Date(profile.created))
  return <>
    <ProfileForm key={profile.id+profile.version} owner={profile.id} version={profile.version} name={profile.name} avatar={profile.avatar}/>
    <section className="rounded-3xl border bg-card p-5 sm:p-7">
      <h2 className="text-lg font-semibold">Dados da conta</h2>
      <dl className="mt-4 grid gap-5 sm:grid-cols-2">
        <div>
          <dt className="flex items-center gap-2 text-sm text-muted-foreground"><Mail size={16} className="text-primary" aria-hidden/>E-mail de acesso</dt>
          <dd className="mt-1 font-medium wrap-anywhere">{profile.email}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays size={16} className="text-primary" aria-hidden/>Conta criada em</dt>
          <dd className="mt-1 font-medium">{date}</dd>
        </div>
      </dl>
    </section>
    <AccessPanel key={profile.id+profile.email} owner={profile.id} email={profile.email}/>
    {typeof session==="string" && session ? <SessionPanel key={session} owner={profile.id} session={session}/> :
      <p role="alert" className="rounded-3xl border bg-card p-5">Não foi possível verificar a sessão. Atualize a página ou entre novamente.</p>}
    {typeof session==="string" && session && <PrivacyPanel key={"privacy-"+session} owner={profile.id} session={session} email={profile.email} enabled={!!process.env.SUPABASE_SECRET_KEY?.trim() && [profile.id,"all"].includes(process.env.VESTEVIEW_DELETE_SCOPE?.trim() ?? "")}/>}
  </>
}

export default function Profile() {
  return <div className="mx-auto max-w-4xl space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-semibold tracking-tight">Meu perfil</h1>
      <Link className="text-sm font-medium text-primary hover:underline" href="/settings">Configurações →</Link>
    </header>
    <Suspense fallback={<p role="status">Carregando perfil…</p>}><Details/></Suspense>
  </div>
}
