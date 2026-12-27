import { uuid } from "./favorite-key"

export const bucket="vesteview-avatars"
export const maxUpload=512*1024
export const sourceLimit=5*1024*1024
export const avatarPath=(owner:string,photo:string)=>owner+"/"+photo+".jpg"
export const avatarUrl=(id:unknown)=>uuid(id) ? "/profile/photo?v="+id : null

export function cleanName(input:unknown) {
  if (typeof input!=="string" || Array.from(input).some(c=>c.charCodeAt(0)<32 || c.charCodeAt(0)===127)) return null
  const name=input.trim().replace(/\s+/gu," ")
  return name && name.length<=80 ? name : null
}

export function displayName(...values:unknown[]) {
  for (const value of values) {
    if (typeof value==="string" && value.trim()) return value.trim()
  }
  return "Visitante"
}

export function initials(name:string) {
  return name.trim().split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join("").toUpperCase() || "?"
}

export async function validPhoto(file:Blob) {
  if (file.type!=="image/jpeg" || file.size<12 || file.size>maxUpload) return false
  const bytes=new Uint8Array(await file.arrayBuffer())
  return bytes[0]===255 && bytes[1]===216 && bytes[2]===255 && bytes.at(-2)===255 && bytes.at(-1)===217
}
