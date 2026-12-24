import { palette, tone } from "@/lib/vesteview/colors"
import { ChevronDown, Lightbulb } from "lucide-react"

type Props = { pieces: { id: string; name: string; color: string | null }[]; reasons: string[]; paletteOnly?: boolean }

export function LookReasons({ pieces, reasons, paletteOnly }: Props) {
  const colors = palette(pieces)
  const names = [...new Set(pieces.map(p => p.color?.trim() || "Sem cor"))]
  return <>
    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
      <span className="mr-1 font-medium">Paleta do look</span>
      {names.map(name => {
        const swatch = tone(name)
        return <span key={name} className="inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1">
          <span aria-hidden className="grid size-3.5 shrink-0 place-items-center rounded-full border border-foreground/25 text-[10px] leading-none"
            style={{backgroundColor:swatch?.hex}}>{swatch ? null : "?"}</span>
          <span className="wrap-anywhere">{name}</span>
        </span>
      })}
    </div>
    {!paletteOnly && <details className="group mt-4 rounded-2xl border bg-muted/40">
    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
      <Lightbulb size={17} className="shrink-0 text-primary" />
      Por que este look?
      <ChevronDown aria-hidden size={16} className="ml-auto shrink-0 motion-safe:transition-transform group-open:rotate-180" />
    </summary>
    <div className="mx-4 border-t py-3 text-sm">
      <p className="font-semibold">Harmonia de cores</p>
      <p className="mt-1 text-muted-foreground">{colors.description}</p>
      {colors.partial && <p className="mt-1 text-xs text-muted-foreground">O símbolo ? indica uma cor ausente ou sem amostra conhecida.</p>}
    </div>
    <dl className="mx-4 divide-y border-t text-sm">
      {pieces.map((item,i) => <div key={item.id} className="py-3">
        <dt className="font-semibold wrap-anywhere">{item.name}</dt>
        <dd className="mt-1 leading-5 text-muted-foreground">{reasons[i]}</dd>
      </div>)}
    </dl>
    <p className="px-4 pb-4 text-xs leading-5 text-muted-foreground">
      Sem limites de conforto, o VesteView estima a preferência pelo tecido e pela categoria. Para personalizar, edite a peça no closet.
    </p>
  </details>}
  </>
}
