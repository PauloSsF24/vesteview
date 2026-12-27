import { choose, complete, type Choice } from "./builder"
import { fold, type Item } from "../closet/gallery"
import { uuid } from "./favorite-key"

export type Personal = {id:string; name:string; piece_ids:string[]; revision:string}
export type Ref = Pick<Personal,"id"|"revision">
export type Garment = Item & Choice

export function validRef(ref:Ref) {
  return !!ref && uuid(ref.id) && uuid(ref.revision)
}

export function resolveLook(ids:string[], catalog:Map<string,Garment>) {
  let pieces:Garment[]=[]
  for (const id of ids) {
    const p=catalog.get(id)
    if (p) pieces=choose(pieces,p)
  }
  const repair=pieces.length!==ids.length || !complete(pieces)
  return {pieces,repair}
}

export function matchesLook(name:string,pieces:Garment[],query:string,color:string) {
  const term=fold(query)
  return (!term || [name,...pieces.map(p=>p.name)].some(value=>fold(value).includes(term))) &&
    (!color || pieces.some(p=>fold(p.color ?? "")===fold(color)))
}
