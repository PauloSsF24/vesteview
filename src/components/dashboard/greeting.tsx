"use client"

import { useSyncExternalStore } from "react"

function listen(update: () => void) {
  const timer = window.setInterval(update, 60000)
  return () => window.clearInterval(timer)
}
function greeting() {
  const hour = new Date().getHours()
  return hour < 5 || hour >= 18 ? "Boa noite" : hour < 12 ? "Bom dia" : "Boa tarde"
}

export function Greeting() {
  return useSyncExternalStore(listen, greeting, () => "Olá")
}
