"use client"

import { Toaster } from "sonner"
import { useTheme } from "next-themes"

export function Notifications() {
  const { resolvedTheme } = useTheme()
  return <Toaster theme={resolvedTheme === "dark" ? "dark" : "light"} position="top-right" closeButton richColors />
}
