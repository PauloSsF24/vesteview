import { Notifications } from "@/components/closet/notifications"
import { Suspense, type ReactNode } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Logo } from "@/components/brand/logo"
import { Sidebar } from "@/components/navigation/sidebar"
import { ThemeSwitcher } from "@/components/theme/theme-switcher"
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
    <div className="min-h-dvh lg:flex">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3">Pular para o conteúdo</a>
      <Notifications />
      <Sidebar name={name} avatar={avatar} logoutAction={logout} />
      <div className="min-w-0 flex-1">
        <div className="flex justify-end px-4 py-4 sm:px-8"><ThemeSwitcher /></div>
        <main id="content" className="mx-auto max-w-6xl px-5 pb-12 sm:px-8 lg:pt-6">{children}</main>
      </div>
    </div>
  )
}

export default function PrivateLayout({ children }: Props) {
  return <Suspense fallback={<div className="grid min-h-dvh place-items-center"><Logo /></div>}>
    <Workspace>{children}</Workspace>
  </Suspense>
}
