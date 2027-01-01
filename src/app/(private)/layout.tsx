import { Notifications } from "@/components/closet/notifications"
import { Suspense, type ReactNode } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Logo } from "@/components/brand/logo"
import { Sidebar } from "@/components/navigation/sidebar"
import "./workspace.css"
import { profileInfo } from "./account"

export const metadata = { robots: { index: false } }

async function logout() {
  "use server"
  const client = await createClient()
  const { error } = await client.auth.signOut({ scope: "local" })
  if (error) throw new Error("Não foi possível sair. Tente novamente.")
  redirect("/login")
}

type Props = { children: ReactNode }

async function Workspace({ children }: Props) {
  const {name,avatar} = await profileInfo()
  return (
    <div className="vv-workspace">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3">Pular para o conteúdo</a>
      <div className="absolute"><Notifications /></div>
      <Sidebar name={name} avatar={avatar} logoutAction={logout} />
      <main id="content" tabIndex={-1} className="vv-main">{children}</main>
    </div>
  )
}

export default function PrivateLayout({ children }: Props) {
  return <Suspense fallback={<div className="grid min-h-dvh place-items-center"><Logo /></div>}>
    <Workspace>{children}</Workspace>
  </Suspense>
}
