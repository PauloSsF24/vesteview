"use client"

import { useSyncExternalStore } from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

const options = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
] as const

const subscribe = () => () => {}
const client = () => true
const server = () => false

export function ThemeSwitcher({compactOnMobile=false}:{compactOnMobile?:boolean} = {}) {
  const { theme, setTheme } = useTheme()
  const ready = useSyncExternalStore(subscribe, client, server)
  return (
    <div role="group" aria-label="Tema da interface"
      className="inline-flex flex-wrap gap-1 rounded-xl border bg-muted p-1">
      {options.map(({ value, label, icon: Icon }) => (
        <button type="button" key={value} title={label} disabled={!ready}
          aria-pressed={ready && theme === value}
          onClick={() => setTheme(value)}
          className={cn(
            "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3",
            ready && theme === value
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}>
          <Icon aria-hidden="true" size={16} /><span className={compactOnMobile ? "sr-only sm:not-sr-only" : undefined}>{label}</span>
        </button>
      ))}
    </div>
  )
}
