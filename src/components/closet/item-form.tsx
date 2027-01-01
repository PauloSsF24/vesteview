"use client"

import "./item-form.css"
import { comfort } from "./comfort"
import { toast } from "sonner"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Camera, Check, CloudRain, LoaderCircle, Plus, Shirt, Thermometer, Trash2 } from "lucide-react"
import { photoError, parseItem } from "@/lib/closet/validation"

type Choice = { id: string; name: string }
type Existing = {
  id: string; updated_at: string; name: string; category_id: string
  color: string | null; fabric: string | null; description: string | null
  min_temperature: number | null; max_temperature: number | null
  rain_suitable: boolean; hasPhoto: boolean; occasionIds: string[]
}
type Props = { existing?: Existing; owner: string; categories: Choice[]; occasions: Choice[] }
const colors = [
  ["Preto","#202024"],["Branco","#ffffff"],["Cinza","#92919a"],["Bege","#dfcbb2"],
  ["Marrom","#81513c"],["Vermelho","#d54451"],["Laranja","#ee8745"],["Amarelo","#f3cf53"],
  ["Verde","#45936f"],["Azul","#4074c2"],["Roxo","#8453ca"],["Rosa","#ec95b4"],
] as const
const field = "mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-base font-normal focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
const card = "min-w-0 space-y-5 rounded-3xl border bg-card p-5 sm:p-7"
const primary = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-wait disabled:opacity-60"

export function ItemForm({ existing, owner, categories, occasions }: Props) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const version = useRef(0)
  const locked = useRef(false)
  const [picture,setPicture] = useState<{ file: File; url: string } | null>(null)
  const [dragging,setDragging] = useState(false)
  const [checking,setChecking] = useState(false)
  const [photoIssue,setPhotoIssue] = useState("")
  const [failure,setFailure] = useState("")
  const [color,setColor] = useState(existing?.color ?? "")
  const [low,setLow] = useState(String(existing?.min_temperature ?? ""))
  const [high,setHigh] = useState(String(existing?.max_temperature ?? ""))
  const [selected,setSelected] = useState(existing?.occasionIds ?? [])
  const [details,setDetails] = useState(existing?.description ?? "")
  const [unavailable,setUnavailable] = useState("")
  const range = comfort(low, high)
  function restoreFields() {
    setLow(String(existing?.min_temperature ?? ""))
    setHigh(String(existing?.max_temperature ?? ""))
    setSelected(existing?.occasionIds ?? [])
    setDetails(existing?.description ?? "")
    setUnavailable("")
  }
  const [removed,setRemoved] = useState(false)
  const original = existing?.hasPhoto ? "/closet/photo?id=" + existing.id + "&v=" + encodeURIComponent(existing.updated_at) : ""
  const preview = picture?.url || (removed ? "" : original)
  const [pending,setPending] = useState(false)
  const [leaving,setLeaving] = useState(false)
  const [saved,setSaved] = useState("")

  useEffect(() => () => {
    if (picture) URL.revokeObjectURL(picture.url)
  }, [picture])

  async function choose(files: FileList) {
    if (!files.length || locked.current) return
    const run = ++version.current
    const file = files[0]
    const issue = files.length > 1 ? "Escolha apenas uma foto." : photoError(file)
    setFailure("")
    setPhotoIssue(issue)
    setChecking(!issue)
    if (issue) return
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.src = url
    try {
      await img.decode()
      if (run === version.current) setPicture({ file, url })
      else URL.revokeObjectURL(url)
    } catch {
      URL.revokeObjectURL(url)
      if (run === version.current) setPhotoIssue("Não foi possível abrir essa imagem. Escolha outra foto.")
    } finally {
      if (run === version.current) setChecking(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked.current || checking || photoIssue) return
    if (range.invalid) {
      event.currentTarget.querySelector<HTMLInputElement>('[name="max_temperature"]')?.focus()
      return
    }
    const form = new FormData(event.currentTarget)
    form.set("owner",owner)
    if (picture) form.set("photo",picture.file)
    if (existing) {
      form.set("operation","update")
      form.set("id",existing.id)
      form.set("version",existing.updated_at)
      if (removed && !picture) form.set("removePhoto","yes")
    }
    locked.current = true
    setPending(true)
    setFailure("")
    try {
      try { await parseItem(form) }
      catch (err) { setFailure(err instanceof Error ? err.message : "Confira os campos."); return }
      const response = await fetch(existing ? "/closet/manage" : "/closet/new/save", { method:"POST", headers: { "x-vesteview":"closet" }, body:form })
      if (response.status === 413) { setFailure("O envio excedeu o limite do servidor. Tente uma foto menor."); return }
      const result = await response.json()
      if (!response.ok || !result.id) { const message = result.message || "Não foi possível salvar."
        setFailure(message)
        toast.error(message)
        return }
      if (existing) {
        if (result.warning) toast.warning(result.warning,{duration:9000})
        else toast.success("Peça atualizada com sucesso!")
        setLeaving(true)
        router.replace("/closet")
        router.refresh()
        return
      }
      toast.success("Peça cadastrada com sucesso!")
      restoreFields()
      setSaved(String(form.get("name")).trim())
      setPicture(null)
      setColor("")
      router.refresh()
    } catch { setFailure("O envio foi interrompido. Confira o closet antes de tentar novamente.") }
    finally { locked.current = false; setPending(false) }
  }

  if (leaving) return <Link href="/closet" className="text-primary">Alterações salvas. Voltar ao closet →</Link>
  if (saved) return <section className={card}>
    <Check className="size-12 rounded-full bg-secondary p-3 text-primary" />
    <h2 role="status" className="text-2xl font-semibold wrap-anywhere">Peça cadastrada com sucesso!</h2>
    <p className="text-muted-foreground wrap-anywhere">{saved} já faz parte do seu closet.</p>
    <div className="flex flex-wrap items-center gap-5">
      <button className={primary} onClick={() => setSaved("")}><Plus size={17} />Cadastrar outra peça</button>
      <Link className="text-sm font-semibold text-primary hover:underline" href="/closet">Ver meu closet →</Link>
      <Link prefetch={false} className="text-sm font-semibold text-primary hover:underline" href="/dashboard">Ver no início →</Link>
    </div>
  </section>

  return <form className="vv-item" onChange={() => { if (failure) setFailure("") }} onSubmit={submit} aria-busy={pending}>
    <fieldset disabled={pending} className="vv-item-layout">
      <section className={card+" vv-photo"}>
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Camera size={20} className="text-primary" />Foto da peça<span className="ml-auto text-xs font-normal text-muted-foreground">Opcional</span></h2>
        <input ref={input} hidden type="file" accept="image/jpeg,image/png,image/webp"
          onChange={e => { if (e.target.files) void choose(e.target.files); e.target.value = "" }} />
        <button type="button" aria-describedby="vv-photo-tip" aria-label={preview ? "Trocar foto" : "Selecionar foto"}
          onClick={() => input.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); void choose(e.dataTransfer.files) }}
          className={"vv-drop relative flex w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed p-4 text-center transition-colors hover:border-primary " + (dragging ? "border-primary bg-secondary" : "border-border bg-muted/50")}>
          {preview && preview===unavailable ? <span className="text-sm">Prévia indisponível. Toque para trocar a foto.</span> :
            preview ? <Image key={preview} unoptimized fill src={preview} alt="Prévia da peça" onError={()=>setUnavailable(preview)} className="pointer-events-none object-contain p-2" /> : <>
            <Shirt size={60} strokeWidth={1.3} className="rounded-2xl bg-secondary p-3 text-primary" />
            <span className="text-sm font-semibold text-primary">Selecionar foto</span>
            <span className="text-xs text-muted-foreground">ou arraste uma imagem para cá</span>
          </>}
        </button>
        {picture && <p className="text-xs font-medium wrap-anywhere">{picture.file.name} · {Math.ceil(picture.file.size/1024)} KB</p>}
        <p id="vv-photo-tip" className="text-xs leading-5 text-muted-foreground">JPEG, PNG ou WebP · Até 5 MB · Foto privada</p>
        {checking && <p role="status">Conferindo foto…</p>}
        {preview && <div className="vv-photo-actions flex flex-wrap gap-2 text-sm">
          <button type="button" className="cursor-pointer text-primary" onClick={() => input.current?.click()}>Trocar foto</button>
          <button type="button" className="flex cursor-pointer items-center gap-2 text-destructive"
            onClick={() => { version.current++; setChecking(false); setPicture(null); setRemoved(true); setPhotoIssue("") }}><Trash2 size={15} />Remover</button>
        </div>}
        {original && (picture || removed) && <button type="button" className="cursor-pointer min-h-11 text-sm font-medium text-primary" onClick={() => {
          version.current++; setChecking(false); setPicture(null); setRemoved(false); setPhotoIssue("")
        }}>Restaurar foto original</button>}
        {removed && !picture && original && <p className="text-sm text-muted-foreground">A foto será removida ao salvar as alterações.</p>}
        {photoIssue && <div role="alert" className="text-sm text-destructive">{photoIssue} <button type="button" onClick={() => setPhotoIssue("")} className="cursor-pointer underline">{preview ? "Manter a anterior" : "Continuar sem foto"}</button></div>}
      </section>
      <div className="min-w-0 space-y-5">
        <section className={card}>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Shirt size={20} className="text-primary" />Detalhes da peça</h2>
          <label className="block text-sm font-medium">Nome da peça *
            <input className={field} name="name" pattern={".*\\S.*"} title="Digite o nome da peça." defaultValue={existing?.name ?? ""} required maxLength={100} placeholder="Ex. Camisa de linho" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="min-w-0 text-sm font-medium">Categoria *
              <select className={field} required name="category_id" defaultValue={existing?.category_id ?? ""}>
                <option disabled value="">Selecione</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></label>
            <label className="min-w-0 text-sm font-medium">Tecido ou material
              <input className={field} list="fabrics" name="fabric" defaultValue={existing?.fabric ?? ""} maxLength={80} placeholder="Ex. Algodão" /></label>
            <datalist id="fabrics">{["Algodão","Linho","Jeans","Couro","Poliéster","Seda","Lã","Viscose","Malha","Moletom"].map(f => <option key={f} value={f} />)}</datalist>
          </div>
          <div>
            <label htmlFor="color" className="text-sm font-medium">Cor</label>
            <div className="vv-palette mt-2" role="group" aria-label="Cores sugeridas">
              {colors.map(([name,hex]) => {
                const chosen=color.trim().toLowerCase()===name.toLowerCase()
                return <button key={name} type="button" aria-pressed={chosen}
                  onClick={() => setColor(chosen ? "" : name)}>
                  <span aria-hidden className="size-4 shrink-0 rounded-full border border-foreground/20" style={{backgroundColor:hex}}/>
                  {name}
                  {chosen && <Check aria-hidden size={14} className="ml-auto shrink-0 text-primary"/>}
                </button>
              })}
            </div>
            <input className={field} id="color" name="color" value={color} onChange={e => setColor(e.target.value)} maxLength={50} placeholder="Ou digite outro tom" />
          </div>
          <label className="block text-sm font-medium">Descrição
            <textarea rows={3} className={field} name="description" value={details} onChange={e=>setDetails(e.target.value)} maxLength={600} placeholder="Caimento, estampa ou outros detalhes" />
            <span className="mt-1 block text-right text-xs font-normal text-muted-foreground">{details.length}/600</span></label>
        </section>
        <section className={card}>
          <fieldset className="min-w-0">
            <legend className="text-lg font-semibold">Ocasiões <span className="text-sm font-normal text-muted-foreground">({selected.length})</span></legend>
            <p className="mt-1 text-sm text-muted-foreground">Marque todas as ocasiões em que usaria esta peça.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {occasions.map(o => <label key={o.id} className="flex min-h-11 max-w-full wrap-anywhere cursor-pointer items-center gap-2 rounded-full border px-3 text-sm has-checked:border-primary has-checked:bg-secondary">
                <input className="size-4 accent-primary" name="occasions" checked={selected.includes(o.id)}
                  onChange={e=>{
                    const checked=e.target.checked
                    setSelected(ids=>checked ? [...ids,o.id] : ids.filter(id=>id!==o.id))
                  }} type="checkbox" value={o.id} />{o.name}</label>)}
            </div>
          </fieldset>
        </section>
        <section className={card}>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Thermometer size={20} className="text-primary" />Clima e conforto</h2>
          <p className="text-sm text-muted-foreground">Em qual sensação térmica você usaria esta peça? Deixe em branco para não definir um limite.</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="min-w-0 text-sm font-medium">Mínima (°C)<input className={field} type="number" step="0.1" min="-999.9" max="999.9" name="min_temperature" aria-describedby="vv-range" aria-invalid={range.invalid} onChange={e=>setLow(e.target.value)} defaultValue={existing?.min_temperature ?? ""} placeholder="Ex. 15" /></label>
            <label className="min-w-0 text-sm font-medium">Máxima (°C)<input className={field} type="number" step="0.1" min="-999.9" max="999.9" name="max_temperature" aria-describedby="vv-range" aria-invalid={range.invalid} onChange={e=>setHigh(e.target.value)} defaultValue={existing?.max_temperature ?? ""} placeholder="Ex. 28" /></label>
          </div>
          <p id="vv-range" role="status" className={"rounded-xl px-3 py-2 text-sm font-medium "+(range.invalid?"bg-destructive/10 text-destructive":"bg-secondary text-secondary-foreground")}>{range.text}</p>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"><CloudRain size={20} className="shrink-0 text-primary" />Adequada para dias de chuva
            <input className="ml-auto size-5 shrink-0 accent-primary" type="checkbox" name="rain_suitable" defaultChecked={existing?.rain_suitable ?? false} /></label>
        </section>
        {failure && <p role="alert" className="text-sm text-destructive">{failure}</p>}
        <div className="vv-item-actions flex flex-wrap items-center justify-end gap-4">
          {!pending && <Link className="text-sm font-medium hover:underline" href={existing ? "/closet" : "/dashboard"} onNavigate={() => {
            version.current++
            setPicture(null)
            setColor(existing?.color ?? "")
            setRemoved(false)
            setPhotoIssue("")
            setFailure("")
            setChecking(false)
            input.current?.form?.reset()
            restoreFields()
          }}>Cancelar</Link>}
          {photoIssue && <button type="button" className="min-h-11 text-sm font-medium text-destructive underline" onClick={()=>input.current?.closest("section")?.querySelector("button")?.focus()}>Revise a foto antes de salvar</button>}
          <button type="submit" disabled={checking || pending || !!photoIssue} className={primary}>
            {pending ? <><LoaderCircle size={17} className="motion-safe:animate-spin" />Salvando…</> : existing ? <><Check size={17} />Salvar alterações</> : <><Plus size={17} />Salvar peça</>}
          </button>
        </div>
      </div>
    </fieldset>
  </form>
}
