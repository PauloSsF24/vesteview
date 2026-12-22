import { ChevronDown, Lightbulb } from "lucide-react"

type Props = { pieces: { id: string; name: string }[]; reasons: string[] }

export function LookReasons({ pieces, reasons }: Props) {
  return <details className="group mt-4 rounded-2xl border bg-muted/40">
    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
      <Lightbulb size={17} className="shrink-0 text-primary" />
      Por que este look?
      <ChevronDown aria-hidden size={16} className="ml-auto shrink-0 motion-safe:transition-transform group-open:rotate-180" />
    </summary>
    <dl className="mx-4 divide-y border-t text-sm">
      {pieces.map((item,i) => <div key={item.id} className="py-3">
        <dt className="font-semibold wrap-anywhere">{item.name}</dt>
        <dd className="mt-1 leading-5 text-muted-foreground">{reasons[i]}</dd>
      </div>)}
    </dl>
    <p className="px-4 pb-4 text-xs leading-5 text-muted-foreground">
      Sem limites de conforto, o VesteView estima a preferência pelo tecido e pela categoria. Para personalizar, edite a peça no closet.
    </p>
  </details>
}
