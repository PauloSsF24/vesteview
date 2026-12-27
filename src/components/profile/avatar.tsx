"use client"

import Image from "next/image"
import { useState } from "react"
import { initials } from "@/lib/vesteview/profile"

export function Avatar({name,src,large=false}:{name:string;src:string|null;large?:boolean}) {
  const [failed,setFailed]=useState<string|null>(null)
  return <span aria-hidden className={"relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-semibold text-secondary-foreground "+
    (large ? "size-28 text-3xl ring-4 ring-primary/10" : "size-10 text-sm")}>
    {src && src!==failed ?
      <Image alt="" src={src} fill unoptimized className="object-cover" onError={()=>setFailed(src)}/> :
      initials(name)}
  </span>
}
