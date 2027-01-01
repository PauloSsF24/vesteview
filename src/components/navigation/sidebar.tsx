"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChartColumn, CloudSun, Layers, Heart, History, House, LogOut, Menu, PanelLeftClose,
  PanelLeftOpen, Plus, Settings, Shirt, Sparkles, X,
} from "lucide-react"
import { Avatar } from "@/components/profile/avatar"
import { Logo } from "@/components/brand/logo"
import { ThemeSwitcher } from "@/components/theme/theme-switcher"
import { locationFor } from "./location"
import { cn } from "@/lib/utils"

const items = [
  ["/dashboard", "Início", House],
  ["/weather", "Clima", CloudSun],
  ["/closet", "Meu Closet", Shirt],
  ["/outfits", "Sugestões de looks", Sparkles],
  ["/closet/new", "Cadastrar peça", Plus],
  ["/my-looks", "Meus looks", Layers],
  ["/favorites", "Favoritos", Heart],
  ["/history", "Histórico", History],
  ["/history/stats", "Estatísticas", ChartColumn],
  ["/settings", "Configurações", Settings],
] as const

const key = "vesteview:sidebar"
function listen(update: () => void) {
  window.addEventListener("storage", update)
  window.addEventListener(key, update)
  return () => {
    window.removeEventListener("storage", update)
    window.removeEventListener(key, update)
  }
}
function read() {
  try { return localStorage.getItem(key) === "compact" }
  catch { return false }
}
function expanded() { return false }

const control = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
type Props = { name: string; avatar: string | null; logoutAction: () => Promise<void> }

export function Sidebar({ name, avatar, logoutAction }: Props) {
  const pathname = usePathname()
  const drawer = useRef<HTMLDialogElement>(null)
  const stored = useSyncExternalStore(listen, read, expanded)
  const [temporary, setTemporary] = useState<boolean | null>(null)
  const compact = temporary ?? stored
  const place = locationFor(pathname)
  const current = place.label ?? items.find(([href]) => href === pathname)?.[1] ?? "VesteView"

  function toggle() {
    try {
      localStorage.setItem(key, compact ? "full" : "compact")
      setTemporary(null)
      window.dispatchEvent(new Event(key))
    } catch { setTemporary(!compact) }
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)")
    function closeOnDesktop() {
      if (desktop.matches) drawer.current?.close()
    }
    desktop.addEventListener("change", closeOnDesktop)
    return () => desktop.removeEventListener("change", closeOnDesktop)
  }, [])

  useEffect(() => { drawer.current?.close() }, [pathname])

  function panel(mobile: boolean) {
    const small = !mobile && compact
    const Toggle = mobile ? X : small ? PanelLeftOpen : PanelLeftClose
    const label = mobile ? "Fechar menu" : small ? "Expandir menu" : "Recolher menu"
    return (
      <div className="vv-panel flex h-full flex-col overflow-x-hidden overflow-y-auto bg-card px-4 py-5 text-card-foreground">
        <div className={cn("flex items-center justify-between", small && "flex-col gap-3")}>
          <Link href="/dashboard" aria-label="VesteView, início" onClick={() => drawer.current?.close()}>
            <Logo variant={small ? "symbol" : "full"} className={small ? "w-10" : "w-36"} />
          </Link>
          <button className={control} title={label} aria-label={label}
            aria-expanded={mobile ? undefined : !small}
            onClick={mobile ? () => drawer.current?.close() : toggle}>
            <Toggle size={20} />
          </button>
        </div>
        <nav aria-label="Principal" className="vv-links mt-6 flex flex-1 flex-col gap-1">
          {items.map(([href, text, Icon]) => {
            const active = place.active === href
            return (
              <div key={href} className={href === "/my-looks" ? "mt-4 border-t pt-4" : href === "/settings" ? "mt-auto pt-6" : ""}>
                <Link href={href} title={small ? text : undefined} aria-label={text}
                  aria-current={active ? (pathname===href ? "page" : "location") : undefined}
                  onClick={() => drawer.current?.close()}
                  className={cn("vv-link group flex h-12 items-center gap-3 rounded-xl px-3.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground")}>
                  <Icon size={20} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:scale-110" />
                  <span className={small ? "sr-only" : ""}>{text}</span>
                </Link>
              </div>
            )
          })}
        </nav>
        <div className={cn("mt-3 flex items-center gap-2 border-t pt-4", small && "flex-col")}>
          <Link href="/profile" aria-label={"Meu perfil · "+name} title="Meu perfil"
            aria-current={pathname==="/profile" ? "page" : undefined} onClick={()=>drawer.current?.close()}
            className={cn("flex min-w-0 items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-ring hover:text-primary",
              !small && "flex-1", pathname==="/profile" && "ring-2 ring-primary ring-offset-2 ring-offset-card")}>
            <Avatar src={avatar} name={name}/>
            {!small && <span className="truncate text-sm font-semibold">{name}</span>}
          </Link>
          <form action={logoutAction}>
            <button type="submit" className={control + " hover:text-destructive"} aria-label="Sair" title="Sair"><LogOut size={19} /></button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <>
      <aside className={cn("vv-rail sticky top-0 hidden h-dvh shrink-0 border-r motion-safe:transition-[width] motion-safe:duration-300 lg:block", compact ? "w-20" : "w-68")}>
        {panel(false)}
      </aside>
      <header className="vv-top">
        <div className="vv-top-inner">
          <div className="flex min-w-0 items-center gap-2 lg:hidden">
            <button type="button" aria-label="Abrir menu" aria-haspopup="dialog" className={control} onClick={()=>drawer.current?.showModal()}><Menu size={22} /></button>
            <Link href="/dashboard" aria-label="VesteView, início" className="min-w-0">
              <Logo className="w-32" />
            </Link>
          </div>
          <nav className="hidden min-w-0 items-center gap-3 text-sm lg:flex" aria-label="Localização">
            <Link className="text-muted-foreground hover:text-primary" href={place.parent ?? "/dashboard"}>{place.section ?? "VesteView"}</Link>
            <span aria-hidden className="text-muted-foreground">/</span>
            <span aria-current="page" className="truncate font-medium">{current}</span>
          </nav>
          <div className="vv-themes"><ThemeSwitcher compactOnMobile /></div>
        </div>
      </header>
      <dialog ref={drawer} aria-label="Menu de navegação"
        className="vv-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[94vw] bg-card backdrop:bg-black/45"
        onClick={event => { if (event.target === event.currentTarget) drawer.current?.close() }}>
        {panel(true)}
      </dialog>
      <div className="sr-only" aria-live="polite">{current}</div>
    </>
  )
}

