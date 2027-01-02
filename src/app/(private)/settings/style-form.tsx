"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Check, Palette, Shirt, Thermometer } from "lucide-react"
import { colors, comfort, palettes, styles } from "@/lib/vesteview/preferences"
import { tone } from "@/lib/vesteview/colors"
import { saveStyle } from "./save"

const card = "rounded-3xl border bg-card p-5 sm:p-7"
const title = "flex items-center gap-2 text-lg font-semibold"
const pill = "min-h-11 rounded-full border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary "
const active = "border-primary bg-secondary text-secondary-foreground"

export function StyleForm({initial}: {initial:string[]}) {
  const [values,setValues] = useState(initial)
  const [saved,setSaved] = useState(initial)
  const [notice,setNotice] = useState("")
  const [pending,start] = useTransition()
  const dirty = values.length !== saved.length || values.some(v => !saved.includes(v))
  function change(next:string[]) {
    setNotice("")
    setValues(next)
  }
  function group(label:string,prefix:string,options:string[]) {
    const rest = values.filter(x => !x.startsWith(prefix))
    return <div role="group" aria-label={label} className="mt-4 flex flex-wrap gap-2">
      {options.map((option,i) => {
        const chosen = i ? values.includes(prefix+option) : rest.length === values.length
        return <button type="button" key={option} aria-pressed={chosen} className={pill+(chosen ? active : "hover:bg-muted")}
          onClick={() => change(i ? [...rest,prefix+option] : rest)}>{chosen && <Check size={16} aria-hidden />}{option}</button>
      })}
    </div>
  }
  return <form className="space-y-5" onSubmit={e => {
    e.preventDefault()
    if (pending || !dirty) return
    start(async () => {
      setNotice("")
      try {
        if (await saveStyle(values)) {
          setSaved(values)
          setNotice("Preferências salvas.")
          return
        }
      } catch {
        setNotice("Falha de conexão. Confira sua sessão e tente novamente.")
        return
      }
      setNotice("Não foi possível salvar. Atualize a página e tente novamente.")
    })
  }}>
    <fieldset disabled={pending} className="min-w-0 space-y-5">
      <section className={card}>
        <h2 className={title}><Shirt className="text-primary" size={20} />Meu estilo</h2>
        <p className="mt-2 text-sm text-muted-foreground">Escolha quantos estilos quiser. Eles ajudam a decidir entre peças igualmente adequadas ao clima.</p>
        <div className="vv-style-options mt-5 grid gap-3">
          {styles.map(([name,description]) => {
            const token = "estilo:"+name
            const selected = values.includes(token)
            return <button type="button" key={name} aria-pressed={selected}
              onClick={() => change(selected ? values.filter(v => v !== token) : [...values,token])}
              className={"rounded-2xl border p-4 text-left focus-visible:outline-2 focus-visible:outline-primary "+(selected ? active : "hover:bg-muted")}>
              <span className="flex items-center justify-between text-sm font-semibold">{name}{selected && <Check size={16} aria-hidden />}</span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span>
            </button>
          })}
        </div>
      </section>
      <section className={card}>
        <h2 className={title}><Palette className="text-primary" size={20} />Minha paleta</h2>
        <p className="mt-2 text-sm text-muted-foreground">Escolha os tons que prefere e ajuste cada cor abaixo.</p>
        {group("Preferência de tons","paleta:",palettes)}
        <p className="mt-5 text-sm text-muted-foreground">Cores marcadas para evitar ainda podem aparecer quando faltam opções compatíveis.</p>
        <div className="vv-color-options mt-3 grid gap-x-6 gap-y-2">
          {colors.map(color => {
            const favorite = "favorita:"+color, avoid = "evitar:"+color
            const current = values.includes(favorite) ? favorite : values.includes(avoid) ? avoid : ""
            return <label key={color} className="flex min-h-12 items-center gap-2 border-b py-2 text-sm">
              <span aria-hidden className="size-5 rounded-full border border-foreground/25" style={{backgroundColor:tone(color)?.hex}} />
              {color}
              <select className="ml-auto min-h-10 rounded-xl border bg-background px-2 text-sm" value={current} onChange={e => {
                const rest = values.filter(v => v !== favorite && v !== avoid)
                change(e.target.value ? [...rest,e.target.value] : rest)
              }}>
                <option value="">Indiferente</option><option value={favorite}>Favorita</option><option value={avoid}>Evitar</option>
              </select>
            </label>
          })}
        </div>
      </section>
      <section className={card}>
        <h2 className={title}><Thermometer className="text-primary" size={20} />Conforto térmico</h2>
        <p className="mt-2 text-sm text-muted-foreground">Como você costuma sentir a temperatura?</p>
        {group("Sensibilidade térmica","conforto:",comfort)}
        <p className="mt-4 text-sm text-muted-foreground">Ajustamos a estimativa de conforto em até 2 °C. A previsão e os limites que você definiu para cada peça permanecem iguais.</p>
      </section>
      <div className="vv-account-actions flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={pill+"hover:bg-muted"} onClick={() => change([])}>Restaurar padrão</button>
        <button type="submit" disabled={!dirty || pending} className={pill+"bg-primary text-primary-foreground disabled:opacity-50"}>{pending ? "Salvando…" : "Salvar preferências"}</button>
      </div>
    </fieldset>
    <div className="flex flex-wrap justify-between gap-2 text-sm">
      <p role="status">{notice || (dirty ? "Alterações ainda não salvas." : "")}</p>
      {!dirty && <Link href="/outfits" className="font-medium text-primary hover:underline">Ver sugestões de looks →</Link>}
    </div>
  </form>
}
