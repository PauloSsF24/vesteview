import { Heart } from "lucide-react"
import { LookGallery } from "@/components/dashboard/look-gallery"
import { LookReasons } from "@/components/dashboard/look-reasons"
import type { LookItem } from "@/lib/vesteview/look-selection"

type Props = {
  name: string
  pieces: LookItem[]
  favorite: boolean
  warning?: string
}

export function LookSummary({name,pieces,favorite,warning}:Props) {
  return <>
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold leading-snug wrap-anywhere">{name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{pieces.length===1 ? "1 peça" : pieces.length+" peças"}</p>
      </div>
      {favorite && <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-primary">
        <Heart size={18} fill="currentColor" aria-hidden/><span className="sr-only">Nos favoritos</span>
      </span>}
    </header>
    {warning && <p className="mt-3 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">{warning}</p>}
    {pieces.length>0 && <>
      <div className="vv-collection-pics" data-size={pieces.length}>
        <LookGallery items={pieces} large={false}/>
      </div>
      <div className="vv-collection-tones">
        <LookReasons pieces={pieces} reasons={[]} paletteOnly/>
      </div>
    </>}
  </>
}
